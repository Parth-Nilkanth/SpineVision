import React from 'react';
import { ToggleGroup } from '@/components/ui/toggle-group';
import { Columns, Layers, Image as ImageIcon } from 'lucide-react';

export type ViewMode = 'side-by-side' | 'overlay' | 'original';

interface ViewModeToggleProps {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
}

export const ViewModeToggle: React.FC<ViewModeToggleProps> = ({
  mode,
  onChange,
}) => {
  return (
    <ToggleGroup<ViewMode>
      value={mode}
      onChange={onChange}
      options={[
        {
          value: 'side-by-side',
          label: 'Side-by-side',
          icon: <Columns className="h-3.5 w-3.5" />,
        },
        {
          value: 'overlay',
          label: 'Overlay',
          icon: <Layers className="h-3.5 w-3.5" />,
        },
        {
          value: 'original',
          label: 'Original',
          icon: <ImageIcon className="h-3.5 w-3.5" />,
        },
      ]}
    />
  );
};
