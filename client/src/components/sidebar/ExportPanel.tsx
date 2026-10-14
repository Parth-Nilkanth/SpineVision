import React from 'react';
import type { SegmentationResponse } from '@/types/api';
import {
  downloadMaskPng,
  downloadCanvasAsPng,
  downloadResultsJson,
} from '@/lib/export';
import { Collapsible } from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { FileJson, Layers, Image as ImageIcon, Edit3, PlusCircle } from 'lucide-react';
import { Tooltip } from '@/components/ui/tooltip';

interface ExportPanelProps {
  response: SegmentationResponse;
  originalFilename: string;
  maskCanvas: HTMLCanvasElement | null;
  compositeRef: React.RefObject<HTMLCanvasElement>;
  onNewImage: () => void;
}

export const ExportPanel: React.FC<ExportPanelProps> = ({
  response,
  originalFilename,
  maskCanvas,
  compositeRef,
  onNewImage,
}) => {
  const handleExportMask = () => {
    if (maskCanvas) {
      downloadMaskPng(maskCanvas, originalFilename);
    }
  };

  const handleExportOverlay = () => {
    if (compositeRef.current) {
      downloadCanvasAsPng(compositeRef.current, originalFilename, 'overlay');
    }
  };

  const handleExportJson = () => {
    downloadResultsJson(response, originalFilename);
  };

  return (
    <div className="space-y-4">
      {/* Export Options Card */}
      <Collapsible title="Export Artifacts" defaultOpen={true}>
        <div className="space-y-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportOverlay}
            className="w-full justify-start text-xs font-mono h-9 gap-2 text-foreground"
          >
            <ImageIcon className="h-4 w-4 text-accent" />
            <span>Download overlay (PNG)</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportMask}
            className="w-full justify-start text-xs font-mono h-9 gap-2 text-foreground"
          >
            <Layers className="h-4 w-4 text-accent" />
            <span>Download mask (PNG)</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportJson}
            className="w-full justify-start text-xs font-mono h-9 gap-2 text-foreground"
          >
            <FileJson className="h-4 w-4 text-accent" />
            <span>Download results (JSON)</span>
          </Button>
        </div>
      </Collapsible>

      {/* Primary Workflow Actions */}
      <div className="rounded-card border border-border bg-card p-3.5 space-y-2.5">
        <Button
          variant="outline"
          size="md"
          onClick={onNewImage}
          className="w-full justify-center gap-2 border-accent/40 text-accent hover:bg-accent/10 hover:border-accent font-medium text-xs"
        >
          <PlusCircle className="h-4 w-4" />
          <span>New image</span>
        </Button>

        <Tooltip content="Fabric.js mask editing canvas will be available in future version" side="top">
          <div className="w-full">
            <Button
              variant="secondary"
              size="md"
              disabled={true}
              className="w-full justify-center gap-2 text-xs opacity-40 cursor-not-allowed"
            >
              <Edit3 className="h-4 w-4" />
              <span>Edit mask · coming soon</span>
            </Button>
          </div>
        </Tooltip>
      </div>
    </div>
  );
};
