import api from "./api.js";

const ChannelService = {
  // 1. Resolve channel identity profile metadata
  getChannelById: async (channelId) => {
    return await api.get(`/channels/${channelId}`);
  },

  // 2. Fetch target channel video feed
  getChannelVideos: async (channelId) => {
    return await api.get(`/channels/${channelId}/videos`);
  },

  // 3. Mutation layer for connection status
  toggleSubscription: async (channelId) => {
    return await api.post(`/channels/${channelId}/subscribe`);
  },

  // 4. Fetch discovery feeds channels
  getRecommendedChannels: async () => {
    return await api.get('/channels/recommended');
  },

  // 5. Categorized discovery channels listings
  getChannelsByCategory: async (category) => {
    return await api.get(`/channels/category/${category}`);
  },

  // 6. Mutate channel assets or metadata parameters
  updateChannel: async (channelId, data) => {
    return await api.put(`/channels/${channelId}`, data);
  },

  // 7. Resolve authentication profile owner node
  getMyChannel: async () => {
    return await api.get('/channels/me');
  },
};

export default ChannelService;