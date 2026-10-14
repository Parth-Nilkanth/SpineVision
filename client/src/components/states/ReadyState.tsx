import React, { useRef } from 'react';
import type { SelectedFileMetadata } from '@/types/api';
import { formatBytes } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { OrientationMarkers } from '@/components/viewer/OrientationMarkers';
import { FileSummary } from '@/components/upload/FileSummary';
import { Play, RefreshCw, ShieldCheck } from 'lucide-react';

interface ReadyStateProps {
  metadata: SelectedFileMetadata;
  onRun: () => void;
  onReplace: (file: File) => void;
  onRemove: () => void;
}

export const ReadyState: React.FC<ReadyStateProps> = ({
  metadata,
  onRun,
  onReplace,
  onRemove,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onReplace(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 py-4">
      {/* Hidden file input for replace action */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Main Preview Card */}
      <div className="relative overflow-hidden rounded-viewer border border-border bg-[#080808] shadow-2xl">
        {/* Dark checkerboard pattern for medical viewer */}
        <div className="relative flex aspect-square sm:aspect-[4/3] max-h-[540px] w-full items-center justify-center p-4">
          <img
            src={metadata.previewUrl}
            alt="Selected Lumbar MRI Slice"
            className="h-full w-full object-contain select-none"
          />

          {/* S / I / A / P Orientation Markers */}
          <OrientationMarkers />

          {/* Top-left filename overlay */}
          <div className="pointer-events-none absolute top-3 left-3 rounded-md bg-black/65 px-2.5 py-1 font-mono text-[11px] text-white/90 backdrop-blur-sm border border-white/10 max-w-[45%] truncate">
            {metadata.name}
          </div>

          {/* Top-right dimensions & size overlay */}
          <div className="pointer-events-none absolute top-3 right-3 rounded-md bg-black/65 px-2.5 py-1 font-mono text-[11px] text-white/90 backdrop-blur-sm border border-white/10">
            {metadata.width} × {metadata.height} px · {formatBytes(metadata.sizeBytes)}
          </div>
        </div>
      </div>

      {/* File summary row */}
      <FileSummary
        metadata={metadata}
        onReplace={() => fileInputRef.current?.click()}
        onRemove={onRemove}
      />

      {/* Primary Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-2 text-xs text-foreground-secondary">
          <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>
            Resized to the model input internally. Original is never uploaded anywhere except your configured backend.
          </span>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Button
            variant="outline"
            size="lg"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 sm:flex-initial"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Replace</span>
          </Button>

          <Button
            variant="primary"
            size="lg"
            onClick={onRun}
            className="flex-1 sm:flex-initial text-base font-semibold"
          >
            <Play className="h-4 w-4 fill-black" />
            <span>Run segmentation</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
