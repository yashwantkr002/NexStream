import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllVideos } from '../store/slices/videoSlice';
import VideoCard from '../components/videos/VideoCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Pagination from '../components/common/Pagination';

const Trending = () => {
  const dispatch = useDispatch();
  const { videos, pagination, isLoading, error } = useSelector(state => state.videos);
  
  useEffect(() => {
    // Fetch trending videos when component mounts
    dispatch(fetchAllVideos({ sort: 'views', order: 'desc', page: pagination.page, limit: pagination.limit }));
  }, [dispatch, pagination.page, pagination.limit]);
  
  return (
    <div className="container mx-auto md:px-4 md:py-6">
      <h1 className="text-2xl text-white font-medium my-2 md:my-6">Trending Videos</h1>
      
      {/* Video content */}
      <div className="min-h-[60vh]">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <LoadingSpinner />
          </div>
        ) : error ? (
          <div className="p-6 bg-red-50 rounded-lg text-center">
            <p className="text-red-600 mb-3">Error loading trending videos: {error}</p>
            <button 
              onClick={() => dispatch(fetchAllVideos({ sort: 'views', order: 'desc' }))}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        ) : videos.length === 0 ? (
          <div className="text-center py-20">
          <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300">No trending videos found</h3>
          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Try selecting a different category or check back later.
          </p>
        </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 md:gap-6 ">
            {videos.map(video => (
              <VideoCard key={video._id} video={video} />
            ))}
          </div>
        )}
      </div>
      
      {/* Pagination */}
      {!isLoading && !error && videos.length > 0 && pagination.totalPages > 1 && (
        <div className="mt-8 flex justify-center">
          <Pagination 
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(page) => {
              const params = {
                sort: 'views',
                order: 'desc',
                page: page,
                limit: pagination.limit
              };
              dispatch(fetchAllVideos(params));
            }}
          />
        </div>
      )}
    </div>
  );
};

export default Trending;