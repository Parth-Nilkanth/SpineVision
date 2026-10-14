import React from 'react';
import { Collapsible } from '@/components/ui/collapsible';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Tooltip } from '@/components/ui/tooltip';

interface DisplayControlsProps {
  opacity: number;
  onOpacityChange: (val: number) => void;
  showConfidenceHeatmap: boolean;
  onToggleHeatmap: (val: boolean) => void;
  hasConfidenceMap: boolean;
}

export const DisplayControls: React.FC<DisplayControlsProps> = ({
  opacity,
  onOpacityChange,
  showConfidenceHeatmap,
  onToggleHeatmap,
  hasConfidenceMap,
}) => {
  return (
    <Collapsible title="Display Controls" defaultOpen={true}>
      <div className="space-y-4">
        {/* Opacity Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-foreground-secondary">Mask Opacity</span>
            <span className="text-foreground font-semibold">{opacity}%</span>
          </div>
          <Slider
            value={opacity}
            onChange={onOpacityChange}
            min={0}
            max={100}
            step={1}
            aria-label="Mask overlay opacity percentage"
          />
        </div>

        {/* Confidence Heatmap Switch */}
        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <div className="space-y-0.5">
            <span className="text-xs font-medium text-foreground block">
              Confidence Heatmap
            </span>
            <span className="text-[11px] text-foreground-muted block">
              Viridis perceptual colormap
            </span>
          </div>

          {!hasConfidenceMap ? (
            <Tooltip content="No confidence map returned by backend">
              <div>
                <Switch
                  checked={false}
                  onCheckedChange={() => {}}
                  disabled={true}
                  aria-label="Confidence heatmap disabled (not available)"
                />
              </div>
            </Tooltip>
          ) : (
            <Switch
              checked={showConfidenceHeatmap}
              onCheckedChange={onToggleHeatmap}
              aria-label="Toggle confidence heatmap"
            />
          )}
        </div>
      </div>
    </Collapsible>
  );
};
