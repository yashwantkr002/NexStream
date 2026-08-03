import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const videoSchema = new Schema({
    title: {
        type: String,
        required: [true, "Title is required"],
        trim: true,
        maxlength: 100,
    },
    description: {
        type: String,
        required: [true, "Description is required"],
        trim: true,
        maxlength: 5000,
    },  
    thumbnail: {
        type: String, // Cloudinary URL
        required: [true, "Thumbnail is required"],
    },
    videoUrl: {
        type: String, // Cloudinary URL
        required: [true, "Video URL is required"],
    },
    category: {
        type: String,
        required: [true, "Category is required"],
        enum: ["Music", "Gaming", "Education", "Entertainment", "News", "Sports", "Technology", "Lifestyle", "Travel", "Food"],
    },
    tags: [{
        type: String,
        trim: true,
    }],
    views: {
        type: Number,
        default: 0,
    },
    likes: {
        type: Number,
        default: 0,
    },
    dislikes: {
        type: Number,
        default: 0,
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },
    isPublic: {
        type: Boolean,
        default: true,
    },
    duration: {
        type: Number, // seconds
        default: 0,
    },
}, {
    timestamps: true,
});

videoSchema.plugin(mongooseAggregatePaginate);

export const Video = mongoose.model("Video", videoSchema);