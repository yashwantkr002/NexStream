import { Tweet } from "../models/tweet.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createTweet = asyncHandler(async (req, res) => {
    const { content } = req.body;
    if (!content?.trim()) throw new ApiError(400, "Tweet payload content cannot be empty");

    const tweet = await Tweet.create({ user: req.user._id, content });
    return res.status(201).json(new ApiResponse(201, { tweet }, "Community post dropped successfully"));
});

export const getUserTweets = asyncHandler(async (req, res) => {
    const { username } = req.params;
    const tweets = await Tweet.find().populate({
        path: "user",
        match: { username: username.toLowerCase() },
        select: "username avatar fullName"
    }).sort({ createdAt: -1 });

    return res.status(200).json(new ApiResponse(200, { tweets: tweets.filter(t => t.user !== null) }, "User community timeline resolved"));
});

export const deleteTweet = asyncHandler(async (req, res) => {
    const { tweetId } = req.params;
    const tweet = await Tweet.findById(tweetId);

    if (!tweet) throw new ApiError(404, "Community post context not located");
    if (tweet.user.toString() !== req.user._id.toString()) throw new ApiError(403, "Action denied: Post alteration out of scope");

    await tweet.deleteOne();
    return res.status(200).json(new ApiResponse(200, {}, "Community feed post drop successful"));
});