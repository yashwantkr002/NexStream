import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { PlaylistService } from '../../services';

// Async thunks
export const fetchUserPlaylists = createAsyncThunk(
  'playlists/fetchUserPlaylists',
  async (_, { rejectWithValue }) => {
    try {
      const response = await PlaylistService.getUserPlaylists();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch playlists');
    }
  }
);

export const fetchPlaylistById = createAsyncThunk(
  'playlists/fetchPlaylistById',
  async (playlistId, { rejectWithValue }) => {
    try {
      const response = await PlaylistService.getPlaylistById(playlistId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch playlist');
    }
  }
);

export const createPlaylist = createAsyncThunk(
  'playlists/createPlaylist',
  async (playlistData, { rejectWithValue }) => {
    try {
      const response = await PlaylistService.createPlaylist(playlistData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to create playlist');
    }
  }
);

export const updatePlaylist = createAsyncThunk(
  'playlists/updatePlaylist',
  async ({ playlistId, updateData }, { rejectWithValue }) => {
    try {
      const response = await PlaylistService.updatePlaylist(playlistId, updateData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to update playlist');
    }
  }
);

export const deletePlaylist = createAsyncThunk(
  'playlists/deletePlaylist',
  async (playlistId, { rejectWithValue }) => {
    try {
      const response = await PlaylistService.deletePlaylist(playlistId);
      return { playlistId, ...response.data };
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to delete playlist');
    }
  }
);

export const addVideoToPlaylist = createAsyncThunk(
  'playlists/addVideoToPlaylist',
  async ({ playlistId, videoId }, { rejectWithValue }) => {
    try {
      const response = await PlaylistService.addVideoToPlaylist(playlistId, videoId);
      return { playlistId, videoId, ...response.data };
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to add video to playlist');
    }
  }
);

export const removeVideoFromPlaylist = createAsyncThunk(
  'playlists/removeVideoFromPlaylist',
  async ({ playlistId, videoId }, { rejectWithValue }) => {
    try {
      const response = await PlaylistService.removeVideoFromPlaylist(playlistId, videoId);
      return { playlistId, videoId, ...response.data };
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to remove video from playlist');
    }
  }
);

// Playlist slice
const playlistSlice = createSlice({
  name: 'playlists',
  initialState: {
    playlists: [],
    currentPlaylist: null,
    isLoading: false,
    error: null,
  },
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
        state.playlists = action.payload;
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
        state.currentPlaylist = action.payload;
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
        state.playlists.push(action.payload);
      })
      .addCase(createPlaylist.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Update playlist
      .addCase(updatePlaylist.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updatePlaylist.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.playlists.findIndex(p => p._id === action.payload._id);
        if (index !== -1) {
          state.playlists[index] = action.payload;
        }
        if (state.currentPlaylist && state.currentPlaylist._id === action.payload._id) {
          state.currentPlaylist = action.payload;
        }
      })
      .addCase(updatePlaylist.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Delete playlist
      .addCase(deletePlaylist.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deletePlaylist.fulfilled, (state, action) => {
        state.isLoading = false;
        state.playlists = state.playlists.filter(p => p._id !== action.payload.playlistId);
        if (state.currentPlaylist && state.currentPlaylist._id === action.payload.playlistId) {
          state.currentPlaylist = null;
        }
      })
      .addCase(deletePlaylist.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Add video to playlist
      .addCase(addVideoToPlaylist.fulfilled, (state, action) => {
        if (state.currentPlaylist && state.currentPlaylist._id === action.payload.playlistId) {
          state.currentPlaylist.videos.push(action.payload.video);
        }
      })
      
      // Remove video from playlist
      .addCase(removeVideoFromPlaylist.fulfilled, (state, action) => {
        if (state.currentPlaylist && state.currentPlaylist._id === action.payload.playlistId) {
          state.currentPlaylist.videos = state.currentPlaylist.videos.filter(
            video => video._id !== action.payload.videoId
          );
        }
      });
  },
});

export const { clearPlaylistError, clearCurrentPlaylist } = playlistSlice.actions;
export default playlistSlice.reducer; 