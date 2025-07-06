import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { LikeService, VideoService } from "../../services";

// Thunks
export const fetchAllVideos = createAsyncThunk(
  "videos/fetchAll",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await VideoService.getAllVideos(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to fetch videos");
    }
  }
);

export const fetchVideosByCategory = createAsyncThunk(
  "videos/fetchByCategory",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await VideoService.getVideosByCategory(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.message || "Failed to fetch videos by category"
      );
    }
  }
);

export const fetchVideoById = createAsyncThunk(
  "videos/fetchById",

  async (videoId, { rejectWithValue }) => {
    try {
      const response = await VideoService.getVideoById(videoId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to fetch video");
    }
  }
);

export const publishNewVideo = createAsyncThunk(
  "videos/publish",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await VideoService.publishVideo(formData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to publish video");
    }
  }
);

export const searchVideos = createAsyncThunk(
  "videos/search",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await VideoService.searchVideos(params.query, params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to search videos");
    }
  }
);

export const fetchWatchHistory = createAsyncThunk(
  "videos/fetchWatchHistory",
  async (_, { rejectWithValue }) => {
    try {
      const response = await VideoService.getWatchHistory();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to fetch watch history");
    }
  }
);

export const clearWatchHistory = createAsyncThunk(
  "videos/clearWatchHistory",
  async (_, { rejectWithValue }) => {
    try {
      const response = await VideoService.clearWatchHistory();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to clear watch history");
    }
  }
);
// get userliked videos
export const fetchLikedVideos = createAsyncThunk(
  "videos/fetchLikedVideos",
  async (_, { rejectWithValue }) => {
    try {
      const response = await VideoService.getLikedVideos();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to fetch liked videos");
    }
  }
);

