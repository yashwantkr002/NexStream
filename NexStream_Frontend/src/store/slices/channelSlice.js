import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import ChannelService from '../../services/channel.service.js';

// Thunks Layer
export const fetchChannelById = createAsyncThunk(
  'channels/fetchChannelById',
  async (channelId, { rejectWithValue }) => {
    try {
      const response = await ChannelService.getChannelById(channelId);
      return response.data; // api.js returns clean parsed response data directly
    } catch (error) {
      return rejectWithValue(error || "Failed to fetch channel context metadata");
    }
  }
);

export const fetchChannelVideos = createAsyncThunk(
  'channels/fetchChannelVideos',
  async (channelId, { rejectWithValue }) => {
    try {
      const response = await ChannelService.getChannelVideos(channelId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error || "Failed to resolve channel streaming catalog inventory");
    }
  }
);

export const toggleSubscription = createAsyncThunk(
  'channels/toggleSubscription',
  async (channelId, { rejectWithValue }) => {
    try {
      const response = await ChannelService.toggleSubscription(channelId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error || "Subscription state mutation execution failed");
    }
  }
);

const initialState = {
  channels: [],
  currentChannel: null,
  channelVideos: [],
  isLoading: false,
  error: null
};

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
    const startLoading = (state) => { state.isLoading = true; state.error = null; };
    const handleFailure = (state, action) => { state.isLoading = false; state.error = action.payload; };

    builder
      // Fetch Channel Profile Details Case Blocks
      .addCase(fetchChannelById.pending, startLoading)
      .addCase(fetchChannelById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentChannel = action.payload || null; // Direct state assignment
      })
      .addCase(fetchChannelById.rejected, handleFailure)
      
      // Fetch Channel Videos Catalog Feed Nodes
      .addCase(fetchChannelVideos.pending, startLoading)
      .addCase(fetchChannelVideos.fulfilled, (state, action) => {
        state.isLoading = false;
        state.channelVideos = action.payload || []; // Fallback array handling
      })
      .addCase(fetchChannelVideos.rejected, handleFailure)
      
      // Sync Connection Mutation State Nodes
      .addCase(toggleSubscription.pending, (state) => {
        state.error = null; // Don't trigger global loading spinners on inline interactive actions
      })
      .addCase(toggleSubscription.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.currentChannel) {
          // ⚡ रीयल-टाइम म्यूटेशन सिंकिंग (अगर बैकएंड इसे सीधे पेलोड में भेजता है)
          state.currentChannel.isSubscribed = action.payload?.isSubscribed !== undefined 
            ? action.payload.isSubscribed 
            : !state.currentChannel.isSubscribed;
            
          if (action.payload?.subscriberCount !== undefined) {
            state.currentChannel.subscribersCount = action.payload.subscriberCount;
          }
        }
      })
      .addCase(toggleSubscription.rejected, handleFailure);
  }
});

export const { clearChannelState } = channelSlice.actions;
export default channelSlice.reducer;