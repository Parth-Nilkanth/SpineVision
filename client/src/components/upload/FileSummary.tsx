import React from 'react';
import type { SelectedFileMetadata } from '@/types/api';
import { formatBytes } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { FileImage, RefreshCw, Trash2 } from 'lucide-react';

interface FileSummaryProps {
  metadata: SelectedFileMetadata;
  onReplace: () => void;
  onRemove: () => void;
  disabled?: boolean;
}

export const FileSummary: React.FC<FileSummaryProps> = ({
  metadata,
  onReplace,
  onRemove,
  disabled = false,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-card p-3.5 sm:px-4">
      {/* File Info */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-subtle text-accent">
          <FileImage className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-medium text-foreground">
            {metadata.name}
          </div>
          <div className="flex items-center gap-2 text-xs text-foreground-secondary font-mono">
            <span>
              {metadata.width} × {metadata.height} px
            </span>
            <span>•</span>
            <span>{formatBytes(metadata.sizeBytes)}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onReplace}
          disabled={disabled}
          className="h-8 text-xs gap-1.5"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Replace image</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onRemove}
          disabled={disabled}
          className="h-8 text-xs text-error hover:text-error hover:bg-error/10 gap-1.5"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Remove</span>
        </Button>
      </div>
    </div>
  );
};
