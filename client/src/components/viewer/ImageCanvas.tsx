import React, { useRef, useEffect, useState, useCallback } from 'react';
import type { TransformState } from '@/hooks/useZoomPan';
import { OrientationMarkers } from './OrientationMarkers';
import { cn } from '@/lib/utils';

interface ImageCanvasProps {
  label?: string;
  imageUrl: string;
  maskCanvas: HTMLCanvasElement | null;
  showOverlay: boolean;
  transform: TransformState;
  isDragging: boolean;
  onMouseDown: (e: React.MouseEvent) => void;
  onMouseMove: (e: React.MouseEvent) => void;
  onMouseUp: () => void;
  onWheel: (e: React.WheelEvent) => void;
  onDoubleClick: () => void;
  onHoverPixel?: (x: number, y: number, screenX: number, screenY: number) => void;
  onLeavePixel?: () => void;
  compositeRef?: React.RefObject<HTMLCanvasElement>;
}

export const ImageCanvas: React.FC<ImageCanvasProps> = ({
  label,
  imageUrl,
  maskCanvas,
  showOverlay,
  transform,
  isDragging,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  onWheel,
  onDoubleClick,
  onHoverPixel,
  onLeavePixel,
  compositeRef,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageElementRef = useRef<HTMLImageElement>(null);
  const internalCompositeRef = useRef<HTMLCanvasElement>(null);
  const targetComposite = compositeRef || internalCompositeRef;

  const [naturalDimensions, setNaturalDimensions] = useState<{ width: number; height: number }>({
    width: 256,
    height: 256,
  });

  // Track image natural dimensions
  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    setNaturalDimensions({
      width: img.naturalWidth || 256,
      height: img.naturalHeight || 256,
    });
  };

  // Sync composite export canvas whenever MRI or mask changes
  useEffect(() => {
    const canvas = targetComposite.current;
    const img = imageElementRef.current;
    if (!canvas || !img || !img.complete) return;

    canvas.width = naturalDimensions.width;
    canvas.height = naturalDimensions.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Draw MRI with smoothing
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    // Draw overlay if visible
    if (showOverlay && maskCanvas) {
      ctx.imageSmoothingEnabled = false; // crisp pixel edges for mask
      ctx.drawImage(maskCanvas, 0, 0, canvas.width, canvas.height);
    }
  }, [imageUrl, maskCanvas, showOverlay, naturalDimensions, targetComposite]);

  // Handle cursor hover over image coordinates
  const handlePointerMove = useCallback(
    (e: React.MouseEvent) => {
      onMouseMove(e);
      if (!onHoverPixel || !imageElementRef.current || !maskCanvas) return;

      const rect = imageElementRef.current.getBoundingClientRect();
      const clientX = e.clientX;
      const clientY = e.clientY;

      if (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      ) {
        // Map relative mouse position to mask dimensions
        const relX = (clientX - rect.left) / rect.width;
        const relY = (clientY - rect.top) / rect.height;
        const pixelX = Math.floor(relX * maskCanvas.width);
        const pixelY = Math.floor(relY * maskCanvas.height);

        onHoverPixel(pixelX, pixelY, clientX, clientY);
      } else {
        onLeavePixel?.();
      }
    },
    [onMouseMove, onHoverPixel, onLeavePixel, maskCanvas]
  );

  return (
    <div
      ref={containerRef}
      onMouseDown={onMouseDown}
      onMouseMove={handlePointerMove}
      onMouseUp={onMouseUp}
      onMouseLeave={() => {
        onMouseUp();
        onLeavePixel?.();
      }}
      onWheel={onWheel}
      onDoubleClick={onDoubleClick}
      className={cn(
        'relative flex h-full w-full items-center justify-center overflow-hidden rounded-viewer border border-border bg-[#050505] select-none',
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      )}
    >
      {/* Label Badge */}
      {label && (
        <div className="pointer-events-none absolute top-3 left-3 z-30 rounded bg-black/75 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm border border-white/10">
          {label}
        </div>
      )}

      {/* S / I / A / P Markers */}
      <OrientationMarkers />

      {/* Zoomed/panned container */}
      <div
        className="relative flex items-center justify-center transition-transform duration-75 ease-out will-change-transform"
        style={{
          transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
        }}
      >
        {/* Base MRI Image (smoothed) */}
        <img
          ref={imageElementRef}
          src={imageUrl}
          alt={label || 'Lumbar Spine MRI'}
          onLoad={handleImageLoad}
          className="max-h-[640px] max-w-full object-contain pointer-events-none"
          style={{ imageRendering: 'auto' }}
        />

        {/* Recolored Mask Canvas Overlay (pixelated for crisp edges) */}
        {showOverlay && maskCanvas && (
          <canvas
            ref={(canvas) => {
              if (!canvas) return;
              canvas.width = maskCanvas.width;
              canvas.height = maskCanvas.height;
              const ctx = canvas.getContext('2d');
              if (ctx) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(maskCanvas, 0, 0);
              }
            }}
            className="pointer-events-none absolute inset-0 h-full w-full"
            style={{ imageRendering: 'pixelated' }}
          />
        )}
      </div>

      {/* Hidden composite canvas used for PNG exports */}
      <canvas ref={internalCompositeRef} className="hidden" />
    </div>
  );
};
