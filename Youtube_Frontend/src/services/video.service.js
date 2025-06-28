import api from "./api";

const VideoService = {
  getAllVideos: async (params = {}) => {
    try {
      const response = await api.get("/videos", { params });
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || error.message || "An unexpected error occurred"
      );
    }
  },

  getVideoById: async (videoId) => {
    try {
      const response = await api.get(`/videos/${videoId}`);
      // console.log('Video fetched:', response.data);
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || error.message || "An unexpected error occurred"
      );
    }
  },

  publishVideo: async (formData) => {
    try {
      const response = await api.post("/videos/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || error.message || "An unexpected error occurred"
      );
    }
  },

  deleteVideo: async (videoId) => {
    try {
      const response = await api.delete(`/videos/${videoId}`);
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || error.message || "An unexpected error occurred"
      );
    }
  },

  getChannelVideos: async (channelId) => {
    try {
      // Assuming endpoint exists or using filter on main endpoint
      const response = await api.get(`/videos/${channelId}/videos`, 
        );
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || error.message || "An unexpected error occurred"
      );
    }
  },

  searchVideos: async (searchQuery, params = {}) => {
    try {
      const response = await api.get("/videos", {
        params: { ...params, query: searchQuery },
      });
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || error.message || "An unexpected error occurred"
      );
    }
  },

  getVideosByCategory: async (params = {}) => {
    try {
      // Assuming your API supports category parameter
      const response = await api.get("/videos", {
        params: { ...params },
      });
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || error.message || "An unexpected error occurred"
      );
    }
  },

  getWatchHistory: async () => {
    try {
      const response = await api.get("/users/history");
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || error.message || "An unexpected error occurred"
      );
    }
  },

  addToWatchHistory: async (videoId) => {
    try {
      const response = await api.post(`/users/history/${videoId}`);
      return response.data;
    } catch (error) {
      throw (
        error.response?.data ||
        error.message ||
        "An unexpected error occurred while adding to watch history"
      );
    }
  },

  getLikedVideos: async () => {
    try {
      const response = await api.get("/videos/liked");
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || error.message || "An unexpected error occurred"
      );
    }
  },

  getRelatedVideos: async (videoId, params = {}) => {
    try {
      const response = await api.get(`/videos/${videoId}/related`, { params });
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || error.message || "An unexpected error occurred"
      );
    }
  },

  clearWatchHistory: async () => {
    try {
      const response = await api.delete("/users/history");
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || error.message || "An unexpected error occurred"
      );
    }
  },

  getSavedVideos: async (params = {}) => {
    try {
      const response = await api.get("/users/saved-videos", { params });
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || error.message || "An unexpected error occurred"
      );
    }
  },

  incrementVideoViews: async (videoId) => {
    try {
      const response = await api.patch(`/videos/${videoId}/view`);
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || error.message || "An unexpected error occurred"
      );
    }
  },
};

export default VideoService;
