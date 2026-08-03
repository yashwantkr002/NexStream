import mongoose, { Schema } from "mongoose";

const tweetSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },
    content: {
        type: String,
        required: [true, "Tweet content is required"],
        trim: true,
        maxlength: 500
    }
}, {
    timestamps: true
});

export const Tweet = mongoose.model("Tweet", tweetSchema);