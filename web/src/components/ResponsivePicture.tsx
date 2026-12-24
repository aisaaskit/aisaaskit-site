import React from 'react'

export interface ResponsivePictureProps {
  src?: string
  fallbackSrc?: string
  avifSrcset?: string
  webpSrcset?: string
  webpSrc?: string
  alt: string
  width: number
  height: number
  priority?: boolean
}

export function ResponsivePicture({
  src,
  fallbackSrc,
  avifSrcset,
  webpSrcset,
  webpSrc,
  alt,
  width,
  height,
  priority = false,
}: ResponsivePictureProps) {
  const resolvedSrc = src ?? fallbackSrc ?? ''
  const resolvedWebp = webpSrcset ?? webpSrc

  return (
    <figure className="responsive-figure">
      <picture>
        {avifSrcset ? <source type="image/avif" srcSet={avifSrcset} /> : null}
        {resolvedWebp ? <source type="image/webp" srcSet={resolvedWebp} /> : null}
        <img
          src={resolvedSrc}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
        />
      </picture>
    </figure>
  )
}
