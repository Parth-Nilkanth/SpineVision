import React, { useState, useRef, useEffect, useCallback } from 'react';
import { UploadCloud, AlertCircle } from 'lucide-react';
import { SampleButton } from './SampleButton';
import { ANATOMICAL_CLASSES } from '@/config/classes';
import { cn } from '@/lib/utils';

interface DropzoneProps {
  onSelectFile: (file: File) => void;
  validationError?: string | null;
}

export const Dropzone: React.FC<DropzoneProps> = ({
  onSelectFile,
  validationError,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const file = files[0];
      onSelectFile(file);
    },
    [onSelectFile]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  // Paste from clipboard support
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (!e.clipboardData?.files || e.clipboardData.files.length === 0) return;
      const file = e.clipboardData.files[0];
      if (file.type.startsWith('image/')) {
        onSelectFile(file);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => {
      window.removeEventListener('paste', handlePaste);
    };
  }, [onSelectFile]);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-10 py-6 sm:py-10">
      {/* Eyebrow & Hero Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-subtle px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-accent">
          <span>Lumbar MRI</span>
          <span>•</span>
          <span>6-class segmentation</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-light tracking-tight text-foreground">
          Segment the lumbar spine in seconds.
        </h1>

        <p className="mx-auto max-w-2xl text-sm sm:text-base text-foreground-secondary">
          Upload one sagittal MRI slice. The model colors six anatomical
          structures so you can inspect them layer by layer.
        </p>
      </div>

      {/* Main Upload Dropzone Card */}
      <div className="space-y-3">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              fileInputRef.current?.click();
            }
          }}
          className={cn(
            'group relative flex flex-col items-center justify-center rounded-viewer border-2 border-dashed p-8 sm:p-12 text-center cursor-pointer transition-all duration-200 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
            isDragOver
              ? 'border-accent bg-accent/10 shadow-lg scale-[1.01]'
              : 'border-border bg-card/60 hover:border-accent/40 hover:bg-subtle/80'
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />

          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-surface text-accent group-hover:scale-105 group-hover:border-accent/50 transition-all shadow-sm">
            <UploadCloud className="h-7 w-7" />
          </div>

          <p className="text-base sm:text-lg font-medium text-foreground">
            Drop a sagittal lumbar MRI here
          </p>
          <p className="mt-1 text-sm text-foreground-secondary">
            or <span className="text-accent underline underline-offset-4 font-normal">browse from your device</span>
          </p>

          <p className="mt-4 text-xs font-mono text-foreground-muted">
            PNG, JPG or WEBP · up to 10 MB · best on mid-sagittal T2 slices
          </p>
        </div>

        {/* Inline validation error display */}
        {validationError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400 animate-in fade-in duration-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="leading-relaxed">{validationError}</div>
          </div>
        )}

        {/* Sample button row */}
        <div className="flex items-center justify-center pt-2">
          <SampleButton onSelectFile={onSelectFile} />
        </div>
      </div>

      {/* Target structures palette row */}
      <div className="rounded-card border border-border bg-card/50 p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3.5">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground-secondary">
            Target Structures (6 Classes)
          </span>
          <span className="text-[11px] text-foreground-muted font-mono">
            Colorblind-safe categorical mapping
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
          {ANATOMICAL_CLASSES.map((cls) => (
            <div
              key={cls.id}
              className="flex items-center gap-2 rounded-lg border border-border bg-subtle/80 px-2.5 py-1.5 transition-colors"
            >
              <span
                className="h-3 w-3 shrink-0 rounded-sm shadow-sm"
                style={{ backgroundColor: cls.hex }}
              />
              <span className="text-xs font-medium text-foreground truncate">
                {cls.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* How it works cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <div className="rounded-card border border-border bg-card p-4 space-y-2">
          <div className="flex items-center gap-2 text-foreground font-medium text-sm">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-subtle text-[10px] font-mono text-accent">
              01
            </span>
            <span>Upload Slice</span>
          </div>
          <p className="text-xs leading-relaxed text-foreground-secondary">
            Provide a mid-sagittal 2D lumbar MRI slice. Validated locally for dimensions and file integrity.
          </p>
        </div>

        <div className="rounded-card border border-border bg-card p-4 space-y-2">
          <div className="flex items-center gap-2 text-foreground font-medium text-sm">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-subtle text-[10px] font-mono text-accent">
              02
            </span>
            <span>Segment Anatomy</span>
          </div>
          <p className="text-xs leading-relaxed text-foreground-secondary">
            U-Net network segments vertebrae, discs, and anterior/posterior structures with confidence estimation.
          </p>
        </div>

        <div className="rounded-card border border-border bg-card p-4 space-y-2">
          <div className="flex items-center gap-2 text-foreground font-medium text-sm">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-subtle text-[10px] font-mono text-accent">
              03
            </span>
            <span>Review & Export</span>
          </div>
          <p className="text-xs leading-relaxed text-foreground-secondary">
            Explore synchronized zoom/pan, toggle structures, inspect pixel confidence, and download PNG/JSON artifacts.
          </p>
        </div>
      </div>
    </div>
  );
};
