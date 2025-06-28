import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchWatchHistory, clearWatchHistory } from '../store/slices/videoSlice';
import VideoCard from '../components/videos/VideoCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Pagination from '../components/common/Pagination';
import { ClockIcon, TrashIcon } from '../components/icons';

const History = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;
  const [isClearing, setIsClearing] = useState(false);
  
  const { user, isLoggedIn } = useSelector((state) => state.auth);
  const { watchHistory, isLoading, error } = useSelector((state) => state.videos);
  
  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: 'history' } });
      return;
    }
    
    dispatch(fetchWatchHistory());
    
    // Set page title
    document.title = 'Watch History - YouTube Clone';
  }, [dispatch, isLoggedIn, navigate]);
  
  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };
  
  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear your watch history? This action cannot be undone.')) {
      setIsClearing(true);
      dispatch(clearWatchHistory())
        .then(() => {
          setIsClearing(false);
        })
        .catch(() => {
          setIsClearing(false);
        });
    }
  };
  
  const paginatedVideos = watchHistory.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  
  const totalPages = Math.ceil(watchHistory.length / itemsPerPage);
  
  if (isLoading && !watchHistory.length) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }
  
  return (
    <div className="container-custom py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <ClockIcon className="h-6 w-6 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Watch History</h1>
        </div>
        
        {watchHistory.length > 0 && (
          <button
            onClick={handleClearHistory}
            disabled={isClearing}
            className="flex items-center px-4 py-2 text-sm bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 transition-colors"
          >
            <TrashIcon className="h-4 w-4 mr-2" />
            {isClearing ? 'Clearing...' : 'Clear history'}
          </button>
        )}
      </div>
      
      <div className="mt-2 text-sm text-gray-600 dark:text-gray-400 mb-6">
        Videos that you have watched will appear here
      </div>
      
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 p-4 rounded-md mb-6">
          <p>{error}</p>
        </div>
      )}
      
      {!isLoading && watchHistory.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 text-center">
          <ClockIcon className="h-12 w-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No watch history</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Videos that you watch will show up here so you can easily pick up where you left off.
          </p>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Explore videos
          </button>
        </div>
      ) : (
        <>
          <div className="video-grid">
            {paginatedVideos.map((video, index) => (
              <div 
                key={video._id} 
                className="fade-in" 
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <VideoCard video={video} />
              </div>
            ))}
          </div>
          
          {totalPages > 1 && (
            <div className="mt-8 flex justify-center">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default History;