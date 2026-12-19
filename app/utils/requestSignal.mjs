// AbortSignal.any is missing in Safari < 17.4 and Chrome < 116.
export function requestSignal(signal, timeout = 12000) {
  const controller = new AbortController();
  const forward = () => controller.abort(signal.reason);
  if (signal?.aborted) forward();
  else signal?.addEventListener('abort', forward, { once: true });
  setTimeout(() => controller.abort(new DOMException('Waktu permintaan habis.', 'TimeoutError')), timeout);
  return controller.signal;
}
