import {useEffect, useState} from 'react';
import {ImageOff} from 'lucide-react';

interface WarmImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  aspectClassName?: string;
  className?: string;
  priority?: boolean;
}

export function WarmImage({
  src,
  alt,
  fallbackTitle,
  aspectClassName = 'aspect-[4/3]',
  className = '',
  priority = false,
}: WarmImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  return (
    <div
      className={`mc-image-frame relative overflow-hidden bg-milk-soft ${aspectClassName} ${className}`}
    >
      {hasError ? (
        <div
          className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-milk-surface via-milk-soft to-milk-highlight/20 px-6 text-center text-cocoa-muted"
          role="img"
          aria-label={alt}
        >
          <ImageOff className="h-6 w-6 opacity-60" aria-hidden="true" />
          <span className="font-serif text-sm tracking-wide text-cocoa">
            {fallbackTitle}
          </span>
        </div>
      ) : (
        <img
          key={src}
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setHasError(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
      )}
    </div>
  );
}
