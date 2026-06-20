import React from "react";

function TaskKanban({ tasks, onStatusChange, onDelete }) {
  const columns = {
    Pending: tasks.filter((t) => t.status === "Pending"),
    "In Progress": tasks.filter((t) => t.status === "In Progress"),
    Completed: tasks.filter((t) => t.status === "Completed"),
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

  const getColumnDisplayName = (status) => {
    if (status === "Pending") return "📚 To-Study";
    if (status === "In Progress") return "💻 Grinding";
    return "🎓 Passed!";
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="kanban-board">
      {Object.keys(columns).map((status) => (
        <div key={status} className="kanban-column">
          <div className="kanban-column-header">
            <h3>{getColumnDisplayName(status)}</h3>
            <span className="kanban-task-count">{columns[status].length}</span>
          </div>

          <div className="kanban-column-body">
            {columns[status].length === 0 ? (
              <div className="kanban-empty">No tasks in {status}</div>
            ) : (
              columns[status].map((task) => (
                <div key={task._id} className="kanban-card">
                  <div className="kanban-card-header">
                    <span className={`badge prio-badge ${getPriorityColor(task.priority)}`}>
                      {getPriorityEmoji(task.priority)}{task.priority || "Medium"}
                    </span>
                    <button
                      className="kanban-delete-btn"
                      onClick={() => onDelete(task._id)}
                      title="Delete task"
                    >
                      🗑️
                    </button>
                  </div>

                  <h4 className="kanban-title">{task.title}</h4>
                  <p className="kanban-desc">{task.description}</p>

                  <div className="kanban-card-footer">
                    <span className="kanban-date">
                      {task.dueDate ? `⏳ ${formatDate(task.dueDate)}` : "No due date"}
                    </span>

                    <div className="kanban-card-actions">
                      {status !== "Pending" && (
                        <button
                          onClick={() => onStatusChange(task._id, "Pending")}
                          title="Move to Pending"
                          className="kanban-move-btn"
                        >
                          ◀
                        </button>
                      )}
                      {status === "Pending" && (
                        <button
                          onClick={() => onStatusChange(task._id, "In Progress")}
                          title="Move to In Progress"
                          className="kanban-move-btn"
                        >
                          ▶
                        </button>
                      )}
                      {status === "In Progress" && (
                        <>
                          <button
                            onClick={() => onStatusChange(task._id, "Pending")}
                            title="Move to Pending"
                            className="kanban-move-btn"
                          >
                            ◀
                          </button>
                          <button
                            onClick={() => onStatusChange(task._id, "Completed")}
                            title="Move to Completed"
                            className="kanban-move-btn"
                          >
                            ▶
                          </button>
                        </>
                      )}
                      {status === "Completed" && (
                        <button
                          onClick={() => onStatusChange(task._id, "In Progress")}
                          title="Move to In Progress"
                          className="kanban-move-btn"
                        >
                          ◀
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default TaskKanban;
