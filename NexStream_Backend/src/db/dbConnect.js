
import mongoose from "mongoose";

let connectionPromise = null;

export const dbConnect = async () => {
  // Return immediately when MongoDB is already connected.
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  // Concurrent requests share the same initial connection attempt.
  if (connectionPromise) {
    return connectionPromise;
  }

  const { MONGODB_URI, DATABASE_NAME } = process.env;

  if (!MONGODB_URI || !DATABASE_NAME) {
    throw new Error(
      "Missing MONGODB_URI or DATABASE_NAME environment variable"
    );
  }

  connectionPromise = mongoose
    .connect(MONGODB_URI, {
      dbName: DATABASE_NAME,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
      minPoolSize: 2,
    })
    .then(() => {
      console.log("MongoDB connected:", mongoose.connection.host);
      return mongoose;
    })
    .catch((error) => {
      // Allow a new attempt if the initial connection fails.
      connectionPromise = null;

      console.error(
        "MongoDB connection failed:",
        error?.name || "UnknownError"
      );

      throw error;
    });

  return connectionPromise;
};
