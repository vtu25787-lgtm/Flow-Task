import React, { useEffect, useState } from "react";
import TaskCard from "../components/TaskCard";
import TaskKanban from "../components/TaskKanban";
import StatsCharts from "../components/StatsCharts";
import { getTasks, updateTask, deleteTask } from "../services/taskService";

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter, Search, Sort, Pagination states
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("createdAt:desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState(null);

  // View state: 'grid' or 'kanban'
  const [viewMode, setViewMode] = useState("grid");

  // Fetch tasks on state change
  useEffect(() => {
    fetchTasks();
  }, [filter, search, sort, page]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getTasks({
        status: filter,
        search,
        sort,
        page,
        limit: 6,
      });
      setTasks(data.tasks);
      setTotalPages(data.totalPages);
      setPage(data.currentPage);
      setStats(data.stats);
    } catch (err) {
      setError("Failed to fetch tasks. Please verify your connection.");
    } finally {
      setLoading(false);
    }
  };

  // Status Change handler
  const handleStatusChange = async (id, status) => {
    try {
      await updateTask(id, { status });
      fetchTasks(); // Refetch to recalculate stats and pages
    } catch (err) {
      alert("Could not update task status.");
    }
  };

  // Complete handler (legacy helper)
  const handleComplete = (id) => {
    handleStatusChange(id, "Completed");
  };

  // Delete handler
  const handleDelete = async (id) => {
    const confirm = window.confirm("Are you sure you want to delete this task?");
    if (!confirm) return;

    try {
      await deleteTask(id);
      fetchTasks();
    } catch (err) {
      alert("Could not delete task.");
    }
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1); // reset to page 1 on new search
  };

  const handleFilterChange = (status) => {
    setFilter(status);
    setPage(1); // reset to page 1 on filter change
  };

  return (
    <div className="page-container">
      {/* Visual Analytics Block */}
      {stats && stats.total > 0 && (
        <StatsCharts tasks={tasks} stats={stats} />
      )}

      <div className="dashboard-header-row">
        <div className="page-header">
          <h1>My Project Tasks</h1>
          <p className="subtitle">Track, filter, and organize project milestones</p>
        </div>

        {/* View Mode Toggle Buttons */}
        <div className="view-toggle-bar">
          <button
            className={`toggle-view-btn ${viewMode === "grid" ? "active" : ""}`}
            onClick={() => setViewMode("grid")}
          >
            🎴 List View
          </button>
          <button
            className={`toggle-view-btn ${viewMode === "kanban" ? "active" : ""}`}
            onClick={() => setViewMode("kanban")}
          >
            📋 Kanban Board
          </button>
        </div>
      </div>

      {/* Advanced Filter, Search, and Sort Bar */}
      <div className="search-filter-grid">
        <div className="search-box-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>

        <div className="sort-box-wrapper">
          <label htmlFor="sort-select">Sort By:</label>
          <select
            id="sort-select"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
          >
            <option value="createdAt:desc">Created Date (Newest)</option>
            <option value="createdAt:asc">Created Date (Oldest)</option>
            <option value="dueDate:asc">Due Date (Soonest)</option>
            <option value="dueDate:desc">Due Date (Furthest)</option>
            <option value="title:asc">Title (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="filter-bar">
        {["All", "Pending", "In Progress", "Completed"].map((status) => (
          <button
            key={status}
            className={`filter-btn ${filter === status ? "active" : ""}`}
            onClick={() => handleFilterChange(status)}
          >
            {status}
            {stats && (
              <span className="count-tag">
                {status === "All"
                  ? stats.total
                  : status === "Pending"
                  ? stats.pending
                  : status === "In Progress"
                  ? stats.inProgress
                  : stats.completed}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Loading state */}
      {loading && (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Syncing task board...</p>
        </div>
      )}

      {/* Error display */}
      {error && <div className="error-msg">{error}</div>}

      {/* Main View Mode switch */}
      {!loading && !error && tasks.length === 0 && (
        <div className="empty-state">
          <span className="empty-icon">📭</span>
          <h3>No tasks found</h3>
          <p>
            {search
              ? "No results matched your search keyword."
              : filter === "All"
              ? "Get started by creating your very first task!"
              : `No tasks found with status "${filter}".`}
          </p>
        </div>
      )}

      {!loading && !error && tasks.length > 0 && (
        viewMode === "grid" ? (
          <div className="tasks-grid">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onComplete={handleComplete}
                onDelete={handleDelete}
              />
            ))}
          </div>
        ) : (
          <TaskKanban
            tasks={tasks}
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
          />
        )
      )}

      {/* Pagination Controls */}
      {!loading && !error && totalPages > 1 && (
        <div className="pagination-bar">
          <button
            className="pagination-btn"
            disabled={page === 1}
            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
          >
            ◀ Prev
          </button>
          
          {Array.from({ length: totalPages }, (_, index) => {
            const pageNum = index + 1;
            return (
              <button
                key={pageNum}
                className={`pagination-btn page-num ${page === pageNum ? "active" : ""}`}
                onClick={() => setPage(pageNum)}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            className="pagination-btn"
            disabled={page === totalPages}
            onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
          >
            Next ▶
          </button>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
