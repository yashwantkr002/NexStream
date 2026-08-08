import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { corsMiddleware } from './middlewares/cors.middleware.js';

const app = express();

app.use(helmet({
    contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false,
}));


//  API Rate Limiting - DDoS  Brute-Force
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: 'draft-7', 
    legacyHeaders: false, 
    message: {
        success: false,
        platform: 'NexStream',
        message: "Too many requests from this IP, please try again after 15 minutes.",
        statusCode: 429
    }
});

// const allowedOrigins = (process.env.CORS_ORIGIN || '')
//     .split(',')
//     .map(origin => origin.trim())
//     .filter(Boolean);

// console.log("⚡ Effective CORS Allowed Origins:", allowedOrigins);

// // Explicit development origins that Vite commonly uses.
// const defaultDevOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3000', 'http://127.0.0.1:3000'];
// const effectiveAllowedOrigins = [...new Set([...allowedOrigins, ...defaultDevOrigins])];

// // CORS Configuration - Production Ready
// app.use(cors({
//     origin: (origin, callback) => {
//         // curl / non-browser tools may not send Origin; allow them through
//         if (!origin) {
//             callback(null, true);
//             return;
//         }

//         // In development keep it permissive enough for Vite + localhost modes.
//         if (process.env.NODE_ENV !== 'production') {
//             callback(null, true);
//             return;
//         }

//         if (effectiveAllowedOrigins.includes(origin)) {
//             callback(null, true);
//         } else {
//             callback(new Error(`CORS origin not allowed: ${origin}`));
//         }
//     },
//     credentials: true,
//     methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
//     allowedHeaders: ['Content-Type', 'Authorization']
// }));

// Body Parser Middleware
app.use(express.json({
    limit: '16kb'
}));
app.use(express.urlencoded({
    extended: true,
    limit: '16kb'
}));
app.use(corsMiddleware);

// Static files
app.use(express.static("public"));

// Cookie Parser
app.use(cookieParser());

// Enable trust proxy for Vercel/reverse proxies
app.set('trust proxy', 1);

// Request logging middleware (production ready)
app.use((req, res, next) => {
    if (process.env.NODE_ENV === 'development') {
        console.log(`[${new Date().toISOString()}] 🌐 ${req.method} ${req.path}`);
    }
    next();
})

// Routes declaration
import { userRouter } from './routes/user.route.js';
import { videoRouter } from "./routes/video.route.js";
import { likeRouter } from "./routes/like.route.js";
import { commentRouter } from "./routes/comment.route.js";
import { subscriptionRouter } from "./routes/subscription.route.js";
import { playlistRouter } from "./routes/playlist.route.js";
import { channelRouter } from "./routes/channel.route.js";
import videoProgressRouter from './routes/videoProgress.route.js';
import { tweetRouter } from './routes/tweet.route.js';

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        platform: 'NexStream',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development',
        uptime: process.uptime()
    });
});

// add home route
app.get('/', (req, res) => {
    res.status(200).send('🛰️ Welcome to NexStream Core Engine Enterprise API v1.0');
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
app.use('/api/v1/tweets', tweetRouter);

// 404 Not Found Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.method} ${req.path} NexStream network not found`,
        statusCode: 404
    });
});

// Global Error Handler (Must be last)
app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    console.error('❌ NexStream Engine Error:', {
        statusCode,
        message,
        path: req.path,
        method: req.method,
        timestamp: new Date().toISOString()
    });

    res.status(statusCode).json({
        success: false,
        platform: 'NexStream',
        message,
        statusCode,
        ...(process.env.NODE_ENV === 'development' && { error: err.stack })
    });
});

export { app };