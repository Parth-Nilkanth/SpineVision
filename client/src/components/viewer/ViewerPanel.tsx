import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { SelectedFileMetadata } from '@/types/api';
import type { AnatomicalClass } from '@/config/classes';
import { ViewModeToggle, type ViewMode } from './ViewModeToggle';
import { ZoomToolbar } from './ZoomToolbar';
import { ImageCanvas } from './ImageCanvas';
import { MaskTooltip } from './MaskTooltip';
import { useZoomPan } from '@/hooks/useZoomPan';

interface ViewerPanelProps {
  metadata: SelectedFileMetadata;
  maskCanvas: HTMLCanvasElement | null;
  getAnatomyAtPixel: (x: number, y: number) => AnatomicalClass | null;
  compositeRef: React.RefObject<HTMLCanvasElement>;
}

export const ViewerPanel: React.FC<ViewerPanelProps> = ({
  metadata,
  maskCanvas,
  getAnatomyAtPixel,
  compositeRef,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('side-by-side');
  const [isBKeyPressed, setIsBKeyPressed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Synced Zoom & Pan hook
  const {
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
    formattedZoom,
  } = useZoomPan(containerRef);

  // Tooltip hover state
  const [tooltipState, setTooltipState] = useState<{
    visible: boolean;
    x: number;
    y: number;
    anatomy: AnatomicalClass | null;
  }>({
    visible: false,
    x: 0,
    y: 0,
    anatomy: null,
  });

  // 'B' key listener to flash original image
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'b' || e.key === 'B') && !e.repeat) {
        setIsBKeyPressed(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'b' || e.key === 'B') {
        setIsBKeyPressed(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const handleHoverPixel = useCallback(
    (pixelX: number, pixelY: number, screenX: number, screenY: number) => {
      const anatomy = getAnatomyAtPixel(pixelX, pixelY);
      if (anatomy) {
        setTooltipState({
          visible: true,
          x: screenX,
          y: screenY,
          anatomy,
        });
      } else {
        setTooltipState((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      }
    },
    [getAnatomyAtPixel]
  );

  const handleLeavePixel = useCallback(() => {
    setTooltipState((prev) => (prev.visible ? { ...prev, visible: false } : prev));
  }, []);

  // Compute overlay visibility taking 'B' key into account
  const isOverlayActive = !isBKeyPressed && (viewMode === 'side-by-side' || viewMode === 'overlay');

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col h-full w-full rounded-viewer border border-border bg-card/60 shadow-xl overflow-hidden"
    >
      {/* Top Bar: View Mode Switcher */}
      <div className="flex items-center justify-between border-b border-border bg-surface/80 px-4 py-2.5 z-30">
        <div className="flex items-center gap-2">
          <ViewModeToggle mode={viewMode} onChange={setViewMode} />
          {isBKeyPressed && (
            <span className="animate-pulse rounded bg-accent/20 px-2 py-0.5 text-[10px] font-mono text-accent">
              PEEKING ORIGINAL
            </span>
          )}
        </div>

        <div className="hidden sm:flex items-center gap-2 font-mono text-xs text-foreground-muted">
          <span>{metadata.width}×{metadata.height} px</span>
        </div>
      </div>

      {/* Main Visual Display Area */}
      <div className="relative flex-1 min-h-[460px] md:min-h-[560px] w-full p-2">
        {viewMode === 'side-by-side' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 h-full w-full">
            {/* Left: Original Raw MRI */}
            <ImageCanvas
              label="ORIGINAL"
              imageUrl={metadata.previewUrl}
              maskCanvas={null}
              showOverlay={false}
              transform={transform}
              isDragging={isDragging}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onWheel={handleWheel}
              onDoubleClick={handleDoubleClick}
            />

            {/* Right: Segmented Overlay MRI (Synced) */}
            <ImageCanvas
              label="SEGMENTED"
              imageUrl={metadata.previewUrl}
              maskCanvas={maskCanvas}
              showOverlay={isOverlayActive}
              transform={transform}
              isDragging={isDragging}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onWheel={handleWheel}
              onDoubleClick={handleDoubleClick}
              onHoverPixel={handleHoverPixel}
              onLeavePixel={handleLeavePixel}
              compositeRef={compositeRef}
            />
          </div>
        ) : (
          <div className="h-full w-full">
            <ImageCanvas
              label={viewMode === 'overlay' ? 'OVERLAY' : 'ORIGINAL'}
              imageUrl={metadata.previewUrl}
              maskCanvas={maskCanvas}
              showOverlay={viewMode === 'overlay' && isOverlayActive}
              transform={transform}
              isDragging={isDragging}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onWheel={handleWheel}
              onDoubleClick={handleDoubleClick}
              onHoverPixel={handleHoverPixel}
              onLeavePixel={handleLeavePixel}
              compositeRef={compositeRef}
            />
          </div>
        )}

        {/* Floating Mini-Toolbar */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30">
          <ZoomToolbar
            zoomLabel={formattedZoom}
            onZoomIn={zoomIn}
            onZoomOut={zoomOut}
            onReset={resetZoom}
            onToggleFullscreen={toggleFullscreen}
            isFlashingOriginal={isBKeyPressed}
            onFlashOriginalStart={() => setIsBKeyPressed(true)}
            onFlashOriginalEnd={() => setIsBKeyPressed(false)}
          />
        </div>
      </div>

      {/* Hover Tooltip */}
      <MaskTooltip
        x={tooltipState.x}
        y={tooltipState.y}
        anatomy={tooltipState.anatomy}
        visible={tooltipState.visible}
      />
    </div>
  );
};
