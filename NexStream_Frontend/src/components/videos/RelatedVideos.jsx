import React from "react";
import VideoCard from "./VideoCard";

const RelatedVideos = ({ videos }) => {
  // ⚡ CRITICAL CRASH PROTECTION: नल/अंडरफाइंड पेलोड के लिए सेफ्टी एरे सेट किया
  const safeVideos = videos || [];

  if (safeVideos.length === 0) {
    return (
      <div className="text-center py-6 border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl p-4">
        <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
          No related streams located
        </p>
      </div>
    );
  }

  return (
    /* ⚡ CRITICAL BUG FIXED: w-[300px] हटाकर w-full किया ताकि ग्रिड के अनुसार रिस्पॉन्सिव रहे */
    <div className="w-full space-y-4 transition-all duration-300">
      {safeVideos.map((video) => (
        <VideoCard 
          key={video._id} 
          video={video} 
          horizontal={true} // Horizontal layout flag integration
        />
      ))}
    </div>
  );
};

export default RelatedVideos;