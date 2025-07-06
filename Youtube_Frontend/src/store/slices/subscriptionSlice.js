import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import SubscriptionService from '../../services/subscription.service';

// --------------------- ASYNC THUNKS ---------------------

export const toggleChannelSubscription = createAsyncThunk(
  'subscriptions/toggleSubscription',
  async (channelId, { rejectWithValue }) => {
    try {
      const response = await SubscriptionService.toggleSubscription(channelId)
      return response.message;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || error.message || 'Failed to toggle subscription'
      );
    }
  }
);

export const fetchChannelSubscribers = createAsyncThunk(
  'subscriptions/fetchChannelSubscribers',
  async (channelId, { rejectWithValue }) => {
    try {
      const response = await SubscriptionService.getChannelSubscribers(channelId);
      return { channelId, subscribers: response };
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || error.message || 'Failed to fetch subscribers'
      );
    }
  }
);

export const fetchSubscribedChannels = createAsyncThunk(
  'subscriptions/fetchSubscribedChannels',
  async (channelId, { rejectWithValue }) => {
    try {
      const response = await SubscriptionService.getSubscribedChannels(channelId);
      return response;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || error.message || 'Failed to fetch subscribed channels'
      );
    }
  }
);

export const checkSubscriptionStatus = createAsyncThunk(
  'subscriptions/checkStatus',
  async (channelId, { rejectWithValue }) => {
    try {
      const response = await SubscriptionService.isSubscribed(channelId);
      return response.message ;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || error.message || 'Failed to check subscription status'
      );
    }
  }
);

export const fetchSubscribedVideos = createAsyncThunk(
  'subscriptions/fetchSubscribedVideos',
  async (params = {}, { rejectWithValue }) => {
    try {
      const finalParams = { page: 1, limit: 10, ...params };
      const response = await SubscriptionService.getSubscribedVideos(finalParams);
      return response.message;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || error.message || 'Failed to fetch videos from subscribed channels'
      );
    }
  }
);

// --------------------- SLICE ---------------------

const subscriptionSlice = createSlice({
  name: 'subscriptions',
  initialState: {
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
  },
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
        state.subscriptionStatus = action.payload.isSubscribed;

        if (action.payload.isSubscribed) {
          const exists = state.subscribedChannels.find(
            ch => ch._id === action.payload.channel._id
          );
          if (!exists) {
            state.subscribedChannels.push(action.payload.channel);
          }
        } else {
          state.subscribedChannels = state.subscribedChannels.filter(
            ch => ch._id !== action.payload.channelId
          );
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
        state.channelSubscribers[action.payload.channelId] = action.payload.subscribers;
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
        state.subscribedChannels = action.payload;
      })
      .addCase(fetchSubscribedChannels.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Check subscription status
      .addCase(checkSubscriptionStatus.fulfilled, (state, action) => {
        state.subscriptionStatus = action.payload

      })

      // Fetch subscribed videos
      .addCase(fetchSubscribedVideos.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSubscribedVideos.fulfilled, (state, action) => {
        state.isLoading = false;
        state.subscribedVideos = action.payload.videos;
        state.subscribedChannels = action.payload.subscribedChannels || state.subscribedChannels;
        state.pagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          totalPages: action.payload.totalPages,
          totalVideos: action.payload.totalVideos,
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
