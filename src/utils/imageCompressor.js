/**
 * Lightning-Fast Client-Side Image Compressor (< 40KB in 1 Click)
 * Uses smart single-pass dimension estimation + binary canvas quality tuning.
 */

export async function compressImageToTarget(file, options = {}) {
  const {
    targetKB = 40,
    format = 'image/webp', // 'image/webp' or 'image/jpeg'
  } = options;

  const targetBytes = (targetKB - 0.5) * 1024; // ~39.5 KB safe target threshold
  const origName = file.name;

  // 1. Read file into HTMLImageElement
  const img = await loadImageFromFile(file);
  const origWidth = img.naturalWidth || img.width;
  const origHeight = img.naturalHeight || img.height;
  const origSize = file.size;

  // 2. Ultra-Fast Dimension Estimation:
  // Calculate optimal pixel target so 1st canvas render is almost always < 40KB
  const origPixels = origWidth * origHeight;
  // Estimated bytes per pixel for quality WebP/JPEG under 40KB ~ 0.15 - 0.22 bpp
  const estimatedMaxPixels = Math.min(origPixels, Math.floor(targetBytes / 0.16));
  
  let scale = Math.sqrt(estimatedMaxPixels / origPixels);
  if (scale > 1.0) scale = 1.0;
  
  let curW = Math.max(20, Math.round(origWidth * scale));
  let curH = Math.max(20, Math.round(origHeight * scale));

  // 3. Render Canvas
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  canvas.width = curW;
  canvas.height = curH;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (format === 'image/jpeg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, curW, curH);
  }
  ctx.drawImage(img, 0, 0, curW, curH);

  // 4. Binary Search for Quality (Fast 4 iterations)
  let lowQ = 0.05;
  let highQ = 0.92;
  let bestBlob = null;
  let bestQ = 0.85;

  for (let iter = 0; iter < 5; iter++) {
    const q = (lowQ + highQ) / 2;
    const blob = await canvasToBlob(canvas, format, q);

    if (blob.size <= targetBytes) {
      bestBlob = blob;
      bestQ = q;
      lowQ = q; // Try higher quality
    } else {
      highQ = q; // Lower quality
    }
  }

  // 5. Fallback dimension scale-down if image is complex
  if (!bestBlob || bestBlob.size > targetBytes) {
    while (curW > 50 && (!bestBlob || bestBlob.size > targetBytes)) {
      curW = Math.round(curW * 0.85);
      curH = Math.round(curH * 0.85);
      canvas.width = curW;
      canvas.height = curH;
      ctx.clearRect(0, 0, curW, curH);
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, curW, curH);
      }
      ctx.drawImage(img, 0, 0, curW, curH);
      bestQ = 0.7;
      bestBlob = await canvasToBlob(canvas, format, bestQ);
    }
  }

  const compressedUrl = URL.createObjectURL(bestBlob);
  const extension = format === 'image/webp' ? 'webp' : 'jpg';
  const cleanName = origName.substring(0, origName.lastIndexOf('.')) || origName;
  const newName = `${cleanName}_under${targetKB}KB.${extension}`;

  return {
    id: Math.random().toString(36).substring(2, 9),
    originalName: origName,
    newName,
    originalSize: origSize,
    compressedSize: bestBlob.size,
    originalWidth: origWidth,
    originalHeight: origHeight,
    compressedWidth: curW,
    compressedHeight: curH,
    originalUrl: URL.createObjectURL(file),
    compressedUrl,
    blob: bestBlob,
    format: format === 'image/webp' ? 'WEBP' : 'JPG',
    qualityUsed: Math.round(bestQ * 100),
    savingsPercent: Math.max(0, Math.round(((origSize - bestBlob.size) / origSize) * 100)),
    timestamp: Date.now()
  };
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(err);
      img.src = e.target.result;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

export function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
