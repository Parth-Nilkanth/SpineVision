/**
 * Perceptual colormap lookup table (Viridis-inspired, 256 entries).
 * Monotonically increasing luminance, colorblind-friendly.
 * Input: 0-255 confidence index -> Output: [r, g, b]
 */

// Key knots of the Viridis colormap: [position 0..1, r, g, b]
const VIRIDIS_KNOTS: [number, number, number, number][] = [
  [0.0, 68, 1, 84],     // Deep purple
  [0.25, 59, 82, 139],  // Blue
  [0.5, 33, 145, 140],  // Teal / Cyan-green
  [0.75, 94, 201, 98],  // Light green
  [1.0, 253, 231, 37],  // Bright yellow
];

function interpolateColor(t: number): [number, number, number] {
  const clamped = Math.max(0, Math.min(1, t));
  for (let i = 0; i < VIRIDIS_KNOTS.length - 1; i++) {
    const [p0, r0, g0, b0] = VIRIDIS_KNOTS[i];
    const [p1, r1, g1, b1] = VIRIDIS_KNOTS[i + 1];
    if (clamped >= p0 && clamped <= p1) {
      const factor = (clamped - p0) / (p1 - p0);
      return [
        Math.round(r0 + factor * (r1 - r0)),
        Math.round(g0 + factor * (g1 - g0)),
        Math.round(b0 + factor * (b1 - b0)),
      ];
    }
  }
  const last = VIRIDIS_KNOTS[VIRIDIS_KNOTS.length - 1];
  return [last[1], last[2], last[3]];
}

// Precomputed 256-entry RGB lookup table
export const VIRIDIS_LUT: Uint8ClampedArray = new Uint8ClampedArray(256 * 3);

for (let i = 0; i < 256; i++) {
  const [r, g, b] = interpolateColor(i / 255);
  VIRIDIS_LUT[i * 3] = r;
  VIRIDIS_LUT[i * 3 + 1] = g;
  VIRIDIS_LUT[i * 3 + 2] = b;
}

export function getConfidenceColor(val: number): [number, number, number] {
  const idx = Math.max(0, Math.min(255, Math.round(val)));
  return [
    VIRIDIS_LUT[idx * 3],
    VIRIDIS_LUT[idx * 3 + 1],
    VIRIDIS_LUT[idx * 3 + 2],
  ];
}
