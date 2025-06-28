import api from './api';

const ChannelService = {
  getChannelById: async (channelId) => {
    try {
      const response = await api.get(`/channels/${channelId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getChannelVideos: async (channelId) => {
    try {
      const response = await api.get(`/channels/${channelId}/videos`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  toggleSubscription: async (channelId) => {
    try {
      const response = await api.post(`/channels/${channelId}/subscribe`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getRecommendedChannels: async () => {
    try {
      const response = await api.get('/channels/recommended');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getChannelsByCategory: async (category) => {
    try {
      const response = await api.get(`/channels/category/${category}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  updateChannel: async (channelId, data) => {
    try {
      const response = await api.put(`/channels/${channelId}`, data);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getMyChannel: async () => {
    try {
      const response = await api.get('/channels/me');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

export default ChannelService;