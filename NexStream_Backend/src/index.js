
import dotenv from "dotenv";

// Load environment variables before importing the Express app.
dotenv.config({ path: "./.env" });

import { dbConnect } from "../src/db/dbConnect.js";

// Import app after environment initialization.
// cloudinary.js reads its configuration during module initialization.
const { app } = await import("../src/app.js");

export default async function handler(req, res) {
  try {
    // Reuses the shared database connection.
    await dbConnect();
  } catch (error) {
    console.error(
      "NexStream database initialization failed:",
      error?.name || "UnknownError"
    );

    return res.status(503).json({
      success: false,
      platform: "NexStream",
      message: "Service temporarily unavailable",
      statusCode: 503,
    });
  }

  return app(req, res);
}
