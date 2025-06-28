import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPlaylistById } from '../store/slices/playlistSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';
import VideoCard from '../components/videos/VideoCard';
import { formatDistanceToNow } from 'date-fns';
import { PlayIcon, TrashIcon, ShareIcon } from '../components/icons';

const Playlist = () => {
  const { playlistId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  
  const { currentPlaylist, isLoading, error } = useSelector((state) => state.playlists);
  const { user, isLoggedIn } = useSelector((state) => state.auth);
  
  useEffect(() => {
    if (playlistId) {
      dispatch(fetchPlaylistById(playlistId));
      window.scrollTo(0, 0);
    }
  }, [dispatch, playlistId]);
  
  const formatCount = (count) => {
    if (!count) return '0';
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    } else if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };
  
  const handleVideoClick = (index) => {
    setActiveVideoIndex(index);
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };
  
  const handlePlayAll = () => {
    if (currentPlaylist?.videos?.length > 0) {
      navigate(`/watch/${currentPlaylist.videos[0]._id}?playlist=${playlistId}`);
    }
  };
  
  const handleDeletePlaylist = () => {
    if (window.confirm('Are you sure you want to delete this playlist?')) {
      console.log('Deleting playlist:', playlistId);
      // TODO: Implement delete functionality
      navigate('/library');
    }
  };
  
  if (isLoading && !currentPlaylist) {
    return (
      <div className="container-custom flex justify-center items-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="container-custom py-8">
        <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 p-4 rounded-md">
          <p>{error || 'Failed to load playlist'}</p>
          <Link to="/library" className="mt-4 inline-block text-blue-600 hover:underline">
            Back to library
          </Link>
        </div>
      </div>
    );
  }
  
  if (!currentPlaylist) {
    return (
      <div className="container-custom py-8">
        <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg text-center">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">Playlist not found</h2>
          <p className="mt-2 text-gray-500 dark:text-gray-400">The playlist you're looking for might not exist.</p>
          <Link to="/library" className="mt-4 inline-block text-blue-600 hover:underline">
            Back to library
          </Link>
        </div>
      </div>
    );
  }
  
  const activeVideo = currentPlaylist.videos?.[activeVideoIndex] || null;
  const isOwner = isLoggedIn && user?._id === currentPlaylist.owner?._id;
  
  return (
    <div className="container-custom py-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content - Left Column */}
        <div className="lg:col-span-2">
          {/* Featured Video Section */}
          {activeVideo ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-md mb-6">
              <div className="aspect-video bg-gray-100 dark:bg-gray-900 relative">
                <Link to={`/watch/${activeVideo._id}?playlist=${playlistId}`}>
                  <img 
                    src={activeVideo.thumbnail} 
                    alt={activeVideo.title} 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-black bg-opacity-70 hover:bg-opacity-80 p-4 rounded-full">
                      <PlayIcon className="h-10 w-10 text-white" />
                    </div>
                  </div>
                </Link>
              </div>
              <div className="p-4">
                <Link to={`/watch/${activeVideo._id}?playlist=${playlistId}`} className="block">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white line-clamp-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    {activeVideo.title}
                  </h2>
                </Link>
                <div className="mt-2 flex items-center">
                  <Link to={`/channel/${activeVideo.owner?._id}`} className="flex items-center group">
                    <img 
                      src={activeVideo.owner?.avatar || 'https://via.placeholder.com/40'} 
                      alt={activeVideo.owner?.name} 
                      className="w-8 h-8 rounded-full mr-2 object-cover bg-gray-100 dark:bg-gray-700"
                    />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {activeVideo.owner?.name}
                    </span>
                  </Link>
                </div>
                <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                  <span>{formatCount(activeVideo.views)} views</span>
                  <span className="mx-1">•</span>
                  <span>{formatDistanceToNow(new Date(activeVideo.createdAt), { addSuffix: true })}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg text-center mb-6">
              <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300">No videos in playlist</h3>
              <p className="mt-2 text-gray-500 dark:text-gray-400">This playlist doesn't have any videos yet.</p>
            </div>
          )}
          
          {/* Playlist Info */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{currentPlaylist.name}</h1>
            {currentPlaylist.description && (
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line mb-4">{currentPlaylist.description}</p>
            )}
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <span>{currentPlaylist.videos?.length || 0} videos</span>
                <span className="mx-1">•</span>
                <span>Created by <Link to={`/channel/${currentPlaylist.owner?._id}`} className="text-blue-600 dark:text-blue-400 hover:underline">{currentPlaylist.owner?.name}</Link></span>
                <span className="mx-1">•</span>
                <span>Last updated {formatDistanceToNow(new Date(currentPlaylist.updatedAt), { addSuffix: true })}</span>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={handlePlayAll}
                  disabled={!currentPlaylist.videos?.length}
                  className="flex items-center gap-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <PlayIcon className="h-4 w-4" />
                  <span>Play All</span>
                </button>
                {isOwner && (
                  <button 
                    onClick={handleDeletePlaylist}
                    className="flex items-center gap-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  >
                    <TrashIcon className="h-4 w-4" />
                    <span>Delete</span>
                  </button>
                )}
                <button 
                  onClick={() => navigator.clipboard.writeText(window.location.href)}
                  className="flex items-center gap-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  <ShareIcon className="h-4 w-4" />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Playlist Videos - Right Column */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {currentPlaylist.name} <span className="text-gray-500 dark:text-gray-400 font-normal">• {currentPlaylist.videos?.length || 0} videos</span>
              </h3>
            </div>
            
            {currentPlaylist.videos?.length ? (
              <div className="max-h-[600px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600">
                {currentPlaylist.videos.map((video, index) => (
                  <div 
                    key={video._id} 
                    className={`flex p-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${index === activeVideoIndex ? 'bg-gray-100 dark:bg-gray-700' : ''}`}
                    onClick={() => handleVideoClick(index)}
                  >
                    <div className="relative flex-shrink-0 w-24 h-16 bg-gray-100 dark:bg-gray-900 mr-3">
                      <img 
                        src={video.thumbnail} 
                        alt={video.title} 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-1 right-1 bg-black bg-opacity-80 text-white text-xs px-1 rounded">
                        {video.duration}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white line-clamp-2">
                        {video.title}
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {video.owner?.name}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center">
                <p className="text-gray-500 dark:text-gray-400">No videos in this playlist</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Playlist;