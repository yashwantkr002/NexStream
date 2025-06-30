import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllVideos, fetchVideosByCategory } from '../store/slices/videoSlice';
import VideoCard from '../components/videos/VideoCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Pagination from '../components/common/Pagination';

const Home = () => {
  const dispatch = useDispatch();
  const { videos, isLoading, error, pagination } = useSelector((state) => state.videos);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const categories = [
    { id: 'all', name: 'All' },
    { id: 'music', name: 'Music' },
    { id: 'gaming', name: 'Gaming' },
    { id: 'news', name: 'News' },
    { id: 'sports', name: 'Sports' },
    { id: 'education', name: 'Education' },
    { id: 'comedy', name: 'Comedy' },
    { id: 'entertainment', name: 'Entertainment' },
    { id: 'tech', name: 'Technology' },
    { id: 'travel', name: 'Travel & Events' },
    { id: 'film', name: 'Film & Animation' },
  ];

  useEffect(() => {
    if (selectedCategory === 'all') {
      dispatch(fetchAllVideos({ page: currentPage, limit: 12 }));
    } else {
      dispatch(fetchVideosByCategory({ category: selectedCategory, page: currentPage, limit: 12 }));
    }
  }, [dispatch, selectedCategory, currentPage]);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setCurrentPage(1);
    window.scrollTo(0, 0);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  return (
    <div className="sm:px-6 md:px-8 ">
      {/* Categories (Desktop only) */}
      <div className="mb-6 overflow-x-auto pb-2 scrollbar-hide">
        <div className="hidden md:flex md:flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => handleCategoryChange(category.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategory === category.id
                  ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {isLoading && videos.length === 0 ? (
        <div className="flex justify-center items-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-700 p-4 rounded-md">
          <p>{error || 'Failed to load videos'}</p>
        </div>
      ) : videos.length === 0 ? (
        <div className="text-center py-20">
          <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300">No videos found</h3>
          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Try selecting a different category or check back later.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 md:gap-6">
            {videos.map((video) => (
              <VideoCard key={video._id} video={video} />
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-8 flex justify-center">
              <Pagination
                currentPage={currentPage}
                totalPages={pagination.totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Home;
