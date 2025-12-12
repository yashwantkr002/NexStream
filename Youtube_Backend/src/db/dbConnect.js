import mongoose from "mongoose";

let isConnected = false;

export const dbConnect = async () => {
  if (mongoose.connection.readyState === 1) return; // already connected
  if (mongoose.connection.readyState === 2) return; // connecting

  const { MONGODB_URI, DATABASE_NAME } = process.env;

  if (!MONGODB_URI || !DATABASE_NAME) {
    throw new Error("Missing MONGODB_URI or DATABASE_NAME env variable");
  }

  try {
    const conn = await mongoose.connect(MONGODB_URI, {
      dbName: DATABASE_NAME,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
    });

    isConnected = conn.connection.readyState === 1;
    console.log("MongoDB connected:", conn.connection.host);
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    throw err; // NEVER exit in serverless
  }
};
