import React from 'react';
import { ORIENTATION_LABELS } from '@/config/constants';
import { cn } from '@/lib/utils';

interface OrientationMarkersProps {
  className?: string;
}

export const OrientationMarkers: React.FC<OrientationMarkersProps> = ({ className }) => {
  return (
    <div className={cn('pointer-events-none absolute inset-0 z-20 select-none p-3', className)}>
      {/* Superior (Top) */}
      <div className="absolute top-2.5 left-1/2 -translate-x-1/2 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-white/90 backdrop-blur-sm border border-white/10">
        {ORIENTATION_LABELS.superior}
      </div>

      {/* Inferior (Bottom) */}
      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-white/90 backdrop-blur-sm border border-white/10">
        {ORIENTATION_LABELS.inferior}
      </div>

      {/* Anterior (Left) */}
      <div className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-white/90 backdrop-blur-sm border border-white/10">
        {ORIENTATION_LABELS.anterior}
      </div>

      {/* Posterior (Right) */}
      <div className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-white/90 backdrop-blur-sm border border-white/10">
        {ORIENTATION_LABELS.posterior}
      </div>
    </div>
  );
};
