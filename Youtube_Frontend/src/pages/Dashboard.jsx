import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Dashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isLoggedIn, user } = useSelector(state => state.auth);
  const [statistics, setStatistics] = useState({
    totalViews: 0,
    totalVideos: 0,
    totalSubscribers: 0,
    recentComments: 0,
    lastVideoPerformance: {
      views: 0,
      likes: 0,
      comments: 0
    }
  });
  const [isLoading, setIsLoading] = useState(true);
  
  // Redirect to login if not logged in
  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: '/studio/dashboard' } });
    }
  }, [isLoggedIn, navigate]);
  
  // Fetch dashboard statistics
  useEffect(() => {
    if (isLoggedIn) {
      // In a real application, we would dispatch an action to fetch dashboard data
      // For now, mock the loading state
      setTimeout(() => {
        setStatistics({
          totalViews: 1250,
          totalVideos: 8,
          totalSubscribers: 124,
          recentComments: 12,
          lastVideoPerformance: {
            views: 45,
            likes: 12,
            comments: 3
          }
        });
        setIsLoading(false);
      }, 1000);
    }
  }, [isLoggedIn, dispatch]);
  
  if (!isLoggedIn) {
    return <LoadingSpinner />;
  }
  
  const studioLinks = [
    {
      title: 'Content',
      description: 'Upload and manage videos',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
        </svg>
      ),
      link: '/studio/videos'
    },
    {
      title: 'Analytics',
      description: 'Track your performance',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      link: '/studio/analytics'
    },
    {
      title: 'Comments',
      description: 'Manage your comments',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      ),
      link: '/studio/comments'
    },
    {
      title: 'Playlists',
      description: 'Create and edit playlists',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
      link: '/studio/playlists'
    }
  ];
  
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-2">YouTube Studio</h1>
        <p className="text-gray-600">Manage your content and channel</p>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner />
        </div>
      ) : (
        <>
          {/* Channel overview */}
          <div className="mb-8">
            <h2 className="text-xl font-medium mb-4">Channel Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <h3 className="text-lg font-medium text-gray-800">Total Views</h3>
                <p className="text-3xl font-bold mt-2">{statistics.totalViews.toLocaleString()}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <h3 className="text-lg font-medium text-gray-800">Subscribers</h3>
                <p className="text-3xl font-bold mt-2">{statistics.totalSubscribers.toLocaleString()}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <h3 className="text-lg font-medium text-gray-800">Videos</h3>
                <p className="text-3xl font-bold mt-2">{statistics.totalVideos.toLocaleString()}</p>
              </div>
            </div>
          </div>
          
          {/* Quick actions */}
          <div className="mb-8">
            <h2 className="text-xl font-medium mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {studioLinks.map((link, index) => (
                <Link 
                  key={index}
                  to={link.link}
                  className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex items-start hover:shadow-md transition-shadow"
                >
                  <div className="mr-4 text-gray-700">
                    {link.icon}
                  </div>
                  <div>
                    <h3 className="font-medium text-lg">{link.title}</h3>
                    <p className="text-gray-600 text-sm">{link.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
          
          {/* Create content */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
            <h2 className="text-xl font-medium mb-2">Ready to create?</h2>
            <p className="text-gray-700 mb-4">Share your story with the world by uploading new videos.</p>
            <button 
              onClick={() => navigate('/studio/upload')} 
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Upload Video
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard; 