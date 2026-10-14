import React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'secondary',
      size = 'md',
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40 select-none';

    const variants = {
      primary:
        'bg-accent text-[#050505] font-semibold hover:bg-primary-hover shadow-sm hover:shadow active:scale-[0.98]',
      secondary:
        'bg-subtle text-foreground hover:bg-border/60 hover:text-foreground active:scale-[0.98]',
      outline:
        'border border-border bg-transparent text-foreground hover:bg-subtle hover:border-text-muted/40 active:scale-[0.98]',
      ghost:
        'bg-transparent text-foreground-secondary hover:text-foreground hover:bg-subtle active:scale-[0.98]',
      destructive:
        'bg-error/15 text-error border border-error/30 hover:bg-error/25 active:scale-[0.98]',
    };

    const sizes = {
      sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
      md: 'h-9 px-4 text-sm rounded-lg gap-2',
      lg: 'h-11 px-6 text-base rounded-xl gap-2.5',
      icon: 'h-9 w-9 p-0 rounded-lg',
    };

    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
