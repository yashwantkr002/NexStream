import mongoose, { Schema } from "mongoose";

const videoProgressSchema = new Schema({
    user: { 
        type: Schema.Types.ObjectId, 
        ref: "User", 
        required: true 
    },
    video: { 
        type: Schema.Types.ObjectId, 
        ref: "Video", 
        required: true 
    },
    progress: { 
        type: Number, 
        required: true,
        default: 0 
    },
    duration: { 
        type: Number, 
        required: true 
    }, 
}, {
    timestamps: true,
});

videoProgressSchema.index({ user: 1, video: 1 }, { unique: true });

export const VideoProgress = mongoose.model("VideoProgress", videoProgressSchema);