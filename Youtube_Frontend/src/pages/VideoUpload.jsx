import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import LoadingSpinner from '../components/common/LoadingSpinner';

const VideoUpload = () => {
  const navigate = useNavigate();
  const { isLoggedIn } = useSelector(state => state.auth);
  
  useEffect(() => {
    // Redirect to studio upload page
    if (isLoggedIn) {
      navigate('/studio/upload');
    } else {
      navigate('/login', { state: { from: '/studio/upload' } });
    }
  }, [isLoggedIn, navigate]);
  
  return (
    <div className="flex justify-center items-center h-screen">
      <LoadingSpinner />
      <p className="ml-3 text-gray-600">Redirecting to upload page...</p>
    </div>
  );
};

export default VideoUpload; 