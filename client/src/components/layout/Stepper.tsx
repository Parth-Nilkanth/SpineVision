import React from 'react';
import { Check, ChevronRight } from 'lucide-react';
import type { SegmentationStep } from '@/hooks/useSegmentation';
import { cn } from '@/lib/utils';

interface StepperProps {
  currentStep: SegmentationStep;
  onReset: () => void;
}

export const Stepper: React.FC<StepperProps> = ({ currentStep, onReset }) => {
  // Map step machine state to 3 stepper indices:
  // 1 = Upload (idle, fileSelected)
  // 2 = Segment (processing)
  // 3 = Review & Export (success)
  let activeIndex = 1;
  if (currentStep === 'processing') activeIndex = 2;
  else if (currentStep === 'success') activeIndex = 3;

  const steps = [
    { index: 1, label: 'Upload', id: '01' },
    { index: 2, label: 'Segment', id: '02' },
    { index: 3, label: 'Review & Export', id: '03' },
  ];

  return (
    <nav
      aria-label="Workflow progress"
      className="w-full border-b border-border bg-surface/50 py-2.5 px-4"
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <ol className="flex items-center gap-2 sm:gap-4 text-xs font-mono">
          {steps.map((step, idx) => {
            const isCompleted = step.index < activeIndex;
            const isCurrent = step.index === activeIndex;

            return (
              <React.Fragment key={step.id}>
                <li
                  className={cn(
                    'flex items-center gap-1.5 transition-colors',
                    isCurrent && 'text-accent font-semibold',
                    isCompleted && 'text-foreground font-medium',
                    !isCurrent && !isCompleted && 'text-foreground-muted'
                  )}
                  aria-current={isCurrent ? 'step' : undefined}
                >
                  <span
                    className={cn(
                      'flex h-5 w-5 items-center justify-center rounded-full text-[10px] border transition-colors',
                      isCurrent && 'border-accent bg-accent/15 text-accent',
                      isCompleted && 'border-emerald-500 bg-emerald-500/20 text-emerald-400',
                      !isCurrent && !isCompleted && 'border-border bg-subtle text-foreground-muted'
                    )}
                  >
                    {isCompleted ? <Check className="h-3 w-3" /> : step.id}
                  </span>
                  <span className="hidden sm:inline">{step.label}</span>
                </li>

                {idx < steps.length - 1 && (
                  <ChevronRight className="h-3.5 w-3.5 text-foreground-muted/40 shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </ol>

        {currentStep === 'success' && (
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-mono text-accent hover:text-primary-hover hover:underline underline-offset-4 transition-colors"
          >
            ← New image
          </button>
        )}
      </div>
    </nav>
  );
};
