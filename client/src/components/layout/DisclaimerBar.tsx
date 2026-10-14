import React from 'react';
import { DISCLAIMER_TEXT } from '@/config/constants';
import { Info } from 'lucide-react';

export const DisclaimerBar: React.FC = () => {
  return (
    <div className="w-full bg-subtle/80 border-b border-border py-1.5 px-4 text-center">
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 text-[11px] text-foreground-secondary font-mono tracking-tight">
        <Info className="h-3 w-3 text-accent shrink-0" />
        <span className="truncate">
          {DISCLAIMER_TEXT}
        </span>
      </div>
    </div>
  );
};
