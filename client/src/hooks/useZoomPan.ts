import { useState, useCallback, useRef } from 'react';

export interface TransformState {
  scale: number;
  x: number;
  y: number;
}

export const MIN_ZOOM = 0.5;
export const MAX_ZOOM = 8.0;
export const DEFAULT_TRANSFORM: TransformState = { scale: 1, x: 0, y: 0 };

export function useZoomPan(containerRef?: React.RefObject<HTMLElement>) {
  const [transform, setTransform] = useState<TransformState>(DEFAULT_TRANSFORM);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ mouseX: number; mouseY: number; startX: number; startY: number } | null>(null);

  const resetZoom = useCallback(() => {
    setTransform(DEFAULT_TRANSFORM);
  }, []);

  const zoomIn = useCallback(() => {
    setTransform((prev) => ({
      ...prev,
      scale: Math.min(MAX_ZOOM, parseFloat((prev.scale * 1.25).toFixed(2))),
    }));
  }, []);

  const zoomOut = useCallback(() => {
    setTransform((prev) => ({
      ...prev,
      scale: Math.max(MIN_ZOOM, parseFloat((prev.scale / 1.25).toFixed(2))),
    }));
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 1.15 : 0.85;

    setTransform((prev) => {
      const newScale = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, prev.scale * delta));
      return {
        ...prev,
        scale: parseFloat(newScale.toFixed(2)),
      };
    });
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return; // Left click only
    setIsDragging(true);
    dragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      startX: transform.x,
      startY: transform.y,
    };
  }, [transform.x, transform.y]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.mouseX;
    const dy = e.clientY - dragStartRef.current.mouseY;

    setTransform((prev) => ({
      ...prev,
      x: dragStartRef.current!.startX + dx,
      y: dragStartRef.current!.startY + dy,
    }));
  }, [isDragging]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    dragStartRef.current = null;
  }, []);

  const handleDoubleClick = useCallback(() => {
    resetZoom();
  }, [resetZoom]);

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef?.current || document.documentElement;
    if (!document.fullscreenElement) {
      try {
        await el.requestFullscreen();
      } catch {
        // Fullscreen request rejected or unsupported
      }
    } else {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    }
  }, [containerRef]);

  return {
    transform,
    isDragging,
    zoomIn,
    zoomOut,
    resetZoom,
    handleWheel,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleDoubleClick,
    toggleFullscreen,
    formattedZoom: `${transform.scale.toFixed(1)}×`,
  };
}
