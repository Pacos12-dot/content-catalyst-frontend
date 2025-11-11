import axios from "axios";

const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:3001";

export const apiClient = axios.create({
  baseURL: backendUrl,
});


