import {
  ALLOWED_IMAGE_TYPES,
  MAX_FILE_SIZE_BYTES,
  MIN_IMAGE_DIMENSION,
} from '@/config/constants';
import { formatBytes } from './format';

export interface ValidationSuccess {
  valid: true;
  width: number;
  height: number;
}

export interface ValidationFailure {
  valid: false;
  message: string;
}

export type ValidationResult = ValidationSuccess | ValidationFailure;

/**
 * Validates file type, size, and dimensions via createImageBitmap.
 * Never alerts; returns clean typed validation results with exact limits.
 */
export async function validateImageFile(file: File): Promise<ValidationResult> {
  // 1. File type check
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      message: `Invalid file format "${file.type || 'unknown'}". Only PNG, JPG, and WEBP images are supported.`,
    };
  }

  // 2. File size check
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      message: `File size (${formatBytes(file.size)}) exceeds the maximum allowed limit of ${formatBytes(MAX_FILE_SIZE_BYTES)}.`,
    };
  }

  // 3. Image dimension check via createImageBitmap
  try {
    let width = 0;
    let height = 0;

    if (typeof createImageBitmap === 'function') {
      const bitmap = await createImageBitmap(file);
      width = bitmap.width;
      height = bitmap.height;
      bitmap.close();
    } else {
      // Fallback for environments where createImageBitmap might not be mocked
      await new Promise<void>((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
          width = img.naturalWidth;
          height = img.naturalHeight;
          URL.revokeObjectURL(url);
          resolve();
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error('Failed to load image'));
        };
        img.src = url;
      });
    }

    if (width < MIN_IMAGE_DIMENSION || height < MIN_IMAGE_DIMENSION) {
      return {
        valid: false,
        message: `Image dimensions (${width}×${height} px) are below the minimum required resolution of ${MIN_IMAGE_DIMENSION}×${MIN_IMAGE_DIMENSION} px.`,
      };
    }

    return {
      valid: true,
      width,
      height,
    };
  } catch {
    return {
      valid: false,
      message: 'Failed to read image dimensions. Please verify the image file is not corrupted.',
    };
  }
}
