import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

const app = express();

// CORS Configuration - Production Ready
const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:5173',
    process.env.CORS_ORIGIN
].filter(Boolean);

app.use(cors({
    origin: process.env.NODE_ENV === 'production' ? allowedOrigins : '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body Parser Middleware
app.use(express.json({
    limit: '16kb'
}));
app.use(express.urlencoded({
    extended: true,
    limit: '16kb'
}));

// Static files
app.use(express.static("public"));

// Cookie Parser
app.use(cookieParser());

// Enable trust proxy for Vercel/reverse proxies
app.set('trust proxy', 1);

// Request logging middleware (production ready)
app.use((req, res, next) => {
    if (process.env.NODE_ENV === 'development') {
        console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    }
    next();
});

// Routes declaration
import { userRouter } from './routes/user.route.js';
import { videoRouter } from "./routes/video.route.js";
import { likeRouter } from "./routes/like.route.js";
import { commentRouter } from "./routes/comment.route.js";
import { subscriptionRouter } from "./routes/subscription.route.js";
import { playlistRouter } from "./routes/playlist.route.js";
import { channelRouter } from "./routes/channel.route.js";
import videoProgressRouter from './routes/videoProgress.route.js';

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development',
        uptime: process.uptime()
    });
});

// add home route
app.get('/', (req, res) => {
    res.status(200).send('Welcome to the Video Platform API');
});

// API Routes
app.use('/api/v1/users', userRouter);
app.use('/api/v1/videos', videoRouter);
app.use('/api/v1/likes', likeRouter);
app.use('/api/v1/comments', commentRouter);
app.use('/api/v1/subscriptions', subscriptionRouter);
app.use('/api/v1/playlists', playlistRouter);
app.use('/api/v1/channels', channelRouter);
app.use('/api/v1/video-progress', videoProgressRouter);

// 404 Not Found Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.method} ${req.path} not found`,
        statusCode: 404
    });
});

// Global Error Handler (Must be last)
app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    console.error('❌ Error:', {
        statusCode,
        message,
        path: req.path,
        method: req.method,
        timestamp: new Date().toISOString()
    });

    res.status(statusCode).json({
        success: false,
        message,
        statusCode,
        ...(process.env.NODE_ENV === 'development' && { error: err.stack })
    });
});

export { app };