import axios from "axios";

/* One configured client for the whole app. The bearer token is attached here
   only — never from a component or a feature module. */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://petlove.b.goit.study/api",
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("petlove:token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      (error?.code === "ERR_NETWORK"
        ? "Cannot reach the API. Is the backend running?"
        : "Something went wrong. Please try again.");
    return Promise.reject(new Error(message));
  },
);
