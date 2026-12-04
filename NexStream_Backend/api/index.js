
import dotenv from "dotenv";

dotenv.config({ path: "./.env" });

import { dbConnect } from "../src/db/dbConnect.js";

// Load app after environment initialization.
const { app } = await import("../src/app.js");

export default async function handler(req, res) {
  try {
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
