import React from "react";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import LoadingSpinner from "../common/LoadingSpinner";
import { secondsInMonth } from "date-fns/constants";

const CommentSection = ({
  comments,
  isLoading,
  newComment,
  setNewComment,
  onCommentSubmit,
  isLoggedIn,
}) => {
  // Always default comments to an empty array to avoid null/undefined errors
  const safeComments = comments || [];
  return (
    <div className="mt-6">
      <h3 className="text-xl font-medium mb-4">Comments</h3>

      {isLoggedIn ? (
        <form onSubmit={onCommentSubmit} className="mb-6">
          <div className="flex items-start space-x-4">
            <img
              src="/default-avatar.png"
              alt="Your avatar"
              className="w-10 h-10 rounded-full object-cover"
            />
            <div className="flex-1">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="w-full px-3 py-2 border text-white border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
              <div className="flex justify-end mt-2">
                <button
                  type="submit"
                  disabled={!newComment.trim()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Comment
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="bg-gray-50 p-4 rounded-md mb-6">
          <p className="text-gray-700">
            <Link to="/login" className="text-blue-600 hover:underline">
              Sign in
            </Link>{" "}
            to add a comment
          </p>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      ) : safeComments.length > 0 ? (
        <div className="space-y-4">
          {safeComments
            .filter(
              (comment) =>
                comment && comment._id && comment.user && comment.user._id
            )
            .map((comment) => (
              <div key={comment._id} className="flex space-x-4">
                <Link to={`/channel/${comment.user._id}`}>
                  <img
                    src={comment.user.avatar || "/default-avatar.png"}
                    alt={comment.user.fullName}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                </Link>

                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <Link
                      to={`/channel/${comment.user._id}`}
                      className="font-medium hover:underline"
                    >
                      {comment.user.fullName}
                    </Link>
                    <span className="text-gray-500 text-sm">
                      {comment.createdAt &&
                        formatDistanceToNow(new Date(comment.createdAt), {
                          addSuffix: true,
                        })}
                    </span>
                  </div>

                  <p className="mt-1 text-white">{comment.text}</p>

                  <div className="flex items-center space-x-4 mt-2">
                    <button
                      className={`flex items-center text-sm ${
                        comment.isLiked
                          ? "text-blue-600"
                          : "text-gray-500 hover:text-gray-700"
                      }`}
                    >
                      <svg
                        className="w-4 h-4 mr-1"
                        fill={comment.isLiked ? "currentColor" : "none"}
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905c0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"
                        />
                      </svg>
                      {comment.likesCount || 0}
                    </button>
                    <button className="text-sm text-gray-500 hover:text-gray-700">
                      Reply
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      ) : (
        <p className="text-gray-500 text-center py-8">
          No comments yet. Be the first to comment!
        </p>
      )}
    </div>
  );
};

export default CommentSection;
