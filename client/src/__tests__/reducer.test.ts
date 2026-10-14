import { describe, it, expect } from 'vitest';
import {
  segmentationReducer,
  initialState,
  type SegmentationState,
} from '../hooks/useSegmentation';
import type { SelectedFileMetadata, SegmentationResponse, AppError } from '../types/api';

describe('segmentationReducer state machine', () => {
  const dummyFile = new File(['dummy'], 'sample.png', { type: 'image/png' });
  const mockMetadata: SelectedFileMetadata = {
    file: dummyFile,
    previewUrl: 'blob:mock-url',
    name: 'sample.png',
    sizeBytes: 1024,
    width: 256,
    height: 256,
  };

  const mockResponse: SegmentationResponse = {
    model_version: 'unet-res18-lss-v1.0.4',
    inference_ms: 1820,
    image_size: [256, 256],
    mask_png_base64: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    classes: [
      { id: 4, name: 'vertebrae', area_px: 500, area_pct: 12.5, mean_confidence: 0.94 },
    ],
  };

  it('starts in idle step', () => {
    expect(initialState.step).toBe('idle');
    expect(initialState.fileMetadata).toBeNull();
    expect(initialState.response).toBeNull();
    expect(initialState.error).toBeNull();
  });

  it('transitions idle -> fileSelected on SELECT_FILE', () => {
    const nextState = segmentationReducer(initialState, {
      type: 'SELECT_FILE',
      payload: mockMetadata,
    });

    expect(nextState.step).toBe('fileSelected');
    expect(nextState.fileMetadata).toEqual(mockMetadata);
    expect(nextState.response).toBeNull();
    expect(nextState.error).toBeNull();
  });

  it('transitions fileSelected -> processing on START_PROCESSING', () => {
    const state: SegmentationState = {
      ...initialState,
      step: 'fileSelected',
      fileMetadata: mockMetadata,
    };

    const nextState = segmentationReducer(state, { type: 'START_PROCESSING' });
    expect(nextState.step).toBe('processing');
    expect(nextState.fileMetadata).toEqual(mockMetadata);
  });

  it('transitions processing -> success on SET_SUCCESS', () => {
    const state: SegmentationState = {
      ...initialState,
      step: 'processing',
      fileMetadata: mockMetadata,
    };

    const nextState = segmentationReducer(state, {
      type: 'SET_SUCCESS',
      payload: mockResponse,
    });

    expect(nextState.step).toBe('success');
    expect(nextState.response).toEqual(mockResponse);
    expect(nextState.error).toBeNull();
  });

  it('transitions processing -> error on SET_ERROR', () => {
    const state: SegmentationState = {
      ...initialState,
      step: 'processing',
      fileMetadata: mockMetadata,
    };

    const errorPayload: AppError = {
      kind: 'server',
      message: 'Server failed',
      statusCode: 500,
    };

    const nextState = segmentationReducer(state, {
      type: 'SET_ERROR',
      payload: errorPayload,
    });

    expect(nextState.step).toBe('error');
    expect(nextState.error).toEqual(errorPayload);
  });

  it('silently returns to fileSelected on CANCEL without error', () => {
    const state: SegmentationState = {
      ...initialState,
      step: 'processing',
      fileMetadata: mockMetadata,
    };

    const nextState = segmentationReducer(state, { type: 'CANCEL' });
    expect(nextState.step).toBe('fileSelected');
    expect(nextState.error).toBeNull();
  });

  it('silently returns to fileSelected on cancelled SET_ERROR', () => {
    const state: SegmentationState = {
      ...initialState,
      step: 'processing',
      fileMetadata: mockMetadata,
    };

    const nextState = segmentationReducer(state, {
      type: 'SET_ERROR',
      payload: { kind: 'cancelled', message: 'Cancelled' },
    });

    expect(nextState.step).toBe('fileSelected');
    expect(nextState.error).toBeNull();
  });

  it('transitions error -> fileSelected on TRY_AGAIN if file is present', () => {
    const state: SegmentationState = {
      ...initialState,
      step: 'error',
      fileMetadata: mockMetadata,
      error: { kind: 'timeout', message: 'Timed out' },
    };

    const nextState = segmentationReducer(state, { type: 'TRY_AGAIN' });
    expect(nextState.step).toBe('fileSelected');
    expect(nextState.error).toBeNull();
  });

  it('resets to idle on RESET', () => {
    const state: SegmentationState = {
      step: 'success',
      fileMetadata: mockMetadata,
      response: mockResponse,
      error: null,
    };

    const nextState = segmentationReducer(state, { type: 'RESET' });
    expect(nextState).toEqual(initialState);
  });
});
