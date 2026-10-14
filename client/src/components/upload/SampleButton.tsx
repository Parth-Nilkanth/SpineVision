import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2 } from 'lucide-react';

interface SampleButtonProps {
  onSelectFile: (file: File) => void;
  disabled?: boolean;
}

export const SampleButton: React.FC<SampleButtonProps> = ({
  onSelectFile,
  disabled = false,
}) => {
  const [loading, setLoading] = useState(false);

  const handleLoadSample = async () => {
    try {
      setLoading(true);
      const res = await fetch('/sample.png');
      if (!res.ok) {
        throw new Error('Failed to load sample image');
      }
      const blob = await res.blob();
      const sampleFile = new File([blob], 'sample_lumbar_t2.png', {
        type: 'image/png',
      });
      onSelectFile(sampleFile);
    } catch {
      // In case /sample.png cannot be fetched directly, create a fallback canvas slice
      const fallbackCanvas = document.createElement('canvas');
      fallbackCanvas.width = 256;
      fallbackCanvas.height = 256;
      const ctx = fallbackCanvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#111';
        ctx.fillRect(0, 0, 256, 256);
        ctx.fillStyle = '#555';
        ctx.fillRect(100, 40, 50, 180);
      }
      fallbackCanvas.toBlob((b) => {
        if (b) {
          const file = new File([b], 'sample_lumbar_slice.png', { type: 'image/png' });
          onSelectFile(file);
        }
      }, 'image/png');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="md"
      type="button"
      disabled={disabled || loading}
      onClick={handleLoadSample}
      className="gap-2 border-border/80 hover:border-accent/40 hover:bg-accent/5 text-foreground-secondary hover:text-foreground"
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin text-accent" />
      ) : (
        <Sparkles className="h-4 w-4 text-accent" />
      )}
      <span>Try a sample slice</span>
    </Button>
  );
};
