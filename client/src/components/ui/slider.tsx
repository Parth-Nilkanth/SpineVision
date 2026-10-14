import React from 'react';
import { cn } from '@/lib/utils';

export interface SliderProps {
  id?: string;
  min?: number;
  max?: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  'aria-label'?: string;
  className?: string;
}

export const Slider: React.FC<SliderProps> = ({
  id,
  min = 0,
  max = 100,
  step = 1,
  value,
  onChange,
  disabled = false,
  'aria-label': ariaLabel,
  className,
}) => {
  return (
    <div className={cn('relative flex w-full items-center select-none', className)}>
      <input
        type="range"
        id={id}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-label={ariaLabel}
        onChange={(e) => onChange(Number(e.target.value))}
        className={cn(
          'h-1.5 w-full cursor-pointer appearance-none rounded-full bg-subtle accent-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-40'
        )}
      />
    </div>
  );
};
