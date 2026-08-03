import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { Subscription } from "../models/subscription.model.js";
import { Video } from "../models/videos.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// ✅ Subscribe to a channel
export const subscribe = asyncHandler(async (req, res) => {
  const subscriber = req.user._id;
  const { userId } = req.params;

  if (subscriber.toString() === userId) {
    throw new ApiError(400, "Cannot subscribe to yourself");
  }

  const exists = await Subscription.findOne({ subscriber, subscribedTo: userId });
  if (exists) {
    throw new ApiError(400, "Already subscribed");
  }

  await Subscription.create({ subscriber, subscribedTo: userId });

  return res.status(200).json(
    new ApiResponse(200, null, "Subscribed successfully")
  );
});

// ✅ Unsubscribe from a channel
export const unsubscribe = asyncHandler(async (req, res) => {
  const subscriber = req.user._id;
  const { userId } = req.params;

  const result = await Subscription.findOneAndDelete({
    subscriber,
    subscribedTo: userId,
  });

  if (!result) {
    throw new ApiError(400, "Not subscribed");
  }

  return res.status(200).json(
    new ApiResponse(200, null, "Unsubscribed successfully")
  );
});

// ✅ Toggle subscription status
export const toggleSubscription = asyncHandler(async (req, res) => {
  const subscriber = req.user._id;
  const { channelId } = req.params;

  if (subscriber.toString() === channelId) {
    throw new ApiError(400, "Cannot subscribe to yourself");
  }

  const exists = await Subscription.findOne({ subscriber, subscribedTo: channelId });

  if (exists) {
    await Subscription.findByIdAndDelete(exists._id);
    return res.status(200).json(
      new ApiResponse(200, { isSubscribed: false }, "Unsubscribed successfully")
    );
  } else {
    const newSubscription = await Subscription.create({ subscriber, subscribedTo: channelId });
    const channel = await newSubscription.populate("subscribedTo", "username avatar");
    
    return res.status(200).json(
      new ApiResponse(200, { isSubscribed: true, channel }, "Subscribed successfully")
    );
  }
});

// ✅ Get all channels the user is subscribed to
export const getSubscriptions = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const subs = await Subscription.find({ subscriber: userId })
    .populate("subscribedTo", "username avatar");

  return res.status(200).json(
    new ApiResponse(200, subs.map(sub => sub.subscribedTo), "Subscriptions fetched")
  );
});

// ✅ Get all subscribers of a channel
export const getSubscribers = asyncHandler(async (req, res) => {
  const { channelId } = req.params;

  const subs = await Subscription.find({ subscribedTo: channelId })
    .populate("subscriber", "username avatar");

  return res.status(200).json(
    new ApiResponse(200, subs.map(sub => sub.subscriber), "Subscribers fetched")
  );
});

// ✅ Check if user is subscribed to a specific channel
export const checkSubscriptionStatus = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { channelId } = req.params;

  const isSubscribed = await Subscription.exists({
    subscriber: userId,
    subscribedTo: channelId,
  });
  const subscriberCount = await Subscription.countDocuments({
    subscribedTo: channelId,
  });

   return res.status(200).json(
    new ApiResponse(200, {
      isSubscribed: !!isSubscribed,
      subscriberCount,
    }, "Subscription status and count retrieved")
  );
});

// ✅ Get videos from subscribed channels (with pagination)
export const getSubscribedVideos = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  // Fetch subscriptions and populate channel info
  const subscriptions = await Subscription.find({ subscriber: userId }).populate("subscribedTo", "username avatar");
  const subscribedChannelIds = subscriptions.map(sub => sub.subscribedTo._id);
  const subscribedChannels = subscriptions.map(sub => sub.subscribedTo);

  const totalVideos = await Video.countDocuments({
    user: { $in: subscribedChannelIds },
  });
  const videos = await Video.find({ user: { $in: subscribedChannelIds } })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate("user", "username avatar");

  return res.status(200).json(
    new ApiResponse(200, {
      videos,
      subscribedChannels,
      page,
      limit,
      totalPages: Math.ceil(totalVideos / limit),
      totalVideos,
    }, "Subscribed videos and channels fetched")
  );
});
