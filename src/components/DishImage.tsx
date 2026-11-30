import { Utensils } from 'lucide-react';
import { useState } from 'react';

interface DishImageProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
}

export function DishImage({ src, alt, title, className = '' }: DishImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-slate-100 via-amber-50 to-slate-200 flex flex-col items-center justify-center p-4 text-center ${className}`}
      >
        <Utensils className="w-8 h-8 text-amber-700/70 mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-slate-700">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
