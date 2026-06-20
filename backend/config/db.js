const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/taskmanager";
    console.log(`Attempting to connect to MongoDB at ${mongoUri}...`);
    // Connect with a short timeout of 3 seconds so we don't hang if Mongo is down
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`Local MongoDB connection failed: ${error.message}`);
    console.log("Attempting to start and connect to in-memory MongoDB fallback database...");
    try {
      const { MongoMemoryServer } = require("mongodb-memory-server");
      // Use version 4.4.26 which we just successfully downloaded and cached
      const mongoServer = await MongoMemoryServer.create({
        binary: {
          version: "4.4.26"
        }
      });
      const inMemoryUri = mongoServer.getUri();
      console.log(`In-memory MongoDB server started at: ${inMemoryUri}`);
      
      const conn = await mongoose.connect(inMemoryUri);
      console.log(`MongoDB Connected (In-Memory): ${conn.connection.host}`);
      global.__MONGO_MEMORY_SERVER__ = mongoServer;
    } catch (memError) {
      console.error(`Error starting/connecting to in-memory MongoDB: ${memError.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
