import api from './api';

const CommentService = {
  getVideoComments: async (videoId) => {
    try {
      const response = await api.get(`/comments/${videoId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  
  addComment: async (videoId, text) => {
    try {
      const response = await api.post(`/comments/${videoId}`, { text });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  
  updateComment: async (commentId, text) => {
    try {
      const response = await api.put(`/comments/${commentId}`, { text });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  
  deleteComment: async (commentId) => {
    try {
      const response = await api.delete(`/comments/${commentId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  
  toggleLike: async (commentId) => {
    try {
      const response = await api.post(`/comments/${commentId}/toggle-like`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

export default CommentService;