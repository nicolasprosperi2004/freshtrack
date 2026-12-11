/*
 * FreshTrack receipt parser
 * ------------------------------------------------------------
 * Turns the raw OCR text from a receipt into a list of food items.
 *
 *   1. Split the text into lines.
 *   2. Skip lines that are clearly not food (tax, totals, bags, soap...).
 *   3. Remove prices, item codes, and weights.
 *   4. Expand common receipt abbreviations ("MLK" -> "milk").
 *   5. Match the cleaned name to the food database (foodData.js).
 */
(function () {
  const FOODS = window.FreshTrackFoods.FOODS;
  const DEFAULT_FOOD = window.FreshTrackFoods.DEFAULT_FOOD;

  // ---- 1. Abbreviations commonly printed on US grocery receipts ----
  // Key = what the receipt says (lowercase), value = what it means.
  // An empty string "" means "remove this word" (brands, sizes, etc.).
  const ABBREVIATIONS = {
    // Store brands / filler words to remove
    gv: "", grt: "", "great": "", value: "", ks: "", kirk: "", kirkland: "", heb: "",
    hcf: "", "h-e-b": "", mm: "", "member's": "", members: "", mark: "", kroger: "", krog: "",
    ss: "", "simply": "", "s/t": "", hy: "", sig: "", "signature": "", select: "",
    tj: "", "tjs": "", "365": "", wf: "", fm: "", "m&b": "", fresh: "", frsh: "",
    // Sizes / units to remove
    gal: "", gl: "", hg: "", "1/2gal": "", qt: "", pt: "", oz: "", fz: "", floz: "", lb: "", lbs: "",
    ct: "", pint: "", pk: "", pck: "", pack: "", dz: "", doz: "", dozen: "", lg: "", lrg: "", large: "",
    med: "", sm: "", xl: "", jumbo: "", ea: "", each: "", btl: "", bottle: "", bx: "", box: "",
    bg: "", jar: "", can: "", cn: "", cnd: "", tub: "", pkg: "", ctn: "", ml: "", ltr: "", l: "",
    fam: "", family: "", value_pack: "", vp: "",
    // Descriptors
    org: "organic", orgnc: "organic", organic: "organic", nat: "natural", natrl: "natural",
    whl: "whole", wh: "whole", skm: "skim", ff: "fat free", rf: "reduced fat", rdf: "reduced fat",
    lf: "low fat", lowfat: "low fat", nf: "nonfat", bnls: "boneless", bnl: "boneless", bls: "boneless",
    sknls: "skinless", skls: "skinless", sknl: "skinless", grd: "ground", grnd: "ground", gr: "ground",
    shrd: "shredded", shred: "shredded", shrdd: "shredded", slcd: "sliced", slc: "sliced", sl: "sliced",
    frz: "frozen", frzn: "frozen", fz_: "frozen", unsw: "unsweetened", unswt: "unsweetened",
    swt: "sweet", van: "vanilla", vnla: "vanilla", choc: "chocolate", chc: "chocolate", straw: "strawberry",
    blk: "black", grn: "green", wht: "wheat", ww: "whole wheat", mltgrn: "multigrain",
    sdough: "sourdough", rst: "roast", rstd: "roasted", smkd: "smoked", hmstyl: "homestyle",
    // Dairy
    mlk: "milk", mk: "milk", milk: "milk", chmlk: "chocolate milk", bttrmlk: "buttermilk", btrmlk: "buttermilk",
    ygrt: "yogurt", yog: "yogurt", ygt: "yogurt", yogrt: "yogurt", yogur: "yogurt", grk: "greek",
    chs: "cheese", chse: "cheese", chz: "cheese", ched: "cheddar", chdr: "cheddar", chedr: "cheddar",
    mozz: "mozzarella", mozz_: "mozzarella", moz: "mozzarella", parm: "parmesan", amer: "american",
    ctg: "cottage", cott: "cottage", cot: "cottage", btr: "butter", butr: "butter", bttr: "butter",
    crm: "cream", hvy: "heavy", hvywhp: "heavy cream", whp: "whipping", srcrm: "sour cream", sr: "sour",
    "h&h": "half and half", hlf: "half", hnh: "half and half", crmr: "creamer", egg: "eggs", egs: "eggs",
    strng: "string", marg: "margarine",
    // Meat & seafood
    chkn: "chicken", chk: "chicken", ckn: "chicken", chick: "chicken", chik: "chicken", chx: "chicken",
    brst: "breast", brs: "breast", bst: "breast", brest: "breast", thgh: "thighs", thg: "thighs",
    wng: "wings", wngs: "wings", drmstk: "drumsticks", bf: "beef", bef: "beef",
    stk: "steak", rbeye: "ribeye", rbey: "ribeye", sirl: "sirloin", srln: "sirloin", chk_rst: "chuck roast",
    prk: "pork", pk_: "pork", chp: "chop", chps: "chops", tndrln: "tenderloin", tndr: "tender",
    tky: "turkey", trky: "turkey", tkey: "turkey", bcn: "bacon", bac: "bacon", saus: "sausage",
    ssg: "sausage", sausg: "sausage", hotdog: "hot dogs", frnks: "franks", pepp: "pepperoni", pepr_: "pepperoni",
    slmn: "salmon", salm: "salmon", slm: "salmon", shrmp: "shrimp", shrm: "shrimp", tilap: "tilapia",
    tlpa: "tilapia", rotis: "rotisserie", rtss: "rotisserie",
    // Produce
    ban: "bananas", bana: "bananas", bnna: "bananas", banan: "bananas",
    strwbry: "strawberries", strwb: "strawberries", strawb: "strawberries", stwb: "strawberries", strwbr: "strawberries", strawbry: "strawberries",
    bluebry: "blueberries", blubry: "blueberries", blbry: "blueberries", bluebr: "blueberries", blueb: "blueberries", blub: "blueberries",
    rasp: "raspberries", raspb: "raspberries", rsp: "raspberries", blkbry: "blackberries", blkb: "blackberries",
    grps: "grapes", grp: "grapes", grap: "grapes", appl: "apple", apl: "apple", appls: "apples",
    hnycrsp: "honeycrisp", hny_crsp: "honeycrisp", orng: "oranges", ornge: "oranges", org_: "orange",
    lem: "lemons", lmn: "lemons", lim: "limes", avo: "avocado", avoc: "avocado", avcd: "avocado", avcdo: "avocado",
    pnapl: "pineapple", pnpl: "pineapple", wtrmln: "watermelon", cant: "cantaloupe", cntlp: "cantaloupe",
    tom: "tomatoes", toms: "tomatoes", tomat: "tomatoes", tmto: "tomatoes", tmt: "tomatoes",
    pots: "potatoes", pota: "potatoes", ptato: "potatoes", russ: "russet",
    swtpot: "sweet potatoes", onin: "onion", onn: "onion", oni: "onion", yel: "yellow", ylw: "yellow",
    lett: "lettuce", ltc: "lettuce", lttc: "lettuce", rom: "romaine", romn: "romaine", romne: "romaine",
    spin: "spinach", spnch: "spinach", spnc: "spinach", broc: "broccoli", brcli: "broccoli", brocc: "broccoli", brcc: "broccoli",
    caul: "cauliflower", clflwr: "cauliflower", carr: "carrots", crt: "carrots", crts: "carrots", crrt: "carrots", carrt: "carrots",
    cel: "celery", clry: "celery", cuke: "cucumber", cuc: "cucumber", cucmbr: "cucumber", cucu: "cucumber",
    pep: "pepper", pepr: "pepper", ppr: "pepper", bel: "bell", jal: "jalapeno", jalp: "jalapeno", jalap: "jalapeno",
    mush: "mushrooms", mshrm: "mushrooms", mshrms: "mushrooms", mshr: "mushrooms", zuc: "zucchini", zucc: "zucchini",
    asp: "asparagus", asprgs: "asparagus", cabb: "cabbage", cbg: "cabbage", cilan: "cilantro", cil: "cilantro",
    prsly: "parsley", garl: "garlic", grlc: "garlic", gngr: "ginger", grnonion: "green onions",
    // Bakery
    brd: "bread", bred: "bread", brea: "bread", bgl: "bagels", bgls: "bagels", tort: "tortillas",
    tortl: "tortillas", trtla: "tortillas", trtl: "tortillas", hmbrgr: "hamburger", hamb: "hamburger",
    hmbg: "hamburger", eng: "english", engl: "english", muff: "muffins", mffn: "muffins", crois: "croissants",
    // Pantry
    pnut: "peanut", pnt: "peanut", pb: "peanut butter", cer: "cereal", crl: "cereal", cerl: "cereal",
    psta: "pasta", pst: "pasta", spag: "spaghetti", spagh: "spaghetti", sce: "sauce", sauc: "sauce", sc: "sauce",
    rce: "rice", ric: "rice", bns: "beans", bean: "beans", sp: "soup", soup: "soup", crkr: "crackers",
    crkrs: "crackers", ckie: "cookies", cki: "cookies", cooki: "cookies", ckies: "cookies",
    ketch: "ketchup", ktchp: "ketchup", kchp: "ketchup", must: "mustard", mstd: "mustard", mayo: "mayo",
    drsg: "dressing", drsng: "dressing", dress: "dressing", hny: "honey", syr: "syrup", syrp: "syrup",
    coff: "coffee", cfe: "coffee", cof: "coffee", gnd: "ground", alm: "almond", almd: "almond",
    pzza: "pizza", pza: "pizza", piz: "pizza", ic: "ice cream", icecrm: "ice cream",
    veg: "vegetables", vegs: "vegetables", vgtbl: "vegetables", vegt: "vegetables", mxd: "mixed", mix: "mix",
    jc: "juice", jce: "juice", juic: "juice", wtr: "water", spkl: "sparkling", sprk: "sparkling",
    oj: "orange juice", grnola: "granola", pptn: "popcorn", wfl: "waffles", wffl: "waffles", nug: "nuggets", nugg: "nuggets"
  };

  // ---- 2. Lines containing any of these are NOT food ----
  const SKIP_PATTERNS = [
    // Totals & payment
    "subtotal", "sub total", "sub-total", "total", "tax", "balance", "change", "cash", "visa", "mastercard",
    "master card", "amex", "discover", "debit", "credit", "card", "tend", "tender", "payment", "paid",
    "auth", "approval", "approved", "aid", "ref", "terminal", "trans", "transaction", "acct", "account",
    "chip read", "contactless", "emv", "pin", "verified", "paid", "cashback", "cash back",
    // Store / receipt info
    "store", "thank", "thanks", "receipt", "customer", "cashier", "manager", "membership", "member #", "member id",
    "savings", "saved", "you saved", "coupon", "discount", "reward", "rewards", "points", "items sold",
    "item count", "number of items", "survey", "feedback", "www", ".com", "http", "phone", "tel",
    "open daily", "hours", "return", "refund", "policy", "st#", "op#", "te#", "tr#", "register",
    "promo", "bottle deposit", "deposit", "crv", "fee", "tip", "gift card", "cust", "supercenter",
    "supermarket", "market #", "pharmacy", "address", "street", "blvd", "ave", "suite",
    // Non-food household items
    "bag", "bags", "paper towel", "paper towels", "bounty", "toilet", "bath tissue", "tissue", "kleenex",
    "charmin", "napkin", "napkins", "detergent", "tide", "laundry", "fabric", "softener", "dryer sheets",
    "soap", "dish soap", "dawn", "shampoo", "conditioner", "toothpaste", "toothbrush", "floss",
    "mouthwash", "deodorant", "lotion", "razor", "shave", "bleach", "clorox", "cleaner", "lysol",
    "wipes", "sponge", "sponges", "foil", "plastic wrap", "ziploc", "zip lock", "storage bags",
    "trash", "garbage", "hefty", "glad", "battery", "batteries", "light bulb", "bulbs", "diaper",
    "diapers", "pampers", "huggies", "dog food", "cat food", "pet food", "litter", "puppy", "kitty",
    "purina", "paper plates", "plastic cups", "paper cups", "plastic forks", "utensils", "straws",
    "vitamin", "vitamins", "medicine", "tylenol", "advil", "ibuprofen", "aspirin", "bandage",
    "band-aid", "sunscreen", "candle", "air freshener", "febreze", "magazine", "greeting card",
    "flowers", "bouquet", "propane", "charcoal", "lighter", "matches", "cigarettes",
    "tampons", "pads", "cotton", "q-tips", "body wash", "hand soap", "sanitizer", "makeup",
    "nail polish", "hair", "comb", "hairbrush", "coffee filter", "coffee filters", "tupperware"
  ];

  // Store names: a line with a store name and NO price is a header line (skip it).
  // A line WITH a price is probably a store-brand product (e.g. "KROGER 2% MILK 3.29").
  const STORE_NAMES = ["walmart", "wal-mart", "target", "kroger", "costco", "sam's club", "sams club",
    "safeway", "publix", "aldi", "trader joe", "trader joe's", "whole foods", "heb", "h-e-b", "h e b",
    "sprouts", "albertsons", "food lion", "wegmans", "meijer", "tom thumb", "winco", "fiesta", "central market",
    "market street", "giant", "stop & shop", "harris teeter", "hy-vee", "hyvee", "ralphs", "vons", "jewel",
    "piggly wiggly", "winn-dixie", "winn dixie", "save mart", "food 4 less", "smart & final", "lidl", "brookshire"];
  const STORE_REGEXES = STORE_NAMES.map(function (n) { return wordRegex(n); });
  const PRICE_RE = /\d+[.,]\d{2}/;

  // Words we never treat as a food name by themselves
  const STOP_WORDS = ["and", "the", "with", "for", "of", "in", "a", "w", "organic", "natural", "whole",
    "fat", "free", "low", "reduced", "sliced", "shredded", "frozen", "ground", "boneless", "skinless",
    "sweet", "black", "green", "red", "yellow", "white", "mix", "mixed", "original", "classic", "style",
    "light", "lite", "diet", "zero", "plain", "regular", "sharp", "mild", "extra", "baby", "mini", "big"];

  // Pre-compute word-boundary regexes for speed
  function escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function wordRegex(phrase) {
    return new RegExp("(^|[^a-z0-9])" + escapeRegex(phrase) + "($|[^a-z0-9])", "i");
  }
  const SKIP_REGEXES = SKIP_PATTERNS.map(wordRegex);
  const FOOD_MATCHERS = [];
  FOODS.forEach(function (food) {
    food.keywords.forEach(function (kw) {
      FOOD_MATCHERS.push({ food: food, kw: kw, re: wordRegex(kw), single: kw.indexOf(" ") === -1 });
    });
  });

  // ---- Helpers ----
  function titleCase(str) {
    return str.replace(/\w\S*/g, function (w) {
      if (/^\d/.test(w)) return w; // keep "2%" etc.
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    });
  }

  function isSkipLine(lower) {
    return SKIP_REGEXES.some(function (re) { return re.test(lower); });
  }

  // Remove prices, codes, weights and OCR junk from a single receipt line.
  function stripNoise(line) {
    let s = " " + line.toLowerCase() + " ";
    s = s.replace(/\$?\s?\d+[.,]\d{2}\s?-?\s?[a-z]{0,2}\b/g, " ");     // prices like 3.48, $3.48 N, 2.99-F
    s = s.replace(/\d+(\.\d+)?\s?(lb|lbs|kg|oz)\s?@\s?\$?\d*\.?\d*\s?\/?\s?(lb|kg|oz)?/g, " "); // 1.52 lb @ 0.58/lb
    s = s.replace(/\b\d+\s?@\s?/g, " ");                                // "2 @ "
    s = s.replace(/@/g, " ");
    s = s.replace(/\b\d{4,}\b/g, " ");                                  // UPC / item codes
    s = s.replace(/\b\d+(\.\d+)?\s?(oz|fl|lb|lbs|ct|pk|gal|qt|pt|ml|l|g|kg|z)\b/g, " "); // 12oz, 6pk
    s = s.replace(/\b(\d+)\s*%/g, " $1% ");                             // keep "2%" together
    s = s.replace(/[^a-z0-9%&' \/-]/g, " ");                            // drop odd symbols
    s = s.replace(/\s[-\/]\s/g, " ");
    s = s.replace(/\b(?!\d+%)\d+(\.\d+)?\b/g, " ");                     // lone numbers (not 2%)
    s = s.replace(/\s+/g, " ").trim();
    return s;
  }

  // Expand abbreviations word by word
  function expand(cleaned) {
    const words = cleaned.split(" ");
    const out = [];
    words.forEach(function (w) {
      const bare = w.replace(/^[-'\/]+|[-'\/]+$/g, "");
      if (!bare) return;
      if (Object.prototype.hasOwnProperty.call(ABBREVIATIONS, bare)) {
        const v = ABBREVIATIONS[bare];
        if (v) out.push(v);
      } else if (bare.length === 1 && !/\d/.test(bare)) {
        // single stray letters are usually tax flags (F, N, T, X)
      } else {
        out.push(bare);
      }
    });
    // Remove duplicates like "milk milk"
    const deduped = [];
    out.join(" ").split(" ").forEach(function (w) {
      if (deduped[deduped.length - 1] !== w) deduped.push(w);
    });
    return deduped.join(" ").trim();
  }

  // Find the best matching food in the database.
  function matchFood(name) {
    let best = null;
    let bestScore = 0;
    FOOD_MATCHERS.forEach(function (m) {
      if (m.re.test(name)) {
        const score = m.kw.length + (m.single ? 0 : 2); // longer / multi-word phrases win
        if (score > bestScore) { bestScore = score; best = m.food; }
      }
    });
    if (best) return { food: best, confidence: "high" };

    // Fallback: prefix matching handles leftover abbreviations ("BLUEBR" -> blueberries)
    const tokens = name.split(" ").filter(function (t) {
      return t.length >= 4 && STOP_WORDS.indexOf(t) === -1;
    });
    tokens.forEach(function (t) {
      FOOD_MATCHERS.forEach(function (m) {
        if (m.single && m.kw.length > t.length && m.kw.indexOf(t) === 0) {
          const score = t.length;
          if (score > bestScore) { bestScore = score; best = m.food; }
        }
      });
    });
    if (best) return { food: best, confidence: "medium" };
    return { food: null, confidence: "none" };
  }

  // Decide what name to show the user.
  function displayName(expanded, food) {
    const words = expanded.split(" ").filter(Boolean);
    const meaningful = words.filter(function (w) { return STOP_WORDS.indexOf(w) === -1; });
    // If the cleaned name is short and readable, keep it (e.g. "2% Milk"); otherwise use the database name.
    const looksClean = words.length > 0 && words.length <= 4 && meaningful.length > 0 &&
      words.every(function (w) { return w.length >= 2 || /\d/.test(w); });
    if (food && (!looksClean || !matchFood(expanded).food)) return food.name;
    if (looksClean) {
      // Put a leading percentage first: "milk 2%" -> "2% Milk"
      const pct = words.filter(function (w) { return /^\d+%$/.test(w); });
      const rest = words.filter(function (w) { return !/^\d+%$/.test(w); });
      return titleCase(pct.concat(rest).join(" "));
    }
    return food ? food.name : titleCase(expanded);
  }

  // Does the line look like a product line at all?
  function looksLikeItem(line, expanded) {
    const letters = (expanded.match(/[a-z]/g) || []).length;
    if (letters < 3) return false;
    if (/^[^a-z]*$/i.test(line)) return false;
    return true;
  }

  /**
   * Parse OCR text into candidate items.
   * Returns: [{ name, rawLine, food, confidence }]
   */
  function parseReceipt(text) {
    const lines = String(text || "").split(/\r?\n/);
    const results = [];
    let stopAfterTotal = false;

    lines.forEach(function (raw) {
      if (stopAfterTotal) return;
      const line = raw.trim();
      if (line.length < 3) return;
      const lower = line.toLowerCase();

      // Everything after the grand total is usually payment info
      if (/(^|\s)(total|balance due|amount due)(\s|$|:)/i.test(lower) && !/sub\s?-?total/i.test(lower)) {
        stopAfterTotal = true;
        return;
      }
      if (isSkipLine(lower)) return;
      // Store name header lines (no price on the line)
      if (!PRICE_RE.test(lower) && STORE_REGEXES.some(function (re) { return re.test(lower); })) return;
      // Dates, times, phone numbers
      if (/\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}/.test(lower) || /\d{1,2}:\d{2}/.test(lower)) return;
      if (/\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/.test(lower)) return;
      // Addresses ("DALLAS TX 75201")
      if (/\b[a-z]{2},?\s+\d{5}(-\d{4})?\b/.test(lower)) return;

      const cleaned = stripNoise(line);
      const expanded = expand(cleaned);
      if (!looksLikeItem(line, expanded)) return;
      if (isSkipLine(expanded)) return;

      const match = matchFood(expanded);
      // Unrecognized lines without a price are usually slogans or addresses
      if (!match.food && !PRICE_RE.test(lower)) return;
      results.push({
        name: displayName(expanded, match.food),
        rawLine: line,
        food: match.food,
        confidence: match.confidence
      });
    });

    // Merge duplicates (e.g. two lines of "Bananas") into a quantity
    const merged = [];
    results.forEach(function (r) {
      const existing = merged.find(function (m) { return m.name.toLowerCase() === r.name.toLowerCase(); });
      if (existing) existing.qty += 1;
      else merged.push(Object.assign({ qty: 1 }, r));
    });
    return merged;
  }

  // Lookup used when a user types an item name manually.
  function guessFood(name) {
    const expanded = expand(stripNoise(name));
    return matchFood(expanded).food || matchFood(name.toLowerCase()).food;
  }

  window.FreshTrackParser = {
    parseReceipt: parseReceipt,
    guessFood: guessFood,
    DEFAULT_FOOD: DEFAULT_FOOD
  };
})();
