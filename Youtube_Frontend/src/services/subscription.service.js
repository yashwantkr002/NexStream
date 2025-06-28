import api from "./api";

const SubscriptionService = {
  toggleSubscription: async (channelId) => {
    try {
      const response = await api.post(`/subscriptions/toggle/${channelId}`);
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || error.message || "An unexpected error occurred while toggling subscription"
      );
    }
  },

  getChannelSubscribers: async (channelId) => {
    try {
      const response = await api.get(`/subscriptions/subscribers/${channelId}`);
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || error.message || "An unexpected error occurred while fetching channel subscribers"
      );
    }
  },

  getSubscribedChannels: async () => {
    try {
      const response = await api.get(`/subscriptions/subscriptions`);
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || error.message || "An unexpected error occurred while fetching subscribed channels"
      );
    }
  },

  isSubscribed: async (channelId) => {

    try {
      const response = await api.get(`/subscriptions/status/${channelId}`);
      // console.log("Subscription status response:", response.data);
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || error.message || "An unexpected error occurred while checking subscription status"
      );
    }
  },

  getSubscribedVideos: async (params = {}) => {
    try {
      const response = await api.get(`/subscriptions/videos`, {
        params,
      });
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || error.message || "An unexpected error occurred while fetching subscribed videos"
      );
    }
  },
};

export default SubscriptionService;
