import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { logout } from "../services/authService";

function Navbar({ user, userMood, onLogout, darkMode, toggleDarkMode }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogoutClick = () => {
    logout();
    onLogout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon">🎓</span>
        <span className="brand-name">TaskFlow</span>
      </div>

      <div className="navbar-links">
        {user ? (
          <>
            <Link
              to="/"
              className={`nav-link ${location.pathname === "/" ? "active" : ""}`}
            >
              {location.pathname === "/" ? "⚡ " : ""}Dashboard
            </Link>
            <Link
              to="/add-task"
              className={`nav-link ${location.pathname === "/add-task" ? "active" : ""}`}
            >
              {location.pathname === "/add-task" ? "⚡ " : ""}+ Add Task
            </Link>
          </>
        ) : null}
        <Link
          to="/api-docs"
          className={`nav-link ${location.pathname === "/api-docs" ? "active" : ""}`}
        >
          {location.pathname === "/api-docs" ? "⚡ " : ""}📂 API Docs
        </Link>
      </div>

      <div className="navbar-actions">
        {user && (
          <div className="user-profile-menu">
            <span className="user-avatar">👤</span>
            <span className="user-name">{user.name}</span>
            {userMood && <span className="user-mood">{userMood}</span>}
            <button className="logout-btn" onClick={handleLogoutClick}>
              Logout
            </button>
          </div>
        )}
        <button className="dark-mode-btn" onClick={toggleDarkMode}>
          {darkMode ? "☀️ Light" : "🌙 Dark"}
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
