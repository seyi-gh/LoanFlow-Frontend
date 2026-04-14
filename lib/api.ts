import axios from "axios";
import { clearSession } from "@/lib/auth";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
const isInsecureNonLocalApiUrl =
  apiBaseUrl?.startsWith("http://") &&
  !apiBaseUrl.includes("localhost") &&
  !apiBaseUrl.includes("127.0.0.1");

if (process.env.NODE_ENV === "production" && isInsecureNonLocalApiUrl) {
  console.error("NEXT_PUBLIC_API_URL should use HTTPS in production.");
}

const api = axios.create({
  baseURL: apiBaseUrl || undefined,
  timeout: 10000,
  headers: {
    "X-Requested-With": "XMLHttpRequest",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const requestUrl = String(err.config?.url ?? "");
    const isAuthRequest = requestUrl.includes("/api/auth/login") || requestUrl.includes("/api/auth/register");

    if (err.response?.status === 401 && !isAuthRequest) {
      clearSession();
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

export default api;