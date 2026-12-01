import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

const app = express();

app.use(
  helmet({
    contentSecurityPolicy:
      process.env.NODE_ENV === "production" ? undefined : false,
  })
);

// General API Rate Limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    platform: "NexStream",
    message: "Too many requests. Please try again later.",
    statusCode: 429,
  },
});

// Strict rate limiter for sensitive authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    platform: "NexStream",
    message:
      "Too many authentication attempts. Please try again after 15 minutes.",
    statusCode: 429,
  },
});

// CORS Configuration
const allowedOrigins = (
  process.env.CORS_ORIGIN ||
  process.env.CORS_ORIGINS ||
  ""
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (allowedOrigins.length === 0) {
  console.warn("⚠️ CORS: No allowed origins configured.");
}

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests without an Origin header (e.g. server-to-server)
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    const error = new Error("Not allowed by CORS");
    error.statusCode = 403;

    return callback(error);
  },

  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Request-ID"],
  exposedHeaders: ["X-Request-ID"],
  optionsSuccessStatus: 200,
};

// CORS Configuration - Production Ready

app.use(cors(corsOptions));

// Body Parser Middleware
app.use(
  express.json({
    limit: "16kb",
  })
);
app.use(
  express.urlencoded({
    extended: true,
    limit: "16kb",
  })
);

// Static files
app.use(express.static("public"));

// Cookie Parser
app.use(cookieParser());

// Enable trust proxy for Vercel/reverse proxies
app.set("trust proxy", 1);

// Request logging middleware (production ready)
app.use((req, res, next) => {
  if (process.env.NODE_ENV === "development") {
    console.log(`[${new Date().toISOString()}] 🌐 ${req.method} ${req.path}`);
  }
  next();
});

// Rate limiting for sensitive authentication endpoints
app.use("/api/v1/users/login", authLimiter);
app.use("/api/v1/users/register", authLimiter);
app.use("/api/v1/users/forgot-password", authLimiter);
app.use("/api/v1/users/reset-password", authLimiter);

// General API rate limiting
app.use("/api/v1", apiLimiter);
// Routes declaration
import { userRouter } from "./routes/user.route.js";
import { videoRouter } from "./routes/video.route.js";
import { likeRouter } from "./routes/like.route.js";
import { commentRouter } from "./routes/comment.route.js";
import { subscriptionRouter } from "./routes/subscription.route.js";
import { playlistRouter } from "./routes/playlist.route.js";
import { channelRouter } from "./routes/channel.route.js";
import videoProgressRouter from "./routes/videoProgress.route.js";
import { tweetRouter } from "./routes/tweet.route.js";

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    platform: "NexStream",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
    uptime: process.uptime(),
  });
});

// add home route
app.get("/", (req, res) => {
  res
    .status(200)
    .send("🛰️ Welcome to NexStream Core Engine Enterprise API v1.0");
});

// API Routes
app.use("/api/v1/users", userRouter);
app.use("/api/v1/videos", videoRouter);
app.use("/api/v1/likes", likeRouter);
app.use("/api/v1/comments", commentRouter);
app.use("/api/v1/subscriptions", subscriptionRouter);
app.use("/api/v1/playlists", playlistRouter);
app.use("/api/v1/channels", channelRouter);
app.use("/api/v1/video-progress", videoProgressRouter);
app.use("/api/v1/tweets", tweetRouter);


// 404 Not Found Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.path} NexStream network not found`,
    statusCode: 404,
  });
});

// Global Error Handler (Must be last)
app.use((err, req, res, next) => {
  const statusCode =
    Number.isInteger(err.statusCode) &&
    err.statusCode >= 400 &&
    err.statusCode <= 599
      ? err.statusCode
      : 500;

  const isProduction = process.env.NODE_ENV === "production";

  const message =
    isProduction && statusCode >= 500
      ? "Internal Server Error"
      : err.message || "Request failed";

  console.error("❌ NexStream Engine Error:", {
    statusCode,
    message: err.message,
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString(),
  });

  res.status(statusCode).json({
    success: false,
    platform: "NexStream",
    message,
    statusCode,
    ...(!isProduction && { error: err.stack }),
  });
});
export { app };
