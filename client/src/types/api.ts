import { z } from 'zod';

export const ClassMetricSchema = z.object({
  id: z.number().int().min(1).max(6),
  name: z.string(),
  area_px: z.number().nonnegative(),
  area_pct: z.number().nonnegative(),
  mean_confidence: z.number().min(0).max(1),
});

export type ClassMetric = z.infer<typeof ClassMetricSchema>;

export const SegmentationResponseSchema = z.object({
  model_version: z.string(),
  inference_ms: z.number().nonnegative(),
  image_size: z.tuple([z.number().positive(), z.number().positive()]),
  mask_png_base64: z.string().min(1),
  confidence_png_base64: z.string().optional(),
  classes: z.array(ClassMetricSchema),
});

export type SegmentationResponse = z.infer<typeof SegmentationResponseSchema>;

export type ErrorKind =
  | 'validation'
  | 'network'
  | 'server'
  | 'timeout'
  | 'empty-mask'
  | 'cancelled';

export interface AppError {
  kind: ErrorKind;
  message: string;
  statusCode?: number;
  details?: string;
}

export interface SelectedFileMetadata {
  file: File;
  previewUrl: string;
  name: string;
  sizeBytes: number;
  width: number;
  height: number;
}
