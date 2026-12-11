# FreshTrack

**Eat what expires first.** FreshTrack is a free, mobile-friendly web app. Take a photo of a grocery receipt, and it reads the items, figures out what each food is, and shows an estimated expiration date for each one, sorted so the food that goes bad soonest is at the top.

It runs entirely in your web browser. You don't need a server, an account, an API key, or any paid service.

## Features

- **Scan a receipt** with your phone camera, or pick a photo you already took.
- **Photo cleanup before reading:** the app shrinks the photo and turns it into high-contrast black and white so the text reader is faster and more accurate.
- **Free text reading (OCR)** in the browser using [Tesseract.js](https://tesseract.projectnaptha.com/).
- **Receipt cleanup:** turns `GV 2% MLK GAL` into `2% Milk`, and skips tax, totals, payment lines, store headers, phone numbers, dates, bags, and household items.
- **180 built-in foods** with typical shelf life for the fridge, pantry, and freezer, based on [USDA FoodKeeper](https://www.foodsafety.gov/keep-food-safe/foodkeeper-app) guidance.
- **Color-coded list** sorted by soonest expiration:
  - **Red:** expires within 2 days
  - **Yellow:** 3 to 5 days
  - **Green:** 6 days or more
- **Review screen** so you can untick mistakes before items are added.
- **Edit any item:** rename it, change the date, move it between fridge, pantry, and freezer, mark it as frozen, or delete it (with Undo).
- **+ Add Item** for manual entry, with suggestions as you type.
- **Test with Sample Receipt** loads a messy demo receipt so you can try the app without a photo.
- **Saves automatically** in your browser (localStorage).
- **Installable (PWA):** add it to your phone's home screen and it opens like a real app.

## Folder structure

```
freshtrack/
├── index.html            ← the page (open this)
├── manifest.json         ← lets phones install the app
├── README.md             ← this file
├── SETUP_GUIDE.md        ← beginner steps for GitHub + GitHub Pages
├── css/
│   └── styles.css        ← colors, layout, and look
├── icons/
│   ├── icon.svg          ← app icon
│   ├── icon-192.png      ← home-screen icon (small)
│   └── icon-512.png      ← home-screen icon (large)
└── js/
    ├── foodData.js       ← the food list and shelf-life days
    ├── receiptParser.js  ← cleans up receipt text and matches foods
    ├── imageProcessing.js← resizes and sharpens the photo
    ├── sampleReceipt.js  ← the demo receipt text
    └── app.js            ← screens, buttons, and saving
```

## How to run it

**Easiest way:** put it on GitHub Pages (free). See **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** for step-by-step instructions written for beginners.

**On your computer:** double-click `index.html` to open it in Chrome, Edge, Safari, or Firefox. You need an internet connection the first time you scan, because the text reader (about 10 MB) is downloaded from a free public CDN. The sample receipt and manual entry work without it.

## How it works

1. **Photo cleanup** (`js/imageProcessing.js`): the photo is resized so its longest side is 1800 pixels or less, converted to grayscale, contrast-stretched, and then put through an "adaptive threshold." Each pixel is compared with its neighborhood, which removes shadows and leaves black text on white.
2. **Reading text** (`js/app.js`): Tesseract.js reads the cleaned image in "single column" mode, which suits receipts.
3. **Understanding the text** (`js/receiptParser.js`): every line is checked against a skip list (TOTAL, TAX, VISA, BAG, SOAP, and so on). Prices, barcodes, and weights are removed, and abbreviations are expanded (`CHKN BRST` becomes `chicken breast`). The result is matched to the food list.
4. **Expiration dates** (`js/foodData.js`): the matched food's typical days for its storage place are added to today's date.

## Customizing

- **Add a food or change its shelf life:** open `js/foodData.js` and copy any line. The format is:
  `["Name", "Category", "keyword|other keyword", fridgeDays, pantryDays, freezerDays, "defaultStorage"]`
  Use `0` when a storage place isn't recommended.
- **Teach it a new receipt abbreviation:** open `js/receiptParser.js` and add to `ABBREVIATIONS`, for example `mlk: "milk"`.
- **Skip another non-food item:** add a word to `SKIP_PATTERNS` in the same file.
- **Change colors:** edit the variables at the top of `css/styles.css`.

## Privacy

Photos are processed on your device. Nothing is uploaded to a server. Your list is stored only in the browser on the device you use, so it won't automatically appear on another phone or computer.

## Disclaimer

Dates are estimates based on general USDA FoodKeeper guidance and assume proper storage. Always check the package date and look at, smell, and use your judgment before eating food.
