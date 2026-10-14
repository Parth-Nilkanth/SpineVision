import React, { useState } from 'react';
import type { AppError } from '@/types/api';
import { Button } from '@/components/ui/button';
import {
  AlertCircle,
  WifiOff,
  ServerCrash,
  Clock,
  ScanEye,
  RefreshCw,
  ChevronDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ErrorStateProps {
  error: AppError;
  onTryAgain: () => void;
  onReset: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  error,
  onTryAgain,
  onReset,
}) => {
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Configure icon, title, and advice based on error kind
  let icon = <AlertCircle className="h-8 w-8 text-error" />;
  let title = 'Segmentation Error';

  switch (error.kind) {
    case 'validation':
      icon = <AlertCircle className="h-8 w-8 text-warning" />;
      title = 'Invalid Image File';
      break;
    case 'network':
      icon = <WifiOff className="h-8 w-8 text-error" />;
      title = 'Connection Failed';
      break;
    case 'server':
      icon = <ServerCrash className="h-8 w-8 text-error" />;
      title = "Server Error";
      break;
    case 'timeout':
      icon = <Clock className="h-8 w-8 text-warning" />;
      title = 'Request Timeout';
      break;
    case 'empty-mask':
      icon = <ScanEye className="h-8 w-8 text-warning" />;
      title = 'No Anatomical Structures Found';
      break;
  }

  return (
    <div className="w-full max-w-xl mx-auto py-12 px-4">
      <div className="rounded-viewer border border-border bg-card p-6 sm:p-8 text-center shadow-xl space-y-6">
        {/* Icon */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-subtle">
          {icon}
        </div>

        {/* Text */}
        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-foreground tracking-tight">
            {title}
          </h2>
          <p className="text-sm text-foreground-secondary leading-relaxed">
            {error.message}
          </p>
        </div>

        {/* Collapsible Technical Details for 4xx/5xx or server errors */}
        {(error.details || error.statusCode) && (
          <div className="text-left rounded-lg border border-border bg-subtle/70 overflow-hidden">
            <button
              type="button"
              onClick={() => setDetailsOpen(!detailsOpen)}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-mono text-foreground-secondary hover:text-foreground"
            >
              <span>Technical details {error.statusCode ? `(HTTP ${error.statusCode})` : ''}</span>
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 transition-transform duration-200',
                  detailsOpen ? 'rotate-180' : 'rotate-0'
                )}
              />
            </button>
            {detailsOpen && (
              <div className="border-t border-border p-3 text-[11px] font-mono text-foreground-muted whitespace-pre-wrap break-all bg-[#0a0a0a]">
                {error.details || 'No additional debug information returned.'}
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            variant="outline"
            size="md"
            onClick={onReset}
            className="w-full sm:w-auto"
          >
            Start over
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={onTryAgain}
            className="w-full sm:w-auto gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Try again</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
