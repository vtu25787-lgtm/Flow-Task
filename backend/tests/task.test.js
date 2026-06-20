const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../server");
const User = require("../models/User");
const Task = require("../models/Task");
const jwt = require("jsonwebtoken");

const testMongoUri = "mongodb://localhost:27017/taskmanager_test";

let userToken;
let otherUserToken;
let testUserId;
let otherUserId;
let testTaskId;

beforeAll(async () => {
  await mongoose.connect(testMongoUri);
});

afterAll(async () => {
  await User.deleteMany({});
  await Task.deleteMany({});
  await mongoose.connection.close();
});

beforeEach(async () => {
  await User.deleteMany({});
  await Task.deleteMany({});

  // Create two users for auth scoping checks
  const user = await User.create({
    name: "Main User",
    email: "main@example.com",
    password: "password123",
  });
  testUserId = user._id;
  userToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET || "fallback_secret_key_12345");

  const otherUser = await User.create({
    name: "Other User",
    email: "other@example.com",
    password: "password123",
  });
  otherUserId = otherUser._id;
  otherUserToken = jwt.sign({ id: otherUser._id }, process.env.JWT_SECRET || "fallback_secret_key_12345");

  // Create a test task for Main User
  const task = await Task.create({
    user: testUserId,
    title: "Main User's Task Title",
    description: "This is a long description with more than 20 characters for main user.",
    status: "Pending",
    priority: "High",
  });
  testTaskId = task._id;
});

describe("Task Endpoints", () => {
  it("should fail GET /api/tasks without authorization header", async () => {
    const res = await request(app).get("/api/tasks");
    expect(res.statusCode).toEqual(401);
  });

  it("should fetch user's tasks with stats, excluding other user's tasks", async () => {
    // Create an other user's task
    await Task.create({
      user: otherUserId,
      title: "Other User's Task Title",
      description: "This is a long description with more than 20 characters for other user.",
      status: "In Progress",
    });

    const res = await request(app)
      .get("/api/tasks")
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.tasks.length).toEqual(1);
    expect(res.body.tasks[0].title).toEqual("Main User's Task Title");
    expect(res.body.stats.total).toEqual(1);
  });

  it("should create a new task linked to current user", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        title: "New Created Task Title",
        description: "This description is also quite long, over 20 characters.",
        status: "In Progress",
        priority: "Low",
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.title).toEqual("New Created Task Title");
    expect(res.body.user).toEqual(testUserId.toString());
  });

  it("should fail task creation if description is less than 20 chars", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        title: "Short description task",
        description: "Too short",
      });

    expect(res.statusCode).toEqual(400);
  });

  it("should update a task's fields", async () => {
    const res = await request(app)
      .put(`/api/tasks/${testTaskId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        status: "Completed",
        priority: "Low",
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body.status).toEqual("Completed");
    expect(res.body.priority).toEqual("Low");
  });

  it("should fail updating other user's task", async () => {
    const res = await request(app)
      .put(`/api/tasks/${testTaskId}`)
      .set("Authorization", `Bearer ${otherUserToken}`)
      .send({
        status: "Completed",
      });

    expect(res.statusCode).toEqual(404);
  });

  it("should delete a task", async () => {
    const res = await request(app)
      .delete(`/api/tasks/${testTaskId}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.statusCode).toEqual(200);

    const checkTask = await Task.findById(testTaskId);
    expect(checkTask).toBeNull();
  });

  it("should fail deleting other user's task", async () => {
    const res = await request(app)
      .delete(`/api/tasks/${testTaskId}`)
      .set("Authorization", `Bearer ${otherUserToken}`);

    expect(res.statusCode).toEqual(404);
  });
});
