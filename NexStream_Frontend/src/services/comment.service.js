import api from './api.js';

const CommentService = {
  // Get all comments for a video
  getVideoComments: async (videoId) => {
    return await api.get(`/comments/${videoId}`);
  },
  
  // Add a new comment
  addComment: async (videoId, text) => {
    return await api.post(`/comments/${videoId}`, { text });
  },
  
  // Update an existing comment
  updateComment: async (commentId, text) => {
    return await api.put(`/comments/${commentId}`, { text });
  },
  
  // Delete a comment
  deleteComment: async (commentId) => {
    return await api.delete(`/comments/${commentId}`);
  },
  
  // Toggle like status on a comment
  toggleLike: async (commentId) => {
    return await api.post(`/comments/${commentId}/toggle-like`);
  },
};

export default CommentService;