import axios from "axios";

const API_URL = "/api/tasks";

// Add JWT token to requests if user is logged in
axios.interceptors.request.use(
  (config) => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (user && user.token) {
        config.headers.Authorization = `Bearer ${user.token}`;
      }
    } catch (e) {
      // Ignore parsing errors
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Get tasks with optional query params (search, status, sort, page, limit)
export const getTasks = async (params = {}) => {
  const response = await axios.get(API_URL, { params });
  return response.data; // Returns paginated object { tasks, totalPages, currentPage, totalTasks, stats }
};

// Create a new task (including priority and dueDate)
export const createTask = async (taskData) => {
  const response = await axios.post(API_URL, taskData);
  return response.data;
};

// Update task details (status, title, description, priority, dueDate)
export const updateTask = async (id, taskData) => {
  const response = await axios.put(`${API_URL}/${id}`, taskData);
  return response.data;
};

// Legacy helper compatibility for marking task as completed
export const updateTaskStatus = async (id, status) => {
  return await updateTask(id, { status });
};

// Delete a task by ID
export const deleteTask = async (id) => {
  const response = await axios.delete(`${API_URL}/${id}`);
  return response.data;
};
