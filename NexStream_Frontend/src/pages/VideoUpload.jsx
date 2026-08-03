import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { ROUTES } from '../constants/routes';

const VideoUpload = () => {
  const navigate = useNavigate();
  const { isLoggedIn } = useSelector(state => state.auth);
  
  useEffect(() => {
    // ⚡ आर्किटेक्चरल फिक्स: हार्डकोडेड राउट्स को सेंट्रलाइज्ड ROUTES से बदला
    if (isLoggedIn) {
      navigate(ROUTES.STUDIO_UPLOAD);
    } else {
      navigate(ROUTES.LOGIN, { state: { from: ROUTES.STUDIO_UPLOAD } });
    }
  }, [isLoggedIn, navigate]);
  
  return (
    // ⚡ UI BUG FIXED: h-screen हटाकर min-h-[60vh] किया ताकि लेआउट न टूटे
    <div className="w-full flex flex-col justify-center items-center min-h-[60vh] transition-colors duration-200">
      <LoadingSpinner size="md" />
      <p className="mt-4 text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest animate-pulse">
        Syncing with NexStream Upload Engine...
      </p>
    </div>
  );
};

export default VideoUpload;