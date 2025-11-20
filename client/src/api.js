import axios from "axios";

const API_BASE = "http://localhost:5000";

export const api = axios.create({
  baseURL: `${API_BASE}/api`
});

// attach token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const AUTH_API_BASE = `${API_BASE}/api/auth`;
export const MESSAGES_API_BASE = `${API_BASE}/api/messages`;
export const USERS_API_BASE = `${API_BASE}/api/users`;
export const SOCKET_URL = API_BASE;
