import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api/v1",
  withCredentials: true, // Crucial for sending and receiving HTTP-only cookies
});

// Request interceptor (if we need to attach accessToken in headers in future,
// though we also rely on HTTP-only cookies, it's good practice)
api.interceptors.request.use(
  (config) => {
    // Set Content-Type for JSON requests if not already set and not FormData
    if (!(config.data instanceof FormData) && !config.headers["Content-Type"]) {
      config.headers["Content-Type"] = "application/json";
    }
    
    // If we have an access token stored in memory/sessionStorage, we could attach it,
    // but the backend checks req.cookies.accessToken first, so it works seamlessly.
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for automatic token refresh on 401
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Endpoints that don't need retry on 401 (user is not authenticated, which is expected)
    const noRetryEndpoints = ["/users/profile"];

    // Check if the error status is 401 Unauthorized and not already retried
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Don't retry for certain endpoints - just reject silently
      if (noRetryEndpoints.some(endpoint => originalRequest.url.includes(endpoint))) {
        // Suppress retry for profile check on first load (no active session is OK)
        return Promise.reject(error);
      }

      // If we are already refreshing, queue the request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      // If we got a 401 on the refresh token endpoint itself, clear session and reject
      if (originalRequest.url.includes("/users/refresh-token")) {
        localStorage.removeItem("accessToken");
        // We can trigger a custom event or let AuthContext handle logout
        window.dispatchEvent(new Event("auth-expired"));
        return Promise.reject(error);
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Request token refresh
        const response = await api.post("/users/refresh-token");
        const { accessToken } = response.data.data;
        
        localStorage.setItem("accessToken", accessToken);
        api.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        
        processQueue(null, accessToken);
        isRefreshing = false;
        
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        isRefreshing = false;
        localStorage.removeItem("accessToken");
        window.dispatchEvent(new Event("auth-expired"));
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
