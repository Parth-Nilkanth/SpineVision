import { describe, it, expect } from 'vitest';
import { formatBytes, formatMs, formatPct, sanitizeFilename } from '../lib/format';

describe('format utilities', () => {
  describe('formatBytes', () => {
    it('formats 0 bytes', () => {
      expect(formatBytes(0)).toBe('0 B');
    });

    it('formats kilobytes correctly', () => {
      expect(formatBytes(1024)).toBe('1 KB');
      expect(formatBytes(2048)).toBe('2 KB');
    });

    it('formats megabytes correctly', () => {
      expect(formatBytes(1024 * 1024)).toBe('1 MB');
      expect(formatBytes(5.4 * 1024 * 1024)).toBe('5.4 MB');
    });
  });

  describe('formatMs', () => {
    it('formats milliseconds under 1000', () => {
      expect(formatMs(450)).toBe('450 ms');
      expect(formatMs(999)).toBe('999 ms');
    });

    it('formats values over 1000 into seconds', () => {
      expect(formatMs(1820)).toBe('1.82 s');
      expect(formatMs(2500)).toBe('2.50 s');
    });
  });

  describe('formatPct', () => {
    it('formats 0..1 ratio into percentage', () => {
      expect(formatPct(0.925)).toBe('92.5%');
      expect(formatPct(0.7)).toBe('70.0%');
      expect(formatPct(1.0)).toBe('100.0%');
    });

    it('formats 0..100 number if passed as whole percentage', () => {
      expect(formatPct(15.42)).toBe('15.4%');
    });
  });

  describe('sanitizeFilename', () => {
    it('cleans special characters from filenames', () => {
      expect(sanitizeFilename('my image (1).png')).toBe('my_image__1__png');
      expect(sanitizeFilename('slice#2/T2.dcm')).toBe('slice_2_T2_dcm');
    });
  });
});
