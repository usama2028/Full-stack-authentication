import React, { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FiMail, FiLock, FiUser, FiCamera, FiEye, FiEyeOff, FiAlertTriangle, FiCheckCircle } from "react-icons/fi";

const Register = () => {
  const { register, error, clearError } = useAuth();
  
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [localError, setLocalError] = useState("");
  
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setLocalError("Image must be smaller than 5MB");
        return;
      }
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setLocalError("");
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  const validateForm = () => {
    if (!username || !email || !password || !confirmPassword) {
      setLocalError("All fields are required");
      return false;
    }

    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    if (!usernameRegex.test(username)) {
      setLocalError("Username must be 3-20 characters, alphanumeric and underscores only");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setLocalError("Invalid email format");
      return false;
    }

    if (password.length < 8) {
      setLocalError("Password must be at least 8 characters");
      return false;
    }

    if (password !== confirmPassword) {
      setLocalError("Passwords do not match");
      return false;
    }

    setLocalError("");
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();

    if (!validateForm()) return;

    setLoading(true);

    // Build FormData
    const formData = new FormData();
    formData.append("username", username);
    formData.append("email", email);
    formData.append("password", password);
    if (profileImage) {
      formData.append("profileImage", profileImage);
    }

    try {
      await register(formData);
      setSuccess(true);
      // Wait for 2 seconds before redirecting to login page
      setTimeout(() => {
        navigate("/login");
      }, 2200);
    } catch (err) {
      console.error("Register component error:", err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <div className="glass-card">
        <div className="auth-header">
          <h2 className="auth-title">Create Account</h2>
          <p className="auth-subtitle">Join us to start managing your profile</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Avatar upload */}
          <div className="avatar-upload-group">
            <div className="avatar-preview-container" onClick={triggerFileInput}>
              {imagePreview ? (
                <>
                  <img src={imagePreview} alt="Avatar Preview" className="avatar-img" />
                  <div className="avatar-hover-overlay">Change</div>
                </>
              ) : (
                <div className="avatar-placeholder">
                  <FiCamera className="avatar-placeholder-icon" />
                  <span>Add Photo</span>
                </div>
              )}
            </div>
            <input
              type="file"
              ref={fileInputRef}
              className="avatar-file-input"
              accept="image/*"
              onChange={handleFileChange}
            />
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.5rem" }}>
              Optional Profile Image (Max 5MB)
            </span>
          </div>

          {/* Username field */}
          <div className="form-group">
            <label className="form-label" htmlFor="register-username">
              Username
            </label>
            <div className="input-container">
              <input
                id="register-username"
                type="text"
                className="form-input"
                placeholder="john_doe"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (localError) setLocalError("");
                  clearError();
                }}
                required
              />
              <FiUser className="input-icon" />
            </div>
          </div>

          {/* Email field */}
          <div className="form-group">
            <label className="form-label" htmlFor="register-email">
              Email Address
            </label>
            <div className="input-container">
              <input
                id="register-email"
                type="email"
                className="form-input"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (localError) setLocalError("");
                  clearError();
                }}
                required
              />
              <FiMail className="input-icon" />
            </div>
          </div>

          {/* Password field */}
          <div className="form-group">
            <label className="form-label" htmlFor="register-password">
              Password
            </label>
            <div className="input-container">
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                className="form-input"
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (localError) setLocalError("");
                  clearError();
                }}
                required
              />
              <FiLock className="input-icon" />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>

          {/* Confirm Password field */}
          <div className="form-group">
            <label className="form-label" htmlFor="register-confirmPassword">
              Confirm Password
            </label>
            <div className="input-container">
              <input
                id="register-confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                className="form-input"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (localError) setLocalError("");
                  clearError();
                }}
                required
              />
              <FiLock className="input-icon" />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn-primary"
            disabled={loading || success}
            id="register-submit-btn"
          >
            {loading ? <div className="btn-spinner"></div> : "Create Account"}
          </button>
        </form>

        {/* Status Alerts */}
        {(localError || error) && (
          <div className="alert alert-error" style={{ marginTop: "1.5rem", marginBottom: 0 }}>
            <FiAlertTriangle style={{ flexShrink: 0 }} />
            <span>{localError || error}</span>
          </div>
        )}

        {success && (
          <div className="alert alert-success" style={{ marginTop: "1.5rem", marginBottom: 0 }}>
            <FiCheckCircle style={{ flexShrink: 0 }} />
            <span>Registration successful! Redirecting to login...</span>
          </div>
        )}

        <p className="auth-footer-text">
          Already have an account?{" "}
          <Link to="/login" onClick={clearError}>
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
