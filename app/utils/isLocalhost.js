/**
 * Detect if running on localhost (local development).
 * Komikcast source only works from residential IPs (local).
 * On Vercel/datacenter IPs, komikcast is blocked by Cloudflare.
 */
export function isLocalhost() {
  if (typeof window === 'undefined') return false;
  return window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
}
