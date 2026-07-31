export const API_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");

export function getApiUrl(path: string) {
  if (!API_URL) {
    return path;
  }

  return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}
