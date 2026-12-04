import { useState } from 'react';
import { Cpu, User } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
  variant?: 'portrait' | 'media';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackSubtitle,
  variant = 'media',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0B131E] via-[#0E1826] to-[#070B12] p-6 text-center ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(0, 217, 255, 0.35) 1px, transparent 0)',
            backgroundSize: '20px 20px',
          }}
        />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#1B2B3B] bg-[#101A27] text-[#00D9FF]">
            {variant === 'portrait' ? <User className="h-5 w-5" /> : <Cpu className="h-5 w-5" />}
          </div>
          {fallbackTitle && (
            <p className="max-w-[22ch] font-display text-sm font-semibold text-[#F5F8FC]">
              {fallbackTitle}
            </p>
          )}
          {fallbackSubtitle && (
            <p className="max-w-[26ch] font-mono-tech text-[11px] text-[#A1AFBD]">
              {fallbackSubtitle}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
