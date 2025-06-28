import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import ChannelService from '../../services/channel.service';

const initialState = {
  channels: [],
  currentChannel: null,
  channelVideos: [],
  isLoading: false,
  error: null
};

// Fetch a channel by ID
export const fetchChannelById = createAsyncThunk(
  'channels/fetchChannelById',
  async (channelId, { rejectWithValue }) => {
    try {
      const response = await ChannelService.getChannelById(channelId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Fetch videos for a channel
export const fetchChannelVideos = createAsyncThunk(
  'channels/fetchChannelVideos',
  async (channelId, { rejectWithValue }) => {
    try {
      const response = await ChannelService.getChannelVideos(channelId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Toggle subscription to a channel
export const toggleSubscription = createAsyncThunk(
  'channels/toggleSubscription',
  async (channelId, { rejectWithValue }) => {
    try {
      const response = await ChannelService.toggleSubscription(channelId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Channel slice
const channelSlice = createSlice({
  name: 'channels',
  initialState,
  reducers: {
    clearChannelState: (state) => {
      state.currentChannel = null;
      state.channelVideos = [];
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch channel by ID
      .addCase(fetchChannelById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchChannelById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentChannel = action.payload;
      })
      .addCase(fetchChannelById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Fetch channel videos
      .addCase(fetchChannelVideos.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchChannelVideos.fulfilled, (state, action) => {
        state.isLoading = false;
        state.channelVideos = action.payload;
      })
      .addCase(fetchChannelVideos.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Toggle subscription
      .addCase(toggleSubscription.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(toggleSubscription.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.currentChannel) {
          state.currentChannel.isSubscribed = !state.currentChannel.isSubscribed;
          state.currentChannel.subscribersCount = action.payload.subscribersCount;
        }
      })
      .addCase(toggleSubscription.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  }
});

export const { clearChannelState } = channelSlice.actions;
export default channelSlice.reducer; 