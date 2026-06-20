const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../server");
const User = require("../models/User");
const Task = require("../models/Task");

const testMongoUri = "mongodb://localhost:27017/taskmanager_test";
let mongoServer;

beforeAll(async () => {
  // Connect to the test database with a short timeout
  try {
    await mongoose.connect(testMongoUri, { serverSelectionTimeoutMS: 2000 });
  } catch (err) {
    console.log("Local MongoDB connection failed for auth tests. Falling back to in-memory MongoDB...");
    const { MongoMemoryServer } = require("mongodb-memory-server");
    mongoServer = await MongoMemoryServer.create({
      binary: { version: "4.4.26" }
    });
    await mongoose.connect(mongoServer.getUri());
  }
});

afterAll(async () => {
  // Cleanup user database and close mongoose connection
  await User.deleteMany({});
  await Task.deleteMany({});
  await mongoose.connection.close();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await User.deleteMany({});
  await Task.deleteMany({});
});

describe("Auth Endpoints", () => {
  it("should register a new user successfully and seed tasks", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test Developer",
        email: "testdev@example.com",
        password: "password123",
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty("token");
    expect(res.body.name).toEqual("Test Developer");
    expect(res.body.email).toEqual("testdev@example.com");

    // Verify task seeding
    const seededTasks = await Task.find({ user: res.body._id });
    expect(seededTasks.length).toEqual(3);
  });

  it("should fail registration if email is already taken", async () => {
    await User.create({
      name: "Existing User",
      email: "testdev@example.com",
      password: "password123",
    });

    const res = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test Developer",
        email: "testdev@example.com",
        password: "password123",
      });

    expect(res.statusCode).toEqual(400);
    expect(res.body.message).toContain("exists");
  });

  it("should login successfully and return token", async () => {
    // Note: User.create uses pre-save to hash, which matches standard flow
    await User.create({
      name: "Login User",
      email: "loginuser@example.com",
      password: "password123",
    });

    const res = await request(app)
      .post("/api/auth/login")
      .send({
        email: "loginuser@example.com",
        password: "password123",
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("token");
    expect(res.body.email).toEqual("loginuser@example.com");
  });

  it("should fail login with incorrect password", async () => {
    await User.create({
      name: "Login User",
      email: "loginuser@example.com",
      password: "password123",
    });

    const res = await request(app)
      .post("/api/auth/login")
      .send({
        email: "loginuser@example.com",
        password: "wrongpassword",
      });

    expect(res.statusCode).toEqual(401);
  });
});
