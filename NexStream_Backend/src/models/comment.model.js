import mongoose, { Schema } from "mongoose";

const commentSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },
    video: {
        type: Schema.Types.ObjectId,
        ref: "Video",
        required: true,
        index: true
    },
    text: {
        type: String,
        required: [true, "Comment text cannot be empty"],
        maxlength: 1000,
        trim: true
    }
}, {
    timestamps: true,
});

export const Comment = mongoose.model("Comment", commentSchema);