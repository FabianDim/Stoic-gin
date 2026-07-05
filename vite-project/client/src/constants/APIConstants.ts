export const API_URL = (
  import.meta as ImportMeta & {
    env: { VITE_API_URL?: string };
  }
).env.VITE_API_URL;
