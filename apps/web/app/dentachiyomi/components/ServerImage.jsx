'use client';

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';
import { assetUrl, authHeaders, loadSettings } from '../lib/client.mjs';

const PLACEHOLDER = '/placeholder-manga.svg';

// With basic auth an <img> cannot send the header, so the image is fetched once it nears the viewport.
export default function ServerImage({ path, alt = '', className, eager = false, skeleton = false, onFail }) {
  const ref = useRef(null);
  const [blob, setBlob] = useState(null);
  const [failed, setFailed] = useState(null);
  const [settings] = useState(loadSettings);
  const secured = Boolean(settings.username);

  useEffect(() => {
    if (!path || !secured) return undefined;
    const controller = new AbortController();
    let objectUrl;
    const load = () => fetch(assetUrl(path, settings), { headers: authHeaders(settings), credentials: 'omit', signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error('image'); return response.blob(); })
      .then(data => {
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(data);
        setBlob({ path, url: objectUrl });
      })
      .catch(() => { if (!controller.signal.aborted) { setFailed(path); onFail?.(); } });
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      load();
    }, { rootMargin: '600px' });
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path, secured, settings, onFail]);

  const direct = path && !secured ? assetUrl(path, settings) : null;
  const ready = failed === path || direct || blob?.path === path;
  const src = failed === path ? PLACEHOLDER : direct || (blob?.path === path ? blob.url : PLACEHOLDER);
  // Skeleton while a slow source fetches the cover, so a grid of placeholder icons never flashes.
  const waiting = skeleton && path && !ready;
  return (
    <img ref={ref} className={waiting ? `${className || ''} kd-skeleton du-skeleton` : className} src={waiting ? undefined : src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async"
      onError={() => { if (path && failed !== path && direct) { setFailed(path); onFail?.(); } }} />
  );
}
