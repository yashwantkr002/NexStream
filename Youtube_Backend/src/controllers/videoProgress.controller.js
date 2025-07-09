import {VideoProgress} from '../models/videoProgress.model.js'; 

// Save or update video progress
export const saveProgress = async (req, res) => {
  try {
    const { videoId, progress, duration } = req.body;
    const userId = req.user._id;
    if (!videoId || progress == null || duration == null) {
      return res.status(400).json({ message: 'Missing required fields.' });
    }
    const updated = await VideoProgress.findOneAndUpdate(
      { user: userId, video: videoId },
      { progress, duration, updatedAt: Date.now() },
      { upsert: true, new: true }
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get video progress for a user and video
export const getProgress = async (req, res) => {
  try {
    const { videoId } = req.query;
    const userId = req.user._id;
    if (!videoId) return res.status(400).json({ message: 'Missing videoId.' });
    const progress = await VideoProgress.findOne({ user: userId, video: videoId });
    res.json({ success: true, data: progress });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Optionally: get all progress for a user
export const getAllProgress = async (req, res) => {
  try {
    const userId = req.user._id;
    const all = await VideoProgress.find({ user: userId });
    res.json({ success: true, data: all });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
