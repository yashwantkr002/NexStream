import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { searchVideos } from '../store/slices/videoSlice';
import VideoCard from '../components/videos/VideoCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Pagination from '../components/common/Pagination';

const Search = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  
  // Get search query from URL parameters
  const searchParams = new URLSearchParams(location.search);
  const query = searchParams.get('q') || '';
  
  const { searchResults, isLoading, error, pagination } = useSelector(state => state.videos);
  
  useEffect(() => {
    if (query) {
      const params = {
        query,
        page: pagination.page,
        limit: pagination.limit
      };
      dispatch(searchVideos(params));
    }
  }, [dispatch, query, pagination.page, pagination.limit]);
  
  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-medium mb-6">Search results for "{query}"</h1>
      
      {/* Results content */}
      <div className="min-h-[60vh]">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <LoadingSpinner />
          </div>
        ) : error ? (
          <div className="p-6 bg-red-50 rounded-lg text-center">
            <p className="text-red-600 mb-3">Error loading search results: {error}</p>
            <button 
              onClick={() => dispatch(searchVideos({ query }))}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        ) : searchResults.length === 0 ? (
          <div className="text-center p-10">
            <p className="text-gray-600">No videos found for "{query}".</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {searchResults.map(video => (
              <VideoCard key={video._id} video={video} layout="horizontal" />
            ))}
          </div>
        )}
      </div>
      
      {/* Pagination */}
      {!isLoading && !error && searchResults.length > 0 && pagination.totalPages > 1 && (
        <div className="mt-8 flex justify-center">
          <Pagination 
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(page) => {
              const params = {
                query,
                page: page,
                limit: pagination.limit
              };
              dispatch(searchVideos(params));
            }}
          />
        </div>
      )}
    </div>
  );
};

export default Search; 