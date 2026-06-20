const User = require("../models/User");
const Task = require("../models/Task");
const jwt = require("jsonwebtoken");

// Helper to generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "fallback_secret_key_12345", {
    expiresIn: "30d",
  });
};

// Seed 3 mock tasks for a new user to populate the dashboard on first load
const seedMockTasks = async (userId) => {
  const mockTasks = [
    {
      user: userId,
      title: "🚀 Explore TaskFlow Portal",
      description: "Welcome to TaskFlow! Try editing this task, changing its priority, or marking it as completed.",
      status: "In Progress",
      priority: "High",
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) // 2 days from now
    },
    {
      user: userId,
      title: "🎨 Review Premium UI styling",
      description: "Check out the beautiful glassmorphism theme, dynamic analytics charts, and fluid layout on mobile.",
      status: "Pending",
      priority: "Medium",
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) // 5 days from now
    },
    {
      user: userId,
      title: "📝 Inspect API Docs & Tests",
      description: "Verify the interactive Swagger-like endpoint explorer and run the automated tests configured in the project.",
      status: "Completed",
      priority: "Low",
      dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // yesterday
    }
  ];
  await Task.insertMany(mockTasks);
};

// POST /api/auth/register - Register a new user
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please enter all fields" });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists with this email" });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
    });

    if (user) {
      // Seed mock tasks for the new user so they have a great first experience
      await seedMockTasks(user._id);

      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: "Invalid user data" });
    }
  } catch (error) {
    res.status(500).json({ message: "Registration failed", error: error.message });
  }
};

// POST /api/auth/login - Auth user & get token
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please provide email and password" });
    }

    // Find user (include password field because it has select: false)
    const user = await User.findOne({ email }).select("+password");

    if (user && (await user.matchPassword(password))) {
      res.status(200).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    res.status(500).json({ message: "Login failed", error: error.message });
  }
};

// GET /api/auth/me - Get current user profile (protected)
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (user) {
      res.status(200).json({
        _id: user._id,
        name: user.name,
        email: user.email,
      });
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    res.status(500).json({ message: "Could not fetch profile", error: error.message });
  }
};

module.exports = { registerUser, loginUser, getMe };
