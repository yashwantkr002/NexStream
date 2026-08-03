import React from "react";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import LoadingSpinner from "../common/LoadingSpinner";
import { ROUTES } from "../../constants/routes";

const CommentSection = ({
  comments,
  isLoading,
  newComment,
  setNewComment,
  onCommentSubmit,
  isLoggedIn,
  currentUser, // ⚡ पैरेंट (useWatchPage context) से लॉग-इन यूज़र का डेटा पास करें
}) => {
  const safeComments = comments || [];

  return (
    <div className="w-full transition-colors duration-200">
      {/* Dynamic Header Node */}
      {/* Dynamic Header Node */}
      {/* ⚡ CSS CONFLICT FIXED: text-sm को हटाकर केवल text-lg रखा ताकि फ़ॉन्ट का आकार परफेक्ट रहे */}
      <h3 className="text-lg font-black tracking-tight mb-6 text-gray-900 dark:text-gray-50 uppercase">
        Discussions ({safeComments.length})
      </h3>

      {/* 1. INPUT CONTEXT MATRIX (Authenticated Users Only) */}
      {isLoggedIn ? (
        <form onSubmit={onCommentSubmit} className="mb-8 animate-fadeIn">
          <div className="flex items-start space-x-4">
            <img
              src={currentUser?.avatar || "/default-avatar.png"}
              alt="Your channel identity"
              className="w-10 h-10 rounded-xl object-cover ring-2 ring-gray-100 dark:ring-gray-800"
            />
            <div className="flex-1 min-w-0">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Join the dynamic stream discussion..."
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 text-gray-900 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 dark:bg-gray-850 dark:border-gray-800 dark:text-gray-100 text-sm transition-all resize-none placeholder-gray-400"
                rows="2"
              />
              <div className="flex justify-end mt-2">
                <button
                  type="submit"
                  disabled={!newComment.trim()}
                  className="px-5 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl hover:bg-indigo-700 shadow-md shadow-indigo-600/10 disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed transition-all"
                >
                  Broadcast Comment
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        /* 2. UNATHENTICATED ROUTE REDIRECT NODE */
        <div className="bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800/60 p-4 rounded-2xl mb-8 text-center sm:text-left transition-colors">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Establish authorization node{" "}
            <Link
              to={ROUTES.LOGIN}
              className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
            >
              Access Account
            </Link>{" "}
            to sync comments feed.
          </p>
        </div>
      )}

      {/* 3. DYNAMIC COMMENTS REPLICATION NODE */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="md" />
        </div>
      ) : safeComments.length > 0 ? (
        <div className="space-y-6">
          {safeComments
            .filter((comment) => comment?._id && comment?.user?._id)
            .map((comment) => (
              <div
                key={comment._id}
                className="flex space-x-4 group animate-fadeIn"
              >
                {/* Creator Avatar Node */}
                <Link
                  to={`${ROUTES.CHANNEL}/${comment.user._id}`}
                  className="flex-shrink-0"
                >
                  <img
                    src={comment.user.avatar || "/default-avatar.png"}
                    alt={comment.user.fullName}
                    className="w-10 h-10 rounded-xl object-cover ring-2 ring-transparent group-hover:ring-indigo-500/30 transition-all duration-300"
                  />
                </Link>

                {/* Comment Content Frame */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline space-x-2">
                    <Link
                      to={`${ROUTES.CHANNEL}/${comment.user._id}`}
                      className="text-sm font-bold text-gray-900 dark:text-gray-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    >
                      {comment.user.fullName}
                    </Link>
                    <span className="text-gray-400 dark:text-gray-500 text-[11px] font-medium tracking-wide">
                      {comment.createdAt &&
                        formatDistanceToNow(new Date(comment.createdAt), {
                          addSuffix: true,
                        })}
                    </span>
                  </div>

                  {/* ⚡ रिफैक्टर्ड टेक्स्ट क्लासेस: लाइट और डार्क मोड दोनों के लिए परफेक्ट विजिबिलिटी */}
                  <p className="mt-1 text-sm font-medium text-gray-700 dark:text-gray-300 leading-relaxed break-words">
                    {comment.text}
                  </p>

                  {/* Interaction Controls Matrix */}
                  <div className="flex items-center space-x-4 mt-2.5">
                    <button
                      className={`flex items-center text-xs font-bold tracking-wide transition-colors ${
                        comment.isLiked
                          ? "text-indigo-600 dark:text-indigo-400"
                          : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      }`}
                    >
                      <svg
                        className="w-4 h-4 mr-1.5 transition-transform hover:scale-110"
                        fill={comment.isLiked ? "currentColor" : "none"}
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2.5}
                          d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905c0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"
                        />
                      </svg>
                      {comment.likesCount || 0}
                    </button>
                    <button className="text-xs font-bold text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">
                      Reply Node
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      ) : (
        <div className="text-center py-10 border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <p className="text-sm font-medium text-gray-400 dark:text-gray-500">
            No transaction records in this feed. Initialize discussion layer
            below!
          </p>
        </div>
      )}
    </div>
  );
};

export default CommentSection;
