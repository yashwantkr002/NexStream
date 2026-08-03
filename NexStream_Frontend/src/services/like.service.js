import api from './api.js';

const LikeService = {
  // Toggle like status on a video
  toggleVideoLike: async (videoId) => {
    return await api.post(`/likes/like/${videoId}`);
  },

  // Get list of all liked videos for the logged-in user
  getLikedVideos: async () => {
    return await api.get('/likes/videos');
  },

  // Toggle like status on a comment
  toggleCommentLike: async (commentId) => {
    return await api.post(`/likes/like/c/${commentId}`);
  },

  // Toggle like status on a tweet
  toggleTweetLike: async (tweetId) => {
    return await api.post(`/likes/like/t/${tweetId}`);
  },

  // Toggle dislike status on a video
  toggleDislike: async (videoId) => {
    return await api.post(`/likes/dislike/${videoId}`);
  }
};

export default LikeService;