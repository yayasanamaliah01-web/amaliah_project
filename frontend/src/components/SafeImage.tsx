import React, { useState, useEffect } from 'react';

type SafeImageProps = React.ComponentPropsWithoutRef<'img'> & {
  fallbackClassName?: string;
};

export default function SafeImage({
  src,
  alt = '',
  className = '',
  fallbackClassName = '',
  onError,
  ...props
}: SafeImageProps) {
  const [hasError, setHasError] = useState(!src);

  useEffect(() => {
    setHasError(!src);
  }, [src]);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-gradient-to-br from-slate-100 via-slate-200/75 to-slate-100 ${className} ${fallbackClassName}`.trim()}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={(e) => {
        setHasError(true);
        onError?.(e);
      }}
      {...props}
    />
  );
}
