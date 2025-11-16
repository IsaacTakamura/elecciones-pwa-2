'use client';

interface EventIndicatorProps {
  type: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function EventIndicator({ type, size = 'md' }: EventIndicatorProps) {
  const colorMap: Record<string, string> = {
    elecciones: '#bf0909',
    plazos: '#15376a',
    miembros: '#7c8fb0',
  };

  const sizeMap = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4',
  };

  return (
    <div
      className={`rounded-full ${sizeMap[size]}`}
      style={{ backgroundColor: colorMap[type] || '#cccccc' }}
    />
  );
}
