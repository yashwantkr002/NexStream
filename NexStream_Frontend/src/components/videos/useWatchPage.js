import { useEffect, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchVideoById,
  fetchRelatedVideos,
  toggleLikeVideo,
  toggleDislikeVideo,
  fetchgetVideoslikes,
} from "../../store/slices/videoSlice";
import { fetchVideoComments, addComment } from "../../store/slices/commentSlice";
import { toggleSubscription } from "../../store/slices/channelSlice";

export const useWatchPage = (videoId) => {
  const dispatch = useDispatch();

  const { currentVideo, relatedVideos, isLoading, error } = useSelector(
    (state) => state.videos
  );
  const { comments } = useSelector((state) => state.comments);
  const { user, isLoggedIn } = useSelector((state) => state.auth);

  const [commentText, setCommentText] = useState("");

  useEffect(() => {
    if (!videoId) return;

    dispatch(fetchVideoById(videoId));
    dispatch(fetchRelatedVideos(videoId));
    dispatch(fetchVideoComments(videoId));
    dispatch(fetchgetVideoslikes(videoId));

    window.scrollTo(0, 0);
  }, [videoId]);

  const handleLike = useCallback(() => {
    if (isLoggedIn && currentVideo)
      dispatch(toggleLikeVideo(currentVideo._id));
  }, [isLoggedIn, currentVideo]);

  const handleDislike = useCallback(() => {
    if (isLoggedIn && currentVideo)
      dispatch(toggleDislikeVideo(currentVideo._id));
  }, [isLoggedIn, currentVideo]);

  const handleSubscribe = useCallback(() => {
    if (isLoggedIn && currentVideo?.channel) {
      dispatch(toggleSubscription(currentVideo.channel._id));
    }
  }, [isLoggedIn, currentVideo]);

  const handleComment = useCallback(
    (e) => {
      e.preventDefault();
      if (!commentText.trim() || !isLoggedIn) return;

      dispatch(addComment({ videoId, content: commentText }));
      setCommentText("");
    },
    [commentText, isLoggedIn]
  );

  return {
    currentVideo,
    relatedVideos,
    isLoading,
    error,
    comments,
    user,
    isLoggedIn,
    commentText,
    setCommentText,
    handleLike,
    handleDislike,
    handleSubscribe,
    handleComment,
  };
};