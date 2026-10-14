export interface AnatomicalClass {
  id: number;
  key: string;
  label: string;
  hex: string;
  rgb: [number, number, number];
}

/**
 * Colorblind-safe palette (Wong palette adapted for medical spine segmentation).
 * ID 0 is reserved for background (unsegmented) and is transparent.
 * Defined once here and reused by legend, overlay renderer, result bars, and exports.
 */
export const ANATOMICAL_CLASSES: AnatomicalClass[] = [
  {
    id: 1,
    key: 'anterior',
    label: 'Anterior',
    hex: '#F0E442',
    rgb: [240, 228, 66],
  },
  {
    id: 2,
    key: 'posteriorA',
    label: 'Posterior A',
    hex: '#009E73',
    rgb: [0, 158, 115],
  },
  {
    id: 3,
    key: 'posteriorB',
    label: 'Posterior B',
    hex: '#D55E00',
    rgb: [213, 94, 0],
  },
  {
    id: 4,
    key: 'vertebrae',
    label: 'Vertebrae',
    hex: '#56B4E9',
    rgb: [86, 180, 233],
  },
  {
    id: 5,
    key: 'ivd',
    label: 'IVD',
    hex: '#E69F00',
    rgb: [230, 159, 0],
  },
  {
    id: 6,
    key: 'sacrum',
    label: 'Sacrum',
    hex: '#CC79A7',
    rgb: [204, 121, 167],
  },
];

export const CLASS_BY_ID = new Map<number, AnatomicalClass>(
  ANATOMICAL_CLASSES.map((c) => [c.id, c])
);

export const CLASS_BY_KEY = new Map<string, AnatomicalClass>(
  ANATOMICAL_CLASSES.map((c) => [c.key, c])
);
