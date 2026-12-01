
import dotenv from "dotenv";

dotenv.config({ path: "./.env" });

import { dbConnect } from "./db/dbConnect.js";

// Load app only after environment initialization
const { app } = await import("./app.js");

const PORT = Number(process.env.PORT) || 3000;

// Vercel sets VERCEL to "1".
// Local .env may contain VERCEL=false.

const isVercel =
  process.env.VERCEL === "1" ||
  process.env.VERCEL === "true";

async function startServer() {
  try {
    // Establish database connection before accepting requests
    await dbConnect();

    // Vercel manages its own HTTP server
    if (isVercel) {
      console.log("NexStream running in Vercel environment.");
      return;
    }

    const server = app.listen(PORT);

    // Wait until the HTTP server is actually listening
    await new Promise((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });

    // Handle errors occurring after successful startup
    server.on("error", (error) => {
      console.error("NexStream HTTP Server Error:", error);
      server.close(() => {
        process.exitCode = 1;
      });
    });

    console.log(
      `NexStream Core Engine running at http://127.0.0.1:${PORT}`
    );

    return server;
  } catch (error) {
    console.error("NexStream Boot Control Failure:", error);
    process.exitCode = 1;
  }
}

startServer();
