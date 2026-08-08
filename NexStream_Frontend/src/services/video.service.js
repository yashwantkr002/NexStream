import api from "./api.js";

const VideoService = {
  // 1. Upload new video stream (FormData handles boundaries natively)
  uploadVideo: async (videoFormData) => {
    return await api.post("/videos/upload", videoFormData);
  },

  // 2. Fetch all public videos feed catalog (Supports page, limit)
  getAllVideos: async (page = 1, limit = 12) => {
    return await api.get(`/videos?page=${page}&limit=${limit}`);
  },

  // 3. Resolve single stream metadata
  getVideo: async (videoId) => {
    return await api.get(`/videos/${videoId}`);
  },

  // 4. Terminate asset pipeline mappings
  deleteVideo: async (videoId) => {
    return await api.delete(`/videos/${videoId}`);
  },

  // 5. Query cluster indexing
  searchVideos: async (query, category, page = 1, limit = 12) => {
    return await api.get("/videos/search", {
      params: { q: query, category, page, limit }
    });
  },

  // 6. Fetch hot streaming list
  getTrendingVideos: async (limit = 10) => {
    return await api.get(`/videos/trending?limit=${limit}`);
  },

  // 7. Local category list fetch
  getVideosByCategory: async (category, page = 1, limit = 12) => {
    return await api.get(`/videos/category/${category}?page=${page}&limit=${limit}`);
  },

  // 8. Local context category mapping references
  getRelatedVideos: async (videoId) => {
    return await api.get(`/videos/${videoId}/related`);
  },

  // 9. Corrected Channel Specific Catalog Sync Endpoint
  getChannelVideos: async (channelId) => {
    return await api.get(`/channels/${channelId}/videos`);
  },

  // 10. Pull watch metrics history
  getWatchHistory: async () => {
    return await api.get("/users/history");
  },

  // 11. Append item to recent watch node
  addToWatchHistory: async (videoId) => {
    return await api.post(`/users/history/${videoId}`);
  },

  // 12. Clear full history logs
  clearWatchHistory: async () => {
    return await api.delete("/users/history");
  },

  // 13. Pull saved arrays catalog
  getLikedVideos: async () => {
    return await api.get("/videos/liked");
  },

  // 14. Pull saved videos catalog (uses the same endpoint until a dedicated saved-videos API is available)
  getSavedVideos: async () => {
    return await api.get("/videos/liked");
  }
};

export default VideoService;