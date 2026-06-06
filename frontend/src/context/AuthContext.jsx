import React, { createContext, useState, useEffect, useContext } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize and check user session
  const checkUserSession = async () => {
    try {
      const response = await api.get("/users/profile");
      if (response.data?.success) {
        setUser(response.data.data);
        setIsAuthenticated(true);
      }
    } catch (err) {
      // 401 is expected when no active session - don't log it as an error
      if (err.response?.status !== 401) {
        console.log("Session check error:", err.message);
      }
      // Clean up local storage token if profile check fails
      localStorage.removeItem("accessToken");
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkUserSession();

    // Event listener for token expiration from interceptors
    const handleAuthExpired = () => {
      setUser(null);
      setIsAuthenticated(false);
    };

    window.addEventListener("auth-expired", handleAuthExpired);
    return () => {
      window.removeEventListener("auth-expired", handleAuthExpired);
    };
  }, []);

  // Login handler
  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post("/users/login", { email, password });
      if (response.data?.success) {
        const { user, accessToken } = response.data.data;
        setUser(user);
        setIsAuthenticated(true);
        localStorage.setItem("accessToken", accessToken);
        return { success: true };
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Login failed. Please check your credentials.";
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Register handler
  const register = async (formData) => {
    setLoading(true);
    setError(null);
    try {
      // FormData should be sent without explicitly setting Content-Type header
      // Axios will automatically set it with proper boundary
      const response = await api.post("/users/register", formData);
      
      if (response.data?.success) {
        // After registration, redirect to login page
        // The user doesn't get logged in automatically
        return response.data;
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Registration failed.";
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Logout handler
  const logout = async () => {
    setLoading(true);
    try {
      await api.post("/users/logout");
    } catch (err) {
      console.error("Logout request error:", err);
    } finally {
      // Always clear local state even if api call fails
      localStorage.removeItem("accessToken");
      setUser(null);
      setIsAuthenticated(false);
      setLoading(false);
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        loading,
        error,
        login,
        register,
        logout,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
