import React from 'react';
import { ANATOMICAL_CLASSES } from '@/config/classes';
import { Collapsible } from '@/components/ui/collapsible';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ClassLegendProps {
  visibleClassIds: Set<number>;
  detectedClassIds: Set<number>;
  onToggleClass: (id: number) => void;
  onShowAll: () => void;
  onHideAll: () => void;
}

export const ClassLegend: React.FC<ClassLegendProps> = ({
  visibleClassIds,
  detectedClassIds,
  onToggleClass,
  onShowAll,
  onHideAll,
}) => {
  return (
    <Collapsible
      title="Anatomical Classes"
      defaultOpen={true}
      badge={
        <span className="font-mono text-[10px] text-foreground-muted">
          ({visibleClassIds.size}/{ANATOMICAL_CLASSES.length})
        </span>
      }
    >
      <div className="space-y-3">
        {/* Quick bulk toggle controls */}
        <div className="flex items-center justify-between text-xs pb-1 border-b border-border/50">
          <span className="text-[11px] font-mono text-foreground-muted">
            Visibility Toggles
          </span>
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <button
              type="button"
              onClick={onShowAll}
              className="text-accent hover:underline hover:text-primary-hover"
            >
              Show all
            </button>
            <span className="text-border">|</span>
            <button
              type="button"
              onClick={onHideAll}
              className="text-foreground-secondary hover:text-foreground hover:underline"
            >
              Hide all
            </button>
          </div>
        </div>

        {/* 6 Class Rows */}
        <div className="space-y-1.5">
          {ANATOMICAL_CLASSES.map((cls) => {
            const isDetected = detectedClassIds.has(cls.id);
            const isVisible = visibleClassIds.has(cls.id);

            return (
              <div
                key={cls.id}
                className={cn(
                  'flex items-center justify-between rounded-lg px-2.5 py-1.5 transition-colors',
                  isDetected
                    ? 'hover:bg-subtle/80 bg-subtle/30'
                    : 'opacity-40 bg-transparent'
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-sm shadow-sm"
                    style={{ backgroundColor: cls.hex }}
                  />
                  <span className="text-xs font-medium text-foreground truncate">
                    {cls.label}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!isDetected ? (
                    <span className="font-mono text-[10px] text-foreground-muted">
                      Not detected
                    </span>
                  ) : (
                    <button
                      type="button"
                      aria-label={`${isVisible ? 'Hide' : 'Show'} ${cls.label} layer`}
                      onClick={() => onToggleClass(cls.id)}
                      className={cn(
                        'flex h-6 w-6 items-center justify-center rounded transition-colors',
                        isVisible
                          ? 'text-accent hover:bg-accent/15'
                          : 'text-foreground-muted hover:text-foreground hover:bg-subtle'
                      )}
                    >
                      {isVisible ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Collapsible>
  );
};
