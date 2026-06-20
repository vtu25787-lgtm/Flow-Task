import React from "react";

function StatsCharts({ tasks, stats }) {
  if (!stats || stats.total === 0) return null;

  const { total, completed } = stats;

  // Completion Percentage
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  // SVG parameters for progress ring
  const radius = 50;
  const stroke = 8;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  // Priority count from current list
  const priorityCount = tasks.reduce(
    (acc, task) => {
      const p = task.priority || "Medium";
      acc[p] = (acc[p] || 0) + 1;
      return acc;
    },
    { High: 0, Medium: 0, Low: 0 }
  );

  const maxPriority = Math.max(priorityCount.High, priorityCount.Medium, priorityCount.Low, 1);

  return (
    <div className="analytics-section">
      <div className="analytics-card progress-card">
        <h3>Task Progress</h3>
        <div className="progress-ring-wrapper">
          <svg height={radius * 2} width={radius * 2} className="progress-ring">
            <defs>
              <linearGradient id="pinkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ec4899" />
                <stop offset="100%" stopColor="#c084fc" />
              </linearGradient>
            </defs>
            <circle
              className="progress-ring-bg"
              stroke="var(--border)"
              fill="transparent"
              strokeWidth={stroke}
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
            <circle
              className="progress-ring-circle"
              stroke="url(#pinkGrad)"
              fill="transparent"
              strokeWidth={stroke}
              strokeDasharray={circumference + " " + circumference}
              style={{ strokeDashoffset }}
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
          </svg>
          <div className="progress-ring-text">
            <span className="percentage">{percentage}%</span>
            <span className="label">Completed</span>
          </div>
        </div>
        <p className="analytics-summary">
          Completed <strong>{completed}</strong> of <strong>{total}</strong> assigned tasks.
        </p>
      </div>

      <div className="analytics-card priorities-card">
        <h3>Current Priorities</h3>
        <div className="priority-bars">
          {["High", "Medium", "Low"].map((prio) => {
            const count = priorityCount[prio];
            const widthPct = (count / maxPriority) * 100;
            const barColors = {
              High: "#fb7185",   // Cute coral red
              Medium: "#f472b6", // Pastel pink
              Low: "#c084fc",    // Soft lavender
            };
            return (
              <div key={prio} className="priority-bar-group">
                <div className="priority-bar-header">
                  <span className="priority-name">{prio}</span>
                  <span className="priority-count">{count} {count === 1 ? "task" : "tasks"}</span>
                </div>
                <div className="priority-bar-track">
                  <div
                    className="priority-bar-fill"
                    style={{
                      width: `${count > 0 ? widthPct : 0}%`,
                      backgroundColor: barColors[prio],
                    }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default StatsCharts;
