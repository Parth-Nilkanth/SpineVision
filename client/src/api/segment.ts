import {
  SegmentationResponseSchema,
  type SegmentationResponse,
  type AppError,
} from '@/types/api';
import { INFERENCE_TIMEOUT_MS } from '@/config/constants';
import { createMockSegmentationResponse } from './mockSegment';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000';
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

/**
 * Executes anatomical segmentation against FastAPI backend or mock generator.
 * Single source of truth for segmentation API call.
 * Enforces 30s timeout and AbortSignal support.
 */
export async function requestSegmentation(
  file: File,
  signal?: AbortSignal
): Promise<SegmentationResponse> {
  // If mock mode is active, simulate ~1.8s realistic latency and return synthetic result
  if (USE_MOCK) {
    return new Promise((resolve, reject) => {
      let aborted = false;

      let timer: ReturnType<typeof setTimeout> | null = null;

      const abortHandler = () => {
        aborted = true;
        if (timer) clearTimeout(timer);
        reject({
          kind: 'cancelled',
          message: 'Inference cancelled by user.',
        } as AppError);
      };

      if (signal?.aborted) {
        abortHandler();
        return;
      }

      signal?.addEventListener('abort', abortHandler, { once: true });

      timer = setTimeout(async () => {
        signal?.removeEventListener('abort', abortHandler);
        if (aborted) return;
        try {
          const mockData = await createMockSegmentationResponse();
          resolve(mockData);
        } catch (err) {
          reject({
            kind: 'server',
            message: 'Failed to generate mock segmentation.',
            details: String(err),
          } as AppError);
        }
      }, 1800);
    });
  }

  // Real backend call
  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, INFERENCE_TIMEOUT_MS);

  // Link external signal if present
  if (signal) {
    signal.addEventListener(
      'abort',
      () => {
        controller.abort();
      },
      { once: true }
    );
  }

  const formData = new FormData();
  formData.append('file', file);

  try {
    const res = await fetch(`${API_BASE_URL}/segment`, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      let errorBody = '';
      try {
        errorBody = await res.text();
      } catch {
        errorBody = res.statusText;
      }

      const err: AppError = {
        kind: 'server',
        message: "The server couldn't process this image.",
        statusCode: res.status,
        details: errorBody || `HTTP ${res.status}: ${res.statusText}`,
      };
      throw err;
    }

    const json = await res.json();
    const parsed = SegmentationResponseSchema.safeParse(json);

    if (!parsed.success) {
      const err: AppError = {
        kind: 'server',
        message: 'The server returned an unrecognized segmentation format.',
        details: parsed.error.issues.map((i) => i.message).join('; '),
      };
      throw err;
    }

    return parsed.data;
  } catch (error: unknown) {
    clearTimeout(timeoutId);

    // Check if error is already an AppError
    if (
      typeof error === 'object' &&
      error !== null &&
      'kind' in error &&
      typeof (error as AppError).kind === 'string'
    ) {
      throw error;
    }

    if (signal?.aborted && !timedOut) {
      const err: AppError = {
        kind: 'cancelled',
        message: 'Inference cancelled by user.',
      };
      throw err;
    }

    if (timedOut) {
      const err: AppError = {
        kind: 'timeout',
        message: 'Segmentation took too long.',
      };
      throw err;
    }

    // Network error
    const err: AppError = {
      kind: 'network',
      message: "Can't reach the server. Check that the backend is running.",
      details: error instanceof Error ? error.message : String(error),
    };
    throw err;
  }
}
