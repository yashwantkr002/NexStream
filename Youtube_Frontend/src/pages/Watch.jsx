import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchVideoById,
  fetchRelatedVideos,
  toggleLikeVideo,
  toggleDislikeVideo,
  fetchgetVideoslikes,
} from "../store/slices/videoSlice";
import { fetchVideoComments, addComment } from "../store/slices/commentSlice";
import { toggleSubscription } from "../store/slices/channelSlice";
import VideoPlayer from "../components/videos/VideoPlayer";
import VideoCard from "../components/videos/VideoCard";
import CommentSection from "../components/comments/CommentSection";
import LoadingSpinner from "../components/common/LoadingSpinner";
import ThumbUpIcon from "../components/icons/ThumbUpIcon";
import ThumbDownIcon from "../components/icons/ThumbDownIcon";
import ShareIcon from "../components/icons/ShareIcon";
import SaveIcon from "../components/icons/SaveIcon";
import formatViewCount from '../utils/formatViewCount';

const Watch = () => {
  const { videoId } = useParams();
  const dispatch = useDispatch();
  const { currentVideo, relatedVideos, isLoading, error } = useSelector(
    (state) => state.videos
  );
  const { comments, isLoading: commentsLoading } = useSelector(
    (state) => state.comments
  );
  const { user, isLoggedIn } = useSelector((state) => state.auth);
  const [commentText, setCommentText] = useState("");

  useEffect(() => {
    if (videoId) {
      dispatch(fetchVideoById(videoId));
      dispatch(fetchRelatedVideos(videoId));
      dispatch(fetchVideoComments(videoId));
      dispatch(fetchgetVideoslikes(videoId));
      window.scrollTo(0, 0);
    }
  }, [dispatch, videoId]);

  const handleSubscribe = () => {
    if (isLoggedIn && currentVideo && currentVideo.channel) {
      dispatch(toggleSubscription(currentVideo.channel._id));
    }
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (commentText.trim() && isLoggedIn) {
      dispatch(addComment({ videoId, content: commentText }));
      setCommentText("");
    }
  };

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };
  const handleLike = () => {

    if (isLoggedIn && currentVideo) dispatch(toggleLikeVideo(currentVideo._id));
  };

  const handleDislike = () => {
    if (isLoggedIn && currentVideo)
      dispatch(toggleDislikeVideo(currentVideo._id));
  };

  // save video to user's library
  const videoSave = () => { 
    if (isLoggedIn && currentVideo) {
      // Dispatch action to save video
      // dispatch(saveVideo(currentVideo._id));
    } else {
      alert("You must be logged in to save videos.");
    }
  };

  // Share video link
  const handleShare = async () => {
    const url = `${window.location.origin}/watch/${currentVideo?._id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: currentVideo?.title || "Video",
          url,
        });
      } catch (err) {
        // User cancelled or error
      }
    } else {
      try {
        await navigator.clipboard.writeText(url);
        alert("Link copied to clipboard!");
      } catch (err) {
        alert("Failed to copy link.");
      }
    }
  };
  if (isLoading && !currentVideo) {
    return (
      <div className="container-custom flex justify-center items-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-custom py-8">
        <div className="bg-red-50 text-red-700 p-4 rounded-md">
          <p>{error || "Failed to load video"}</p>
          <Link
            to="/"
            className="mt-4 inline-block text-blue-600 hover:underline"
          >
            Return to home
          </Link>
        </div>
      </div>
    );
  }

  if (!currentVideo) {
    return (
      <div className="container-custom py-8">
        <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg text-center">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">
            Video not found
          </h2>
          <p className="mt-2 text-gray-500 dark:text-gray-400">
            The video you're looking for might have been removed or is
            unavailable.
          </p>
          <Link
            to="/"
            className="mt-4 inline-block text-blue-600 hover:underline"
          >
            Return to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className=" py-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main content */}
        <div className="lg:w-2/3 xl:w-3/4">
          {/* Video Player */}
          <div className="rounded-lg overflow-hidden bg-gray-900 aspect-video shadow-lg mb-4 ">
            <VideoPlayer video={currentVideo} />
          </div>

          {/* Video Info & Actions */}
          <div className="mb-6">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {currentVideo.title}
            </h1>
            <div className="flex flex-wrap items-center justify-between mb-4">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {formatViewCount(currentVideo.views)} views •{" "}
                {formatDate(currentVideo.createdAt)}
              </div>
              <div className="flex items-center space-x-4 mt-2 sm:mt-0">
                <button
                  onClick={handleLike}
                  className={`flex items-center space-x-1 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 ${currentVideo.isLiked ? 'text-blue-600 dark:text-blue-400' : ''}`}
                >
                  <ThumbUpIcon
                    className="w-5 h-5"
                    filled={currentVideo.isLiked}
                  />
                  <span>{formatViewCount(currentVideo.likes)}</span>
                </button>
                <button
                  onClick={handleDislike}
                  className={`flex items-center space-x-1 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 ${currentVideo.isDisliked ? 'text-blue-600 dark:text-blue-400' : ''}`}
                >
                  <ThumbDownIcon className="w-5 h-5" filled={currentVideo.isDisliked} />
                  <span>Dislike</span>
                </button>
                <button
                  className="flex items-center space-x-1 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400"
                  onClick={handleShare}
                >
                  <ShareIcon className="w-5 h-5" />
                  <span>Share</span>
                </button>
                <button className="flex items-center space-x-1 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400"
                onClick={videoSave}
                 >
                  <SaveIcon className="w-5 h-5" />
                  <span>Save</span>
                </button>
              </div>
            </div>

            {/* Channel Info */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border-t border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center mb-4 sm:mb-0">
                {currentVideo.channel && (
                  <Link to={`/channel/${currentVideo.channel._id}`}>
                    <img
                      src={currentVideo.channel.avatar}
                      alt={currentVideo.channel.name}
                      className="w-12 h-12 rounded-full object-cover mr-4"
                    />
                  </Link>
                )}
                <div>
                  {currentVideo.channel && (
                    <Link
                      to={`/channel/${currentVideo.channel._id}`}
                      className="font-medium text-gray-900 dark:text-white hover:text-red-600 dark:hover:text-red-400"
                    >
                      {currentVideo.channel.name}
                      {currentVideo.channel.isVerified && (
                        <span className="ml-1 text-blue-500">✓</span>
                      )}
                    </Link>
                  )}
                  {currentVideo.channel && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {formatViewCount(currentVideo.channel.subscribersCount)}{" "}
                      subscribers
                    </p>
                  )}
                </div>
              </div>

              {isLoggedIn &&
                currentVideo.channel &&
                user?._id !== currentVideo.channel._id && (
                  <button
                    onClick={handleSubscribe}
                    className={`px-4 py-2 rounded-md font-medium ${
                      currentVideo.channel.isSubscribed
                        ? "bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                        : "bg-red-600 text-white hover:bg-red-700"
                    }`}
                  >
                    {currentVideo.channel.isSubscribed
                      ? "Subscribed"
                      : "Subscribe"}
                  </button>
                )}
            </div>

            {/* Video Description */}
            <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-gray-800 dark:text-gray-200 whitespace-pre-line">
                {currentVideo.description || "No description available."}
              </p>
            </div>
          </div>

          {/* Comments Section */}
          <CommentSection
            comments={comments}
            isLoading={commentsLoading}
            newComment={commentText}
            setNewComment={setCommentText}
            onCommentSubmit={handleAddComment}
            isLoggedIn={isLoggedIn}
          />
        </div>

        {/* Related Videos */}
        <div className="lg:w-1/3 xl:w-1/4">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Related Videos
          </h3>
          <div className="space-y-4">
            {relatedVideos.map((video) => (
              <VideoCard key={video._id} video={video} horizontal={true} />
            ))}

            {relatedVideos.length === 0 && !isLoading && (
              <p className="text-gray-600 dark:text-gray-400 text-center py-4">
                No related videos found
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Watch;
