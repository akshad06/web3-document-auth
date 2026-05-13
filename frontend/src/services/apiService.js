import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_URL;

export const getApiBaseUrl = () => configuredApiUrl || "/api";

export const getApiOrigin = () => {
  const baseUrl = getApiBaseUrl();

  if (/^https?:\/\//i.test(baseUrl)) {
    return baseUrl.replace(/\/api\/?$/, "");
  }

  if (typeof window === "undefined") {
    return "";
  }

  return window.location.origin;
};

const api = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
