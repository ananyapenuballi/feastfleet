"use client";

import Image from "next/image";
import { useCallback, useState } from "react";

type SafeImageProps = {
  src: string;
  fallback: string;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

export function SafeImage({
  src,
  fallback,
  alt,
  fill,
  width,
  height,
  className,
  sizes,
  priority,
}: SafeImageProps) {
  const [current, setCurrent] = useState(src);

  const handleError = useCallback(() => {
    setCurrent((prev) => (prev !== fallback ? fallback : prev));
  }, [fallback]);

  if (fill) {
    return (
      <Image
        src={current}
        alt={alt}
        fill
        className={className}
        sizes={sizes}
        priority={priority}
        onError={handleError}
      />
    );
  }

  return (
    <Image
      src={current}
      alt={alt}
      width={width}
      height={height}
      className={className}
      sizes={sizes}
      priority={priority}
      onError={handleError}
    />
  );
}
