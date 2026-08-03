import api from './api.js';

const VideoProgressService = {
  // Save or update the watch progress of a video
  saveProgress: async (videoId, progress, duration) => {
    return await api.post('/video-progress/save', { videoId, progress, duration });
  },

  // Get progress for a specific video
  getProgress: async (videoId) => {
    return await api.get('/video-progress', { params: { videoId } });
  },

  // Get all watch progress records (e.g., watch history) for the logged-in user
  getAllProgress: async () => {
    return await api.get('/video-progress/all');
  },
};

export default VideoProgressService;