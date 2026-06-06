import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { FiLogOut, FiUser, FiMail, FiCalendar, FiCheckCircle } from "react-icons/fi";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      setLoggingOut(false);
    }
  };

  if (!user) return null;

  // Format dates nicely
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Generate fallback avatar letter
  const avatarLetter = user.username ? user.username.charAt(0).toUpperCase() : "?";

  return (
    <div className="dashboard-container">
      <div className="glass-card dashboard-card">
        <div className="auth-header">
          <h2 className="auth-title">User Dashboard</h2>
          <p className="auth-subtitle">Welcome back to your secure space</p>
        </div>

        {/* Profile Avatar Display */}
        <div className="profile-avatar-wrapper">
          {user.userImage ? (
            <img
              src={user.userImage}
              alt={`${user.username}'s profile`}
              className="profile-avatar"
              onError={(e) => {
                // Fallback on image error
                e.target.onerror = null; 
                e.target.style.display = 'none';
                e.target.parentNode.innerHTML = `<div class="profile-avatar" style="display:flex;align-items:center;justify-content:center;font-size:3rem;font-weight:bold;background:linear-gradient(135deg,var(--primary-color),var(--secondary-color));color:#fff;">${avatarLetter}</div>`;
              }}
            />
          ) : (
            <div
              className="profile-avatar"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "3.5rem",
                fontWeight: "bold",
                background: "linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%)",
                color: "#fff",
              }}
            >
              {avatarLetter}
            </div>
          )}
        </div>

        <h3 className="profile-username">@{user.username}</h3>
        <p className="profile-email">{user.email}</p>

        {/* Details card */}
        <div className="profile-details">
          <div className="detail-row">
            <span className="detail-label">Account ID</span>
            <span className="detail-val" style={{ fontFamily: "monospace", fontSize: "0.85rem" }}>
              {user._id}
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Verification Status</span>
            <span className="detail-val" style={{ color: "var(--text-success)", display: "flex", alignItems: "center", gap: "0.25rem" }}>
              <FiCheckCircle /> Verified Session
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Joined On</span>
            <span className="detail-val">{formatDate(user.createdAt)}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Last Updated</span>
            <span className="detail-val">{formatDate(user.updatedAt)}</span>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="btn-primary logout-btn"
          disabled={loggingOut}
        >
          {loggingOut ? (
            <div className="btn-spinner"></div>
          ) : (
            <>
              <FiLogOut />
              <span>Logout Session</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
