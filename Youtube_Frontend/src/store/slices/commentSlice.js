import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { CommentService } from '../../services';

// Async thunks
export const fetchVideoComments = createAsyncThunk(
  'comments/fetchVideoComments',
  async (videoId, { rejectWithValue }) => {
    try {
      const response = await CommentService.getVideoComments(videoId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch comments');
    }
  }
);

export const addComment = createAsyncThunk(
  'comments/addComment',
  async ({ videoId, content }, { rejectWithValue }) => {
    try {
      const response = await CommentService.addComment(videoId, content);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to add comment');
    }
  }
);

export const updateComment = createAsyncThunk(
  'comments/updateComment',
  async ({ commentId, content }, { rejectWithValue }) => {
    try {
      const response = await CommentService.updateComment(commentId, content);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to update comment');
    }
  }
);

export const deleteComment = createAsyncThunk(
  'comments/deleteComment',
  async (commentId, { rejectWithValue }) => {
    try {
      const response = await CommentService.deleteComment(commentId);
      return { commentId, ...response.data };
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to delete comment');
    }
  }
);

export const toggleCommentLike = createAsyncThunk(
  'comments/toggleLike',
  async (commentId, { rejectWithValue }) => {
    try {
      const response = await CommentService.toggleLike(commentId);
      return { commentId, ...response.data };
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to toggle like');
    }
  }
);

// Comments slice
const commentSlice = createSlice({
  name: 'comments',
  initialState: {
    comments: [],
    isLoading: false,
    error: null,
  },
  reducers: {
    clearCommentError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch video comments
      .addCase(fetchVideoComments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchVideoComments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.comments = action.payload.comments;
      })
      .addCase(fetchVideoComments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Add comment
      .addCase(addComment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(addComment.fulfilled, (state, action) => {
        state.isLoading = false;
        state.comments.unshift(action.payload.comment); // Newest comment at the top
      })
      .addCase(addComment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Update comment
      .addCase(updateComment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateComment.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.comments.findIndex(c => c._id === action.payload._id);
        if (index !== -1) {
          state.comments[index] = action.payload;
        }
      })
      .addCase(updateComment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Delete comment
      .addCase(deleteComment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteComment.fulfilled, (state, action) => {
        state.isLoading = false;
        state.comments = state.comments.filter(c => c._id !== action.payload.commentId);
      })
      .addCase(deleteComment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Toggle comment like
      .addCase(toggleCommentLike.fulfilled, (state, action) => {
        const commentIndex = state.comments.findIndex(c => c._id === action.payload.commentId);
        if (commentIndex !== -1) {
          state.comments[commentIndex].isLiked = action.payload.isLiked;
          state.comments[commentIndex].likesCount = action.payload.likesCount;
        }
      });
  },
});

export const { clearCommentError } = commentSlice.actions;
export default commentSlice.reducer;