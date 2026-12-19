import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export function getApiError(
  error,
  fallback = "Something went wrong. Please try again.",
) {
  return error?.response?.data?.error?.message || fallback;
}

export default api;
