import { useState, useEffect } from 'react';
import { Layers } from 'lucide-react';
import { resolveMediaUrl } from '../utils/apiClient';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackGradient?: string;
  loading?: 'eager' | 'lazy';
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackGradient,
  loading = 'lazy',
}: SafeImageProps) {
  const resolvedSrc = resolveMediaUrl(src);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setErrored(false);
  }, [resolvedSrc]);

  if (errored || !resolvedSrc) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center p-4 text-center ${className}`}
        style={{
          background:
            fallbackGradient ??
            'linear-gradient(135deg, #f1ece6 0%, #e1d7cd 55%, #d2c4b8 100%)',
        }}
      >
        <Layers className="w-7 h-7 text-[#5E141E]/50 mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-[#271316]/75 max-w-[180px] leading-snug">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
}
