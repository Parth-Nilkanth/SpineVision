import React, { useState, useEffect } from 'react';
import { Sun, Moon, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AboutModal } from './AboutModal';
import { checkBackendHealth, type HealthStatus } from '@/api/health';

interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({ theme, onToggleTheme }) => {
  const [aboutOpen, setAboutOpen] = useState(false);
  const [health, setHealth] = useState<HealthStatus>({
    online: true,
    isMock: true,
  });

  useEffect(() => {
    let mounted = true;
    checkBackendHealth().then((status) => {
      if (mounted) setHealth(status);
    });

    const interval = setInterval(() => {
      checkBackendHealth().then((status) => {
        if (mounted) setHealth(status);
      });
    }, 15000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 w-full items-center justify-between border-b border-border bg-surface/90 px-4 md:px-6 backdrop-blur-md">
        {/* Left: Brand + Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-accent"></span>
            </span>
            <span className="text-base font-semibold tracking-tight text-foreground">
              SpineVision<span className="text-accent font-light ml-1">AI</span>
            </span>
          </div>

          <span className="hidden sm:inline-flex items-center rounded-full border border-border bg-subtle px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-wider text-foreground-secondary uppercase">
            Research Prototype
          </span>
        </div>

        {/* Right: Health dot, Theme toggle, About */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Health indicator dot */}
          <div
            className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-subtle/50 text-[11px] font-mono text-foreground-secondary"
            title={
              health.isMock
                ? 'Running in offline mock mode (no backend required)'
                : health.online
                ? 'Backend connected'
                : 'Backend offline'
            }
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                health.online ? 'bg-emerald-400' : 'bg-red-400'
              }`}
            />
            <span className="hidden md:inline">
              {health.isMock ? 'Mock API' : health.online ? 'Online' : 'Offline'}
            </span>
          </div>

          {/* Theme toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="h-8 w-8 text-foreground-secondary hover:text-foreground"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>

          {/* About modal trigger */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAboutOpen(true)}
            className="h-8 text-xs gap-1.5"
          >
            <Info className="h-3.5 w-3.5 text-accent" />
            <span>About</span>
          </Button>
        </div>
      </header>

      <AboutModal open={aboutOpen} onOpenChange={setAboutOpen} />
    </>
  );
};
