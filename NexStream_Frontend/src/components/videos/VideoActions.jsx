import React from "react";

const VideoActions = ({ video, onLike, onDislike }) => {
  if (!video) return null;

  // मान लें कि बैकएंड/स्टेट से हमें `isLiked` और `isDisliked` के फ्लैग्स मिल रहे हैं
  const { likes = 0, isLiked = false, isDisliked = false } = video;

  return (
    <div className="flex items-center justify-between flex-wrap gap-4 mt-2">
      
      {/* LEFT NODE: Like / Dislike Integrated Cyber Pill */}
      <div className="flex items-center bg-gray-100 dark:bg-gray-850 p-1 rounded-2xl border border-gray-200/40 dark:border-gray-800/60 shadow-sm">
        
        {/* LIKE BUTTON (Glowing Neon Indigo when active) */}
        <button
          onClick={onLike}
          className={`flex items-center gap-2 px-4 py-2 text-xs md:text-sm font-bold rounded-xl transition-all duration-200 group ${
            isLiked
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20 dark:bg-indigo-500"
              : "text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800"
          }`}
          aria-label="Like this stream"
        >
          <svg
            className={`w-4 h-4 transition-transform group-hover:scale-110 ${
              isLiked ? "fill-current" : "none"
            }`}
            stroke="currentColor"
            strokeWidth={2.5}
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905c0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"
            />
          </svg>
          <span>{likes}</span>
        </button>

        {/* FINE INTERNAL SEPARATOR */}
        <div className="h-5 w-[1px] bg-gray-300 dark:bg-gray-700 mx-1" />

        {/* DISLIKE BUTTON (Flips color context when active) */}
        <button
          onClick={onDislike}
          className={`flex items-center px-4 py-2 rounded-xl transition-all duration-200 group ${
            isDisliked
              ? "bg-gray-800 text-white dark:bg-gray-700"
              : "text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800"
          }`}
          aria-label="Dislike this stream"
        >
          <svg
            className={`w-4 h-4 transition-transform group-hover:scale-110 ${
              isDisliked ? "fill-current" : "none"
            }`}
            stroke="currentColor"
            strokeWidth={2.5}
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018c.163 0 .326.02.485.06L17 4m-7 10v5a2 2 0 00-2 2h.095c.5 0 .905-.405.905-.905c0-.714.211-1.412.608-2.006L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5"
            />
          </svg>
        </button>
      </div>

      {/* RIGHT NODE: Utilities (Share / Add to Playlist nodes filler placeholder) */}
      <div className="flex items-center gap-2">
        <button className="flex items-center gap-1.5 px-4 py-2 text-xs md:text-sm font-bold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-850 border border-transparent dark:border-gray-800 rounded-2xl hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors">
          <span>📤 Share Node</span>
        </button>
      </div>

    </div>
  );
};

export default VideoActions;