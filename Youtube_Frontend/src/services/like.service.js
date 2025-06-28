import api from './api';

const LikeService = {
  toggleVideoLike: async (videoId) => {
    try {
      const response = await api.post(`/likes/like/${videoId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message || 'An unexpected error occurred';
    }
  },
  getLikedVideos: async (videoId) => {
    try {
      const response = await api.get(`/likes/likes/${videoId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message || 'An unexpected error occurred';
    }
  },

  toggleCommentLike: async (commentId) => {
    try {
      const response = await api.post(`/likes/like/c/${commentId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message || 'An unexpected error occurred';
    }
  },

  toggleTweetLike: async (tweetId) => {
    try {
      const response = await api.post(`/likes/like/t/${tweetId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message || 'An unexpected error occurred';
    }
  },

  toggleLike: async (videoId) => {
    try {
      const response = await api.post(`/likes/like/${videoId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message || 'An unexpected error occurred';
    }
  },

  toggleDislike: async (videoId) => {
    try {
      const response = await api.post(`/videos/${videoId}/dislike`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message || 'An unexpected error occurred';
    }
  }
};

export default LikeService;