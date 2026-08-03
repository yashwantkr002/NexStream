import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {PlaylistService} from '../../services/index.js';

const initialState = {
  playlists: [],
  currentPlaylist: null,
  isLoading: false,
  error: null,
};

// Async thunks
export const fetchUserPlaylists = createAsyncThunk(
  'playlists/fetchUserPlaylists',
  async (_, { rejectWithValue }) => {
    try {
      const response = await PlaylistService.getUserPlaylists();
      return response; // पूरा response पास करें (AuthService पैटर्न)
    } catch (error) {
      return rejectWithValue(error || 'Failed to fetch playlists');
    }
  }
);

export const fetchPlaylistById = createAsyncThunk(
  'playlists/fetchPlaylistById',
  async (playlistId, { rejectWithValue }) => {
    try {
      const response = await PlaylistService.getPlaylistById(playlistId);
      return response;
    } catch (error) {
      return rejectWithValue(error || 'Failed to fetch playlist');
    }
  }
);

export const createPlaylist = createAsyncThunk(
  'playlists/createPlaylist',
  async (playlistData, { rejectWithValue }) => {
    try {
      const response = await PlaylistService.createPlaylist(playlistData);
      return response;
    } catch (error) {
      return rejectWithValue(error || 'Failed to create playlist');
    }
  }
);

export const updatePlaylist = createAsyncThunk(
  'playlists/updatePlaylist',
  async ({ playlistId, updateData }, { rejectWithValue }) => {
    try {
      const response = await PlaylistService.updatePlaylist(playlistId, updateData);
      return response.data; // सीधे डेटा रिटर्न कर रहे हैं आसान म्यूटेशन के लिए
    } catch (error) {
      return rejectWithValue(error || 'Failed to update playlist');
    }
  }
);

export const deletePlaylist = createAsyncThunk(
  'playlists/deletePlaylist',
  async (playlistId, { rejectWithValue }) => {
    try {
      await PlaylistService.deletePlaylist(playlistId);
      return playlistId;
    } catch (error) {
      return rejectWithValue(error || 'Failed to delete playlist');
    }
  }
);

export const addVideoToPlaylist = createAsyncThunk(
  'playlists/addVideoToPlaylist',
  async ({ playlistId, videoId }, { rejectWithValue }) => {
    try {
      const response = await PlaylistService.addVideoToPlaylist(playlistId, videoId);
      return { playlistId, videoId, data: response.data };
    } catch (error) {
      return rejectWithValue(error || 'Failed to add video to playlist');
    }
  }
);

export const removeVideoFromPlaylist = createAsyncThunk(
  'playlists/removeVideoFromPlaylist',
  async ({ playlistId, videoId }, { rejectWithValue }) => {
    try {
      await PlaylistService.removeVideoFromPlaylist(playlistId, videoId);
      return { playlistId, videoId };
    } catch (error) {
      return rejectWithValue(error || 'Failed to remove video from playlist');
    }
  }
);

// Playlist slice
const playlistSlice = createSlice({
  name: 'playlists',
  initialState,
  reducers: {
    clearPlaylistError: (state) => {
      state.error = null;
    },
    clearCurrentPlaylist: (state) => {
      state.currentPlaylist = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch user playlists
      .addCase(fetchUserPlaylists.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserPlaylists.fulfilled, (state, action) => {
        state.isLoading = false;
        const payloadData = action.payload.data;
        state.playlists = payloadData.playlists || payloadData.data || payloadData;
      })
      .addCase(fetchUserPlaylists.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Fetch playlist by ID
      .addCase(fetchPlaylistById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPlaylistById.fulfilled, (state, action) => {
        state.isLoading = false;
        const payloadData = action.payload.data;
        state.currentPlaylist = payloadData.playlist || payloadData.data || payloadData;
      })
      .addCase(fetchPlaylistById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Create playlist
      .addCase(createPlaylist.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createPlaylist.fulfilled, (state, action) => {
        state.isLoading = false;
        const newPlaylist = action.payload.data.playlist || action.payload.data;
        state.playlists.push(newPlaylist);
      })
      .addCase(createPlaylist.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Update playlist
      .addCase(updatePlaylist.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedPlaylist = action.payload.playlist || action.payload.data || action.payload;
        
        const index = state.playlists.findIndex(p => p._id === updatedPlaylist._id);
        if (index !== -1) {
          state.playlists[index] = updatedPlaylist;
        }
        if (state.currentPlaylist && state.currentPlaylist._id === updatedPlaylist._id) {
          state.currentPlaylist = updatedPlaylist;
        }
      })
      
      // Delete playlist
      .addCase(deletePlaylist.fulfilled, (state, action) => {
        state.isLoading = false;
        state.playlists = state.playlists.filter(p => p._id !== action.payload);
        if (state.currentPlaylist && state.currentPlaylist._id === action.payload) {
          state.currentPlaylist = null;
        }
      })
      
      // Add video to playlist
      .addCase(addVideoToPlaylist.fulfilled, (state, action) => {
        const { playlistId, data } = action.payload;
        const targetVideo = data.video || data.data || data;
        
        if (state.currentPlaylist && state.currentPlaylist._id === playlistId) {
          if (!state.currentPlaylist.videos) state.currentPlaylist.videos = [];
          state.currentPlaylist.videos.push(targetVideo);
        }
      })
      
      // Remove video from playlist
      .addCase(removeVideoFromPlaylist.fulfilled, (state, action) => {
        const { playlistId, videoId } = action.payload;
        if (state.currentPlaylist && state.currentPlaylist._id === playlistId && state.currentPlaylist.videos) {
          state.currentPlaylist.videos = state.currentPlaylist.videos.filter(
            video => (video._id || video) !== videoId
          );
        }
      });
  },
});

export const { clearPlaylistError, clearCurrentPlaylist } = playlistSlice.actions;
export default playlistSlice.reducer;