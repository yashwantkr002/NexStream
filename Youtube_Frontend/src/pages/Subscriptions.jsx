import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchSubscribedVideos } from '../store/slices/subscriptionSlice';
import VideoCard from '../components/videos/VideoCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Pagination from '../components/common/Pagination';

const Subscriptions = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isLoggedIn } = useSelector(state => state.auth);
  const { subscribedVideos, isLoading, error, pagination, subscribedChannels } = useSelector(state => state.subscriptions);

  const [currentPage, setCurrentPage] = useState(pagination.page || 1);
  const limit = pagination.limit || 10;
  const [filterChannel, setFilterChannel] = useState(null);

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: '/subscriptions' } });
    }
  }, [isLoggedIn, navigate]);

  useEffect(() => {
    if (isLoggedIn) {
      dispatch(fetchSubscribedVideos({ page: currentPage, limit, channelId: filterChannel }));
    }
  }, [dispatch, isLoggedIn, currentPage, limit, filterChannel]);

  if (!isLoggedIn) return null;

  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-medium mb-6">Subscriptions</h1>

      {/* Subscribed Channels Row */}
      {subscribedChannels && subscribedChannels.length > 0 && (
        <div className="relative mb-8">
          <h2 className="text-lg font-semibold mb-3">Your Channels</h2>
          <div className="flex overflow-x-auto gap-6 pb-3 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent scroll-smooth snap-x">
            {subscribedChannels.map((channel) => (
              <button
                key={channel._id}
                onClick={() => setFilterChannel(channel._id)}
                className={`flex flex-col items-center min-w-[80px] p-2 rounded-md transition duration-200 ease-in-out snap-start focus:outline-none
                  ${filterChannel === channel._id ? 'bg-blue-100 shadow-sm' : 'hover:bg-gray-100'}`}
                aria-label={`Filter by ${channel.name}`}
              >
                <img
                  src={channel.avatar || 'https://via.placeholder.com/48'}
                  alt={`${channel.name}'s avatar`}
                  className="w-12 h-12 rounded-full border-2 border-gray-300 object-cover"
                />
                <span className="text-xs mt-2 text-center truncate w-[64px]">{channel.name}</span>
              </button>
            ))}
          </div>

          {/* Reset filter button */}
          {filterChannel && (
            <div className="mt-2 text-right">
              <button
                onClick={() => setFilterChannel(null)}
                className="text-sm text-blue-600 underline hover:text-blue-800"
              >
                Show all subscribed videos
              </button>
            </div>
          )}
        </div>
      )}

      <div className="min-h-[60vh]">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <LoadingSpinner />
          </div>
        ) : error ? (
          <div className="p-6 bg-red-50 rounded-lg text-center">
            <p className="text-red-600 mb-3">Error loading subscribed videos: {error}</p>
            <button
              onClick={() => dispatch(fetchSubscribedVideos({ page: currentPage, limit, channelId: filterChannel }))}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        ) : subscribedVideos?.length === 0 ? (
          <div className="text-center p-10">
            <p className="text-gray-600 mb-4">
              {filterChannel ? 'No videos found for this channel.' : "You haven't subscribed to any channels yet."}
            </p>
            {!filterChannel && (
              <button
                onClick={() => navigate('/')}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Discover Channels
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {subscribedVideos.map(video => (
              <VideoCard key={video._id} video={video} />
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {!isLoading && !error && subscribedVideos.length > 0 && pagination.totalPages > 1 && (
        <div className="mt-8 flex justify-center">
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </div>
      )}
    </div>
  );
};

export default Subscriptions;
