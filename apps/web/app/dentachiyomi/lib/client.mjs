import { requestSignal } from '../../utils/requestSignal.mjs';

const KEY = 'dentachiyomi.server';
const DEFAULTS = { url: process.env.NEXT_PUBLIC_SUWAYOMI_URL || 'https://suwayomi.utiedev.web.id', username: '', password: '' };

export class ServerError extends Error {
  constructor(kind, message) {
    super(message);
    this.name = 'ServerError';
    this.kind = kind;
  }
}

export function normalizeServerUrl(input) {
  const text = String(input).trim();
  const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(text) ? text : `http://${text}`);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('Alamat server harus http atau https.');
  return url.origin + url.pathname.replace(/\/+$/, '');
}

export function loadSettings() {
  if (typeof window === 'undefined') return { ...DEFAULTS };
  try {
    return { ...DEFAULTS, ...JSON.parse(window.localStorage.getItem(KEY)) };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(settings) {
  window.localStorage.setItem(KEY, JSON.stringify(settings));
}

export function authHeaders({ username, password }) {
  if (!username) return {};
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  return { Authorization: `Basic ${btoa(String.fromCharCode(...bytes))}` };
}

export function assetUrl(path, settings) {
  return /^https?:\/\//i.test(path) ? path : settings.url + path;
}

export function gql(query, variables, options) {
  return send(JSON.stringify({ query, variables }), { 'Content-Type': 'application/json' }, options);
}

// https://github.com/jaydenseric/graphql-multipart-request-spec
export function gqlUpload(query, name, file, variables, options) {
  const form = new FormData();
  form.append('operations', JSON.stringify({ query, variables: { ...variables, [name]: null } }));
  form.append('map', JSON.stringify({ 0: [`variables.${name}`] }));
  form.append('0', file, file.name || name);
  return send(form, {}, { timeout: 600000, ...options });
}

async function send(payload, headers, { signal, settings = loadSettings(), fetchImpl = fetch, timeout = 60000 } = {}) {
  let response;
  let body;
  try {
    response = await fetchImpl(`${settings.url}/api/graphql`, {
      method: 'POST',
      headers: { ...headers, ...authHeaders(settings) },
      body: payload,
      credentials: 'omit',
      cache: 'no-store',
      signal: requestSignal(signal, timeout),
    });
    if (response.ok) body = await response.json();
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ServerError('offline', 'Server tidak bisa dihubungi.');
  }
  // With basic auth, Suwayomi wants a CSRF cookie on uploads, which its CORS policy never allows cross-origin.
  if (response.status === 401 && (await response.text()).includes('CSRF')) {
    throw new ServerError('graphql', 'Server menolak unggahan saat password aktif. Pulihkan lewat WebUI server.');
  }
  // Suwayomi answers unauthorized GraphQL calls with 404 and hides WWW-Authenticate from CORS.
  if (response.status === 401 || response.status === 404) {
    throw new ServerError('auth', 'Server menolak. Periksa alamat, username, dan password.');
  }
  if (!response.ok) throw new ServerError('offline', `Server membalas dengan kode ${response.status}.`);
  if (body.errors?.length) throw new ServerError('graphql', body.errors[0].message);
  return body.data;
}
