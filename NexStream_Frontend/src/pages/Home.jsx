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

  const errorMessage = typeof error === 'string'
    ? error
    : error?.message || 'NexStream Engine Cluster Error: Failed to resolve video feed';

  // एंटरप्राइज कैटेगरी लिस्टिंग मैट्रिक्स
  const categories = [
    { id: 'all', name: '⚡ All Feeds' },
    { id: 'tech', name: 'Technology' },
    { id: 'gaming', name: 'Gaming' },
    { id: 'music', name: 'Music' },
    { id: 'education', name: 'Education' },
    { id: 'news', name: 'News' },
    { id: 'sports', name: 'Sports' },
    { id: 'comedy', name: 'Comedy' },
    { id: 'entertainment', name: 'Entertainment' },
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="w-full">
      
      {/* ⚡ रिस्पॉन्सिव कैटेगरी बार (मोबाइल पर होरिज़ॉन्टल स्क्रॉल और डेस्कटॉप पर रैप) */}
      <div className="mb-6 overflow-x-auto pb-3 scrollbar-none flex items-center w-full">
        <div className="flex gap-2.5 px-1">
          {categories.map((category) => {
            const isSelected = selectedCategory === category.id;
            return (
              <button
                key={category.id}
                onClick={() => handleCategoryChange(category.id)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 border ${
                  isSelected
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100 dark:shadow-none dark:bg-indigo-500 dark:border-indigo-500'
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-100 hover:border-gray-300 dark:bg-gray-900 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800'
                }`}
              >
                {category.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Content Core Control Node */}
      {isLoading && videos.length === 0 ? (
        <div className="flex justify-center items-center py-40">
          <LoadingSpinner size="lg" />
        </div>
      ) : error ? (
        <div className="bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 p-4 rounded-xl border border-red-100 dark:border-red-900 max-w-2xl mx-auto text-center my-10">
          <p className="font-semibold">{errorMessage}</p>
        </div>
      ) : videos.length === 0 ? (
        <div className="text-center py-32 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl max-w-2xl mx-auto p-8 shadow-sm">
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">No streams located in this grid</h3>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Try selecting a different index node category or check back later.
          </p>
        </div>
      ) : (
        <>
          {/* ⚡ प्रीमियम 4-कॉलम रेस्पॉन्सिव वीडियो ग्रिड आर्किटेक्चर */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-8">
            {videos.map((video) => (
              <VideoCard key={video._id} video={video} />
            ))}
          </div>

          {/* Centralized Pagination Context Controller */}
          {pagination && pagination.totalPages > 1 && (
            <div className="mt-12 mb-6 flex justify-center">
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