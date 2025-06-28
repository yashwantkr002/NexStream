import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchChannelById,
  fetchChannelVideos,
} from '../store/slices/channelSlice';
import VideoCard from '../components/videos/VideoCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Pagination from '../components/common/Pagination';
import {toggleChannelSubscription,checkSubscriptionStatus} from '../store/slices/subscriptionSlice';

const Channel = () => {
  const { channelId } = useParams();
  const dispatch = useDispatch();
  const { 
    currentChannel: channelDetails, 
    channelVideos: videos, 
    isLoading, 
    error
  } = useSelector(state => state.channels);
  const { user, isLoggedIn } = useSelector(state => state.auth);
  const [activeTab, setActiveTab] = useState('videos');
  const [currentPage, setCurrentPage] = useState(1);
  const {subscriptionStatus} = useSelector(state => state.subscriptions);
  const itemsPerPage = 12;
  useEffect(() => {
    if (channelId) {
      dispatch(fetchChannelById(channelId));
      dispatch(fetchChannelVideos(channelId));
      dispatch(checkSubscriptionStatus(channelId));
      window.scrollTo(0, 0);
    }
  }, [dispatch, channelId]);
  
  const handleSubscribe = async() => {
    if (isLoggedIn && channelId) {
      await dispatch(toggleChannelSubscription(channelId));
      await dispatch(checkSubscriptionStatus(channelId));
    }
  };
  
  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };
  
  const formatCount = (count) => {
    if (!count) return '0';
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    } else if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };
  
  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };
  
  if (isLoading && !channelDetails) {
    return (
      <div className="container-custom flex justify-center items-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="container-custom py-8">
        <div className="bg-red-50 text-red-700 p-4 rounded-md">
          <p>{error || 'Failed to load channel'}</p>
          <Link to="/" className="mt-4 inline-block text-blue-600 hover:underline">
            Return to home
          </Link>
        </div>
      </div>
    );
  }
  
  if (!channelDetails) {
    return (
      <div className="container-custom py-8">
        <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg text-center">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">Channel not found</h2>
          <p className="mt-2 text-gray-500 dark:text-gray-400">The channel you're looking for might not exist.</p>
          <Link to="/" className="mt-4 inline-block text-blue-600 hover:underline">
            Return to home
          </Link>
        </div>
      </div>
    );
  }
  
  return (
    <div className="container-custom py-6">
      {/* Channel Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-md mb-6">
        {/* Banner */}
        <div 
          className="h-32 sm:h-40 md:h-56 w-full bg-gradient-to-r from-gray-700 to-gray-900 bg-cover bg-center"
          style={{ 
            backgroundImage: channelDetails.banner 
              ? `url(${channelDetails.banner})` 
              : 'linear-gradient(to right, #f43f5e, #ec4899)'
          }}
        />
        
        {/* Channel Info */}
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-end sm:-mt-12">
          <div className="flex items-center mb-4 sm:mb-0">
            <div className="relative">
              <img 
                src={channelDetails.avatar || 'https://via.placeholder.com/150'} 
                alt={channelDetails.name} 
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-4 border-white dark:border-gray-800 shadow-md bg-white"
              />
              {channelDetails.isVerified && (
                <span className="absolute bottom-0 right-0 bg-blue-500 text-white rounded-full p-1">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </span>
              )}
            </div>
            
            <div className="ml-4">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                {channelDetails.name}
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {formatCount(subscriptionStatus.subscriberCount)} subscribers • {formatCount(videos.length)} videos
              </p>
            </div>
          </div>
          
          <div className="sm:ml-auto mt-2 sm:mt-0">
            {isLoggedIn && user?._id !== channelDetails._id && (
              <button
                onClick={handleSubscribe}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  subscriptionStatus.isSubscribed
                    ? 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600'
                    : 'bg-red-600 text-white hover:bg-red-700'
                }`}
              >
                {subscriptionStatus.isSubscribed ? 'Subscribed' : 'Subscribe'}
              </button>
            )}
          </div>
        </div>
      </div>
      
      {/* Channel Navigation Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
        <div className="flex -mb-px overflow-x-auto scrollbar-hide">
          <button
            className={`px-6 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              activeTab === 'videos'
                ? 'border-red-600 text-red-600 dark:text-red-500'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
            onClick={() => setActiveTab('videos')}
          >
            VIDEOS
          </button>
          <button
            className={`px-6 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              activeTab === 'playlists'
                ? 'border-red-600 text-red-600 dark:text-red-500'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
            onClick={() => setActiveTab('playlists')}
          >
            PLAYLISTS
          </button>
          <button
            className={`px-6 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              activeTab === 'about'
                ? 'border-red-600 text-red-600 dark:text-red-500'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
            onClick={() => setActiveTab('about')}
          >
            ABOUT
          </button>
        </div>
      </div>
      
      {/* Tab Content */}
      {activeTab === 'videos' && (
        <>
          {isLoading ? (
            <div className="flex justify-center py-10">
              <LoadingSpinner size="lg" />
            </div>
          ) : videos.length === 0 ? (
            <div className="text-center py-16 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300">No videos yet</h3>
              <p className="mt-2 text-gray-500 dark:text-gray-400">
                This channel hasn't uploaded any videos yet.
              </p>
            </div>
          ) : (
            <>
              <div className="video-grid">
                {(Array.isArray(videos) ? videos : [])
                  .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                  .map((video) => (
                    <div key={video._id} className="fade-in" style={{ animationDelay: `${videos.indexOf(video) % itemsPerPage * 0.05}s` }}>
                      <VideoCard video={{...video,user:channelDetails}} />
                    </div>
                  ))}
              </div>
              
              {videos.length > itemsPerPage && (
                <div className="mt-8 flex justify-center">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={Math.ceil(videos.length / itemsPerPage)}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}
            </>
          )}
        </>
      )}
      
      {activeTab === 'playlists' && (
        <div className="text-center py-16 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300">Playlists</h3>
          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Playlists will be available soon.
          </p>
        </div>
      )}
      
      {activeTab === 'about' && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">About</h3>
          
          <div className="mb-6">
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
              {channelDetails.description || 'This channel has no description.'}
            </p>
          </div>
          
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Stats</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
                <p className="text-sm text-gray-500 dark:text-gray-400">Joined</p>
                <p className="text-lg font-medium text-gray-900 dark:text-white">
                  {formatDate(channelDetails.createdAt)}
                </p>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Views</p>
                <p className="text-lg font-medium text-gray-900 dark:text-white">
                  {formatCount(channelDetails.totalViews || 0)}
                </p>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
                <p className="text-sm text-gray-500 dark:text-gray-400">Subscribers</p>
                <p className="text-lg font-medium text-gray-900 dark:text-white">
                  {formatCount(channelDetails.subscribersCount || 0)}
                </p>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
                <p className="text-sm text-gray-500 dark:text-gray-400">Videos</p>
                <p className="text-lg font-medium text-gray-900 dark:text-white">
                  {formatCount(videos.length || 0)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Channel;