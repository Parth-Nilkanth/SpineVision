import { describe, it, expect, beforeAll } from 'vitest';
import { recolorMask, getClassAtPixel } from '../lib/mask';
import { CLASS_BY_ID } from '../config/classes';

// Mock ImageData for Node test environment if not defined globally
beforeAll(() => {
  if (typeof globalThis.ImageData === 'undefined') {
    class MockImageData {
      width: number;
      height: number;
      data: Uint8ClampedArray;
      constructor(width: number, height: number) {
        this.width = width;
        this.height = height;
        this.data = new Uint8ClampedArray(width * height * 4);
      }
    }
    // @ts-ignore
    globalThis.ImageData = MockImageData;
  }
});

describe('mask recoloring and pixel queries', () => {
  it('correctly retrieves class ID at specific coordinates', () => {
    const width = 4;
    const height = 4;
    const raw = new Uint8ClampedArray(width * height * 4);

    // Set pixel at (2, 1) to class 4 (vertebrae)
    const idx = (1 * width + 2) * 4;
    raw[idx] = 4;

    expect(getClassAtPixel(raw, width, height, 2, 1)).toBe(4);
    expect(getClassAtPixel(raw, width, height, 0, 0)).toBe(0);
  });

  it('recolors visible classes with Wong palette colors and alpha', () => {
    const width = 2;
    const height = 1;
    const raw = new Uint8ClampedArray(width * height * 4);

    // Pixel 0 = background (0)
    raw[0] = 0;
    // Pixel 1 = vertebrae (4)
    raw[4] = 4;

    const visible = new Set([4]);
    const opacity = 0.55;
    const result = recolorMask(raw, width, height, visible, opacity);

    // Pixel 0 should remain transparent
    expect(result.data[0]).toBe(0);
    expect(result.data[1]).toBe(0);
    expect(result.data[2]).toBe(0);
    expect(result.data[3]).toBe(0);

    // Pixel 1 should have Vertebrae color: [86, 180, 233] and alpha ~140 (0.55 * 255)
    const vertColor = CLASS_BY_ID.get(4)!;
    expect(result.data[4]).toBe(vertColor.rgb[0]);
    expect(result.data[5]).toBe(vertColor.rgb[1]);
    expect(result.data[6]).toBe(vertColor.rgb[2]);
    expect(result.data[7]).toBe(Math.round(0.55 * 255));
  });

  it('hides unchecked classes completely', () => {
    const width = 1;
    const height = 1;
    const raw = new Uint8ClampedArray(4);
    raw[0] = 5; // IVD

    // When 5 is NOT in visible set
    const visible = new Set([1, 2, 3, 4]);
    const result = recolorMask(raw, width, height, visible, 1.0);

    expect(result.data[0]).toBe(0);
    expect(result.data[1]).toBe(0);
    expect(result.data[2]).toBe(0);
    expect(result.data[3]).toBe(0);
  });
});
