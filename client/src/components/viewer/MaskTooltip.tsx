import React from 'react';
import type { AnatomicalClass } from '@/config/classes';

interface MaskTooltipProps {
  x: number;
  y: number;
  anatomy: AnatomicalClass | null;
  visible: boolean;
}

export const MaskTooltip: React.FC<MaskTooltipProps> = ({
  x,
  y,
  anatomy,
  visible,
}) => {
  if (!visible || !anatomy) return null;

  return (
    <div
      className="pointer-events-none fixed z-50 flex items-center gap-2 rounded-md border border-border bg-card/95 px-2.5 py-1 text-xs font-medium text-foreground shadow-lg backdrop-blur-sm -translate-x-1/2 -translate-y-9 transition-transform"
      style={{ left: `${x}px`, top: `${y}px` }}
    >
      <span
        className="h-2.5 w-2.5 shrink-0 rounded-full shadow-sm"
        style={{ backgroundColor: anatomy.hex }}
      />
      <span className="font-semibold text-foreground">{anatomy.label}</span>
      <span className="text-[10px] font-mono text-foreground-muted">
        (ID {anatomy.id})
      </span>
    </div>
  );
};
