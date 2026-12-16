import axios from "axios";

// Use the Vite proxy by default in development. Set VITE_API_URL for a
// deployed API, for example: VITE_API_URL=https://api.example.com/api
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
