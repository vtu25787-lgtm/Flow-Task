import React, { useEffect, useState } from "react";
import TaskCard from "../components/TaskCard";
import TaskKanban from "../components/TaskKanban";
import StatsCharts from "../components/StatsCharts";
import { getTasks, updateTask, deleteTask } from "../services/taskService";

const quotesList = [
  { text: "I have 15 tabs open: 12 are StackOverflow, 2 are YouTube lo-fi, and 1 is a late submission portal.", author: "CS Major" },
  { text: "My code works but I don't know why, so I'm not touching it until graduation.", author: "Engineering Student" },
  { text: "Is it really a late submission if it's within the grace period?", author: "Cramming Expert" },
  { text: "The library is my home, the coffee machine is my savior.", author: "Exam Survivor" },
  { text: "May your coffee be strong and your compile errors be zero.", author: "Computer Science 101" },
  { text: "There are two types of students: those who start early, and those who are computer science majors.", author: "Slay Compiler" },
  { text: "Doing it for the degree, compiling it for the future.", author: "Future Dev" }
];

const lofiTracks = [
  { title: "Library Study Session 📚", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { title: "Late Night Lab Grinding 💻", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { title: "Midnight Coffee Chill ☕", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" }
];

const moodOptions = ["☕ Caffeinated", "📚 Cramming", "🥱 Sleep Deprived", "🔥 Focused", "😭 Exam Panic"];

function Dashboard({ userMood, onMoodChange }) {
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

  // Widget States
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [trackIdx, setTrackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.4);
  const [audio] = useState(() => new Audio(lofiTracks[0].url));

  // Audio Side Effects
  useEffect(() => {
    audio.volume = volume;
  }, [volume, audio]);

  useEffect(() => {
    if (isPlaying) {
      audio.play().catch((err) => {
        console.warn("Browser autoplay restrictions prevented sound from starting immediately.");
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, audio]);

  useEffect(() => {
    return () => {
      audio.pause();
    };
  }, [audio]);

  const handleNextTrack = () => {
    audio.pause();
    const nextIdx = (trackIdx + 1) % lofiTracks.length;
    setTrackIdx(nextIdx);
    audio.src = lofiTracks[nextIdx].url;
    if (isPlaying) {
      audio.play().catch(() => {});
    }
  };

  // Rotate Quotes every 7 seconds
  useEffect(() => {
    const quoteInterval = setInterval(() => {
      setQuoteIdx((prev) => (prev + 1) % quotesList.length);
    }, 7000);
    return () => clearInterval(quoteInterval);
  }, []);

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

  // Complete handler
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

      {/* College Student Widgets Section */}
      <div className="widgets-grid">
        {/* Mood Tracker Widget */}
        <div className="widget-card">
          <div>
            <h4 className="widget-title"><span>☕</span> Current Study Vibe</h4>
            <div className="mood-tracker-body">
              {moodOptions.map((mood) => (
                <button
                  key={mood}
                  className={`mood-bubble ${userMood === mood ? "active" : ""}`}
                  onClick={() => onMoodChange(mood)}
                >
                  {mood}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Relatable Quote Widget */}
        <div className="widget-card" style={{ cursor: "pointer" }} onClick={() => setQuoteIdx((quoteIdx + 1) % quotesList.length)}>
          <div>
            <h4 className="widget-title"><span>🎓</span> Study Motivation</h4>
            <div className="quote-carousel">
              <p className="quote-text">"{quotesList[quoteIdx].text}"</p>
              <span className="quote-author">— {quotesList[quoteIdx].author}</span>
            </div>
          </div>
        </div>

        {/* Lofi Beats Vinyl Music Widget */}
        <div className="widget-card">
          <div>
            <h4 className="widget-title"><span>🎵</span> Study Beats</h4>
            <div className="vinyl-player-body">
              <div className="vinyl-disk-wrapper">
                <div className={`vinyl-disk ${isPlaying ? "spinning" : ""}`}>
                  <div className="vinyl-disk-center"></div>
                </div>
              </div>
              <div className="vinyl-controls">
                <span className="music-title">{lofiTracks[trackIdx].title}</span>
                <div className="music-control-buttons">
                  <button
                    className="player-btn"
                    onClick={() => setIsPlaying(!isPlaying)}
                    title={isPlaying ? "Pause Focus Beats" : "Play Focus Beats"}
                  >
                    {isPlaying ? "⏸️" : "▶️"}
                  </button>
                  <button
                    className="player-btn"
                    onClick={handleNextTrack}
                    title="Next Ambient Track"
                  >
                    {/* Skip arrow icon */}
                    ⏭️
                  </button>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="volume-slider"
                  title="Adjust Beat Volume"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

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
            placeholder="Search tasks and assignments..."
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
