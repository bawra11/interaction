"use client";

import type { HTMLAttributeReferrerPolicy } from "react";

type PhotoProps = {
  src: string;
  alt?: string;
  className?: string;
  /** contain = full image, letterboxed; cover = fill frame, may crop; never stretches */
  fit?: "contain" | "cover";
  /** When true, image sizes by one constrained dimension and keeps intrinsic ratio */
  natural?: boolean;
  draggable?: boolean;
  /** Eager-load above-the-fold heroes; default lazy for local perf */
  priority?: boolean;
  referrerPolicy?: HTMLAttributeReferrerPolicy;
};

/**
 * Image helper that never distorts aspect ratio.
 * Pass a single size constraint (e.g. w-full or h-20) and the other axis follows.
 */
export function Photo({
  src,
  alt = "",
  className = "",
  fit = "contain",
  natural = false,
  draggable = false,
  priority = false,
  referrerPolicy,
}: PhotoProps) {
  const fitClass = fit === "cover" ? "object-cover" : "object-contain";

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      draggable={draggable}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      referrerPolicy={referrerPolicy}
      className={`${fitClass} object-center ${natural ? "max-w-full" : "max-w-full max-h-full"} ${className}`}
    />
  );
}

/** Framed photo that fills its container (cover) without stretching */
export function PhotoFrame({
  src,
  alt = "",
  className = "",
  imgClassName = "",
  fit = "cover",
  priority = false,
}: {
  src: string;
  alt?: string;
  className?: string;
  imgClassName?: string;
  fit?: "contain" | "cover";
  priority?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden bg-zinc-900 ${className}`}>
      <Photo
        src={src}
        alt={alt}
        fit={fit}
        priority={priority}
        className={`absolute inset-0 w-full h-full ${imgClassName}`}
      />
    </div>
  );
}
