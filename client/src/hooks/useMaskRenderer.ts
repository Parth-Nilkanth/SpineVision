import { useState, useEffect, useRef, useCallback } from 'react';
import type { SegmentationResponse } from '@/types/api';
import {
  decodeIndexedMask,
  recolorMask,
  recolorConfidenceMap,
  getClassAtPixel,
  base64ToBlob,
  type DecodedMask,
} from '@/lib/mask';
import { CLASS_BY_ID } from '@/config/classes';

interface MaskRendererProps {
  response: SegmentationResponse | null;
  visibleClassIds: Set<number>;
  opacity: number;
  showConfidenceHeatmap: boolean;
}

export function useMaskRenderer({
  response,
  visibleClassIds,
  opacity,
  showConfidenceHeatmap,
}: MaskRendererProps) {
  const [decodedMask, setDecodedMask] = useState<DecodedMask | null>(null);
  const [decodedConfidence, setDecodedConfidence] = useState<Uint8ClampedArray | null>(null);
  const [isDecoding, setIsDecoding] = useState(false);
  const [decodingError, setDecodingError] = useState<string | null>(null);

  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // 1. Decode indexed mask whenever response changes
  useEffect(() => {
    if (!response) {
      setDecodedMask(null);
      setDecodedConfidence(null);
      return;
    }

    let isMounted = true;
    setIsDecoding(true);
    setDecodingError(null);

    async function decodeAll() {
      try {
        const mask = await decodeIndexedMask(response!.mask_png_base64);
        if (!isMounted) return;

        setDecodedMask(mask);

        // Decode optional confidence map
        if (response?.confidence_png_base64) {
          try {
            const confBlob = base64ToBlob(response.confidence_png_base64, 'image/png');
            let imgSource: ImageBitmap | HTMLImageElement;
            if (typeof createImageBitmap === 'function') {
              imgSource = await createImageBitmap(confBlob);
            } else {
              const img = new Image();
              const url = URL.createObjectURL(confBlob);
              await new Promise<void>((res) => {
                img.onload = () => {
                  URL.revokeObjectURL(url);
                  res();
                };
                img.src = url;
              });
              imgSource = img;
            }

            const canvas = document.createElement('canvas');
            canvas.width = mask.width;
            canvas.height = mask.height;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(imgSource, 0, 0);
              const data = ctx.getImageData(0, 0, mask.width, mask.height).data;
              if (isMounted) {
                setDecodedConfidence(data);
              }
            }
            if ('close' in imgSource && typeof imgSource.close === 'function') {
              imgSource.close();
            }
          } catch {
            // confidence map decoding failed; degrade gracefully
          }
        }
      } catch (err) {
        if (isMounted) {
          setDecodingError(err instanceof Error ? err.message : 'Failed to decode mask');
        }
      } finally {
        if (isMounted) {
          setIsDecoding(false);
        }
      }
    }

    decodeAll();

    return () => {
      isMounted = false;
    };
  }, [response]);

  // 2. Render recolored mask / heatmap onto maskCanvasRef
  useEffect(() => {
    if (!decodedMask || !maskCanvasRef.current) return;

    const canvas = maskCanvasRef.current;
    canvas.width = decodedMask.width;
    canvas.height = decodedMask.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, decodedMask.width, decodedMask.height);

    if (showConfidenceHeatmap && decodedConfidence) {
      const heatImageData = recolorConfidenceMap(
        decodedConfidence,
        decodedMask.width,
        decodedMask.height,
        opacity
      );
      ctx.putImageData(heatImageData, 0, 0);
    } else {
      const recolored = recolorMask(
        decodedMask.rawPixelData,
        decodedMask.width,
        decodedMask.height,
        visibleClassIds,
        opacity
      );
      ctx.putImageData(recolored, 0, 0);
    }
  }, [decodedMask, decodedConfidence, visibleClassIds, opacity, showConfidenceHeatmap]);

  // 3. Pixel query helper
  const getAnatomyAtPixel = useCallback(
    (x: number, y: number) => {
      if (!decodedMask) return null;
      const classId = getClassAtPixel(
        decodedMask.rawPixelData,
        decodedMask.width,
        decodedMask.height,
        x,
        y
      );
      if (classId === 0 || !visibleClassIds.has(classId)) return null;
      return CLASS_BY_ID.get(classId) || null;
    },
    [decodedMask, visibleClassIds]
  );

  return {
    maskCanvasRef,
    decodedMask,
    isDecoding,
    decodingError,
    hasConfidenceMap: Boolean(response?.confidence_png_base64),
    getAnatomyAtPixel,
  };
}
