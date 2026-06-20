import React, { useState } from "react";
import axios from "axios";
import { getCurrentUser } from "../services/authService";

function ApiDocs() {
  const [responseOutput, setResponseOutput] = useState("");
  const [loadingEndpoint, setLoadingEndpoint] = useState("");

  const endpoints = [
    {
      method: "POST",
      path: "/api/auth/register",
      description: "Register a new user. Seeding included.",
      body: {
        name: "Test Developer",
        email: "developer@example.com",
        password: "password123",
      },
    },
    {
      method: "POST",
      path: "/api/auth/login",
      description: "Authenticate user and obtain JWT token.",
      body: {
        email: "developer@example.com",
        password: "password123",
      },
    },
    {
      method: "GET",
      path: "/api/auth/me",
      description: "Fetch current authenticated user profile.",
      requiresAuth: true,
    },
    {
      method: "GET",
      path: "/api/tasks",
      description: "Retrieve paginated, filtered user tasks.",
      queryParams: "search=&status=All&sort=createdAt:desc&page=1&limit=6",
      requiresAuth: true,
    },
    {
      method: "POST",
      path: "/api/tasks",
      description: "Create a new task.",
      body: {
        title: "Test Task from Playground",
        description: "This task was automatically created via the interactive API Explorer page.",
        status: "Pending",
        priority: "High",
      },
      requiresAuth: true,
    },
  ];

  const handleTest = async (ep) => {
    setLoadingEndpoint(ep.path);
    setResponseOutput("Fetching response...");
    try {
      const user = getCurrentUser();
      const headers = {};
      if (ep.requiresAuth && user && user.token) {
        headers.Authorization = `Bearer ${user.token}`;
      }

      let res;
      let fullUrl = ep.path;
      if (ep.queryParams) {
        fullUrl += `?${ep.queryParams}`;
      }

      if (ep.method === "GET") {
        res = await axios.get(fullUrl, { headers });
      } else if (ep.method === "POST") {
        res = await axios.post(fullUrl, ep.body, { headers });
      }

      setResponseOutput(JSON.stringify(res.data, null, 2));
    } catch (err) {
      setResponseOutput(
        JSON.stringify(
          {
            status: err.response?.status || "Connection Error",
            message: err.response?.data?.message || err.message,
            error: err.response?.data || err.toString(),
          },
          null,
          2
        )
      );
    } finally {
      setLoadingEndpoint("");
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>API Explorer Playground</h1>
        <p className="subtitle">
          Test the backend REST endpoints interactively. Requests to protected endpoints will automatically pass your current session token.
        </p>
      </div>

      <div className="api-layout">
        <div className="endpoints-list">
          {endpoints.map((ep, idx) => (
            <div key={idx} className="endpoint-card">
              <div className="endpoint-meta">
                <span className={`method-badge ${ep.method.toLowerCase()}`}>{ep.method}</span>
                <code className="endpoint-path">{ep.path}</code>
              </div>
              <p className="endpoint-desc">{ep.description}</p>

              {ep.body && (
                <div className="payload-box">
                  <strong>JSON Payload Structure:</strong>
                  <pre>{JSON.stringify(ep.body, null, 2)}</pre>
                </div>
              )}

              {ep.requiresAuth && (
                <div className="auth-indicator">
                  🔒 Bearer Token Authorization required
                </div>
              )}

              <button
                className="btn btn-primary api-test-btn"
                disabled={loadingEndpoint !== ""}
                onClick={() => handleTest(ep)}
              >
                {loadingEndpoint === ep.path ? "Sending Request..." : "Send Request"}
              </button>
            </div>
          ))}
        </div>

        <div className="playground-output-wrapper">
          <div className="output-header">
            <h3>JSON Response Console</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => setResponseOutput("")}>
              Clear Terminal
            </button>
          </div>
          <div className="output-body">
            <pre className="output-json">
              {responseOutput || '// Click "Send Request" to invoke any REST API and view JSON outputs.'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ApiDocs;
