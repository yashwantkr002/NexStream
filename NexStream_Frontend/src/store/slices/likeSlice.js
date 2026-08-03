import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import LikeService from '../../services/LikeService.js';

const initialState = {
  likedVideos: [],
  isLoading: false,
  error: null,
};

// Async Thunks
export const toggleVideoLike = createAsyncThunk(
  'likes/toggleVideoLike',
  async (videoId, { rejectWithValue }) => {
    try {
      const response = await LikeService.toggleVideoLike(videoId);
      // api.js इंटरसेप्टर के अनुसार डेटा response.data में मिलेगा
      return { videoId, data: response.data };
    } catch (error) {
      return rejectWithValue(error || 'Failed to toggle video like');
    }
  }
);

export const toggleCommentLike = createAsyncThunk(
  'likes/toggleCommentLike',
  async (commentId, { rejectWithValue }) => {
    try {
      const response = await LikeService.toggleCommentLike(commentId);
      return { commentId, data: response.data };
    } catch (error) {
      return rejectWithValue(error || 'Failed to toggle comment like');
    }
  }
);

export const toggleTweetLike = createAsyncThunk(
  'likes/toggleTweetLike',
  async (tweetId, { rejectWithValue }) => {
    try {
      const response = await LikeService.toggleTweetLike(tweetId);
      return { tweetId, data: response.data };
    } catch (error) {
      return rejectWithValue(error || 'Failed to toggle tweet like');
    }
  }
);

export const fetchLikedVideos = createAsyncThunk(
  'likes/fetchLikedVideos',
  async (_, { rejectWithValue }) => {
    try {
      const response = await LikeService.getLikedVideos(); 
      return response; // AuthService की तरह पूरा response पास कर रहे हैं
    } catch (error) {
      return rejectWithValue(error || 'Failed to fetch liked videos');
    }
  }
);

export const toggleVideoDislike = createAsyncThunk(
  'likes/toggleVideoDislike',
  async (videoId, { rejectWithValue }) => {
    try {
      const response = await LikeService.toggleDislike(videoId);
      return { videoId, data: response.data };
    } catch (error) {
      return rejectWithValue(error || 'Failed to toggle dislike');
    }
  }
);

// Slice
const likeSlice = createSlice({
  name: 'likes',
  initialState,
  reducers: {
    clearLikeError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Liked Videos Cases
      .addCase(fetchLikedVideos.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchLikedVideos.fulfilled, (state, action) => {
        state.isLoading = false;
        // बैकएंड स्कीमा के अनुसार जो भी एरे आ रहा हो उसे मैप करें
        const payloadData = action.payload.data;
        state.likedVideos = payloadData.videos || payloadData.likedVideos || payloadData; 
      })
      .addCase(fetchLikedVideos.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Toggle Video Like Cases
      .addCase(toggleVideoLike.fulfilled, (state, action) => {
        const { videoId, data } = action.payload;
        // बैकएंड रिस्पॉन्स के आधार पर चेक करें (उदा. data.data.isLiked या data.isLiked)
        const likeStatus = data.data !== undefined ? data.data.isLiked : data.isLiked;

        // यदि वीडियो अनलाइक हो गया है, तो उसे लिस्ट से हटा दें
        if (likeStatus === false) {
          state.likedVideos = state.likedVideos.filter(
            (video) => (video._id || video.video?._id) !== videoId
          );
        }
      })

      // Error Handlers
      .addCase(toggleVideoLike.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(toggleCommentLike.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(toggleTweetLike.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(toggleVideoDislike.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearLikeError } = likeSlice.actions;
export default likeSlice.reducer;