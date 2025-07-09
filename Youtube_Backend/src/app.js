import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
const app = express();
app.use(cors({
    origin: "*"
}))
app.use(express.json({
    limit: '16kb'    
}));
app.use(express.urlencoded({ extended: true,limit: '16kb', }));
app.use(express.static("public"))

app.use(cookieParser({
    maxAge: 24 * 60 * 60 * 1000, // 1 day
    httpOnly: true, // Prevents client-side JavaScript from accessing the cookie
    // secure: process.env.NODE_ENV === 'production', // Use secure cookies in production
}));

//routes declaration
import { userRouter } from './routes/user.route.js';
import { videoRouter } from "./routes/video.route.js";
import { likeRouter } from "./routes/like.route.js";
import { commentRouter } from "./routes/comment.route.js";
import { subscriptionRouter } from "./routes/subscription.route.js";
import { playlistRouter } from "./routes/playlist.route.js";
import { channelRouter } from "./routes/channel.route.js";
import videoProgressRouter from './routes/videoProgress.route.js';
app.use('/api/v1/users', userRouter);
app.use('/api/v1/videos', videoRouter);
app.use('/api/v1/likes', likeRouter);
app.use('/api/v1/comments', commentRouter);
app.use('/api/v1/subscriptions', subscriptionRouter);
app.use('/api/v1/playlists', playlistRouter);
app.use('/api/v1/channels', channelRouter);
app.use('/api/v1/video-progress', videoProgressRouter);

export {app}