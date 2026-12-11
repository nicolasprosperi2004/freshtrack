# FreshTrack Setup Guide (for beginners)

This guide takes you from zero to a live app on your phone. You don't need any coding experience. **Path A** uses only your web browser, with no command line, and is the one we recommend. **Path B** shows the command-line way, with every command explained, in case you want to learn it.

Time needed: about 20 minutes.

---

## Part 1: Get the files ready

1. Download **freshtrack.zip** and save it somewhere easy to find, like your Desktop.
2. Unzip it:
   - **Windows:** right-click `freshtrack.zip`, choose **Extract All…**, then click **Extract**.
   - **Mac:** double-click `freshtrack.zip`.
3. You'll now have a folder called `freshtrack`. Open it. You should see `index.html`, `manifest.json`, `README.md`, `SETUP_GUIDE.md`, and the folders `css`, `icons`, and `js`.

**Optional quick test:** double-click `index.html`. FreshTrack opens in your browser. Tap **Test with Sample Receipt** to see it work.

---

## Part 2: Create a GitHub account

GitHub is a free website that stores code. It can also host simple websites for free with a feature called **GitHub Pages**.

1. Go to [github.com/signup](https://github.com/signup).
2. Enter your email, create a password, and choose a **username**.
   - Your username becomes part of your app's web address, `https://USERNAME.github.io/freshtrack/`, so pick something short and simple.
3. Complete the puzzle check and enter the code GitHub emails you.
4. If GitHub asks questions about how you'll use it, you can skip them or choose the **Free** plan.

---

## Part 3: Create a new repository

A **repository** (or "repo") is a project folder on GitHub.

1. After signing in, click the **+** button in the top-right corner, then click **New repository**.
2. Fill in the form:
   - **Repository name:** `freshtrack` (all lowercase, no spaces)
   - **Description** (optional): `Receipt scanner that shows when groceries expire`
   - Choose **Public**. Free GitHub accounts can only use GitHub Pages with public repos. Anyone can see the code, but your grocery list stays private because it's saved only on your phone.
   - Leave **Add a README file** **unchecked**, because we already have one.
3. Click **Create repository**.

---

## Part 4: Upload the files

### Path A: Upload in your browser (recommended, no command line)

1. On your new repository page, find the link that says **uploading an existing file** and click it.
   - If you don't see it, click **Add file**, then **Upload files**.
2. Open your `freshtrack` folder on your computer and **select everything inside it**:
   - **Windows:** click inside the folder, then press `Ctrl + A`.
   - **Mac:** click inside the folder, then press `Cmd + A`.
3. **Drag** all the selected files and folders into the upload box in your browser.
   - **Important:** drag the files that are **inside** the `freshtrack` folder, not the folder itself. `index.html` needs to be at the top level of the repository, or GitHub Pages won't find it.
   - Folders like `css`, `js`, and `icons` upload with their contents when you drag them in Chrome, Edge, or Firefox. If your browser won't accept folders, see the tip below.
4. Wait until every file finishes uploading. You should see about 13 files listed, including `js/app.js` and `css/styles.css`.
5. At the bottom, under **Commit changes**, type a short message like `First version of FreshTrack`.
6. Click the green **Commit changes** button.

Your repo should now show `index.html` at the top level, with `css`, `icons`, and `js` folders beside it.

> **Tip: if folders won't drag in.** Upload the top-level files first. Then click **Add file → Create new file**, type `js/app.js` as the name (typing the `/` creates the folder), paste the file's contents, and commit. Repeat for each file in a folder. This is slower, but it always works.

### Path B: Upload with the command line (optional)

The **command line** (also called the terminal) is a text window where you type instructions instead of clicking. Skip this section if you used Path A.

**1. Install Git** (the tool that sends code to GitHub):
- **Windows:** download it from [git-scm.com/download/win](https://git-scm.com/download/win), run the installer, and keep clicking **Next** to accept the defaults. Then open the Start menu and launch **Git Bash**.
- **Mac:** open **Terminal** (press `Cmd + Space`, type `Terminal`, and press Enter). Type `git --version` and press Enter. If Git isn't installed yet, your Mac will offer to install it. Click **Install**.

**2. Go to your project folder.** `cd` means "change directory," which is like opening a folder:
```bash
cd ~/Desktop/freshtrack
```
`~/Desktop` means your Desktop. Change the path if you saved the folder somewhere else. To check you're in the right place, type `ls` and press Enter. You should see `index.html` in the list.

**3. Tell Git who you are.** You only do this once per computer:
```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

**4. Turn the folder into a Git project and save a snapshot:**
```bash
git init
git add .
git commit -m "First version of FreshTrack"
git branch -M main
```
- `git init` starts tracking the folder.
- `git add .` selects every file. The `.` means "everything here."
- `git commit -m "..."` saves a snapshot with a short note.
- `git branch -M main` names your main version `main`.

**5. Connect to GitHub and upload.** Replace `USERNAME` with your GitHub username:
```bash
git remote add origin https://github.com/USERNAME/freshtrack.git
git push -u origin main
```
- `git remote add origin ...` tells Git where your GitHub repo lives.
- `git push` uploads your files.
- The first time, a window will ask you to sign in to GitHub. Choose **Sign in with your browser**. GitHub no longer accepts your regular password typed into the terminal.

**To upload changes later**, run these three commands from the `freshtrack` folder:
```bash
git add .
git commit -m "Describe what you changed"
git push
```

---

## Part 5: Turn on GitHub Pages (make it live)

1. On your repository page, click **Settings**. It's the last tab in the row under the repo name. On a small screen, it may be under the **…** menu.
2. In the left sidebar, under **Code, planning, and automation**, click **Pages**.
3. Under **Build and deployment** → **Source**, choose **Deploy from a branch**.
4. Under **Branch**, pick **main** in the first dropdown and **/ (root)** in the second. Then click **Save**.
5. Wait 1 to 3 minutes, then refresh the page. A box at the top will say **"Your site is live at https://USERNAME.github.io/freshtrack/"**. Click **Visit site**.

You can watch the progress in the **Actions** tab. A green check means the site is published.

**Updating the app later:** edit or upload a file in the repo (or `git push`). GitHub Pages republishes automatically within a couple of minutes. If your phone still shows the old version, pull down to refresh.

---

## Part 6: Test it on your phone

1. On your phone, open your site address, for example `https://USERNAME.github.io/freshtrack/`.
   - Tip: email or text the link to yourself so you don't have to type it.
2. **Try the demo first:** tap **Test with Sample Receipt**, review the list, then tap **Add items**. You should see color-coded items, with the ones that expire soonest at the top.
3. **Scan a real receipt:**
   - Tap **Scan Receipt** → **Take a photo**.
   - If your phone asks for camera permission, tap **Allow**.
   - Lay the receipt flat in good light, fill the screen with it, and take the photo.
   - The first scan downloads the text reader (about 10 MB), so use Wi-Fi if you can. Later scans are faster.
   - Check the list, untick anything that isn't food, and tap **Add items**.
4. **Edit an item:** tap it. You can rename it, change the date, tap **Mark as frozen**, or **Delete** it. After deleting, tap **Undo** in the message at the bottom if you made a mistake.
5. **Check that it saves:** close the browser and open the link again. Your items should still be there.

### Add it to your home screen (so it works like an app)

- **iPhone (Safari):** tap the **Share** button (the square with an up arrow), scroll down, tap **Add to Home Screen**, then **Add**.
- **Android (Chrome):** tap the **⋮** menu, then **Add to Home screen** or **Install app**.

FreshTrack now has its own icon and opens full screen.

> **Good to know:** your list is saved in that specific browser on that phone. If you clear your browser data, or open the app in a different browser or on another device, the list will start empty. On iPhone, the home-screen app and Safari keep **separate** lists.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| GitHub Pages shows **404** | Make sure `index.html` is at the top level of the repo, not inside another `freshtrack` folder. Check that Pages is set to **main** / **(root)**. Wait 2 to 3 minutes and refresh. |
| The page has no styling or the buttons don't work | A folder probably didn't upload. Make sure the repo has `css/styles.css` and all five files in `js/`. Folder and file names must be lowercase and spelled exactly as shown. |
| The scan gets stuck at "Loading the text reader" | The phone needs internet for the first scan. Try Wi-Fi, then try again. |
| The scan finds nothing or gets items wrong | Retake the photo flat, in bright even light, with no shadows, and as close as you can while still fitting the item lines. Faded thermal receipts are hard for any scanner. You can always fix names or use **+ Add Item**. |
| The camera doesn't open | Use **Choose from photos** instead, or check your browser's camera permission in your phone's Settings. |
| An item gets the wrong food or date | Tap it to fix it. To fix it permanently, add the abbreviation to `ABBREVIATIONS` in `js/receiptParser.js`. |

---

## Ideas for version 2

**Most useful next steps**
1. **Expiration reminders:** a morning notification such as "Spinach and chicken expire tomorrow." On the web, this needs a service worker and push notifications, and on iPhone the app must be installed to the home screen. A simpler first step is a daily summary banner when you open the app.
2. **"Use it up" recipe ideas:** suggest recipes that use the red and yellow items, for example with the free [TheMealDB](https://www.themealdb.com/api.php) API, which can search recipes by ingredient.
3. **AI item recognition:** send the receipt text (not the photo) to an AI model such as OpenAI, Anthropic Claude, or Google Gemini to expand abbreviations more accurately and handle store brands. This needs an API key, so add a tiny backend (for example a free Cloudflare Worker) to keep the key secret. Never put a key in front-end code on GitHub.
4. **Sync across devices:** sign-in and cloud storage with Firebase or Supabase (both have free tiers) so your family shares one list.

**Nice upgrades**
5. **Barcode scanning** for items bought without a receipt, using the free [Open Food Facts](https://world.openfoodfacts.org/data) database.
6. **Works offline:** a service worker that caches the app and the OCR files.
7. **Waste and savings tracker:** mark items as "eaten" or "tossed" and see money saved each month, using the prices already on the receipt.
8. **Shopping list:** one tap to re-add something you used up.
9. **Opened vs. unopened:** many foods (milk, salsa, deli meat) get a shorter date once opened. Add an "Opened" button that resets the countdown.
10. **Auto-crop and straighten** the receipt photo before reading it, using OpenCV.js, for better scans of crumpled receipts.
11. **Spanish and other languages** for the interface, plus Tesseract language packs.
