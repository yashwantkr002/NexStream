import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import VideoService from "../../services/video.service.js";
import LikeService from "../../services/like.service.js"; // Standardized path import

// Thunks Engine
export const fetchAllVideos = createAsyncThunk(
  "videos/fetchAll",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await VideoService.getAllVideos(
        params.page,
        params.limit,
      );
      return response.data; // api.js returns response.data directly
    } catch (error) {
      return rejectWithValue(error || "Failed to fetch global video feed");
    }
  },
);

export const fetchVideosByCategory = createAsyncThunk(
  "videos/fetchByCategory",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await VideoService.getVideosByCategory(
        params.category,
        params.page,
        params.limit,
      );
      console.log("Fetched videos by category:", response.data); // Debugging log
      return response.data;
    } catch (error) {
      return rejectWithValue(error || "Failed to sort catalog by category");
    }
  },
);

export const fetchVideoById = createAsyncThunk(
  "videos/fetchById",
  async (videoId, { rejectWithValue }) => {
    try {
      const response = await VideoService.getVideo(videoId);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error || "Failed to resolve target video stream metadata",
      );
    }
  },
);

export const publishNewVideo = createAsyncThunk(
  "videos/publish",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await VideoService.uploadVideo(formData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error || "Encoding execution failed on video assets",
      );
    }
  },
);

export const searchVideos = createAsyncThunk(
  "videos/search",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await VideoService.searchVideos(
        params.query,
        params.category,
        params.page,
        params.limit,
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error || "Catalog dynamic index search queries failed",
      );
    }
  },
);

export const fetchWatchHistory = createAsyncThunk(
  "videos/fetchWatchHistory",
  async (_, { rejectWithValue }) => {
    try {
      const response = await VideoService.getWatchHistory();
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error || "Failed to populate recent logs data source",
      );
    }
  },
);

export const clearWatchHistory = createAsyncThunk(
  "videos/clearWatchHistory",
  async (_, { rejectWithValue }) => {
    try {
      await VideoService.clearWatchHistory();
      return null;
    } catch (error) {
      return rejectWithValue(
        error || "Failed to empty timeline transaction logs",
      );
    }
  },
);

export const fetchLikedVideos = createAsyncThunk(
  "videos/fetchLikedVideos",
  async (_, { rejectWithValue }) => {
    try {
      const response = await VideoService.getLikedVideos();
      return response.data;
    } catch (error) {
      return rejectWithValue(error || "Likes log catalog extraction failed");
    }
  },
);

export const fetchSavedVideos = createAsyncThunk(
  "videos/fetchSavedVideos",
  async (_, { rejectWithValue }) => {
    try {
      const response = await VideoService.getSavedVideos();
      return response.data;
    } catch (error) {
      return rejectWithValue(error || "Saved videos catalog extraction failed");
    }
  },
);

export const toggleLikeVideo = createAsyncThunk(
  "videos/toggleLike",
  async (videoId, { rejectWithValue }) => {
    try {
      const response = await LikeService.toggleLike(videoId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error || "Like state mutation failure");
    }
  },
);

export const toggleDislikeVideo = createAsyncThunk(
  "videos/toggleDislike",
  async (videoId, { rejectWithValue }) => {
    try {
      const response = await LikeService.toggleDislike(videoId);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error || "Dislike toggle matrix process exception",
      );
    }
  },
);

export const fetchRelatedVideos = createAsyncThunk(
  "videos/fetchRelated",
  async (videoId, { rejectWithValue }) => {
    try {
      const response = await VideoService.getRelatedVideos(videoId);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error || "Context clustering related videos extraction failed",
      );
    }
  },
);

export const deleteVideo = createAsyncThunk(
  "videos/delete",
  async (videoId, { rejectWithValue }) => {
    try {
      await VideoService.deleteVideo(videoId);
      return { videoId };
    } catch (error) {
      return rejectWithValue(error || "Asset termination lifecycle failed");
    }
  },
);

export const addToWatchHistory = createAsyncThunk(
  "videos/addToWatchHistory",
  async (videoId, { rejectWithValue }) => {
    try {
      const response = await VideoService.addToWatchHistory(videoId);
      return { videoId, ...response.data };
    } catch (error) {
      return rejectWithValue(
        error || "Watch append tracker exception logging failed",
      );
    }
  },
);
export const fetchgetVideoslikes = createAsyncThunk(
  "videos/fetchgetVideoslikes",
  async (videoId, { rejectWithValue }) => {
    try {
      const response = await LikeService.getVideoLikes(videoId);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error || "Failed to fetch video likes and dislikes",
      );
    }
  },
);

const normalizeErrorMessage = (error) => {
  if (typeof error === "string") return error;
  if (error?.message) return error.message;
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.data?.message) return error.data.message;
  return "Something went wrong while loading the video feed.";
};

const initialState = {
  videos: [],
  currentVideo: null,
  relatedVideos: [],
  watchHistory: [],
  likedVideos: [],
  savedVideos: [],
  channelVideos: [],
  searchResults: [],
  fetchgetVideoslikes: { likes: 0, dislikes: 0 },
  isLoading: false,
  error: null,
  pagination: { page: 1, limit: 12, totalPages: 0, totalVideos: 0 },
};

