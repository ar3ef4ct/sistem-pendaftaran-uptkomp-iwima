import axios from "axios";

let apiURL = import.meta.env.VITE_API_URL;

// Auto-fix localhost for mobile testing on local network
if (apiURL && apiURL.includes("localhost") && window.location.hostname !== "localhost") {
  apiURL = apiURL.replace("localhost", window.location.hostname);
}

const api = axios.create({
  baseURL: apiURL || (window.location.port ? `http://${window.location.hostname}:4000/api` : '/api'),
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
