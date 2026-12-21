'use client';

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';
import { assetUrl, authHeaders, loadSettings } from '../lib/client.mjs';

const PLACEHOLDER = '/placeholder-manga.svg';

// With basic auth an <img> cannot send the header, so the image is fetched once it nears the viewport.
export default function ServerImage({ path, alt = '', className, eager = false, onFail }) {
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
  const src = failed === path ? PLACEHOLDER : direct || (blob?.path === path ? blob.url : PLACEHOLDER);
  return (
    <img ref={ref} className={className} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async"
      onError={() => { if (path && failed !== path && direct) { setFailed(path); onFail?.(); } }} />
  );
}
