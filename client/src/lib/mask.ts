import { CLASS_BY_ID } from '@/config/classes';
import { VIRIDIS_LUT } from './colormap';

/**
 * Converts a base64 string (with or without data URI prefix) into a Blob.
 */
export function base64ToBlob(base64: string, mimeType = 'image/png'): Blob {
  const cleanBase64 = base64.includes(',') ? base64.split(',')[1] : base64;
  const binaryString = atob(cleanBase64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

export interface DecodedMask {
  width: number;
  height: number;
  rawPixelData: Uint8ClampedArray;
  hasAnyStructures: boolean;
  detectedClassIds: Set<number>;
}

/**
 * Decodes an indexed PNG base64 string into raw class ID pixel values.
 * Uses colorSpaceConversion: 'none' and premultiplyAlpha: 'none' to prevent browser color shifts.
 */
export async function decodeIndexedMask(maskBase64: string): Promise<DecodedMask> {
  const blob = base64ToBlob(maskBase64, 'image/png');

  let imageSource: ImageBitmap | HTMLImageElement;
  let width = 0;
  let height = 0;

  if (typeof createImageBitmap === 'function') {
    imageSource = await createImageBitmap(blob, {
      colorSpaceConversion: 'none',
      premultiplyAlpha: 'none',
    });
    width = imageSource.width;
    height = imageSource.height;
  } else {
    // Fallback for non-browser / mock test environments
    const img = new Image();
    const url = URL.createObjectURL(blob);
    await new Promise<void>((resolve, reject) => {
      img.onload = () => {
        width = img.naturalWidth;
        height = img.naturalHeight;
        URL.revokeObjectURL(url);
        resolve();
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load mask image'));
      };
      img.src = url;
    });
    imageSource = img;
  }

  // Draw to offscreen canvas
  const canvas =
    typeof OffscreenCanvas !== 'undefined'
      ? new OffscreenCanvas(width, height)
      : document.createElement('canvas');

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d', { willReadFrequently: true }) as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D;

  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context for mask decoding.');
  }

  ctx.drawImage(imageSource, 0, 0);
  const imageData = ctx.getImageData(0, 0, width, height);

  if ('close' in imageSource && typeof imageSource.close === 'function') {
    imageSource.close();
  }

  // Verify structures and detected classes
  const rawPixelData = imageData.data;
  let hasAnyStructures = false;
  const detectedClassIds = new Set<number>();

  for (let i = 0; i < rawPixelData.length; i += 4) {
    const classId = rawPixelData[i]; // pixel value in R channel represents class id (0-6)
    if (classId > 0 && classId <= 6) {
      hasAnyStructures = true;
      detectedClassIds.add(classId);
    }
  }

  return {
    width,
    height,
    rawPixelData,
    hasAnyStructures,
    detectedClassIds,
  };
}

/**
 * Builds an RGBA ImageData overlay with client-side recoloring.
 * Instantaneous, no network overhead.
 */
export function recolorMask(
  rawPixelData: Uint8ClampedArray,
  width: number,
  height: number,
  visibleClassIds: Set<number>,
  opacity: number
): ImageData {
  const result = new ImageData(width, height);
  const outData = result.data;
  const alphaVal = Math.round(Math.max(0, Math.min(1, opacity)) * 255);

  for (let i = 0; i < rawPixelData.length; i += 4) {
    const classId = rawPixelData[i];

    if (classId > 0 && visibleClassIds.has(classId)) {
      const cls = CLASS_BY_ID.get(classId);
      if (cls) {
        outData[i] = cls.rgb[0];
        outData[i + 1] = cls.rgb[1];
        outData[i + 2] = cls.rgb[2];
        outData[i + 3] = alphaVal;
      }
    } else {
      outData[i] = 0;
      outData[i + 1] = 0;
      outData[i + 2] = 0;
      outData[i + 3] = 0;
    }
  }

  return result;
}

/**
 * Decodes and renders an 8-bit confidence map (0-255) using the Viridis colormap.
 */
export function recolorConfidenceMap(
  rawPixelData: Uint8ClampedArray,
  width: number,
  height: number,
  opacity: number
): ImageData {
  const result = new ImageData(width, height);
  const outData = result.data;
  const alphaVal = Math.round(Math.max(0, Math.min(1, opacity)) * 255);

  for (let i = 0; i < rawPixelData.length; i += 4) {
    const confVal = rawPixelData[i]; // 0-255

    if (confVal > 0) {
      const lutIdx = confVal * 3;
      outData[i] = VIRIDIS_LUT[lutIdx];
      outData[i + 1] = VIRIDIS_LUT[lutIdx + 1];
      outData[i + 2] = VIRIDIS_LUT[lutIdx + 2];
      outData[i + 3] = alphaVal;
    } else {
      outData[i] = 0;
      outData[i + 1] = 0;
      outData[i + 2] = 0;
      outData[i + 3] = 0;
    }
  }

  return result;
}

/**
 * Looks up the class ID at the specified pixel coordinate (x, y) on the mask.
 */
export function getClassAtPixel(
  rawPixelData: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number
): number {
  const clampedX = Math.floor(Math.max(0, Math.min(width - 1, x)));
  const clampedY = Math.floor(Math.max(0, Math.min(height - 1, y)));
  const index = (clampedY * width + clampedX) * 4;
  return rawPixelData[index] || 0;
}
