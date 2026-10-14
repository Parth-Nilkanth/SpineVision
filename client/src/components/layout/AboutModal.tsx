import React from 'react';
import { Dialog } from '@/components/ui/dialog';
import {
  POSITIONING_STATEMENT,
  DISCLAIMER_TEXT,
  DATASET_CREDIT,
  APP_VERSION,
} from '@/config/constants';
import { ShieldAlert, BookOpen, Database, Sparkles } from 'lucide-react';

interface AboutModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ open, onOpenChange }) => {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="About SpineVision AI"
      description="Anatomical segmentation and visualization prototype"
    >
      <div className="space-y-4 text-sm text-foreground-secondary">
        {/* Positioning */}
        <div className="rounded-lg border border-border bg-subtle p-3.5">
          <div className="flex items-center gap-2 font-medium text-foreground mb-1">
            <Sparkles className="h-4 w-4 text-accent" />
            <span>Positioning & Purpose</span>
          </div>
          <p className="text-xs leading-relaxed text-foreground-secondary">
            {POSITIONING_STATEMENT}
          </p>
        </div>

        {/* Dataset Reference */}
        <div className="rounded-lg border border-border bg-subtle p-3.5">
          <div className="flex items-center gap-2 font-medium text-foreground mb-1">
            <Database className="h-4 w-4 text-accent" />
            <span>Dataset & Architecture</span>
          </div>
          <p className="text-xs leading-relaxed text-foreground-secondary">
            Trained and benchmarked on the <strong>{DATASET_CREDIT}</strong>{' '}
            (Lumbar Spine Segmentation MRI) corpus. Built for mid-sagittal T2 lumbar MRI slices.
          </p>
        </div>

        {/* Important Limitations */}
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3.5 text-amber-300">
          <div className="flex items-center gap-2 font-semibold mb-1">
            <ShieldAlert className="h-4 w-4 text-warning" />
            <span>Limitations & Strict Disclaimer</span>
          </div>
          <p className="text-xs leading-relaxed opacity-90">
            {DISCLAIMER_TEXT} This software does not provide diagnoses, disease detection,
            or clinical guidance. Outputs represent probabilistic model predictions intended solely
            for anatomical education and methodology benchmarking.
          </p>
        </div>

        {/* Version info */}
        <div className="flex items-center justify-between pt-2 border-t border-border text-xs text-foreground-muted font-mono">
          <span>Version: {APP_VERSION}</span>
          <span className="flex items-center gap-1">
            <BookOpen className="h-3.5 w-3.5" /> Research Only
          </span>
        </div>
      </div>
    </Dialog>
  );
};
