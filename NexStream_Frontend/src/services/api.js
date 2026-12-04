
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Prevent simultaneous requests from rotating the same refresh token.
let refreshPromise = null;

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response?.data,
  async (error) => {
    const originalRequest = error.config;

    if (!originalRequest) {
      return Promise.reject({
        message: error.message || "Network request failed",
        statusCode: error.response?.status || 500,
        data: error.response?.data || null,
      });
    }

    const authRoutes = [
      "/users/login",
      "/users/register",
      "/users/refresh-token",
      "/users/forgot-password",
      "/users/reset-password",
      "/users/logout",
    ];

    const isAuthRoute = authRoutes.some((route) =>
      originalRequest.url?.includes(route)
    );

    if (error.response?.status !== 401 ||
        originalRequest._retry ||
        isAuthRoute) {
      return Promise.reject({
        message:
          error.response?.data?.message ||
          error.message ||
          "NexStream request failed",
        statusCode: error.response?.status || 500,
        data: error.response?.data || null,
      });
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post(
            `${BASE_URL}/users/refresh-token`,
            {},
            { withCredentials: true }
          )
          .then((response) => response?.data?.data?.accessToken)
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newAccessToken = await refreshPromise;

      if (!newAccessToken) {
        throw new Error("Refresh response did not contain an access token");
      }

      localStorage.setItem("accessToken", newAccessToken);

      if (typeof originalRequest.headers?.set === "function") {
        originalRequest.headers.set(
          "Authorization",
          `Bearer ${newAccessToken}`
        );
      } else {
        originalRequest.headers = {
          ...(originalRequest.headers || {}),
          Authorization: `Bearer ${newAccessToken}`,
        };
      }

      return api(originalRequest);
    } catch (refreshError) {
      redirectToLogin();

      return Promise.reject({
        message:
          refreshError?.response?.data?.message ||
          refreshError?.message ||
          "Session expired. Please log in again.",
        statusCode: refreshError?.response?.status || 401,
        data: refreshError?.response?.data || null,
      });
    }
  }
);

function redirectToLogin() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken"); // Remove legacy storage value.
  localStorage.removeItem("user");

  if (window.location.pathname !== "/login") {
    window.location.href = "/login";
  }
}

export default api;
