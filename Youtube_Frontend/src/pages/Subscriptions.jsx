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
  const { subscribedVideos, isLoading, error, pagination } = useSelector(state => state.subscriptions);

  const [currentPage, setCurrentPage] = useState(pagination.page || 1);
  const limit = pagination.limit || 10;

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: '/subscriptions' } });
    }
  }, [isLoggedIn, navigate]);

  useEffect(() => {
    if (isLoggedIn) {
      dispatch(fetchSubscribedVideos({ page: currentPage, limit }));
    }
  }, [dispatch, isLoggedIn, currentPage, limit]);

  if (!isLoggedIn) return null;

  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-medium mb-6">Subscriptions</h1>

      <div className="min-h-[60vh]">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <LoadingSpinner />
          </div>
        ) : error ? (
          <div className="p-6 bg-red-50 rounded-lg text-center">
            <p className="text-red-600 mb-3">Error loading subscribed videos: {error}</p>
            <button 
              onClick={() => dispatch(fetchSubscribedVideos({ page: currentPage, limit }))}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        ) : subscribedVideos?.length === 0 ? (
          <div className="text-center p-10">
            <p className="text-gray-600 mb-4">You haven't subscribed to any channels yet.</p>
            <button
              onClick={() => navigate('/')}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Discover Channels
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {subscribedVideos.map(video => (
              <VideoCard key={video._id} video={video} />
            ))}
          </div>
        )}
      </div>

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
