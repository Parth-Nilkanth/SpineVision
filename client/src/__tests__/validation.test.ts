import { describe, it, expect, vi, beforeEach } from 'vitest';
import { validateImageFile } from '../lib/image';

describe('validateImageFile', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects unsupported file formats', async () => {
    const textFile = new File(['hello'], 'document.txt', { type: 'text/plain' });
    const result = await validateImageFile(textFile);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.message).toContain('Only PNG, JPG, and WEBP images are supported');
    }
  });

  it('rejects files larger than 10 MB', async () => {
    const largeBlob = new Uint8Array(11 * 1024 * 1024);
    const largeFile = new File([largeBlob], 'huge.png', { type: 'image/png' });
    const result = await validateImageFile(largeFile);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.message).toContain('exceeds the maximum allowed limit of 10 MB');
    }
  });

  it('rejects images smaller than 128x128 px', async () => {
    // Mock createImageBitmap returning 64x64
    // @ts-ignore
    globalThis.createImageBitmap = vi.fn().mockResolvedValue({
      width: 64,
      height: 64,
      close: vi.fn(),
    });

    const smallFile = new File(['test'], 'tiny.png', { type: 'image/png' });
    const result = await validateImageFile(smallFile);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.message).toContain('below the minimum required resolution of 128×128 px');
    }
  });

  it('accepts valid images of appropriate format, size and resolution', async () => {
    // Mock createImageBitmap returning 512x512
    // @ts-ignore
    globalThis.createImageBitmap = vi.fn().mockResolvedValue({
      width: 512,
      height: 512,
      close: vi.fn(),
    });

    const validFile = new File(['test-content'], 'valid_mri.png', { type: 'image/png' });
    const result = await validateImageFile(validFile);
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.width).toBe(512);
      expect(result.height).toBe(512);
    }
  });
});
