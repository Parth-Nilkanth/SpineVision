import React from 'react';
import { AlertTriangle } from 'lucide-react';
import type { SegmentationResponse } from '@/types/api';
import { LOW_CONFIDENCE_THRESHOLD } from '@/config/constants';

interface LowConfidenceNoticeProps {
  response: SegmentationResponse;
}

export const LowConfidenceNotice: React.FC<LowConfidenceNoticeProps> = ({ response }) => {
  const hasLowConfidence = response.classes.some(
    (cls) => cls.mean_confidence < LOW_CONFIDENCE_THRESHOLD
  );

  if (!hasLowConfidence) return null;

  return (
    <div
      role="note"
      className="flex items-start gap-2.5 rounded-card border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-300 leading-relaxed shadow-sm animate-in fade-in"
    >
      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-warning" />
      <div>
        <span className="font-semibold block text-amber-200 mb-0.5">
          Low Confidence Regions Detected
        </span>
        Some regions have low model confidence. Review these areas carefully.
      </div>
    </div>
  );
};
