export function getApiUrl(path: string) {
  // Cloudflare serves the frontend and API on the same origin, as does Vite's proxy.
  return path.startsWith("/") ? path : `/${path}`;
}