export const toggleLikeVideo = createAsyncThunk(
  "videos/toggleLike",
  async (videoId, { dispatch, rejectWithValue }) => {
    try {
      const response = await LikeService.toggleLike(videoId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const toggleDislikeVideo = createAsyncThunk(
  "videos/toggleDislike",
  async (videoId, { dispatch, rejectWithValue }) => {
    try {
      const response = await LikeService.toggleDislike(videoId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchRelatedVideos = createAsyncThunk(
  "videos/fetchRelated",
  async (videoId, { rejectWithValue }) => {
    try {
      const response = await VideoService.getRelatedVideos(videoId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to fetch related videos");
    }
  }
);

export const fetchSavedVideos = createAsyncThunk(
  "videos/fetchSaved",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await VideoService.getSavedVideos(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to fetch saved videos");
    }
  }
);

export const deleteVideo = createAsyncThunk(
  "videos/delete",
  async (videoId, { rejectWithValue }) => {
    try {
      const response = await VideoService.deleteVideo(videoId);
      return { videoId, ...response.data };
    } catch (error) {
      return rejectWithValue(
        error.response?.data || error.message || "Failed to delete video"
      );
    }
  }
);

export const fetchgetVideoslikes = createAsyncThunk(
  "videos/fetchgetVideoslikes",
  async (videoId, { rejectWithValue }) => {
    try {
      const response = await LikeService.getLikedVideos(videoId);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || error.message || "Failed to fetch videos likes"
      );
    }
  }
);

export const addToWatchHistory = createAsyncThunk(
  "videos/addToWatchHistory",
  async (videoId, { rejectWithValue }) => {
    try {
      const response = await VideoService.addToWatchHistory(videoId);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data ||
          error.message ||
          "Failed to add to watch history"
      );
    }
  }
);

// Initial State
const initialState = {
  videos: [],
  currentVideo: null,
  relatedVideos: [],
  watchHistory: [],
  likedVideos: [],
  savedVideos: [],
  channelVideos: [],
  searchResults: [],
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    totalPages: 0,
    totalVideos: 0,
  },
};

// Slice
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
    setVideo: (state, action) => {
      state.currentVideo = action.payload;
    },
    setLikeStatus: (state, action) => {
      if (state.currentVideo) {
        state.currentVideo.isLiked = action.payload.isLiked;
        state.currentVideo.isDisliked = action.payload.isDisliked;
        state.currentVideo.likes = action.payload.likes;
        state.currentVideo.dislikes = action.payload.dislikes;
      }
    },
    setDislikeStatus: (state, action) => {
      if (state.currentVideo) {
        state.currentVideo.isLiked = action.payload.isLiked;
        state.currentVideo.isDisliked = action.payload.isDisliked;
        state.currentVideo.likes = action.payload.likes;
        state.currentVideo.dislikes = action.payload.dislikes;
      }
    },
  },
  extraReducers: (builder) => {
    const loading = (state) => {
      state.isLoading = true;
      state.error = null;
    };
    const failure = (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    };

    builder
      .addCase(fetchgetVideoslikes.pending, loading)
      .addCase(fetchgetVideoslikes.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.currentVideo) {
          state.currentVideo.likes = action.payload.likes;
        }
      })
      .addCase(fetchgetVideoslikes.rejected, failure)
      .addCase(fetchAllVideos.pending, loading)
      .addCase(fetchAllVideos.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload) {
          state.videos = action.payload.videos;
          state.pagination = {
            page: action.payload.page,
            limit: action.payload.limit,
            totalPages: action.payload.totalPages,
            totalVideos: action.payload.totalVideos,
          };
        } else {
          // Handle cases where payload is null/undefined but fulfilled is called
          state.videos = []; // Set to empty array or previous state
          state.pagination = {}; // Reset pagination or keep previous
        }
      })
      .addCase(fetchAllVideos.rejected, failure)

      .addCase(fetchVideosByCategory.pending, loading)
      .addCase(fetchVideosByCategory.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload) {
          state.videos = action.payload.videos;
          state.pagination = {
            page: action.payload.page,
            limit: action.payload.limit,
            totalPages: action.payload.totalPages,
            totalVideos: action.payload.totalVideos,
          };
        } else {
          state.videos = [];
          state.pagination = {};
        }
      })
      .addCase(fetchVideosByCategory.rejected, failure)

      .addCase(fetchVideoById.pending, loading)
      .addCase(fetchVideoById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentVideo = action.payload.video;
        // console.log('Current Video:', action.payload.video);
      })
      .addCase(fetchVideoById.rejected, failure)

      .addCase(publishNewVideo.pending, loading)
      .addCase(publishNewVideo.fulfilled, (state, action) => {
        state.isLoading = false;
        state.videos.unshift(action.payload);
      })
      .addCase(publishNewVideo.rejected, failure)

      .addCase(searchVideos.pending, loading)
      .addCase(searchVideos.fulfilled, (state, action) => {
        state.isLoading = false;
        state.searchResults = action.payload.videos;
        state.pagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          totalPages: action.payload.totalPages,
          totalVideos: action.payload.totalVideos,
        };
      })
      .addCase(searchVideos.rejected, failure)

      .addCase(fetchRelatedVideos.pending, loading)
      .addCase(fetchRelatedVideos.fulfilled, (state, action) => {
        state.isLoading = false;
        state.relatedVideos = action.payload.videos || [];
      })
      .addCase(fetchRelatedVideos.rejected, failure)

      .addCase(fetchWatchHistory.pending, loading)
      .addCase(fetchWatchHistory.fulfilled, (state, action) => {
        state.isLoading = false;
        state.watchHistory = action.payload.videos || [];
      })
      .addCase(fetchWatchHistory.rejected, failure)

      .addCase(clearWatchHistory.pending, loading)
      .addCase(clearWatchHistory.fulfilled, (state) => {
        state.isLoading = false;
        state.watchHistory = [];
      })
      .addCase(clearWatchHistory.rejected, failure)

      .addCase(fetchLikedVideos.pending, loading)
      .addCase(fetchLikedVideos.fulfilled, (state, action) => {
        state.isLoading = false;
        state.likedVideos = action.payload.videos || [];
      })
      .addCase(fetchLikedVideos.rejected, failure)

      .addCase(toggleLikeVideo.pending, loading)
      .addCase(toggleLikeVideo.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.currentVideo) {
          state.currentVideo.likes = action.payload.video.likes;
          state.currentVideo.isLiked = !state.currentVideo.isLiked;
        }
      })
      .addCase(toggleLikeVideo.rejected, failure)

      .addCase(toggleDislikeVideo.pending, loading)
      .addCase(toggleDislikeVideo.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.currentVideo) {
          state.currentVideo.dislikes = action.payload.video.dislikes;
          state.currentVideo.isDisliked = !state.currentVideo.isDisliked;
          state.currentVideo.isLiked = false; // Reset like status on dislike
          state.currentVideo.likes = action.payload.video.likes;
        }
      })
      .addCase(toggleDislikeVideo.rejected, failure)

      .addCase(fetchSavedVideos.pending, loading)
      .addCase(fetchSavedVideos.fulfilled, (state, action) => {
        state.isLoading = false;
        state.savedVideos = action.payload.videos || [];
      })
      .addCase(fetchSavedVideos.rejected, failure)

      .addCase(addToWatchHistory.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(addToWatchHistory.fulfilled, (state, action) => {
        state.isLoading = false;
        const videoId = action.payload.videoId;

        // Find the video in all videos or currentVideo
        const video =
          state.videos.find((v) => v._id === videoId) || state.currentVideo;

        // If found, update watchHistory list
        if (video) {
          // Remove old entry if already present
          state.watchHistory = state.watchHistory.filter(
            (v) => v._id !== videoId
          );
          // Add to the beginning (most recent)
          state.watchHistory.unshift(video);
        }
      })
      .addCase(addToWatchHistory.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Failed to add to watch history";
      })

      .addCase(deleteVideo.pending, loading)
      .addCase(deleteVideo.fulfilled, (state, action) => {
        state.isLoading = false;
        const { videoId } = action.payload;
        state.videos = state.videos.filter((v) => v._id !== videoId);
        state.searchResults = state.searchResults.filter(
          (v) => v._id !== videoId
        );
        state.watchHistory = state.watchHistory.filter(
          (v) => v._id !== videoId
        );
        state.likedVideos = state.likedVideos.filter((v) => v._id !== videoId);
        state.savedVideos = state.savedVideos.filter((v) => v._id !== videoId);
        if (state.currentVideo && state.currentVideo._id === videoId) {
          state.currentVideo = null;
        }
      })
      .addCase(deleteVideo.rejected, failure);
  },
});

export const {
  clearVideoError,
  clearCurrentVideo,
  clearSearchResults,
  setPage,
} = videoSlice.actions;
export default videoSlice.reducer;
