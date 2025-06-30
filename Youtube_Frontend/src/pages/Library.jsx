import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import {
  fetchSavedVideos,
  fetchWatchHistory,
  fetchLikedVideos,
} from "../store/slices/videoSlice";
import { fetchUserPlaylists } from "../store/slices/playlistSlice";
import VideoCard from "../components/videos/VideoCard";
import PlaylistCard from "../components/PlaylistCard";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { ClockIcon, ThumbUpIcon } from "../components/icons";

const Library = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, isLoggedIn } = useSelector((state) => state.auth);
  const {
    savedVideos,
    likedVideos,
    watchHistory,
    isLoading: videosLoading,
    error: videosError,
  } = useSelector((state) => state.videos);

  const {
    userPlaylists,
    isLoading: playlistsLoading,
    error: playlistsError,
  } = useSelector((state) => state.playlists);

  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login", { state: { from: "library" } });
      return;
    }

    dispatch(fetchSavedVideos());
    dispatch(fetchWatchHistory());
    dispatch(fetchLikedVideos());
    dispatch(fetchUserPlaylists());
    document.title = "Library - YouTube Clone";
  }, [dispatch, isLoggedIn, navigate]);

  const isLoading = videosLoading || playlistsLoading;
  const hasError = videosError || playlistsError;

  if (
    isLoading &&
    !savedVideos?.length &&
    !userPlaylists?.length &&
    !watchHistory?.length &&
    !likedVideos?.length
  ) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="container-custom py-8 px-4 sm:px-6 lg:px-8">
      <div className="pb-4 border-b dark:border-gray-700">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Library</h1>
      </div>

      {hasError && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 p-4 rounded-md my-4">
          <p>{videosError || playlistsError || "Something went wrong loading your library"}</p>
        </div>
      )}

      {/* History Section */}
      <section className="mt-8 w-full">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ClockIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">History</h2>
          </div>
          <Link
            to="/history"
            className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-500 dark:hover:text-blue-400 transition-colors"
          >
            See all
          </Link>
        </div>

        {!isLoading && (!watchHistory || watchHistory.length === 0) ? (
          <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg text-center">
            <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300">No watch history</h3>
            <p className="mt-2 text-gray-500 dark:text-gray-400">Videos you watch will appear here</p>
            <Link
              to="/"
              className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Browse videos
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {watchHistory?.slice(0, 10).map((video) => (
              <VideoCard key={video._id} video={video} layout="vertical" />
            ))}
          </div>
        )}
      </section>

      {/* Liked Videos Section */}
      <section className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ThumbUpIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Liked Videos</h2>
          </div>
          <Link
            to="/liked-videos"
            className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-500 dark:hover:text-blue-400 transition-colors"
          >
            See all
          </Link>
        </div>

        {!videosLoading && (!likedVideos || likedVideos.length === 0) ? (
          <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg text-center">
            <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300">No liked videos</h3>
            <p className="mt-2 text-gray-500 dark:text-gray-400">Videos you like will appear here</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {likedVideos?.slice(0, 10).map((video) => (
              <VideoCard key={video._id} video={video} layout="vertical" />
            ))}
          </div>
        )}
      </section>

      {/* Playlists Section */}
      <section className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Your Playlists</h2>
          <Link
            to="/playlist/all"
            className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-500 dark:hover:text-blue-400 transition-colors"
          >
            See all
          </Link>
        </div>

        {!playlistsLoading && (!userPlaylists || userPlaylists.length === 0) ? (
          <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg text-center">
            <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300">No playlists</h3>
            <p className="mt-2 text-gray-500 dark:text-gray-400">Create playlists to organize your favorite videos</p>
            <button
              className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              onClick={() => navigate("/playlist/create")}
            >
              Create playlist
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {userPlaylists?.slice(0, 8).map((playlist) => (
              <PlaylistCard key={playlist._id} playlist={playlist} />
            ))}
          </div>
        )}
      </section>

      {/* Subscriptions Section */}
      <section className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Subscriptions</h2>
          <Link
            to="/subscriptions"
            className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-500 dark:hover:text-blue-400 transition-colors"
          >
            See all
          </Link>
        </div>

        {!isLoading && (!user?.subscribedChannels || user.subscribedChannels.length === 0) ? (
          <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg text-center">
            <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300">No subscriptions</h3>
            <p className="mt-2 text-gray-500 dark:text-gray-400">Channels you subscribe to will appear here</p>
            <Link
              to="/"
              className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Browse channels
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {user.subscribedChannels?.slice(0, 12).map((channel) => (
              <Link
                key={channel._id}
                to={`/channel/${channel._id}`}
                className="flex flex-col items-center hover:opacity-90 transition-opacity"
              >
                <img
                  src={channel.avatar || "https://via.placeholder.com/150"}
                  alt={channel.name}
                  className="w-20 h-20 rounded-full object-cover mb-2 bg-gray-100 dark:bg-gray-800"
                />
                <span className="text-sm font-medium text-gray-900 dark:text-white text-center line-clamp-1">
                  {channel.name}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {channel.subscribersCount || 0} subs
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Library;
