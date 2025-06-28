import mongoose, { Schema } from "mongoose";

const playlistSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    name: {
        type: String,
        required: true
    },
    videos: [{
        type: Schema.Types.ObjectId,
        ref: "Video"
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

export const Playlist = mongoose.model("Playlist", playlistSchema);
