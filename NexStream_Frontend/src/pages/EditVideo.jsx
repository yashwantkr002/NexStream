import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import LoadingSpinner from '../components/common/LoadingSpinner';

const EditVideo = () => {
  const { videoId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isLoggedIn } = useSelector(state => state.auth);
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [videoDetails, setVideoDetails] = useState({
    title: '',
    description: '',
    visibility: 'public',
    category: '',
    thumbnail: null,
    tags: []
  });
  
  const categories = [
    'Music', 'Gaming', 'Sports', 'Entertainment', 'Education',
    'How-to & Style', 'Science & Technology', 'News & Politics'
  ];
  
  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: `/edit-video/${videoId}` } });
    }
  }, [isLoggedIn, navigate, videoId]);
  
  // Fetch video data
  useEffect(() => {
    if (isLoggedIn && videoId) {
      setIsLoading(true);
      setError(null);
      
      // Mock data for demo purposes
      setTimeout(() => {
        // Simulated video data
        setVideoDetails({
          title: 'How to Build a React App',
          description: 'In this tutorial, we cover the basics of creating a React application from scratch. We go through project setup, component structure, state management, and more.',
          visibility: 'public',
          category: 'Education',
          thumbnail: 'https://images.unsplash.com/photo-1633356122102-3fe601e05bd2',
          tags: ['react', 'javascript', 'web development', 'tutorial']
        });
        setIsLoading(false);
      }, 1000);
      
      // In a real app, you would dispatch an action to fetch the video
      // dispatch(fetchVideoDetails(videoId));
    }
  }, [isLoggedIn, videoId, dispatch]);
  
  if (!isLoggedIn) {
    return <LoadingSpinner />;
  }
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setVideoDetails(prev => ({ ...prev, [name]: value }));
  };
  
  const handleTagInput = (e) => {
    if (e.key === 'Enter' && e.target.value.trim()) {
      e.preventDefault();
      const newTag = e.target.value.trim();
      
      if (!videoDetails.tags.includes(newTag)) {
        setVideoDetails(prev => ({
          ...prev,
          tags: [...prev.tags, newTag]
        }));
      }
      
      e.target.value = '';
    }
  };
  
  const removeTag = (tagToRemove) => {
    setVideoDetails(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };
  
  const handleThumbnailUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file for the thumbnail.');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = () => {
      setVideoDetails(prev => ({
        ...prev,
        thumbnail: reader.result
      }));
    };
    reader.readAsDataURL(file);
  };
  
  const handleSave = () => {
    // In a real app, dispatch an action to update the video
    alert('Changes saved! (This is a demo)');
    navigate(`/watch/${videoId}`);
  };
  
  const handleCancel = () => {
    navigate(`/watch/${videoId}`);
  };
  
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Edit Video</h1>
      
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner />
        </div>
      ) : error ? (
        <div className="p-6 bg-red-50 rounded-lg text-center">
          <p className="text-red-600 mb-3">Error loading video details: {error}</p>
          <button 
            onClick={() => navigate(`/watch/${videoId}`)}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Go Back
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="space-y-8">
            <div>
              <h2 className="text-lg font-medium mb-4">Details</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                  <div>
                    <label htmlFor="title" className="block text-gray-700 font-medium mb-2">Title (required)</label>
                    <input
                      type="text"
                      id="title"
                      name="title"
                      value={videoDetails.title}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Add a title that describes your video"
                      required
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="description" className="block text-gray-700 font-medium mb-2">Description</label>
                    <textarea
                      id="description"
                      name="description"
                      value={videoDetails.description}
                      onChange={handleInputChange}
                      rows={5}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Tell viewers about your video"
                    ></textarea>
                  </div>
                  
                  <div>
                    <label htmlFor="category" className="block text-gray-700 font-medium mb-2">Category</label>
                    <select
                      id="category"
                      name="category"
                      value={videoDetails.category}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select a category</option>
                      {categories.map(category => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">Tags</label>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      {videoDetails.tags.map(tag => (
                        <div key={tag} className="bg-gray-200 px-3 py-1 rounded-full flex items-center">
                          <span className="text-gray-700 text-sm">{tag}</span>
                          <button 
                            type="button" 
                            onClick={() => removeTag(tag)}
                            className="ml-1 text-gray-500 hover:text-gray-700"
                          >
                            &times;
                          </button>
                        </div>
                      ))}
                    </div>
                    <input
                      type="text"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Add tags (press Enter after each tag)"
                      onKeyDown={handleTagInput}
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Tags can help viewers find your video
                    </p>
                  </div>
                </div>
                
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Thumbnail</label>
                  <div
                    className="w-full aspect-video bg-gray-100 rounded-lg overflow-hidden relative flex items-center justify-center mb-4"
                    style={{ backgroundImage: videoDetails.thumbnail ? `url(${videoDetails.thumbnail})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }}
                  >
                    {!videoDetails.thumbnail && (
                      <div className="text-center text-gray-500 p-4">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <p>Upload thumbnail</p>
                      </div>
                    )}
                  </div>
                  
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleThumbnailUpload}
                    className="hidden"
                    id="thumbnail-upload"
                  />
                  <label
                    htmlFor="thumbnail-upload"
                    className="block w-full text-center px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    {videoDetails.thumbnail ? 'Change' : 'Upload thumbnail'}
                  </label>
                </div>
              </div>
            </div>
            
            <div>
              <h2 className="text-lg font-medium mb-4">Visibility</h2>
              
              <div className="space-y-4">
                {[
                  { id: 'public', label: 'Public', description: 'Everyone can watch your video' },
                  { id: 'unlisted', label: 'Unlisted', description: 'Anyone with the link can watch' },
                  { id: 'private', label: 'Private', description: 'Only you can watch' }
                ].map(option => (
                  <div 
                    key={option.id}
                    onClick={() => setVideoDetails(prev => ({ ...prev, visibility: option.id }))}
                    className={`border-2 rounded-lg p-4 cursor-pointer ${
                      videoDetails.visibility === option.id ? 'border-blue-500' : 'border-gray-200'
                    }`}
                  >
                    <div className="flex items-center">
                      <div className={`w-4 h-4 rounded-full ${
                        videoDetails.visibility === option.id ? 'bg-blue-500' : 'border border-gray-400'
                      } mr-3`}></div>
                      <div>
                        <h3 className="font-medium">{option.label}</h3>
                        <p className="text-sm text-gray-600">{option.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
              <button
                onClick={handleCancel}
                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              
              <button
                onClick={handleSave}
                disabled={!videoDetails.title}
                className={`px-6 py-2 rounded-md ${
                  videoDetails.title
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditVideo; 