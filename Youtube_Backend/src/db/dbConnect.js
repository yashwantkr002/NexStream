import mongoose from "mongoose";

let isConnected = false;

const dbConnect = async () => {
  if (isConnected || mongoose.connection.readyState === 1) {
    return;
  }

  if (!process.env.MONGODB_URI || !process.env.DATABASE_NAME) {
    throw new Error("Missing MongoDB environment variables");
  }

  const uri = `${process.env.MONGODB_URI}${process.env.DATABASE_NAME}`;

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });

    isConnected = conn.connection.readyState === 1;

    console.log("MongoDB connected:", conn.connection.host);

  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    // NEVER exit the process on Vercel
    throw err;
  }
};

export { dbConnect };