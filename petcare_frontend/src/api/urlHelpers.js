const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL || "/api";

export const apiBaseUrl = configuredApiBaseUrl;

export const backendBaseUrl = configuredApiBaseUrl.startsWith("http")
  ? configuredApiBaseUrl.replace(/\/api\/?$/, "")
  : (import.meta.env.VITE_BACKEND_URL || "http://localhost:8080");

export const buildBackendUrl = (path = "") => {
  if (!path) return backendBaseUrl;
  if (/^https?:\/\//i.test(path)) return path;

  return `${backendBaseUrl}${path.startsWith("/") ? path : `/${path}`}`;
};
