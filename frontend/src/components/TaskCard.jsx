import React from "react";

function TaskCard({ task, onComplete, onDelete }) {
  // Decide badge color based on status
  const getStatusColor = (status) => {
    if (status === "Completed") return "badge-completed";
    if (status === "In Progress") return "badge-inprogress";
    return "badge-pending";
  };

  const getStatusEmoji = (status) => {
    if (status === "Completed") return "🎓 ";
    if (status === "In Progress") return "💻 ";
    return "📚 ";
  };

  const getPriorityColor = (prio) => {
    if (prio === "High") return "badge-danger";
    if (prio === "Medium") return "badge-primary";
    return "badge-secondary";
  };

  const getPriorityEmoji = (prio) => {
    if (prio === "High") return "🚨 ";
    if (prio === "Medium") return "📝 ";
    return "☕ ";
  };

  // Format date nicely
  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="task-card">
      <div className="task-card-header">
        <h3 className="task-title">{task.title}</h3>
        <div className="badge-row">
          <span className={`badge ${getStatusColor(task.status)}`}>
            {getStatusEmoji(task.status)}{task.status}
          </span>
          <span className={`badge prio-badge ${getPriorityColor(task.priority)}`}>
            {getPriorityEmoji(task.priority)}{task.priority || "Medium"}
          </span>
        </div>
      </div>

      <p className="task-description">{task.description}</p>

      <div className="task-footer">
        <div className="task-dates">
          <span className="task-date">📅 Created: {formatDate(task.createdAt)}</span>
          {task.dueDate && (
            <span className="task-date due-date">⏳ Due: {formatDate(task.dueDate)}</span>
          )}
        </div>

        <div className="task-actions">
          {task.status !== "Completed" && (
            <button
              className="btn btn-success"
              onClick={() => onComplete(task._id)}
            >
              ✅ Complete
            </button>
          )}
          <button
              className="btn btn-danger"
              onClick={() => onDelete(task._id)}
            >
              🗑️ Delete
            </button>
        </div>
      </div>
    </div>
  );
}

export default TaskCard;
