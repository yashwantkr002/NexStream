import api from './api';

export const VideoProgressService = {
  saveProgress: (videoId, progress, duration) =>
    api.post('/video-progress/save', { videoId, progress, duration }),

  getProgress: (videoId) =>
    api.get('/video-progress', { params: { videoId } }),

  getAllProgress: () =>
    api.get('/video-progress/all'),
};
