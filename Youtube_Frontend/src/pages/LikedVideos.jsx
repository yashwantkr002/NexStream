import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchLikedVideos } from '../store/slices/videoSlice';
import VideoCard from '../components/videos/VideoCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Pagination from '../components/common/Pagination';
import { ThumbUpIcon } from '../components/icons';

const LikedVideos = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;
  const { user, isLoggedIn } = useSelector((state) => state.auth);
  const { likedVideos, isLoading, error } = useSelector((state) => state.videos);
  
  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: 'liked-videos' } });
      return;
    }
    
    dispatch(fetchLikedVideos());
    
    // Set page title
    document.title = 'Liked Videos - YouTube Clone';
  }, [dispatch, isLoggedIn, navigate]);
  
  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };
  
  const paginatedVideos = likedVideos.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  
  const totalPages = Math.ceil(likedVideos.length / itemsPerPage);
  
  if (isLoading && !likedVideos.length) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }
  
  return (
    <div className="container-custom py-8">
      <div className="mb-6">
        <div className="flex items-center space-x-3">
          <ThumbUpIcon className="h-6 w-6 text-red-600" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Liked Videos</h1>
        </div>
        <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Videos that you have liked will appear here
        </div>
      </div>
      
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 p-4 rounded-md mb-6">
          <p>{error}</p>
        </div>
      )}
      
      {!isLoading && likedVideos.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 text-center">
          <ThumbUpIcon className="h-12 w-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No liked videos yet</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Videos that you like will be shown here to easily find and watch them again.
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

export default LikedVideos;