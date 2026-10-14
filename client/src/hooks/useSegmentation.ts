import { useReducer, useRef, useCallback, useEffect } from 'react';
import type {
  SegmentationResponse,
  AppError,
  SelectedFileMetadata,
} from '@/types/api';
import { requestSegmentation } from '@/api/segment';
import { validateImageFile } from '@/lib/image';

export type SegmentationStep =
  | 'idle'
  | 'fileSelected'
  | 'processing'
  | 'success'
  | 'error';

export interface SegmentationState {
  step: SegmentationStep;
  fileMetadata: SelectedFileMetadata | null;
  response: SegmentationResponse | null;
  error: AppError | null;
}

export type SegmentationAction =
  | { type: 'SELECT_FILE'; payload: SelectedFileMetadata }
  | { type: 'START_PROCESSING' }
  | { type: 'SET_SUCCESS'; payload: SegmentationResponse }
  | { type: 'SET_ERROR'; payload: AppError }
  | { type: 'CANCEL' }
  | { type: 'TRY_AGAIN' }
  | { type: 'RESET' };

export const initialState: SegmentationState = {
  step: 'idle',
  fileMetadata: null,
  response: null,
  error: null,
};

/**
 * Pure state reducer for the segmentation state machine.
 * Exported for Vitest unit testing.
 */
export function segmentationReducer(
  state: SegmentationState,
  action: SegmentationAction
): SegmentationState {
  switch (action.type) {
    case 'SELECT_FILE':
      return {
        step: 'fileSelected',
        fileMetadata: action.payload,
        response: null,
        error: null,
      };

    case 'START_PROCESSING':
      return {
        ...state,
        step: 'processing',
        error: null,
      };

    case 'SET_SUCCESS':
      return {
        ...state,
        step: 'success',
        response: action.payload,
        error: null,
      };

    case 'SET_ERROR':
      if (action.payload.kind === 'cancelled') {
        // Cancelled -> silent return to fileSelected, no error shown
        return {
          ...state,
          step: state.fileMetadata ? 'fileSelected' : 'idle',
          error: null,
        };
      }
      return {
        ...state,
        step: 'error',
        error: action.payload,
      };

    case 'CANCEL':
      return {
        ...state,
        step: state.fileMetadata ? 'fileSelected' : 'idle',
        error: null,
      };

    case 'TRY_AGAIN':
      if (state.fileMetadata) {
        return {
          ...state,
          step: 'fileSelected',
          error: null,
        };
      }
      return {
        ...initialState,
      };

    case 'RESET':
      return {
        ...initialState,
      };

    default:
      return state;
  }
}

export function useSegmentation() {
  const [state, dispatch] = useReducer(segmentationReducer, initialState);
  const abortControllerRef = useRef<AbortController | null>(null);
  const activeUrlRef = useRef<string | null>(null);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      if (activeUrlRef.current) {
        URL.revokeObjectURL(activeUrlRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const handleSelectFile = useCallback(async (file: File) => {
    const validation = await validateImageFile(file);

    if (!validation.valid) {
      dispatch({
        type: 'SET_ERROR',
        payload: {
          kind: 'validation',
          message: validation.message,
        },
      });
      return;
    }

    // Revoke previous URL if any
    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current);
    }

    const previewUrl = URL.createObjectURL(file);
    activeUrlRef.current = previewUrl;

    dispatch({
      type: 'SELECT_FILE',
      payload: {
        file,
        previewUrl,
        name: file.name,
        sizeBytes: file.size,
        width: validation.width,
        height: validation.height,
      },
    });
  }, []);

  const handleRun = useCallback(async () => {
    if (!state.fileMetadata?.file) return;

    abortControllerRef.current = new AbortController();
    dispatch({ type: 'START_PROCESSING' });

    try {
      const response = await requestSegmentation(
        state.fileMetadata.file,
        abortControllerRef.current.signal
      );

      // Check if mask contains any structures (empty mask check)
      const hasStructures =
        response.classes.length > 0 &&
        response.classes.some((c) => c.area_px > 0);

      if (!hasStructures) {
        dispatch({
          type: 'SET_ERROR',
          payload: {
            kind: 'empty-mask',
            message:
              'No structures found. Make sure this is a sagittal lumbar spine MRI.',
          },
        });
        return;
      }

      dispatch({ type: 'SET_SUCCESS', payload: response });
    } catch (err: unknown) {
      const appErr = err as AppError;
      dispatch({
        type: 'SET_ERROR',
        payload: appErr.kind
          ? appErr
          : {
              kind: 'server',
              message: "The server couldn't process this image.",
              details: String(err),
            },
      });
    } finally {
      abortControllerRef.current = null;
    }
  }, [state.fileMetadata]);

  const handleCancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    dispatch({ type: 'CANCEL' });
  }, []);

  const handleTryAgain = useCallback(() => {
    dispatch({ type: 'TRY_AGAIN' });
  }, []);

  const handleReset = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current);
      activeUrlRef.current = null;
    }
    dispatch({ type: 'RESET' });
  }, []);

  return {
    state,
    selectFile: handleSelectFile,
    runSegmentation: handleRun,
    cancelSegmentation: handleCancel,
    tryAgain: handleTryAgain,
    reset: handleReset,
  };
}
