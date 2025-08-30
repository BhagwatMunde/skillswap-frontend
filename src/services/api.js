import axios from "axios";
import { refreshToken } from "./authService";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  withCredentials: true, // Important for cookies
});

let refreshTokenPromise = null;

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Only handle 401 (Unauthorized) not 403 (Forbidden)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Prevent multiple refresh attempts
        refreshTokenPromise = refreshTokenPromise || refreshToken();
        const newToken = await refreshTokenPromise;
        refreshTokenPromise = null;

        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem("token");
        window.dispatchEvent(new Event("sessionExpired"));
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
