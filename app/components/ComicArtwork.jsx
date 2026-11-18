'use client';

/* eslint-disable @next/next/no-img-element */
export default function ComicArtwork({ src, alt = '', priority = false, className }) {
  return (
    <img
      className={className}
      src={src || '/placeholder-manga.svg'}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      onError={event => {
        const image = event.currentTarget;
        if (!image.src.endsWith('/placeholder-manga.svg')) image.src = '/placeholder-manga.svg';
      }}
    />
  );
}
