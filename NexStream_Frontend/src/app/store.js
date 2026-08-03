import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import videoReducer from '../features/video/videoSlice';
import subscriptionReducer from '../features/subscription/subscriptionSlice';
import tweetReducer from '../features/tweet/tweetSlice';
import commentReducer from '../features/comment/commentSlice';
import likeReducer from '../features/like/likeSlice';
import playlistReducer from '../features/playlist/playlistSlice';
import dashboardReducer from '../features/dashboard/dashboardSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    video: videoReducer,
    subscription: subscriptionReducer,
    tweet: tweetReducer,
    comment: commentReducer,
    like: likeReducer,
    playlist: playlistReducer,
    dashboard: dashboardReducer,
  },
});