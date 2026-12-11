/*
 * FreshTrack image pre-processing
 * ------------------------------------------------------------
 * Phone photos are huge (12+ megapixels), often tilted toward the light,
 * and full of shadows. OCR works faster and better on a smaller,
 * high-contrast black-and-white image, so before reading the text we:
 *
 *   1. Resize the photo so its longest side is at most 1800 pixels.
 *   2. Convert it to grayscale.
 *   3. Stretch the contrast (darkest -> black, lightest -> white).
 *   4. Apply an "adaptive threshold": each pixel is compared with the
 *      average brightness of its neighborhood, which removes shadows
 *      and uneven lighting, leaving crisp black text on white.
 */
(function () {
  const MAX_SIDE = 1800;
  const MIN_WIDTH = 900;

  function loadImage(file) {
    return new Promise(function (resolve, reject) {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = function () { resolve({ img: img, url: url }); };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error("That file couldn't be opened as a picture. Try a JPG or PNG photo."));
      };
      img.src = url;
    });
  }

  /**
   * Returns a <canvas> containing the cleaned-up black-and-white image.
   */
  async function preprocess(file) {
    const loaded = await loadImage(file);
    const img = loaded.img;

    // 1. Resize (browsers automatically rotate phone photos the right way up)
    let w = img.naturalWidth;
    let h = img.naturalHeight;
    let scale = Math.min(1, MAX_SIDE / Math.max(w, h));
    if (w * scale < MIN_WIDTH) scale = Math.min(MIN_WIDTH / w, 2.5); // enlarge tiny images
    w = Math.round(w * scale);
    h = Math.round(h * scale);

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, w, h);
    URL.revokeObjectURL(loaded.url);

    const imageData = ctx.getImageData(0, 0, w, h);
    const px = imageData.data;
    const size = w * h;
    const gray = new Uint8ClampedArray(size);

    // 2. Grayscale + find brightness range
    let min = 255, max = 0;
    for (let i = 0, j = 0; i < size; i++, j += 4) {
      const g = (px[j] * 0.299 + px[j + 1] * 0.587 + px[j + 2] * 0.114) | 0;
      gray[i] = g;
      if (g < min) min = g;
      if (g > max) max = g;
    }

    // 3. Contrast stretch
    const range = Math.max(1, max - min);
    for (let i = 0; i < size; i++) gray[i] = ((gray[i] - min) * 255) / range;

    // 4. Adaptive threshold using an "integral image" (fast neighborhood sums)
    const integral = new Float64Array((w + 1) * (h + 1));
    for (let y = 1; y <= h; y++) {
      let rowSum = 0;
      for (let x = 1; x <= w; x++) {
        rowSum += gray[(y - 1) * w + (x - 1)];
        integral[y * (w + 1) + x] = integral[(y - 1) * (w + 1) + x] + rowSum;
      }
    }
    const radius = Math.max(8, Math.round(w / 40)); // neighborhood size
    const sensitivity = 0.12;                        // how much darker than surroundings = "ink"
    for (let y = 0; y < h; y++) {
      const y1 = Math.max(0, y - radius), y2 = Math.min(h - 1, y + radius);
      for (let x = 0; x < w; x++) {
        const x1 = Math.max(0, x - radius), x2 = Math.min(w - 1, x + radius);
        const count = (x2 - x1 + 1) * (y2 - y1 + 1);
        const sum = integral[(y2 + 1) * (w + 1) + (x2 + 1)] - integral[y1 * (w + 1) + (x2 + 1)]
                  - integral[(y2 + 1) * (w + 1) + x1] + integral[y1 * (w + 1) + x1];
        const value = gray[y * w + x] * count < sum * (1 - sensitivity) ? 0 : 255;
        const j = (y * w + x) * 4;
        px[j] = px[j + 1] = px[j + 2] = value;
        px[j + 3] = 255;
      }
    }
    ctx.putImageData(imageData, 0, 0);
    return canvas;
  }

  window.FreshTrackImage = { preprocess: preprocess };
})();
