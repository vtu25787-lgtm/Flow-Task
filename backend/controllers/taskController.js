const Task = require("../models/Task");

// GET /api/tasks - Get all tasks for logged-in user with search, filter, sorting, and pagination
const getAllTasks = async (req, res) => {
  try {
    const userId = req.user.id;

    // Destructure query parameters
    const { search, status, sort, page = 1, limit = 6 } = req.query;

    // Build query object
    const query = { user: userId };

    // Search filter (title or description)
    if (search && search.trim() !== "") {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    // Status filter
    if (status && status !== "All") {
      query.status = status;
    }

    // Sorting
    let sortOption = {};
    if (sort) {
      const [field, order] = sort.split(":");
      const sortOrder = order === "asc" ? 1 : -1;
      sortOption[field] = sortOrder;
    } else {
      sortOption["createdAt"] = -1; // Default newest first
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute query with count
    const totalTasks = await Task.countDocuments(query);
    const tasks = await Task.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum);

    // Calculate user-level statistics (overall, not just current page/filters)
    const userStats = {
      total: await Task.countDocuments({ user: userId }),
      pending: await Task.countDocuments({ user: userId, status: "Pending" }),
      inProgress: await Task.countDocuments({ user: userId, status: "In Progress" }),
      completed: await Task.countDocuments({ user: userId, status: "Completed" }),
    };

    res.status(200).json({
      tasks,
      currentPage: pageNum,
      totalPages: Math.ceil(totalTasks / limitNum),
      totalTasks,
      stats: userStats,
    });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

// POST /api/tasks - Create a new task for logged-in user
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    const userId = req.user.id;

    // Basic validation
    if (!title || title.trim() === "") {
      return res.status(400).json({ message: "Title is required" });
    }
    if (!description || description.trim().length < 20) {
      return res.status(400).json({ message: "Description must be at least 20 characters" });
    }

    const task = await Task.create({
      user: userId,
      title,
      description,
      status: status || "Pending",
      priority: priority || "Medium",
      dueDate: dueDate || null,
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: "Could not create task", error: error.message });
  }
};

// PUT /api/tasks/:id - Update task (status, title, description, priority, dueDate)
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const updateData = req.body;

    // Check if task exists and belongs to user
    const task = await Task.findOne({ _id: id, user: userId });
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Update fields
    if (updateData.title !== undefined) {
      if (updateData.title.trim() === "") {
        return res.status(400).json({ message: "Title is required" });
      }
      task.title = updateData.title;
    }
    if (updateData.description !== undefined) {
      if (updateData.description.trim().length < 20) {
        return res.status(400).json({ message: "Description must be at least 20 characters" });
      }
      task.description = updateData.description;
    }
    if (updateData.status !== undefined) {
      task.status = updateData.status;
    }
    if (updateData.priority !== undefined) {
      task.priority = updateData.priority;
    }
    if (updateData.dueDate !== undefined) {
      task.dueDate = updateData.dueDate;
    }

    const updatedTask = await task.save();
    res.status(200).json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: "Could not update task", error: error.message });
  }
};

// DELETE /api/tasks/:id - Delete a task
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const task = await Task.findOneAndDelete({ _id: id, user: userId });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete task", error: error.message });
  }
};

module.exports = { getAllTasks, createTask, updateTask, deleteTask };
