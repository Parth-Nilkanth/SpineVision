export const LOW_CONFIDENCE_THRESHOLD = 0.70;

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MIN_IMAGE_DIMENSION = 128; // 128x128 px
export const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

export const INFERENCE_TIMEOUT_MS = 30000; // 30 seconds

export const POSITIONING_STATEMENT =
  'AI-assisted anatomical segmentation and visualization for research and education.';

export const DISCLAIMER_TEXT =
  'Research and educational prototype. Not a medical device. Not for diagnosis or clinical decisions. Outputs must be reviewed by a qualified professional.';

export const DATASET_CREDIT = 'AISSLab LSS-MRI';
export const APP_VERSION = 'v0.1.0-alpha';

export const ORIENTATION_LABELS = {
  superior: 'S',
  inferior: 'I',
  anterior: 'A',
  posterior: 'P',
} as const;
