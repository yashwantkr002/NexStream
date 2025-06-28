import mongoose, { Schema } from "mongoose";

const subscriptionSchema = new Schema({
    subscriber: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    subscribedTo: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

subscriptionSchema.index({ subscriber: 1, subscribedTo: 1 }, { unique: true });

export const Subscription = mongoose.model("Subscription", subscriptionSchema);
