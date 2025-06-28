import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';

const StudioPlaylists = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isLoggedIn } = useSelector(state => state.auth);
  const [playlists, setPlaylists] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 0,
    totalPlaylists: 0
  });
  
  // Redirect to login if not logged in
  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: '/studio/playlists' } });
    }
  }, [isLoggedIn, navigate]);
  
  // Fetch playlists
  useEffect(() => {
    if (isLoggedIn) {
      setIsLoading(true);
      setError(null);
      
      // Mock data for demo purposes
      setTimeout(() => {
        const mockPlaylists = [
          {
            id: '1',
            title: 'React Tutorials',
            description: 'Complete guide to React.js development',
            thumbnail: 'https://images.unsplash.com/photo-1633356122102-3fe601e05bd2',
            videoCount: 8,
            visibility: 'public',
            updatedAt: '2023-03-15T10:30:00Z',
            views: 1250
          },
          {
            id: '2',
            title: 'JavaScript Basics',
            description: 'Learn the fundamentals of JavaScript programming',
            thumbnail: 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a',
            videoCount: 12,
            visibility: 'public',
            updatedAt: '2023-02-28T15:45:00Z',
            views: 3420
          },
          {
            id: '3',
            title: 'CSS Tricks',
            description: 'Advanced CSS techniques and tips',
            thumbnail: 'https://images.unsplash.com/photo-1523437113738-bbd3cc89fb19',
            videoCount: 5,
            visibility: 'unlisted',
            updatedAt: '2023-03-10T09:20:00Z',
            views: 780
          }
        ];
        
        setPlaylists(mockPlaylists);
        setPagination({
          page: 1,
          limit: 10,
          totalPages: 1,
          totalPlaylists: mockPlaylists.length
        });
        setIsLoading(false);
      }, 1000);
    }
  }, [isLoggedIn, pagination.page]);
  
  if (!isLoggedIn) {
    return <LoadingSpinner />;
  }
  
  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, page }));
  };
  
  const handleDeletePlaylist = (playlistId) => {
    if (window.confirm('Are you sure you want to delete this playlist?')) {
      // In a real app, dispatch an action to delete the playlist
      setPlaylists(prev => prev.filter(playlist => playlist.id !== playlistId));
    }
  };
  
  const handleCreatePlaylist = () => {
    // In a real app, this would navigate to a create playlist page
    // or open a modal to create a playlist
    alert('Create playlist functionality would open here');
  };
  
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  const getVisibilityLabel = (visibility) => {
    const labels = {
      public: { text: 'Public', className: 'bg-green-100 text-green-800' },
      unlisted: { text: 'Unlisted', className: 'bg-yellow-100 text-yellow-800' },
      private: { text: 'Private', className: 'bg-gray-100 text-gray-800' }
    };
    
    return labels[visibility] || { text: 'Unknown', className: 'bg-gray-100 text-gray-800' };
  };
  
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Playlists</h1>
        <button
          onClick={handleCreatePlaylist}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Create Playlist
        </button>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner />
        </div>
      ) : error ? (
        <div className="p-6 bg-red-50 rounded-lg text-center">
          <p className="text-red-600 mb-3">Error loading playlists: {error}</p>
          <button 
            onClick={() => setPagination(prev => ({ ...prev }))}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      ) : playlists.length === 0 ? (
        <div className="text-center p-10 bg-white rounded-lg shadow-sm">
          <h3 className="text-xl font-medium mb-2">No playlists yet</h3>
          <p className="text-gray-600 mb-4">Create a playlist to organize your videos and help viewers discover your content</p>
          <button
            onClick={handleCreatePlaylist}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Create Your First Playlist
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {playlists.map(playlist => {
              const visibilityInfo = getVisibilityLabel(playlist.visibility);
              
              return (
                <div key={playlist.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
                  <div className="relative">
                    <img 
                      src={playlist.thumbnail} 
                      alt={playlist.title}
                      className="w-full h-40 object-cover"
                    />
                    <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                      {playlist.videoCount} videos
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <h3 className="text-lg font-semibold mb-1 truncate">
                      {playlist.title}
                    </h3>
                    <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                      {playlist.description}
                    </p>
                    
                    <div className="flex items-center justify-between mb-3">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${visibilityInfo.className}`}>
                        {visibilityInfo.text}
                      </span>
                      <span className="text-sm text-gray-500">
                        Updated {formatDate(playlist.updatedAt)}
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-4">
                      {playlist.views.toLocaleString()} views
                    </p>
                    
                    <div className="flex justify-between">
                      <Link 
                        to={`/playlist/${playlist.id}`}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        View
                      </Link>
                      <Link 
                        to={`/studio/playlist/edit/${playlist.id}`}
                        className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDeletePlaylist(playlist.id)}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="mt-8 flex justify-center">
              <Pagination 
                currentPage={pagination.page}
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

export default StudioPlaylists; 