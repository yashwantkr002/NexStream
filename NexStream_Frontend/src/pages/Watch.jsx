import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import VideoPlayer from "../components/videos/VideoPlayer";
import CommentSection from "../components/comments/CommentSection";
import { useWatchPage } from "../components/videos/useWatchPage"; // Path synced with your tree
import VideoActions from "../components/videos/VideoActions";
import ChannelInfo from "../components/videos/ChannelInfo";
import RelatedVideos from "../components/videos/RelatedVideos";
import LoadingSpinner from "../components/common/LoadingSpinner";

const Watch = () => {
  const { videoId } = useParams();

  const {
    currentVideo,
    relatedVideos,
    isLoading,
    error,
    comments,
    commentText,
    setCommentText,
    handleLike,
    handleDislike,
    handleSubscribe,
    handleComment,
  } = useWatchPage(videoId);

  // वीडियो लोड होने पर सुधरा हुआ स्मूथ लोडिंग सिंक
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [videoId]);

  // ⚡ रिब्रांडेड एंटरप्राइज लोडिंग स्टेट
  if (isLoading) {
    return (
      <div className="w-full flex justify-center items-center min-h-[70vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // ⚡ सुरक्षित एरर ब्लॉक विजुअल्स
  if (error || !currentVideo) {
    return (
      <div className="w-full max-w-xl mx-auto my-16 p-6 text-center bg-red-50 dark:bg-red-950/10 border border-red-100 dark:border-red-900 rounded-2xl">
        <h3 className="text-lg font-bold text-red-700 dark:text-red-400">
          {error ? "Stream Playback Exception" : "Catalog Identifier Missing"}
        </h3>
        <p className="text-sm text-red-600 dark:text-red-400/80 mt-1">
          {error || "The streaming asset you are looking for does not exist within the NexStream index."}
        </p>
      </div>
    );
  }

  return (
    // ⚡ मोबाइल-फर्स्ट रिस्पॉन्सिव ग्रिड: मोबाइल पर सिंगल कॉलम (flex-col), डेस्कटॉप (lg) पर डबल कॉलम (flex-row)
    <div className="w-full flex flex-col lg:flex-row gap-6 xl:gap-8 transition-all duration-300">
      
      {/* LEFT NODE CONTAINER: Dynamic Theater Player & Metadata Matrix */}
      <div className="flex-1 min-w-0 w-full lg:max-w-[70%] xl:max-w-[72%]">
        
        {/* Cinema Video Player Container Asset */}
        <div className="w-full rounded-2xl overflow-hidden shadow-lg border border-gray-100 dark:border-gray-850 bg-black">
          <VideoPlayer video={currentVideo} />
        </div>

        {/* Dynamic Title Node synced with Light/Dark Themes */}
        <h1 className="text-xl md:text-2xl font-black mt-5 tracking-tight text-gray-900 dark:text-gray-50 leading-snug">
          {currentVideo.title}
        </h1>

        {/* Streaming Interaction Layer Matrix (Likes, Dislikes, Shares, Actions) */}
        <div className="mt-4 p-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm transition-colors duration-200">
          <VideoActions
            video={currentVideo}
            onLike={handleLike}
            onDislike={handleDislike}
          />
          
          <div className="border-t border-gray-100 dark:border-gray-800 my-4"></div>
          
          {/* Creator Profile Channel Node */}
          <ChannelInfo
            video={currentVideo}
            onSubscribe={handleSubscribe}
          />
        </div>

        {/* Real-time Dynamic Comments Community Feed Node */}
        <div className="mt-6 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-5 shadow-sm">
          <CommentSection
            comments={comments}
            newComment={commentText}
            setNewComment={setCommentText}
            onCommentSubmit={handleComment}
          />
        </div>
      </div>

      {/* RIGHT NODE CONTAINER: Sidebar Recommendations Feed Matrix */}
      <div className="w-full lg:w-[30%] xl:w-[28%] flex-shrink-0">
        <div className="sticky top-[84px] space-y-4">
          <h2 className="text-sm font-bold text-gray-400 dark:text-gray-505 uppercase tracking-wider px-1">
            Up Next / Related Streams
          </h2>
          <RelatedVideos videos={relatedVideos} />
        </div>
      </div>

    </div>
  );
};

export default Watch;