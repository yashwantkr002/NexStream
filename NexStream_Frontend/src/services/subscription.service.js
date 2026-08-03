import api from "./api.js";

const SubscriptionService = {
  // Toggle subscription for a channel
  toggleSubscription: async (channelId) => {
    return await api.post(`/subscriptions/toggle/${channelId}`);
  },

  // Get all subscribers of a specific channel
  getChannelSubscribers: async (channelId) => {
    return await api.get(`/subscriptions/subscribers/${channelId}`);
  },

  // Get all channels subscribed by the logged-in user
  getSubscribedChannels: async () => {
    return await api.get(`/subscriptions/subscriptions`);
  },

  // Check if current user is subscribed to a channel
  isSubscribed: async (channelId) => {
    return await api.get(`/subscriptions/status/${channelId}`);
  },

  // Get videos from subscribed channels (with pagination params)
  getSubscribedVideos: async (params = {}) => {
    return await api.get(`/subscriptions/videos`, { params });
  },
};

export default SubscriptionService;