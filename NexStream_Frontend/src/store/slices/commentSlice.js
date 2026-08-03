import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {CommentService} from '../../services/index.js'; // ⚡ सेंट्रलाइज्ड इम्पोर्ट का उपयोग किया गया

const initialState = {
  comments: [],
  isLoading: false,
  error: null,
};

// Async thunks
export const fetchVideoComments = createAsyncThunk(
  'comments/fetchVideoComments',
  async (videoId, { rejectWithValue }) => {
    try {
      const response = await CommentService.getVideoComments(videoId);
      return response; // api.js इंटरसेप्टर के पैटर्न के अनुसार पूरा response पास करें
    } catch (error) {
      return rejectWithValue(error || 'Failed to fetch comments');
    }
  }
);

export const addComment = createAsyncThunk(
  'comments/addComment',
  async ({ videoId, text }, { rejectWithValue }) => {
    try {
      const response = await CommentService.addComment(videoId, text);
      return response;
    } catch (error) {
      return rejectWithValue(error || 'Failed to add comment');
    }
  }
);

export const updateComment = createAsyncThunk(
  'comments/updateComment',
  async ({ commentId, text }, { rejectWithValue }) => {
    try {
      const response = await CommentService.updateComment(commentId, text);
      return response.data; // यहाँ सीधे .data भेज रहे हैं ताकि fullfilled में आसानी हो
    } catch (error) {
      return rejectWithValue(error || 'Failed to update comment');
    }
  }
);

export const deleteComment = createAsyncThunk(
  'comments/deleteComment',
  async (commentId, { rejectWithValue }) => {
    try {
      await CommentService.deleteComment(commentId);
      return commentId; // सिर्फ ID पास करना काफी है फिल्टर करने के लिए
    } catch (error) {
      return rejectWithValue(error || 'Failed to delete comment');
    }
  }
);

export const toggleCommentLike = createAsyncThunk(
  'comments/toggleLike',
  async (commentId, { rejectWithValue }) => {
    try {
      const response = await CommentService.toggleLike(commentId);
      return { commentId, data: response.data };
    } catch (error) {
      return rejectWithValue(error || 'Failed to toggle like');
    }
  }
);

// Comments slice
const commentSlice = createSlice({
  name: 'comments',
  initialState,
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
        // बैकएंड स्कीमा के अनुसार action.payload.data.comments या action.payload.data सेट करें
        state.comments = action.payload.data.comments || action.payload.data;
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
        const newComment = action.payload.data.comment || action.payload.data;
        state.comments.unshift(newComment);
      })
      .addCase(addComment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Update comment
      .addCase(updateComment.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedComment = action.payload.comment || action.payload;
        const index = state.comments.findIndex(c => c._id === updatedComment._id);
        if (index !== -1) {
          state.comments[index] = updatedComment;
        }
      })
      
      // Delete comment
      .addCase(deleteComment.fulfilled, (state, action) => {
        state.isLoading = false;
        state.comments = state.comments.filter(c => c._id !== action.payload);
      })
      
      // Toggle comment like
      .addCase(toggleCommentLike.fulfilled, (state, action) => {
        const { commentId, data } = action.payload;
        const commentIndex = state.comments.findIndex(c => c._id === commentId);
        if (commentIndex !== -1) {
          // बैकएंड रिस्पॉन्स के अनुसार फील्ड्स मैप करें (उदा. data.isLiked या data.data.isLiked)
          const likePayload = data.data || data;
          state.comments[commentIndex].isLiked = likePayload.isLiked;
          state.comments[commentIndex].likesCount = likePayload.likesCount;
        }
      });
  },
});

export const { clearCommentError } = commentSlice.actions;
export default commentSlice.reducer;