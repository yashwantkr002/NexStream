import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import SubscriptionService from '../../services/subscription.service.js';

const initialState = {
  subscribedChannels: [],
  subscribedVideos: [],
  channelSubscribers: {},       // { channelId: subscribers[] }
  subscriptionStatus: {},       // { channelId: boolean }
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    totalPages: 0,
    totalVideos: 0,
  },
};

// --------------------- ASYNC THUNKS ---------------------

export const toggleChannelSubscription = createAsyncThunk(
  'subscriptions/toggleSubscription',
  async (channelId, { rejectWithValue }) => {
    try {
      const response = await SubscriptionService.toggleSubscription(channelId);
      return { channelId, data: response.data };
    } catch (error) {
      return rejectWithValue(error || 'Failed to toggle subscription');
    }
  }
);

export const fetchChannelSubscribers = createAsyncThunk(
  'subscriptions/fetchChannelSubscribers',
  async (channelId, { rejectWithValue }) => {
    try {
      const response = await SubscriptionService.getChannelSubscribers(channelId);
      return { channelId, data: response.data };
    } catch (error) {
      return rejectWithValue(error || 'Failed to fetch subscribers');
    }
  }
);

export const fetchSubscribedChannels = createAsyncThunk(
  'subscriptions/fetchSubscribedChannels',
  async (_, { rejectWithValue }) => {
    try {
      const response = await SubscriptionService.getSubscribedChannels();
      return response; // AuthService पैटर्न - पूरा रिस्पॉन्स पास करें
    } catch (error) {
      return rejectWithValue(error || 'Failed to fetch subscribed channels');
    }
  }
);

export const checkSubscriptionStatus = createAsyncThunk(
  'subscriptions/checkStatus',
  async (channelId, { rejectWithValue }) => {
    try {
      const response = await SubscriptionService.isSubscribed(channelId);
      return { channelId, data: response.data };
    } catch (error) {
      return rejectWithValue(error || 'Failed to check subscription status');
    }
  }
);

export const fetchSubscribedVideos = createAsyncThunk(
  'subscriptions/fetchSubscribedVideos',
  async (params = {}, { rejectWithValue }) => {
    try {
      const finalParams = { page: 1, limit: 10, ...params };
      const response = await SubscriptionService.getSubscribedVideos(finalParams);
      return response;
    } catch (error) {
      return rejectWithValue(error || 'Failed to fetch videos from subscribed channels');
    }
  }
);

// --------------------- SLICE ---------------------

const subscriptionSlice = createSlice({
  name: 'subscriptions',
  initialState,
  reducers: {
    clearSubscriptionError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Toggle subscription
      .addCase(toggleChannelSubscription.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(toggleChannelSubscription.fulfilled, (state, action) => {
        state.isLoading = false;
        const { channelId, data } = action.payload;
        
        // बैकएंड स्कीमा के अनुसार रिस्पॉन्स डेटा निकालें
        const payloadData = data.data || data;
        const isSubscribed = payloadData.isSubscribed;
        
        state.subscriptionStatus[channelId] = isSubscribed;

        if (isSubscribed) {
          const targetChannel = payloadData.channel || { _id: channelId };
          const exists = state.subscribedChannels.find(ch => ch._id === targetChannel._id);
          if (!exists) {
            state.subscribedChannels.push(targetChannel);
          }
        } else {
          state.subscribedChannels = state.subscribedChannels.filter(ch => ch._id !== channelId);
        }
      })
      .addCase(toggleChannelSubscription.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Fetch channel subscribers
      .addCase(fetchChannelSubscribers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchChannelSubscribers.fulfilled, (state, action) => {
        state.isLoading = false;
        const { channelId, data } = action.payload;
        state.channelSubscribers[channelId] = data.subscribers || data.data || data;
      })
      .addCase(fetchChannelSubscribers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Fetch subscribed channels
      .addCase(fetchSubscribedChannels.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSubscribedChannels.fulfilled, (state, action) => {
        state.isLoading = false;
        const payloadData = action.payload.data;
        state.subscribedChannels = payloadData.channels || payloadData.subscribedChannels || payloadData;
      })
      .addCase(fetchSubscribedChannels.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Check subscription status
      .addCase(checkSubscriptionStatus.fulfilled, (state, action) => {
        const { channelId, data } = action.payload;
        const payloadData = data.data || data;
        state.subscriptionStatus[channelId] = payloadData.isSubscribed || payloadData;
      })

      // Fetch subscribed videos
      .addCase(fetchSubscribedVideos.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSubscribedVideos.fulfilled, (state, action) => {
        state.isLoading = false;
        const payloadData = action.payload.data;
        
        state.subscribedVideos = payloadData.videos || payloadData;
        if (payloadData.subscribedChannels) {
          state.subscribedChannels = payloadData.subscribedChannels;
        }
        
        state.pagination = {
          page: payloadData.page || state.pagination.page,
          limit: payloadData.limit || state.pagination.limit,
          totalPages: payloadData.totalPages || 0,
          totalVideos: payloadData.totalVideos || 0,
        };
      })
      .addCase(fetchSubscribedVideos.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearSubscriptionError } = subscriptionSlice.actions;
export default subscriptionSlice.reducer;