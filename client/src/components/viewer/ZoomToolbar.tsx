import React from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Maximize, Eye } from 'lucide-react';
import { Tooltip } from '@/components/ui/tooltip';

interface ZoomToolbarProps {
  zoomLabel: string;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onToggleFullscreen: () => void;
  isFlashingOriginal?: boolean;
  onFlashOriginalStart?: () => void;
  onFlashOriginalEnd?: () => void;
}

export const ZoomToolbar: React.FC<ZoomToolbarProps> = ({
  zoomLabel,
  onZoomIn,
  onZoomOut,
  onReset,
  onToggleFullscreen,
  isFlashingOriginal,
  onFlashOriginalStart,
  onFlashOriginalEnd,
}) => {
  return (
    <div
      role="toolbar"
      aria-label="Viewer transformation controls"
      className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-card/80 p-1 shadow-lg backdrop-blur-md select-none"
    >
      <Tooltip content="Zoom Out (-)">
        <button
          type="button"
          onClick={onZoomOut}
          aria-label="Zoom out"
          className="flex h-7 w-7 items-center justify-center rounded-full text-foreground-secondary hover:bg-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent transition-colors"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
      </Tooltip>

      <span className="px-2 font-mono text-xs font-semibold text-accent min-w-[42px] text-center">
        {zoomLabel}
      </span>

      <Tooltip content="Zoom In (+)">
        <button
          type="button"
          onClick={onZoomIn}
          aria-label="Zoom in"
          className="flex h-7 w-7 items-center justify-center rounded-full text-foreground-secondary hover:bg-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent transition-colors"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
      </Tooltip>

      <div className="h-4 w-px bg-border/60 mx-0.5" />

      <Tooltip content="Reset View (Double-click)">
        <button
          type="button"
          onClick={onReset}
          aria-label="Reset zoom and position"
          className="flex h-7 w-7 items-center justify-center rounded-full text-foreground-secondary hover:bg-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </Tooltip>

      <Tooltip content="Toggle Fullscreen">
        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label="Toggle fullscreen"
          className="flex h-7 w-7 items-center justify-center rounded-full text-foreground-secondary hover:bg-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent transition-colors"
        >
          <Maximize className="h-3.5 w-3.5" />
        </button>
      </Tooltip>

      {onFlashOriginalStart && onFlashOriginalEnd && (
        <>
          <div className="h-4 w-px bg-border/60 mx-0.5" />
          <Tooltip content="Hold 'B' key or press to peek original image">
            <button
              type="button"
              onMouseDown={onFlashOriginalStart}
              onMouseUp={onFlashOriginalEnd}
              onTouchStart={onFlashOriginalStart}
              onTouchEnd={onFlashOriginalEnd}
              aria-label="Hold to preview original"
              className={`flex items-center gap-1 px-2.5 h-7 rounded-full text-xs font-mono transition-colors ${
                isFlashingOriginal
                  ? 'bg-accent text-black font-semibold'
                  : 'text-foreground-secondary hover:bg-subtle hover:text-foreground'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Peek B</span>
            </button>
          </Tooltip>
        </>
      )}
    </div>
  );
};
