import React from 'react';
import type { SelectedFileMetadata } from '@/types/api';
import { useElapsedTimer } from '@/hooks/useElapsedTimer';
import { Button } from '@/components/ui/button';
import { OrientationMarkers } from '@/components/viewer/OrientationMarkers';
import { Loader2, X } from 'lucide-react';

interface ProcessingStateProps {
  metadata: SelectedFileMetadata;
  onCancel: () => void;
}

export const ProcessingState: React.FC<ProcessingStateProps> = ({
  metadata,
  onCancel,
}) => {
  const { formattedElapsed } = useElapsedTimer(true);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 py-4">
      {/* Main Image Panel with scan-line sweep & centered glass card */}
      <div className="relative overflow-hidden rounded-viewer border border-border bg-[#080808] shadow-2xl">
        <div className="relative flex aspect-square sm:aspect-[4/3] max-h-[540px] w-full items-center justify-center p-4">
          {/* Dimmed Preview Image */}
          <img
            src={metadata.previewUrl}
            alt="Processing Lumbar MRI Slice"
            className="h-full w-full object-contain opacity-40 filter grayscale select-none transition-opacity"
          />

          {/* Orientation Markers */}
          <OrientationMarkers className="opacity-50" />

          {/* Looping scan-line sweep */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute inset-x-0 h-2 bg-gradient-to-b from-transparent via-accent to-transparent opacity-75 shadow-[0_0_15px_#00dbe9] animate-scan-line" />
          </div>

          {/* Centered Glass Card */}
          <div className="relative z-30 flex flex-col items-center justify-center rounded-2xl border border-border bg-card/85 p-6 sm:p-8 text-center shadow-2xl backdrop-blur-md max-w-xs sm:max-w-sm">
            <div className="relative mb-4 flex h-14 w-14 items-center justify-center">
              <span className="absolute inset-0 rounded-full border-2 border-accent/20 animate-ping" />
              <Loader2 className="h-10 w-10 animate-spin text-accent" />
            </div>

            <h3 className="text-lg font-medium text-foreground tracking-tight">
              Segmenting…
            </h3>

            {/* Real elapsed time counter */}
            <div className="mt-1 font-mono text-2xl font-bold tracking-tight text-accent">
              {formattedElapsed}
            </div>

            <p className="mt-1 text-xs text-foreground-secondary">
              Running U-Net inference
            </p>

            {/* Cancel Button */}
            <div className="mt-6 w-full pt-4 border-t border-border/80">
              <Button
                variant="ghost"
                size="sm"
                onClick={onCancel}
                className="w-full text-xs text-foreground-muted hover:text-foreground gap-1.5"
              >
                <X className="h-3.5 w-3.5" />
                <span>Cancel segmentation</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
