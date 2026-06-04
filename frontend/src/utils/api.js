import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true, // send httpOnly cookie on every request
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      error.config?.url?.includes("/auth/me")
    ) {
      localStorage.removeItem("authToken");
    }
    return Promise.reject(error);
  },
);

export default API;

// Helper to get full URL for uploaded files
// path is stored as relative e.g. 'events/2026/04/image.jpg'
export const getFileUrl = (path) => {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  // Handle paths that already include /uploads/ prefix
  if (path.startsWith("/uploads/")) {
    const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
    return `${backendUrl}${path}`;
  }
  const backendUrl =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
  return `${backendUrl}/uploads/${path}`;
};
