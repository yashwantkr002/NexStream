import mongoose from "mongoose";

let isConnected = false;

const dbConnect = async () => {
  if (isConnected && mongoose.connection.readyState === 1) {
    console.log("Using existing MongoDB connection");
    return mongoose.connection;
  }

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI environment variable is not set");
  }

  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      // Connection pooling
      maxPoolSize: 10,
      minPoolSize: 2,
      
      // Timeout configurations (in milliseconds)
      serverSelectionTimeoutMS: 10000,  // Time to select a server
      socketTimeoutMS: 45000,            // Socket timeout
      connectTimeoutMS: 10000,           // Connection timeout
      
      // Keep-alive settings
      keepAlive: true,
      keepAliveInitialDelayMS: 0,
      
      // Retry logic
      retryWrites: true,
      retryReads: true,
      
      // Connection string parser
      useNewUrlParser: true,
      useUnifiedTopology: true,
      
      // Buffer commands while connecting
      bufferCommands: false,  // IMPORTANT: Disable buffering on serverless
    });

    isConnected = conn.connection.readyState === 1;

    console.log("MongoDB connected successfully:", conn.connection.host);
    return conn.connection;

  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    isConnected = false;
    throw err;
  }
};

export { dbConnect };