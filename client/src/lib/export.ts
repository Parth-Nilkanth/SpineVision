import type { SegmentationResponse } from '@/types/api';
import { sanitizeFilename } from './format';

/**
 * Triggers a browser download of a Blob or URL.
 */
export function triggerFileDownload(url: string, filename: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Generates and triggers download of the segmented overlay canvas as PNG.
 */
export function downloadCanvasAsPng(
  canvas: HTMLCanvasElement,
  baseFilename: string,
  suffix = 'overlay'
): void {
  const cleanBase = sanitizeFilename(baseFilename.replace(/\.[^/.]+$/, ''));
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `${cleanBase}_${suffix}_${timestamp}.png`;

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    triggerFileDownload(url, filename);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
}

/**
 * Generates and triggers download of the mask as PNG.
 */
export function downloadMaskPng(
  maskCanvas: HTMLCanvasElement,
  baseFilename: string
): void {
  downloadCanvasAsPng(maskCanvas, baseFilename, 'mask');
}

/**
 * Exports complete segmentation results as JSON.
 */
export function downloadResultsJson(
  response: SegmentationResponse,
  originalFilename: string
): void {
  const cleanBase = sanitizeFilename(originalFilename.replace(/\.[^/.]+$/, ''));
  const timestamp = new Date().toISOString();
  const filename = `${cleanBase}_results_${timestamp.replace(/[:.]/g, '-')}.json`;

  const payload = {
    source_image: originalFilename,
    exported_at: timestamp,
    disclaimer:
      'Research and educational prototype. Not a medical device. Not for diagnosis or clinical decisions.',
    results: response,
  };

  const jsonString = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  triggerFileDownload(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
