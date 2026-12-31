import test from 'node:test';
import assert from 'node:assert/strict';
import {
  colorDistance,
  sampleBorderColor,
  computeRemovedAlphaMask,
  applyAlphaMaskToImageData,
} from './backgroundRemoval';

function makeSolidCanvas(w: number, h: number, r: number, g: number, b: number): Uint8ClampedArray {
  const arr = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    arr[i * 4] = r;
    arr[i * 4 + 1] = g;
    arr[i * 4 + 2] = b;
    arr[i * 4 + 3] = 255;
  }
  return arr;
}

test('colorDistance is 0 for identical colors and large for opposites', () => {
  assert.equal(colorDistance(120, 140, 160, 120, 140, 160), 0);
  assert.ok(colorDistance(0, 0, 0, 255, 255, 255) > 99);
});

test('sampleBorderColor detects dominant border color', () => {
  const data = makeSolidCanvas(10, 10, 180, 220, 250);
  // Put a red object in the center
  for (let y = 3; y <= 6; y++) {
    for (let x = 3; x <= 6; x++) {
      const idx = (y * 10 + x) * 4;
      data[idx] = 220;
      data[idx + 1] = 40;
      data[idx + 2] = 40;
    }
  }
  const sampled = sampleBorderColor(data, 10, 10);
  assert.deepEqual(sampled, { r: 180, g: 220, b: 250 });
});

test('edge flood-fill removes border background while preserving interior matching island', () => {
  const w = 10;
  const h = 10;
  const data = makeSolidCanvas(w, h, 255, 255, 255);
  // Draw a dark frame from 2..7 enclosing a white center 4..5
  for (let y = 2; y <= 7; y++) {
    for (let x = 2; x <= 7; x++) {
      const isBorder = x === 2 || x === 7 || y === 2 || y === 7;
      if (isBorder) {
        const idx = (y * w + x) * 4;
        data[idx] = 20;
        data[idx + 1] = 20;
        data[idx + 2] = 20;
      }
    }
  }

  const edgeRes = computeRemovedAlphaMask(data, w, h, {
    mode: 'edge',
    targetColor: null,
    tolerance: 15,
    feather: 5,
    smoothEdges: false,
    extraSeeds: [],
  });

  // Outer corner removed
  assert.equal(edgeRes.alphaMask[0], 0);
  // Dark frame kept
  assert.equal(edgeRes.alphaMask[2 * w + 2], 255);
  // Interior white island protected by edge flood-fill
  assert.equal(edgeRes.alphaMask[4 * w + 4], 255);

  // Global mode removes interior white island too
  const globalRes = computeRemovedAlphaMask(data, w, h, {
    mode: 'global',
    targetColor: { r: 255, g: 255, b: 255 },
    tolerance: 15,
    feather: 5,
    smoothEdges: false,
    extraSeeds: [],
  });
  assert.equal(globalRes.alphaMask[4 * w + 4], 0);
});

test('applyAlphaMaskToImageData respects brush override', () => {
  const data = makeSolidCanvas(2, 1, 100, 150, 200);
  const mask = new Uint8Array([0, 255]);
  const brush = new Float32Array([255, 0]);
  const out = applyAlphaMaskToImageData(data, mask, brush);
  assert.equal(out[3], 255);
  assert.equal(out[7], 0);
});
