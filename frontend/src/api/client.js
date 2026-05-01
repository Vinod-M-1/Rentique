import axios from "axios";

const envBaseUrl = import.meta.env.VITE_API_URL;
const isDev = import.meta.env.DEV;
const localCandidates = isDev
  ? ["/api", "http://localhost:5000/api", "http://127.0.0.1:5000/api"]
  : ["http://localhost:5000/api", "http://127.0.0.1:5000/api"];

const resolveBaseUrl = () => {
  if (isDev) return "/api";
  if (envBaseUrl) return envBaseUrl;
  return localCandidates[0];
};

const api = axios.create({
  baseURL: resolveBaseUrl(),
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("cloth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalConfig = error.config;
    const isNetworkError = !error.response;
    if (!isNetworkError || !originalConfig || originalConfig.__retried) {
      return Promise.reject(error);
    }

    const currentBase = originalConfig.baseURL || api.defaults.baseURL;
    const fallbackBase = localCandidates.find((url) => url !== currentBase);
    if (!fallbackBase) {
      return Promise.reject(error);
    }

    originalConfig.__retried = true;
    originalConfig.baseURL = fallbackBase;
    api.defaults.baseURL = fallbackBase;
    return api(originalConfig);
  }
);

export default api;
