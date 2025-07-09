import mongoose from "mongoose";

const videoProgressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  video: { type: mongoose.Schema.Types.ObjectId, ref: "Video", required: true, index: true },
  progress: { type: Number, required: true }, // seconds watched
  duration: { type: Number, required: true }, // total video duration in seconds
}, {
  timestamps: true,
});

videoProgressSchema.index({ user: 1, video: 1 }, { unique: true });

export const VideoProgress = mongoose.model("VideoProgress", videoProgressSchema);
