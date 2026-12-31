// Client-side background removal engine using border sampling, BFS flood-fill,
// global color keying, soft feather ramps, and alpha edge smoothing.

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface SeedPoint {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
}

export type RemovalMode = 'edge' | 'global';

export interface RemovalOptions {
  mode: RemovalMode;
  targetColor: RgbColor | null; // null = auto-sample dominant border color
  tolerance: number; // 0..100
  feather: number; // 0..40 soft transition band width
  smoothEdges: boolean;
  extraSeeds: SeedPoint[]; // user-clicked interior holes (e.g. mug handle)
}

export function colorDistance(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  // Perceptually weighted Euclidean distance (redmean approximation), normalized to 0..100 scale
  const rMean = (r1 + r2) * 0.5;
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  const weighted = Math.sqrt(
    (2 + rMean / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rMean) / 256) * db * db
  );
  // Max theoretical value is ~764.83
  return (weighted / 764.83) * 100;
}

export function sampleBorderColor(data: Uint8ClampedArray, width: number, height: number): RgbColor {
  const buckets = new Map<string, { count: number; rSum: number; gSum: number; bSum: number }>();
  const stepX = Math.max(1, Math.floor(width / 80));
  const stepY = Math.max(1, Math.floor(height / 80));

  const addPixel = (x: number, y: number) => {
    const idx = (y * width + x) * 4;
    if (data[idx + 3] < 200) return;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const key = `${r >> 4}-${g >> 4}-${b >> 4}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.count++;
      existing.rSum += r;
      existing.gSum += g;
      existing.bSum += b;
    } else {
      buckets.set(key, { count: 1, rSum: r, gSum: g, bSum: b });
    }
  };

  for (let x = 0; x < width; x += stepX) {
    addPixel(x, 0);
    addPixel(x, height - 1);
  }
  for (let y = 0; y < height; y += stepY) {
    addPixel(0, y);
    addPixel(width - 1, y);
  }

  let best = { count: 0, rSum: 255, gSum: 255, bSum: 255 };
  for (const bucket of buckets.values()) {
    if (bucket.count > best.count) {
      best = bucket;
    }
  }

  if (best.count === 0) return { r: 255, g: 255, b: 255 };
  return {
    r: Math.round(best.rSum / best.count),
    g: Math.round(best.gSum / best.count),
    b: Math.round(best.bSum / best.count),
  };
}

export function computeRemovedAlphaMask(
  srcData: Uint8ClampedArray,
  width: number,
  height: number,
  options: RemovalOptions
): { alphaMask: Uint8Array; detectedColor: RgbColor; removedPercent: number } {
  const totalPixels = width * height;
  const detectedColor = options.targetColor ?? sampleBorderColor(srcData, width, height);
  const tol = Math.max(0, Math.min(100, options.tolerance));
  const soft = Math.max(0, Math.min(40, options.feather));
  const upperBound = tol + soft;

  const alphaMask = new Uint8Array(totalPixels);
  alphaMask.fill(255);

  const computeSoftAlpha = (dist: number): number => {
    if (dist <= tol) return 0;
    if (soft > 0 && dist < upperBound) {
      const t = (dist - tol) / soft;
      // Smoothstep curve for natural edge transition
      return Math.round(255 * (t * t * (3 - 2 * t)));
    }
    return 255;
  };

  if (options.mode === 'global') {
    for (let i = 0; i < totalPixels; i++) {
      const idx = i * 4;
      const dist = colorDistance(
        srcData[idx],
        srcData[idx + 1],
        srcData[idx + 2],
        detectedColor.r,
        detectedColor.g,
        detectedColor.b
      );
      alphaMask[i] = computeSoftAlpha(dist);
    }
  } else {
    // Edge BFS flood-fill + extra user seed points (protects matching colors inside subject)
    const visited = new Uint8Array(totalPixels);
    const queue = new Int32Array(totalPixels);
    let head = 0;
    let tail = 0;

    const tryEnqueue = (x: number, y: number, ref: RgbColor) => {
      if (x < 0 || x >= width || y < 0 || y >= height) return;
      const pos = y * width + x;
      if (visited[pos]) return;
      const idx = pos * 4;
      const dist = colorDistance(srcData[idx], srcData[idx + 1], srcData[idx + 2], ref.r, ref.g, ref.b);
      if (dist <= upperBound) {
        visited[pos] = 1;
        queue[tail++] = pos;
        alphaMask[pos] = computeSoftAlpha(dist);
      }
    };

    // Seed all four borders
    for (let x = 0; x < width; x++) {
      tryEnqueue(x, 0, detectedColor);
      tryEnqueue(x, height - 1, detectedColor);
    }
    for (let y = 0; y < height; y++) {
      tryEnqueue(0, y, detectedColor);
      tryEnqueue(width - 1, y, detectedColor);
    }

    // Main edge flood-fill against detected background color
    while (head < tail) {
      const pos = queue[head++];
      if (alphaMask[pos] >= 200) continue; // Don't expand deeply through nearly opaque feather pixels
      const x = pos % width;
      const y = (pos - x) / width;

      tryEnqueue(x - 1, y, detectedColor);
      tryEnqueue(x + 1, y, detectedColor);
      tryEnqueue(x, y - 1, detectedColor);
      tryEnqueue(x, y + 1, detectedColor);
    }

    // Process user-clicked enclosed hole seeds using each seed's local sampled color
    for (const seed of options.extraSeeds) {
      const sx = Math.max(0, Math.min(width - 1, Math.round(seed.x * (width - 1))));
      const sy = Math.max(0, Math.min(height - 1, Math.round(seed.y * (height - 1))));
      const sIdx = (sy * width + sx) * 4;
      const localColor: RgbColor = {
        r: srcData[sIdx],
        g: srcData[sIdx + 1],
        b: srcData[sIdx + 2],
      };

      const seedVisited = new Uint8Array(totalPixels);
      let sHead = 0;
      let sTail = 0;
      const seedPos = sy * width + sx;
      seedVisited[seedPos] = 1;
      queue[sTail++] = seedPos;
      alphaMask[seedPos] = 0;

      while (sHead < sTail) {
        const pos = queue[sHead++];
        const x = pos % width;
        const y = (pos - x) / width;
        const neighbors = [
          [x - 1, y],
          [x + 1, y],
          [x, y - 1],
          [x, y + 1],
        ];
        for (const [nx, ny] of neighbors) {
          if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
          const nPos = ny * width + nx;
          if (seedVisited[nPos]) continue;
          const nIdx = nPos * 4;
          const dist = colorDistance(
            srcData[nIdx],
            srcData[nIdx + 1],
            srcData[nIdx + 2],
            localColor.r,
            localColor.g,
            localColor.b
          );
          if (dist <= upperBound) {
            seedVisited[nPos] = 1;
            const nextAlpha = computeSoftAlpha(dist);
            if (nextAlpha < alphaMask[nPos]) {
              alphaMask[nPos] = nextAlpha;
            }
            if (nextAlpha < 200) {
              queue[sTail++] = nPos;
            }
          }
        }
      }
    }
  }

  let finalMask: Uint8Array<ArrayBuffer> = alphaMask;
  if (options.smoothEdges && width > 2 && height > 2) {
    finalMask = smoothBoundaryAlpha(alphaMask, width, height);
  }

  let removedCount = 0;
  for (let i = 0; i < totalPixels; i++) {
    if (finalMask[i] < 128) removedCount++;
  }

  return {
    alphaMask: finalMask,
    detectedColor,
    removedPercent: totalPixels > 0 ? Math.round((removedCount / totalPixels) * 100) : 0,
  };
}

function smoothBoundaryAlpha(mask: Uint8Array<ArrayBuffer>, width: number, height: number): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(mask);
  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    for (let x = 1; x < width - 1; x++) {
      const i = row + x;
      const c = mask[i];
      const n = mask[i - width];
      const s = mask[i + width];
      const w = mask[i - 1];
      const e = mask[i + 1];
      // Only smooth actual edge pixels where neighbors disagree
      if (c === n && c === s && c === w && c === e) continue;
      out[i] = Math.round((c * 2 + n + s + w + e) / 6);
    }
  }
  return out;
}

export function applyAlphaMaskToImageData(
  srcData: Uint8ClampedArray,
  alphaMask: Uint8Array,
  brushOverride: Float32Array | null // -1 = none, 0..255 = user painted alpha
): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(new ArrayBuffer(srcData.length));
  out.set(srcData);
  const totalPixels = alphaMask.length;
  for (let i = 0; i < totalPixels; i++) {
    const override = brushOverride ? brushOverride[i] : -1;
    const finalAlpha = override >= 0 ? override : alphaMask[i];
    const origAlpha = srcData[i * 4 + 3];
    out[i * 4 + 3] = Math.round((finalAlpha * origAlpha) / 255);
  }
  return out;
}
