import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { VideoProgressService } from '../../services/VideoProgressService.js'; // अपने पाथ के अनुसार बदलें

const initialState = {
  progressRecords: {}, // { videoId: { progress, duration, updatedAt } } - क्विक लुकअप के लिए ऑब्जेक्ट स्ट्रक्चर
  allRecords: [],      // सभी वीडियो की प्रोग्रेस लिस्ट (उदा. History/Resume watching के लिए)
  isLoading: false,
  error: null,
};

// --------------------- ASYNC THUNKS ---------------------

export const saveVideoProgress = createAsyncThunk(
  'videoProgress/saveProgress',
  async ({ videoId, progress, duration }, { rejectWithValue }) => {
    try {
      const response = await VideoProgressService.saveProgress(videoId, progress, duration);
      // पेलोड में वीडियो आईडी और बैकएंड का डेटा साथ भेज रहे हैं
      return { videoId, data: response.data };
    } catch (error) {
      return rejectWithValue(error || 'Failed to save video progress');
    }
  }
);

export const fetchVideoProgress = createAsyncThunk(
  'videoProgress/fetchProgress',
  async (videoId, { rejectWithValue }) => {
    try {
      const response = await VideoProgressService.getProgress(videoId);
      return { videoId, data: response.data };
    } catch (error) {
      return rejectWithValue(error || 'Failed to fetch video progress');
    }
  }
);

export const fetchAllProgressRecords = createAsyncThunk(
  'videoProgress/fetchAllProgress',
  async (_, { rejectWithValue }) => {
    try {
      const response = await VideoProgressService.getAllProgress();
      return response; // AuthService की तरह पूरा रिस्पॉन्स पास कर रहे हैं
    } catch (error) {
      return rejectWithValue(error || 'Failed to fetch all progress records');
    }
  }
);

// --------------------- SLICE ---------------------

const videoProgressSlice = createSlice({
  name: 'videoProgress',
  initialState,
  reducers: {
    clearProgressError: (state) => {
      state.error = null;
    },
    // लोकल स्टेट को तुरंत अपडेट करने के लिए (Optimistic UI update, अगर प्लेयर में हर 5 सेकंड में सिंक करना हो)
    updateLocalProgress: (state, action) => {
      const { videoId, progress, duration } = action.payload;
      state.progressRecords[videoId] = {
        ...state.progressRecords[videoId],
        progress,
        duration,
      };
    },
  },
  extraReducers: (builder) => {
    builder
      // Save Progress
      .addCase(saveVideoProgress.fulfilled, (state, action) => {
        const { videoId, data } = action.payload;
        const payloadData = data.data || data;
        
        // डिक्शनरी/ऑब्जेक्ट स्टेट अपडेट करें
        state.progressRecords[videoId] = payloadData.progressRecord || payloadData;
      })
      .addCase(saveVideoProgress.rejected, (state, action) => {
        state.error = action.payload;
      })

      // Fetch Single Video Progress
      .addCase(fetchVideoProgress.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchVideoProgress.fulfilled, (state, action) => {
        state.isLoading = false;
        const { videoId, data } = action.payload;
        const payloadData = data.data || data;
        
        if (payloadData) {
          state.progressRecords[videoId] = payloadData.progressRecord || payloadData;
        }
      })
      .addCase(fetchVideoProgress.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Fetch All Progress Records
      .addCase(fetchAllProgressRecords.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAllProgressRecords.fulfilled, (state, action) => {
        state.isLoading = false;
        const payloadData = action.payload.data;
        const records = payloadData.records || payloadData.progressRecords || payloadData;
        
        state.allRecords = records;

        // ऑल रिकॉर्ड्स से ऑब्जेक्ट/मैप को भी पॉप्युलेट कर दें ताकि कंपोनेंट्स में सीधे वीडियोआईडी से डेटा मिल सके
        if (Array.isArray(records)) {
          records.forEach((record) => {
            const vId = record.videoId?._id || record.videoId;
            if (vId) state.progressRecords[vId] = record;
          });
        }
      })
      .addCase(fetchAllProgressRecords.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearProgressError, updateLocalProgress } = videoProgressSlice.actions;
export default videoProgressSlice.reducer;