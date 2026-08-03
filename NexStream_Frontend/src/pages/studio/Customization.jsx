import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const StudioCustomization = () => {
  const navigate = useNavigate();
  const { isLoggedIn, user } = useSelector(state => state.auth);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('branding');
  const [channelData, setChannelData] = useState({
    name: '',
    description: '',
    bannerUrl: '',
    avatarUrl: '',
    featuredVideo: '',
    layout: 'grid',
    primaryColor: '#FF0000'
  });
  
  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: '/studio/customization' } });
    }
  }, [isLoggedIn, navigate]);
  
  // Fetch channel data
  useEffect(() => {
    if (isLoggedIn) {
      setIsLoading(true);
      
      // Mock data for demo purposes
      setTimeout(() => {
        setChannelData({
          name: user?.username || 'Channel Name',
          description: 'This is a demo channel description. Edit this to tell viewers about your channel and what kind of content they can expect.',
          bannerUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643',
          avatarUrl: user?.avatar || 'https://randomuser.me/api/portraits/men/32.jpg',
          featuredVideo: 'abc123',
          layout: 'grid',
          primaryColor: '#FF0000'
        });
        setIsLoading(false);
      }, 800);
    }
  }, [isLoggedIn, user]);
  
  if (!isLoggedIn) {
    return <LoadingSpinner />;
  }
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setChannelData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleSave = () => {
    alert('Changes saved! (This is a demo)');
    // In a real app, dispatch an action to save channel data
  };
  
  const handleImageUpload = (type) => {
    // This would normally open a file picker
    alert(`Image upload for ${type} would open here`);
  };
  
  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Customization</h1>
      
      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'branding', label: 'Branding' },
            { id: 'layout', label: 'Layout' },
            { id: 'basic-info', label: 'Basic info' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner />
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm p-6">
          {activeTab === 'branding' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-lg font-medium mb-4">Channel Banner</h2>
                <div className="mb-4">
                  <div 
                    className="w-full h-40 bg-gray-100 rounded-lg overflow-hidden relative flex items-center justify-center"
                    style={{ backgroundImage: channelData.bannerUrl ? `url(${channelData.bannerUrl})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }}
                  >
                    {!channelData.bannerUrl && <span className="text-gray-400">No banner image</span>}
                    <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleImageUpload('banner')}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                      >
                        Change Banner
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">Recommended: 2560 x 1440 pixels</p>
                </div>
              </div>
              
              <div>
                <h2 className="text-lg font-medium mb-4">Profile Picture</h2>
                <div className="mb-4 flex items-end space-x-4">
                  <div 
                    className="w-24 h-24 bg-gray-100 rounded-full overflow-hidden relative flex items-center justify-center"
                    style={{ backgroundImage: channelData.avatarUrl ? `url(${channelData.avatarUrl})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }}
                  >
                    {!channelData.avatarUrl && <span className="text-gray-400">No image</span>}
                    <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleImageUpload('avatar')}
                        className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Recommended: 800 x 800 pixels</p>
                    <p className="text-sm text-gray-500">Your profile picture appears next to your videos and comments</p>
                  </div>
                </div>
              </div>
              
              <div>
                <h2 className="text-lg font-medium mb-4">Featured Video</h2>
                <div className="mb-4">
                  <button
                    className="border border-gray-300 rounded-md px-4 py-2 text-gray-700 hover:bg-gray-50"
                  >
                    Select Featured Video
                  </button>
                  <p className="text-sm text-gray-500 mt-2">A featured video is shown on your channel page to unsubscribed viewers</p>
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'layout' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-lg font-medium mb-4">Channel Layout</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div 
                    className={`border-2 rounded-lg p-4 cursor-pointer ${channelData.layout === 'grid' ? 'border-blue-500' : 'border-gray-200'}`}
                    onClick={() => setChannelData(prev => ({ ...prev, layout: 'grid' }))}
                  >
                    <div className="grid grid-cols-3 gap-2 mb-4">
                      {[...Array(6)].map((_, index) => (
                        <div key={index} className="bg-gray-200 aspect-video rounded"></div>
                      ))}
                    </div>
                    <div className="flex items-center">
                      <div className={`w-4 h-4 rounded-full ${channelData.layout === 'grid' ? 'bg-blue-500' : 'border border-gray-400'} mr-2`}></div>
                      <span className="font-medium">Grid Layout</span>
                    </div>
                  </div>
                  
                  <div 
                    className={`border-2 rounded-lg p-4 cursor-pointer ${channelData.layout === 'list' ? 'border-blue-500' : 'border-gray-200'}`}
                    onClick={() => setChannelData(prev => ({ ...prev, layout: 'list' }))}
                  >
                    <div className="space-y-2 mb-4">
                      {[...Array(3)].map((_, index) => (
                        <div key={index} className="flex">
                          <div className="bg-gray-200 w-32 aspect-video rounded mr-2"></div>
                          <div className="flex-1">
                            <div className="h-3 bg-gray-200 rounded w-3/4 mb-2"></div>
                            <div className="h-2 bg-gray-200 rounded w-1/2"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center">
                      <div className={`w-4 h-4 rounded-full ${channelData.layout === 'list' ? 'bg-blue-500' : 'border border-gray-400'} mr-2`}></div>
                      <span className="font-medium">List Layout</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <h2 className="text-lg font-medium mb-4">Channel Color</h2>
                <div className="flex items-center space-x-4">
                  <input
                    type="color"
                    name="primaryColor"
                    value={channelData.primaryColor}
                    onChange={handleInputChange}
                    className="w-12 h-12 rounded-md border-0 cursor-pointer"
                  />
                  <span className="text-gray-700">{channelData.primaryColor}</span>
                </div>
                <p className="text-sm text-gray-500 mt-2">Your channel color appears in various places like buttons and links</p>
              </div>
            </div>
          )}
          
          {activeTab === 'basic-info' && (
            <div className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-gray-700 font-medium mb-2">Channel Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={channelData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label htmlFor="description" className="block text-gray-700 font-medium mb-2">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={channelData.description}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Tell viewers about your channel..."
                ></textarea>
                <p className="text-sm text-gray-500 mt-1">
                  {channelData.description.length}/5000 characters
                </p>
              </div>
            </div>
          )}
          
          <div className="mt-8 flex justify-end">
            <button
              onClick={handleSave}
              className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
            >
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudioCustomization; 