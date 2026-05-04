import axios from "axios";

const STORAGE_KEY = "civicroad-user";

const apiBaseUrl = (
  process.env.REACT_APP_API_URL || "http://localhost:4000"
).replace(/\/$/, "");

const apiClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

function getStoredUser() {
  try {
    const storedUser = localStorage.getItem(STORAGE_KEY);
    return storedUser ? JSON.parse(storedUser) : null;
  } catch (error) {
    console.error("Erreur lecture localStorage :", error);
    return null;
  }
}

apiClient.interceptors.request.use(
  (config) => {
    const storedUser = getStoredUser();

    if (!storedUser) {
      return config;
    }

    config.headers = config.headers || {};

    if (storedUser.token) {
      config.headers.Authorization = `Bearer ${storedUser.token}`;
    }

    if (storedUser.id) {
      config.headers["x-user-id"] = String(storedUser.id);
    }

    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error?.config?.url?.includes("/auth/login");

    if (error?.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem(STORAGE_KEY);

      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export function getAssetUrl(relativePath) {
  if (!relativePath) return null;

  if (
    relativePath.startsWith("http://") ||
    relativePath.startsWith("https://")
  ) {
    return relativePath;
  }

  return `${apiBaseUrl}${relativePath}`;
}

export function getApiBaseUrl() {
  return apiBaseUrl;
}

export default apiClient;