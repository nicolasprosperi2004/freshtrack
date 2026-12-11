/*
 * FreshTrack main app
 * ------------------------------------------------------------
 * Handles the screen: showing the list, scanning receipts,
 * reviewing results, editing items, and saving to localStorage.
 */
(function () {
  "use strict";

  const FOODS = window.FreshTrackFoods.FOODS;
  const DEFAULT_FOOD = window.FreshTrackFoods.DEFAULT_FOOD;
  const Parser = window.FreshTrackParser;
  const STORAGE_KEY = "freshtrack.items.v1";
  const STORAGE_LABELS = { fridge: "Fridge", pantry: "Pantry", freezer: "Freezer" };

  // ---------- Shortcuts ----------
  const $ = function (sel) { return document.querySelector(sel); };
  const $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  // ---------- App state ----------
  let items = loadItems();
  let filter = "all";
  let pendingReview = [];   // items found on a receipt, waiting for the user to confirm
  let editing = null;       // the item being edited (or a new draft)
  let worker = null;        // Tesseract OCR worker (created on first scan)
  let scanCancelled = false;
  let progressHandler = function () {};

  // =========================================================
  // Dates (all dates are stored as "YYYY-MM-DD" in local time)
  // =========================================================
  function toISO(d) {
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }
  function fromISO(iso) {
    const p = iso.split("-").map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }
  function todayISO() { return toISO(new Date()); }
  function addDays(iso, n) {
    const d = fromISO(iso);
    d.setDate(d.getDate() + n);
    return toISO(d);
  }
  function daysUntil(iso) {
    const ms = fromISO(iso) - fromISO(todayISO());
    return Math.round(ms / 86400000);
  }
  function prettyDate(iso) {
    return fromISO(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }

  // =========================================================
  // Shelf-life helpers
  // =========================================================
  function foodById(id) {
    return FOODS.find(function (f) { return f.id === id; }) || null;
  }
  // Days a food lasts in a storage place. 0 in the data = "not recommended",
  // so we fall back to a general estimate.
  function shelfDays(food, storage) {
    const f = food || DEFAULT_FOOD;
    return f[storage] > 0 ? f[storage] : DEFAULT_FOOD[storage];
  }
  function isRecommended(food, storage) {
    return !food || food[storage] > 0;
  }
  function status(days) {
    if (days <= 2) return "red";
    if (days <= 5) return "yellow";
    return "green";
  }

  // =========================================================
  // Saving & loading (localStorage keeps data on this device)
  // =========================================================
  function loadItems() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter(function (i) { return i && i.name && i.expires; }) : [];
    } catch (e) {
      return [];
    }
  }
  function saveItems() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      showToast("Couldn't save. Your browser may be in private mode.");
    }
  }
  function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  // Build a saved item from a name + matched food
  function makeItem(name, food, storage, qty) {
    const store = storage || (food ? food.storage : DEFAULT_FOOD.storage);
    const today = todayISO();
    return {
      id: newId(),
      name: name,
      foodId: food ? food.id : null,
      category: food ? food.category : "Other",
      storage: store,
      purchased: today,
      expires: addDays(today, shelfDays(food, store)),
      qty: qty || 1
    };
  }

  // =========================================================
  // Rendering the list
  // =========================================================
  function badgeFor(days) {
    if (days < 0) return { num: "!", unit: -days + "d ago" };
    if (days === 0) return { num: "0", unit: "today" };
    if (days > 365) return { num: Math.floor(days / 365) + "+", unit: "yr" };
    if (days > 99) return { num: String(Math.round(days / 30)), unit: "mo" };
    return { num: String(days), unit: days === 1 ? "day" : "days" };
  }
  function whenText(days, iso) {
    if (days < 0) return "Expired " + prettyDate(iso);
    if (days === 0) return "Expires today";
    if (days === 1) return "Expires tomorrow";
    return "Expires " + prettyDate(iso);
  }
  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function render() {
    const list = $("#list");
    const sorted = items.slice().sort(function (a, b) {
      return a.expires < b.expires ? -1 : a.expires > b.expires ? 1 : a.name.localeCompare(b.name);
    });

    // Summary counts (always for all items)
    const counts = { red: 0, yellow: 0, green: 0 };
    sorted.forEach(function (i) { counts[status(daysUntil(i.expires))] += 1; });
    $("#countRed").textContent = counts.red;
    $("#countYellow").textContent = counts.yellow;
    $("#countGreen").textContent = counts.green;

    const visible = sorted.filter(function (i) { return filter === "all" || i.storage === filter; });
    list.innerHTML = "";

    if (items.length === 0) {
      list.appendChild($("#emptyTemplate").content.cloneNode(true));
      return;
    }
    if (visible.length === 0) {
      list.innerHTML = '<div class="empty"><h2>Nothing in the ' + STORAGE_LABELS[filter].toLowerCase() +
        '</h2><p>Items you store here will show up in this list.</p></div>';
      return;
    }

    const groups = [
      { key: "red", title: "Eat first (0–2 days)", color: "var(--red)" },
      { key: "yellow", title: "Eat soon (3–5 days)", color: "var(--yellow)" },
      { key: "green", title: "Fresh (6+ days)", color: "var(--green)" }
    ];
    groups.forEach(function (g) {
      const groupItems = visible.filter(function (i) { return status(daysUntil(i.expires)) === g.key; });
      if (!groupItems.length) return;
      const title = document.createElement("h3");
      title.className = "group-title";
      title.innerHTML = '<span class="dot" style="background:' + g.color + '"></span>' + g.title;
      list.appendChild(title);

      groupItems.forEach(function (item) {
        const days = daysUntil(item.expires);
        const b = badgeFor(days);
        const btn = document.createElement("button");
        btn.className = "item status-" + status(days);
        btn.dataset.id = item.id;
        btn.setAttribute("aria-label", item.name + ", " + whenText(days, item.expires) + ". Tap to edit.");
        btn.innerHTML =
          '<span class="item-badge"><span class="num">' + b.num + '</span><span class="unit">' + b.unit + "</span></span>" +
          '<span class="item-main">' +
            '<span class="item-name" style="display:block">' + escapeHTML(item.name) + (item.qty > 1 ? " ×" + item.qty : "") + "</span>" +
            '<span class="item-meta"><span>' + whenText(days, item.expires) + "</span><span>·</span>" +
            (item.storage === "freezer"
              ? '<span class="tag-frozen">Frozen</span>'
              : "<span>" + STORAGE_LABELS[item.storage] + "</span>") +
            "</span>" +
          "</span>" +
          '<svg class="chev" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
        list.appendChild(btn);
      });
    });
  }

  // =========================================================
  // Bottom sheets (pop-up panels)
  // =========================================================
  function openSheet(id) {
    $("#toast").hidden = true;
    $$(".sheet").forEach(function (s) { s.hidden = true; });
    $("#backdrop").hidden = false;
    const sheet = $("#" + id);
    sheet.hidden = false;
    sheet.scrollTop = 0;
  }
  function closeSheets() {
    $$(".sheet").forEach(function (s) { s.hidden = true; });
    $("#backdrop").hidden = true;
  }

  // =========================================================
  // Toast messages (with optional Undo)
  // =========================================================
  let toastTimer = null;
  function showToast(text, actionLabel, action) {
    const toast = $("#toast");
    const btn = $("#toastAction");
    $("#toastText").textContent = text;
    btn.hidden = !action;
    btn.textContent = actionLabel || "";
    btn.onclick = function () { toast.hidden = true; if (action) action(); };
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, action ? 6000 : 3500);
  }

  // =========================================================
  // Scanning a receipt
  // =========================================================
  function setProgress(pct, text) {
    const p = Math.max(0, Math.min(100, Math.round(pct)));
    $("#progressFill").style.width = p + "%";
    $("#progressBar").setAttribute("aria-valuenow", p);
    if (text) $("#progressText").textContent = text;
  }

  async function getWorker() {
    if (worker) return worker;
    if (!window.Tesseract) {
      throw new Error("The text reader couldn't load. Check your internet connection and try again.");
    }
    worker = await Tesseract.createWorker("eng", 1, {
      logger: function (m) { progressHandler(m); }
    });
    await worker.setParameters({
      tessedit_pageseg_mode: "4",          // treat the image as a single column of text (like a receipt)
      preserve_interword_spaces: "1"
    });
    return worker;
  }

  async function scanFile(file) {
    if (!file) return;
    scanCancelled = false;
    openSheet("progressSheet");
    setProgress(3, "Cleaning up the photo…");

    try {
      // 1. Resize + black-and-white
      const canvas = await window.FreshTrackImage.preprocess(file);
      if (scanCancelled) return;
      const preview = $("#previewCanvas");
      preview.width = canvas.width;
      preview.height = canvas.height;
      preview.getContext("2d").drawImage(canvas, 0, 0);
      setProgress(10, "Loading the text reader…");

      // 2. OCR
      progressHandler = function (m) {
        if (m.status === "recognizing text") {
          setProgress(30 + m.progress * 68, "Reading text… " + Math.round(m.progress * 100) + "%");
        } else if (typeof m.progress === "number") {
          setProgress(10 + m.progress * 20, "Loading the text reader…");
        }
      };
      const w = await getWorker();
      if (scanCancelled) return;
      const result = await w.recognize(canvas);
      if (scanCancelled) return;
      setProgress(100, "Finding food items…");

      // 3. Parse
      showReview(Parser.parseReceipt(result.data.text), result.data.text);
    } catch (err) {
      if (scanCancelled) return;
      console.error(err);
      closeSheets();
      showToast(err && err.message ? err.message : "Something went wrong while scanning. Please try again.");
    }
  }

  async function cancelScan() {
    scanCancelled = true;
    closeSheets();
    if (worker) {
      try { await worker.terminate(); } catch (e) { /* ignore */ }
      worker = null;
    }
    showToast("Scan cancelled.");
  }

  // =========================================================
  // Reviewing detected items
  // =========================================================
  function showReview(found, rawText) {
    pendingReview = found.map(function (f) {
      return {
        name: f.name,
        food: f.food,
        storage: f.food ? f.food.storage : "fridge",
        qty: f.qty || 1,
        checked: !!f.food
      };
    });
    $("#rawText").textContent = rawText || "(no text found)";
    renderReview();
    openSheet("reviewSheet");
  }

  function reviewMeta(r) {
    const days = shelfDays(r.food, r.storage);
    let text = "≈ " + days + " day" + (days === 1 ? "" : "s");
    if (!r.food) text = '<span class="badge-unknown">Not recognized</span> · ' + text + " estimate";
    else text = escapeHTML(r.food.name) + " · " + text;
    return text;
  }

  function renderReview() {
    const list = $("#reviewList");
    const count = pendingReview.filter(function (r) { return r.checked; }).length;

    if (!pendingReview.length) {
      $("#reviewSub").textContent = "We couldn't find any food on this receipt. Try a clearer, flatter photo with good light — or add items by hand.";
      list.innerHTML = "";
    } else {
      $("#reviewSub").textContent = "Found " + pendingReview.length + " line" + (pendingReview.length === 1 ? "" : "s") +
        ". Untick anything that isn't food.";
      list.innerHTML = pendingReview.map(function (r, i) {
        return '<div class="review-row' + (r.checked ? "" : " is-off") + '" data-index="' + i + '">' +
          '<input type="checkbox" aria-label="Include ' + escapeHTML(r.name) + '"' + (r.checked ? " checked" : "") + " />" +
          '<input type="text" class="review-name" value="' + escapeHTML(r.name) + '" maxlength="60" aria-label="Item name" />' +
          '<div class="review-meta">' +
            '<select aria-label="Storage">' +
              ["fridge", "pantry", "freezer"].map(function (s) {
                return '<option value="' + s + '"' + (r.storage === s ? " selected" : "") + ">" + STORAGE_LABELS[s] + "</option>";
              }).join("") +
            "</select>" +
            (r.qty > 1 ? "<span>×" + r.qty + "</span>" : "") +
            '<span class="meta-text">' + reviewMeta(r) + "</span>" +
          "</div>" +
        "</div>";
      }).join("");
    }
    const btn = $("#confirmReviewBtn");
    btn.disabled = count === 0;
    btn.textContent = count ? "Add " + count + " item" + (count === 1 ? "" : "s") : "Add items";
  }

  function handleReviewInput(e) {
    const row = e.target.closest(".review-row");
    if (!row) return;
    const r = pendingReview[Number(row.dataset.index)];
    if (e.target.type === "checkbox") {
      r.checked = e.target.checked;
      renderReview();
    } else if (e.target.tagName === "SELECT") {
      r.storage = e.target.value;
      row.querySelector(".meta-text").innerHTML = reviewMeta(r);
    } else if (e.target.classList.contains("review-name")) {
      r.name = e.target.value;
      if (e.type === "change") {
        const guess = Parser.guessFood(r.name);
        if (guess && guess !== r.food) {
          r.food = guess;
          r.storage = guess.storage;
          r.checked = true;
          renderReview();
        }
      }
    }
  }

  function confirmReview() {
    const toAdd = pendingReview.filter(function (r) { return r.checked && r.name.trim(); });
    toAdd.forEach(function (r) {
      items.push(makeItem(r.name.trim(), r.food, r.storage, r.qty));
    });
    saveItems();
    closeSheets();
    filter = "all";
    updateFilterChips();
    render();
    showToast("Added " + toAdd.length + " item" + (toAdd.length === 1 ? "" : "s") + ".");
  }

  function loadSample() {
    showReview(Parser.parseReceipt(window.FreshTrackSample), window.FreshTrackSample);
  }

  // =========================================================
  // Add / edit an item
  // =========================================================
  function openEditor(id) {
    const existing = id ? items.find(function (i) { return i.id === id; }) : null;
    if (existing) {
      editing = Object.assign({}, existing, { isNew: false, dateTouched: true });
    } else {
      const today = todayISO();
      editing = {
        id: newId(), name: "", foodId: null, category: "Other", storage: "fridge",
        purchased: today, expires: addDays(today, DEFAULT_FOOD.fridge), qty: 1,
        isNew: true, dateTouched: false
      };
    }
    $("#editTitle").textContent = editing.isNew ? "Add an item" : "Edit item";
    $("#saveBtn").textContent = editing.isNew ? "Add" : "Save";
    $("#deleteBtn").textContent = editing.isNew ? "Cancel" : "Delete";
    $("#editName").value = editing.name;
    $("#editDate").value = editing.expires;
    updateEditorUI();
    openSheet("editSheet");
    if (editing.isNew) setTimeout(function () { $("#editName").focus(); }, 250);
  }

  function updateEditorUI() {
    $$(".segmented button").forEach(function (b) {
      b.setAttribute("aria-checked", b.dataset.storage === editing.storage ? "true" : "false");
    });
    const frozen = editing.storage === "freezer";
    $("#freezeBtn").classList.toggle("is-on", frozen);
    $("#freezeLabel").textContent = frozen ? "Frozen — tap to unfreeze" : "Mark as frozen";
    $("#editDate").value = editing.expires;

    const food = foodById(editing.foodId);
    const days = shelfDays(food, editing.storage);
    let hint = (food ? food.name : "This item") + " usually lasts about " + days + " day" + (days === 1 ? "" : "s") +
      " in the " + STORAGE_LABELS[editing.storage].toLowerCase() + (food ? " (USDA FoodKeeper estimate)." : " (general estimate).");
    if (food && !isRecommended(food, editing.storage)) {
      hint = STORAGE_LABELS[editing.storage] + " storage isn't usually recommended for " + food.name.toLowerCase() +
        ". Using a general " + days + "-day estimate.";
    }
    $("#editHint").textContent = hint;
  }

  // Recalculate the date when storage changes. Freezing starts the clock today.
  function setEditorStorage(storage) {
    editing.storage = storage;
    const food = foodById(editing.foodId);
    const start = storage === "freezer" ? todayISO() : editing.purchased;
    editing.expires = addDays(start, shelfDays(food, storage));
    updateEditorUI();
  }

  function handleNameInput() {
    editing.name = $("#editName").value;
    const food = Parser.guessFood(editing.name);
    editing.foodId = food ? food.id : null;
    editing.category = food ? food.category : "Other";
    // For new items, auto-fill storage and date until the user picks a date themselves
    if (editing.isNew && !editing.dateTouched) {
      editing.storage = food ? food.storage : "fridge";
      editing.expires = addDays(editing.purchased, shelfDays(food, editing.storage));
    }
    updateEditorUI();
  }

  function saveEditor(e) {
    e.preventDefault();
    const name = $("#editName").value.trim();
    const date = $("#editDate").value;
    if (!name) { $("#editName").focus(); return; }
    if (!date) { $("#editDate").focus(); return; }
    editing.name = name;
    editing.expires = date;
    const clean = {
      id: editing.id, name: editing.name, foodId: editing.foodId, category: editing.category,
      storage: editing.storage, purchased: editing.purchased, expires: editing.expires, qty: editing.qty || 1
    };
    const idx = items.findIndex(function (i) { return i.id === clean.id; });
    if (idx >= 0) items[idx] = clean; else items.push(clean);
    saveItems();
    closeSheets();
    render();
    showToast(editing.isNew ? "Added " + name + "." : "Saved.");
  }

  function deleteEditing() {
    if (editing.isNew) { closeSheets(); return; }
    const idx = items.findIndex(function (i) { return i.id === editing.id; });
    if (idx < 0) return;
    const removed = items.splice(idx, 1)[0];
    saveItems();
    closeSheets();
    render();
    showToast("Deleted " + removed.name + ".", "Undo", function () {
      items.push(removed);
      saveItems();
      render();
    });
  }

  // =========================================================
  // Menu actions
  // =========================================================
  function removeExpired() {
    const before = items.slice();
    items = items.filter(function (i) { return daysUntil(i.expires) >= 0; });
    const n = before.length - items.length;
    saveItems();
    closeSheets();
    render();
    showToast(n ? "Removed " + n + " expired item" + (n === 1 ? "" : "s") + "." : "Nothing has expired.",
      n ? "Undo" : null, n ? function () { items = before; saveItems(); render(); } : null);
  }
  function clearAll() {
    if (!items.length) { closeSheets(); showToast("Your list is already empty."); return; }
    const before = items.slice();
    items = [];
    saveItems();
    closeSheets();
    render();
    showToast("Deleted all items.", "Undo", function () { items = before; saveItems(); render(); });
  }

  function updateFilterChips() {
    $$(".chip").forEach(function (c) { c.classList.toggle("is-active", c.dataset.filter === filter); });
  }

  // =========================================================
  // Wire up buttons
  // =========================================================
  function init() {
    // Food name suggestions for the "Add item" form
    $("#foodSuggestions").innerHTML = FOODS.map(function (f) {
      return '<option value="' + escapeHTML(f.name) + '"></option>';
    }).join("");

    $("#scanBtn").addEventListener("click", function () { openSheet("scanSheet"); });
    $("#addBtn").addEventListener("click", function () { openEditor(null); });
    $("#menuBtn").addEventListener("click", function () { openSheet("menuSheet"); });
    $("#takePhotoBtn").addEventListener("click", function () { $("#cameraInput").click(); });
    $("#choosePhotoBtn").addEventListener("click", function () { $("#photoInput").click(); });

    ["#cameraInput", "#photoInput"].forEach(function (sel) {
      $(sel).addEventListener("change", function (e) {
        const file = e.target.files && e.target.files[0];
        e.target.value = ""; // allow picking the same photo again later
        scanFile(file);
      });
    });

    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-action='sample']")) loadSample();
      if (e.target.closest("[data-close]")) closeSheets();
    });
    $("#backdrop").addEventListener("click", function () {
      if (!$("#progressSheet").hidden) cancelScan(); else closeSheets();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { if (!$("#progressSheet").hidden) cancelScan(); else closeSheets(); }
    });
    $("#cancelScanBtn").addEventListener("click", cancelScan);

    // List
    $("#list").addEventListener("click", function (e) {
      const card = e.target.closest(".item");
      if (card) openEditor(card.dataset.id);
    });
    $$(".chip").forEach(function (chip) {
      chip.addEventListener("click", function () { filter = chip.dataset.filter; updateFilterChips(); render(); });
    });

    // Review
    $("#reviewList").addEventListener("input", handleReviewInput);
    $("#reviewList").addEventListener("change", handleReviewInput);
    $("#confirmReviewBtn").addEventListener("click", confirmReview);

    // Editor
    $("#editForm").addEventListener("submit", saveEditor);
    $("#editName").addEventListener("input", handleNameInput);
    $("#editDate").addEventListener("change", function (e) { editing.expires = e.target.value; editing.dateTouched = true; });
    $$(".segmented button").forEach(function (b) {
      b.addEventListener("click", function () { setEditorStorage(b.dataset.storage); });
    });
    $("#freezeBtn").addEventListener("click", function () {
      if (editing.storage === "freezer") {
        const food = foodById(editing.foodId);
        setEditorStorage(food && food.storage !== "freezer" ? food.storage : "fridge");
      } else {
        setEditorStorage("freezer");
      }
    });
    $("#deleteBtn").addEventListener("click", deleteEditing);

    // Menu
    $("#clearExpiredBtn").addEventListener("click", removeExpired);
    $("#clearAllBtn").addEventListener("click", clearAll);

    // Re-draw when the app comes back to the screen (so "days left" stays correct)
    document.addEventListener("visibilitychange", function () { if (!document.hidden) render(); });

    render();
  }

  init();
})();
