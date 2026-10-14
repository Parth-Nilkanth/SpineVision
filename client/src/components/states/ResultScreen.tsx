import React, { useState, useMemo, useRef } from 'react';
import type { SelectedFileMetadata, SegmentationResponse } from '@/types/api';
import { ANATOMICAL_CLASSES } from '@/config/classes';
import { useMaskRenderer } from '@/hooks/useMaskRenderer';
import { ViewerPanel } from '@/components/viewer/ViewerPanel';
import { ClassLegend } from '@/components/sidebar/ClassLegend';
import { DisplayControls } from '@/components/sidebar/DisplayControls';
import { ResultsCard } from '@/components/sidebar/ResultsCard';
import { LowConfidenceNotice } from '@/components/sidebar/LowConfidenceNotice';
import { ExportPanel } from '@/components/sidebar/ExportPanel';

interface ResultScreenProps {
  metadata: SelectedFileMetadata;
  response: SegmentationResponse;
  onNewImage: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  metadata,
  response,
  onNewImage,
}) => {
  // Detected class IDs from API response
  const detectedClassIds = useMemo(() => {
    return new Set(response.classes.map((c) => c.id));
  }, [response.classes]);

  // Client-side visible class IDs
  const [visibleClassIds, setVisibleClassIds] = useState<Set<number>>(() => {
    return new Set(ANATOMICAL_CLASSES.map((c) => c.id));
  });

  // Display controls state
  const [opacity, setOpacity] = useState(55); // default 55%
  const [showConfidenceHeatmap, setShowConfidenceHeatmap] = useState(false);

  // Canvas ref for overlay PNG export
  const compositeCanvasRef = useRef<HTMLCanvasElement>(null);

  // Client-side mask rendering engine
  const {
    maskCanvasRef,
    hasConfidenceMap,
    getAnatomyAtPixel,
  } = useMaskRenderer({
    response,
    visibleClassIds,
    opacity: opacity / 100,
    showConfidenceHeatmap,
  });

  const handleToggleClass = (id: number) => {
    setVisibleClassIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleShowAll = () => {
    setVisibleClassIds(new Set(ANATOMICAL_CLASSES.map((c) => c.id)));
  };

  const handleHideAll = () => {
    setVisibleClassIds(new Set());
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto py-4 space-y-4">
      {/* Upper Section: Viewer Panel (100% width) */}
      <div className="w-full">
        <ViewerPanel
          metadata={metadata}
          maskCanvas={maskCanvasRef.current}
          getAnatomyAtPixel={getAnatomyAtPixel}
          compositeRef={compositeCanvasRef}
        />
      </div>

      {/* Bottom Section: Controls arranged into Two Rows */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">

        {/* --- ROW 1 --- */}

        {/* 1. Classes Legend */}
        <div className="w-full">
          <ClassLegend
            visibleClassIds={visibleClassIds}
            detectedClassIds={detectedClassIds}
            onToggleClass={handleToggleClass}
            onShowAll={handleShowAll}
            onHideAll={handleHideAll}
          />
        </div>

        {/* 2. Display Controls */}
        <div className="w-full space-y-3.5">
          <DisplayControls
            opacity={opacity}
            onOpacityChange={setOpacity}
            showConfidenceHeatmap={showConfidenceHeatmap}
            onToggleHeatmap={setShowConfidenceHeatmap}
            hasConfidenceMap={hasConfidenceMap}
          />
          {/* Low-confidence soft notice (conditional) placed neatly alongside display controls */}
          <LowConfidenceNotice response={response} />
        </div>

        {/* --- ROW 2 --- */}

        {/* 3. Results Card */}
        <div className="w-full">
          <ResultsCard response={response} />
        </div>

        {/* 4. Export Artifacts & Actions */}
        <div className="w-full">
          <ExportPanel
            response={response}
            originalFilename={metadata.name}
            maskCanvas={maskCanvasRef.current}
            compositeRef={compositeCanvasRef}
            onNewImage={onNewImage}
          />
        </div>

      </div>
    </div>
  );
};
