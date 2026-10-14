import React from 'react';
import { DISCLAIMER_TEXT, APP_VERSION, DATASET_CREDIT } from '@/config/constants';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-border bg-surface/80 py-4 px-4 text-center mt-auto">
      <div className="mx-auto flex max-w-5xl flex-col sm:flex-row items-center justify-between gap-3 text-xs text-foreground-secondary">
        <p className="text-[11px] leading-relaxed max-w-2xl text-center sm:text-left text-foreground-muted">
          {DISCLAIMER_TEXT}
        </p>
        <div className="flex items-center gap-3 shrink-0 font-mono text-[10px] text-foreground-muted">
          <span>{DATASET_CREDIT}</span>
          <span>•</span>
          <span>{APP_VERSION}</span>
        </div>
      </div>
    </footer>
  );
};
