import React, { useState, useEffect, useRef, use } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { publishNewVideo } from '../../store/slices/videoSlice';

const StudioUpload = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const { isLoggedIn } = useSelector(state => state.auth);
  
  const [currentStep, setCurrentStep] = useState(1);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState(null);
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
      navigate('/login', { state: { from: '/studio/upload' } });
    }
  }, [isLoggedIn, navigate]);
  
  if (!isLoggedIn) {
    return <LoadingSpinner />;
  }
  
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Check file type and size
    if (!file.type.startsWith('video/')) {
      alert('Please upload a video file.');
      return;
    }
    
    if (file.size > 1024 * 1024 * 500) { // 500MB limit for demo
      alert('File size exceeds 500MB limit.');
      return;
    }
    
    setUploadedFile(file);
    setVideoDetails(prev => ({ 
      ...prev, 
      title: file.name.split('.').slice(0, -1).join('.') // Set filename as default title
    }));
    
    // Start mock upload progress
    setIsUploading(true);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          setCurrentStep(2);
          return 100;
        }
        return prev + 5;
      });
    }, 300);
  };
  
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
  
  const handlePublish = async () => {
    if (!uploadedFile) {
      alert('No video file selected.');
      return;
    }
    if (!videoDetails.thumbnail) {
      alert('Thumbnail is required main.');
      return;
    }
    // Build FormData for upload
    const formData = new FormData();
    formData.append('video', uploadedFile);
    formData.append('title', videoDetails.title);
    formData.append('description', videoDetails.description);
    formData.append('visibility', videoDetails.visibility);
    formData.append('category', videoDetails.category);
    formData.append('tags', JSON.stringify(videoDetails.tags));
    
    // If thumbnail is a File object, append it
    if (videoDetails.thumbnail instanceof File) {
      formData.append('thumbnail', videoDetails.thumbnail);
    } else {
      // If thumbnail is a base64 string, convert it to a Blob
      const blob = await fetch(videoDetails.thumbnail).then(res => res.blob());
      formData.append('thumbnail', blob, 'thumbnail.png');
    }
    setIsUploading(true);
    try {
      
      const resultAction = await dispatch(publishNewVideo(formData));
      if (publishNewVideo.fulfilled.match(resultAction)) {
        // Reset state and navigate
        setCurrentStep(1);
        setUploadedFile(null);
        setVideoDetails({
          title: '',
          description: '',
          visibility: 'public',
          category: '',
          thumbnail: null,
          tags: []
        });
        setUploadProgress(0);
        setIsUploading(false);
        setVideoDetails(prev => ({ ...prev, thumbnail: null }));
        navigate('/studio/videos');
      } else {
        // Check for thumbnail error from backend
        if (
          resultAction.payload &&
          typeof resultAction.payload === 'string' &&
          resultAction.payload.toLowerCase().includes('thumbnail')
        ) {
          alert('Thumbnail is required.');
        } else {
          alert(resultAction.payload || 'Failed to upload video.');
        }
        setIsUploading(false);
      }
    } catch (err) {
      alert('An error occurred during upload.');
      setIsUploading(false);
    }
  };
  
  const triggerFileInput = () => {
    fileInputRef.current.click();
  };
  
  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Upload Video</h1>
      
      {currentStep === 1 ? (
        <div className="bg-white rounded-lg shadow-sm p-6">
          {uploadedFile ? (
            <div className="space-y-6">
              <h2 className="text-lg font-medium">Uploading: {uploadedFile.name}</h2>
              
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div 
                  className="bg-blue-600 h-4 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              
              <div className="flex justify-between text-sm text-gray-600">
                <span>{uploadProgress}% complete</span>
                <span>{Math.round((uploadedFile.size / (1024 * 1024)) * 10) / 10} MB</span>
              </div>
              
              {isUploading ? (
                <div className="flex items-center justify-center">
                  <LoadingSpinner size="sm" />
                  <span className="ml-2 text-gray-600">Uploading...</span>
                </div>
              ) : (
                <button
                  onClick={() => setCurrentStep(2)}
                  className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
                >
                  Continue
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64">
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                className="hidden"
              />
              
              <div 
                onClick={triggerFileInput}
                className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition-colors w-full max-w-lg"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-lg text-gray-700 font-medium mb-1">Drag and drop video files to upload</p>
                <p className="text-sm text-gray-500 mb-4">or click to select files</p>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
                  SELECT FILES
                </button>
              </div>
              
              <p className="mt-4 text-sm text-gray-500">
                By submitting your videos to YouTube, you acknowledge that you agree to YouTube's Terms of Service and Community Guidelines.
              </p>
            </div>
          )}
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
                  
                  <p className="text-sm text-gray-500 mt-2">
                    Select or upload a picture that shows what's in your video
                  </p>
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
                  <label
                    key={option.id}
                    className={`border-2 rounded-lg p-4 cursor-pointer flex items-center gap-3 ${
                      videoDetails.visibility === option.id ? 'border-blue-500' : 'border-gray-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="visibility"
                      value={option.id}
                      checked={videoDetails.visibility === option.id}
                      onChange={handleInputChange}
                      className="form-radio h-4 w-4 text-blue-600"
                    />
                    <div>
                      <h3 className="font-medium">{option.label}</h3>
                      <p className="text-sm text-gray-600">{option.description}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
            
            <div className="flex justify-between pt-4 border-t border-gray-200">
              <button
                onClick={() => setCurrentStep(1)}
                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Back
              </button>
              
              <button
                onClick={handlePublish}
                disabled={!videoDetails.title || isUploading}
                className={`px-6 py-2 rounded-md ${
                  videoDetails.title && !isUploading
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isUploading ? <LoadingSpinner size="sm" /> : 'Publish'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudioUpload; 