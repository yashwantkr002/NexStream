import React from "react";
import { Link } from "react-router-dom";
import { formatViews } from "../../utils/formatViews"; // 'formatViews' ही Intl.NumberFormat का उपयोग करता है
import { ROUTES } from "../../constants/routes";

const ChannelInfo = ({ video, onSubscribe }) => {
  // ⚡ CRITICAL BUG FIXED: 'video.channel' से बदलकर 'video.user' पर मैप किया
  const creator = video?.user;

  if (!creator) return null;

  // मान लें कि बैकएंड/स्टेट एग्रीगेशन से हमें सब्सक्रिप्शन स्टेटस मिल रहा है
  const { isSubscribed = false, subscribersCount = 0 } = creator;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4 transition-colors duration-200">
      
      {/* LEFT CONTAINER: Creator Identity Node (Avatar + Texts) */}
      <div className="flex items-center gap-3">
        <Link to={`${ROUTES.CHANNEL}/${creator._id}`} className="flex-shrink-0">
          <img
            src={creator.avatar || "/default-avatar.png"}
            alt={creator.fullName}
            className="w-11 h-11 rounded-xl object-cover ring-2 ring-gray-100 dark:ring-gray-800 hover:ring-indigo-500 transition-all duration-300"
          />
        </Link>
        
        <div className="min-w-0 flex-1">
          <Link
            to={`${ROUTES.CHANNEL}/${creator._id}`}
            className="text-base font-black text-gray-900 dark:text-gray-50 tracking-tight hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors block truncate"
          >
            {creator.fullName}
          </Link>
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 tracking-wide mt-0.5">
            {/* formatViews का उपयोग करके काउंट को 1.2K या 5M में फ़ॉर्मेट करें */}
            {formatViews(subscribersCount).replace("views", "")} Nodes Followed
          </p>
        </div>
      </div>

      {/* RIGHT CONTAINER: Interactive Subscription State Trigger Button */}
      <div className="flex items-center">
        <button
          onClick={onSubscribe}
          className={`w-full sm:w-auto px-6 py-2.5 text-xs font-bold rounded-xl tracking-wider uppercase transition-all duration-200 active:scale-95 ${
            isSubscribed
              ? "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200/60 dark:border-gray-700/50 hover:bg-gray-200 dark:hover:bg-gray-750"
              : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/10 dark:bg-indigo-500 dark:hover:bg-indigo-600"
          }`}
        >
          {isSubscribed ? "✔️ Connected" : "📡 Sync Stream"}
        </button>
      </div>

    </div>
  );
};

export default ChannelInfo;