const videoSlice = createSlice({
  name: "videos",
  initialState,
  reducers: {
    clearVideoError: (state) => {
      state.error = null;
    },
    clearCurrentVideo: (state) => {
      state.currentVideo = null;
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
    },
    setPage: (state, action) => {
      state.pagination.page = action.payload;
    },
  },
  extraReducers: (builder) => {
    const loading = (state) => {
      state.isLoading = true;
      state.error = null;
    };
    const failure = (state, action) => {
      state.isLoading = false;
      state.error = normalizeErrorMessage(action.payload);
    };

    builder
      // Global Feed Catalogs Sync
      .addCase(fetchAllVideos.pending, loading)
      .addCase(fetchAllVideos.fulfilled, (state, action) => {
        state.isLoading = false;
        state.videos = action.payload?.videos || [];
        state.pagination = {
          page: action.payload?.page || 1,
          limit: action.payload?.limit || 12,
          totalPages: action.payload?.totalPages || 0,
          totalVideos: action.payload?.totalVideos || 0,
        };
      })
      .addCase(fetchAllVideos.rejected, failure)

      // Category Queries Filter Block
      .addCase(fetchVideosByCategory.pending, loading)
      .addCase(fetchVideosByCategory.fulfilled, (state, action) => {
        state.isLoading = false;
        state.videos = action.payload?.videos || [];
      })
      .addCase(fetchVideosByCategory.rejected, failure)

      // Get Single Resolution Stream Details
      .addCase(fetchVideoById.pending, loading)
      .addCase(fetchVideoById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentVideo = action.payload?.video || null;
      })
      .addCase(fetchVideoById.rejected, failure)

      // Publish Pipeline Context Addition
      .addCase(publishNewVideo.pending, loading)
      .addCase(publishNewVideo.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload?.video) state.videos.unshift(action.payload.video);
      })
      .addCase(publishNewVideo.rejected, failure)

      // Dynamic Matching Engine Queries Lookups
      .addCase(searchVideos.pending, loading)
      .addCase(searchVideos.fulfilled, (state, action) => {
        state.isLoading = false;
        state.searchResults = action.payload?.videos || [];
        state.pagination.totalPages = action.payload?.totalPages || 0;
      })
      .addCase(searchVideos.rejected, failure)

      // Append Logs Metrics Action Fulfilled
      .addCase(addToWatchHistory.fulfilled, (state, action) => {
        const vId = action.payload.videoId;
        const targetVideoInstance =
          state.videos.find((v) => v._id === vId) || state.currentVideo;
        if (targetVideoInstance) {
          state.watchHistory = [
            targetVideoInstance,
            ...state.watchHistory.filter((v) => v._id !== vId),
          ];
        }
      })

      // History Actions Execution Sync
      .addCase(fetchWatchHistory.fulfilled, (state, action) => {
        state.isLoading = false;
        state.watchHistory = action.payload?.videos || [];
      })
      .addCase(clearWatchHistory.fulfilled, (state) => {
        state.isLoading = false;
        state.watchHistory = [];
      })

      // Liked References Management Arrays Maps
      .addCase(fetchLikedVideos.fulfilled, (state, action) => {
        state.isLoading = false;
        state.likedVideos = action.payload?.videos || [];
      })
      .addCase(fetchSavedVideos.fulfilled, (state, action) => {
        state.isLoading = false;
        state.savedVideos = action.payload?.videos || [];
      })

      // Related Context Lookups Mapping
      .addCase(fetchRelatedVideos.fulfilled, (state, action) => {
        state.isLoading = false;
        state.relatedVideos = action.payload?.videos || [];
      })

      // Mutual Stream Mutations Actions Flagger Interceptors
      .addCase(toggleLikeVideo.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.currentVideo && action.payload?.video) {
          state.currentVideo.likes = action.payload.video.likes;
          state.currentVideo.isLiked = !state.currentVideo.isLiked;
        }
      })
      .addCase(toggleDislikeVideo.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.currentVideo && action.payload?.video) {
          state.currentVideo.dislikes = action.payload.video.dislikes;
          state.currentVideo.isDisliked = !state.currentVideo.isDisliked;
          state.currentVideo.isLiked = false;
        }
      })

      // Hard Purge Drop Action Array Sync
      .addCase(deleteVideo.fulfilled, (state, action) => {
        state.isLoading = false;
        const { videoId } = action.payload;
        state.videos = state.videos.filter((v) => v._id !== videoId);
        state.searchResults = state.searchResults.filter(
          (v) => v._id !== videoId,
        );
        state.watchHistory = state.watchHistory.filter(
          (v) => v._id !== videoId,
        );
        if (state.currentVideo?._id === videoId) state.currentVideo = null;
      });
  },
});

export const {
  clearVideoError,
  clearCurrentVideo,
  clearSearchResults,
  setPage,
} = videoSlice.actions;
export default videoSlice.reducer;
