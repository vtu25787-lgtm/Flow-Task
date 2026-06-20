import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import AddTask from "./pages/AddTask";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ApiDocs from "./pages/ApiDocs";
import PrivateRoute from "./components/PrivateRoute";
import { getCurrentUser } from "./services/authService";
import "./App.css";

function App() {
  const [user, setUser] = useState(() => getCurrentUser());

  // Dark mode state
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("darkMode") === "true";
  });

  // Girl brain mood state
  const [userMood, setUserMood] = useState(() => {
    return localStorage.getItem("userMood") || "☕ Caffeinated";
  });

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      localStorage.setItem("darkMode", !prev);
      return !prev;
    });
  };

  const handleMoodChange = (newMood) => {
    localStorage.setItem("userMood", newMood);
    setUserMood(newMood);
  };

  const handleLogout = () => {
    setUser(null);
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
  };

  return (
    <div className={darkMode ? "app dark" : "app"}>
      <Router>
        <Navbar
          user={user}
          userMood={userMood}
          onLogout={handleLogout}
          darkMode={darkMode}
          toggleDarkMode={toggleDarkMode}
        />
        <main className="main-content">
          <Routes>
            {/* Protected Routes */}
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <Dashboard userMood={userMood} onMoodChange={handleMoodChange} />
                </PrivateRoute>
              }
            />
            <Route
              path="/add-task"
              element={
                <PrivateRoute>
                  <AddTask />
                </PrivateRoute>
              }
            />

            {/* Auth Routes */}
            <Route
              path="/login"
              element={
                user ? (
                  <Navigate to="/" replace />
                ) : (
                  <Login onLoginSuccess={handleLoginSuccess} />
                )
              }
            />
            <Route
              path="/register"
              element={
                user ? (
                  <Navigate to="/" replace />
                ) : (
                  <Register onLoginSuccess={handleLoginSuccess} />
                )
              }
            />

            {/* API Documentation Explorer */}
            <Route path="/api-docs" element={<ApiDocs />} />

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </Router>
    </div>
  );
}

export default App;
