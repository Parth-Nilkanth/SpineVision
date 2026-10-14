import React from 'react';
import type { SegmentationResponse } from '@/types/api';
import { LOW_CONFIDENCE_THRESHOLD } from '@/config/constants';
import { CLASS_BY_ID } from '@/config/classes';
import { formatMs, formatPct } from '@/lib/format';
import { Collapsible } from '@/components/ui/collapsible';
import { AlertTriangle, Cpu, Clock, Maximize2 } from 'lucide-react';

interface ResultsCardProps {
  response: SegmentationResponse;
}

export const ResultsCard: React.FC<ResultsCardProps> = ({ response }) => {
  return (
    <Collapsible title="Inference Metrics" defaultOpen={true}>
      <div className="space-y-4">
        {/* Model execution metadata */}
        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          <div className="rounded-lg border border-border bg-subtle/60 p-2 space-y-1">
            <div className="flex items-center gap-1.5 text-foreground-muted text-[10px] uppercase">
              <Clock className="h-3 w-3 text-accent" />
              <span>Latency</span>
            </div>
            <div className="font-semibold text-foreground">
              {formatMs(response.inference_ms)}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-subtle/60 p-2 space-y-1">
            <div className="flex items-center gap-1.5 text-foreground-muted text-[10px] uppercase">
              <Maximize2 className="h-3 w-3 text-accent" />
              <span>Resolution</span>
            </div>
            <div className="font-semibold text-foreground">
              {response.image_size[0]}×{response.image_size[1]}
            </div>
          </div>
        </div>

        {/* Model version row */}
        <div className="flex items-center justify-between text-[11px] font-mono text-foreground-secondary border-t border-border/50 pt-2">
          <span className="flex items-center gap-1 text-foreground-muted">
            <Cpu className="h-3 w-3" />
            <span>Model Version</span>
          </span>
          <span className="text-foreground truncate max-w-[150px]">
            {response.model_version}
          </span>
        </div>

        {/* Per-class segmentation table */}
        <div className="space-y-2 border-t border-border/50 pt-2">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-foreground-muted">
            <span>Structure</span>
            <span>Area / Conf</span>
          </div>

          <div className="space-y-2">
            {response.classes.map((cls) => {
              const classDef = CLASS_BY_ID.get(cls.id);
              const isLowConfidence =
                cls.mean_confidence < LOW_CONFIDENCE_THRESHOLD;

              return (
                <div
                  key={cls.id}
                  className="rounded-lg border border-border/60 bg-subtle/40 p-2 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="h-2 w-2 rounded-full shrink-0 shadow-sm"
                        style={{ backgroundColor: classDef?.hex || '#999' }}
                      />
                      <span className="font-medium text-foreground truncate">
                        {classDef?.label || cls.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 font-mono text-[11px]">
                      {isLowConfidence && (
                        <span
                          title={`Confidence (${formatPct(
                            cls.mean_confidence
                          )}) is below ${formatPct(LOW_CONFIDENCE_THRESHOLD)}`}
                          className="flex items-center gap-0.5 rounded bg-amber-500/15 border border-amber-500/30 px-1 py-0.2 text-[9px] text-amber-400 font-bold"
                        >
                          <AlertTriangle className="h-2.5 w-2.5" />
                          <span>LOW</span>
                        </span>
                      )}
                      <span className="text-foreground font-medium">
                        {formatPct(cls.mean_confidence)}
                      </span>
                    </div>
                  </div>

                  {/* Relative area horizontal bar */}
                  <div className="space-y-1">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-border/80">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, cls.area_pct * 5)}%`,
                          backgroundColor: classDef?.hex || '#00dbe9',
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-foreground-muted">
                      <span>{cls.area_px.toLocaleString()} px</span>
                      <span>{cls.area_pct.toFixed(2)}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Collapsible>
  );
};
