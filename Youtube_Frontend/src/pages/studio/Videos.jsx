import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import VideoService from '../../services/video.service';
import { deleteVideo } from '../../store/slices/videoSlice';

const StudioVideos = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isLoggedIn, user } = useSelector(state => state.auth);
  const [videos, setVideos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 0,
    totalVideos: 0
  });

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: '/studio/videos' } });
    }
  }, [isLoggedIn, navigate]);

  useEffect(() => {
    if (isLoggedIn && user?._id) {
      setIsLoading(true);
      setError(null);
      VideoService.getChannelVideos(user._id, {
        page: pagination.page,
        limit: pagination.limit
      })
        .then(res => {
          setVideos(res.data.videos || res.data || []);
          setPagination(prev => ({
            ...prev,
            totalPages: res.totalPages || 0,
            totalVideos: res.totalVideos || 0
          }));
          setIsLoading(false);
        })
        .catch(err => {
          setError(err.message || 'Failed to load videos');
          setIsLoading(false);
        });
    }
  }, [isLoggedIn, user, pagination.page]);

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, page }));
  };

  const handleDeleteVideo = (videoId) => {
    if (window.confirm('Are you sure you want to delete this video?')) {
      dispatch(deleteVideo(videoId))
        .unwrap()
        .then(() => alert('Video deleted successfully.'))
        .catch(err => alert(err));
      setVideos(prev => prev.filter(video => video._id !== videoId));
    }
  };

  const formatDuration = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h1 className="text-2xl font-bold text-white">Your Videos</h1>
        <button
          onClick={() => navigate('/studio/upload')}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Upload Video
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner />
        </div>
      ) : error ? (
        <div className="p-6 bg-red-50 rounded-lg text-center">
          <p className="text-red-600 mb-3">Error loading your videos: {error}</p>
          <button
            onClick={() => setPagination(prev => ({ ...prev }))}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      ) : videos.length === 0 ? (
        <div className="text-center p-10 bg-white rounded-lg shadow-sm">
          <h3 className="text-xl font-medium mb-2">No videos yet</h3>
          <p className="text-gray-600 mb-4">You haven't uploaded any videos yet.</p>
          <button
            onClick={() => navigate('/studio/upload')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Upload Your First Video
          </button>
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
  <table className="min-w-[700px] w-full table-auto divide-y divide-gray-200">
    <thead className="bg-gray-100">
      <tr>
        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700 uppercase">Video</th>
        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700 uppercase">Visibility</th>
        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700 uppercase">Date</th>
        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700 uppercase">Views</th>
        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700 uppercase">Actions</th>
      </tr>
    </thead>
    <tbody className="bg-white divide-y divide-gray-200">
      {videos.map((video) => (
        <tr key={video._id}>
          <td className="px-4 py-3">
            <Link to={`/watch/${video._id}`} className="flex items-center gap-3">
              <div className="h-20 w-32 flex-shrink-0 relative">
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  className="h-full w-full object-cover rounded"
                />
                <span className="absolute bottom-1 right-1 bg-black bg-opacity-70 text-white text-xs px-1 py-0.5 rounded">
                  {formatDuration(video.duration)}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-900 line-clamp-2">{video.title}</span>
                <span className="text-sm text-gray-500 truncate">{video.description}</span>
              </div>
            </Link>
          </td>
          <td className="px-4 py-3">
            <span className={`px-2 inline-flex text-xs font-semibold rounded-full ${video.isPublished ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
              {video.isPublished ? 'Public' : 'Private'}
            </span>
          </td>
          <td className="px-4 py-3 text-sm text-gray-500">
            {new Date(video.createdAt).toLocaleDateString()}
          </td>
          <td className="px-4 py-3 text-sm text-gray-500">
            {video.views}
          </td>
          <td className="px-4 py-3 text-sm whitespace-nowrap">
            <div className="flex space-x-2">
              <Link to={`/edit/${video._id}`} className="text-indigo-600 hover:text-indigo-900">Edit</Link>
              <button
                onClick={() => handleDeleteVideo(video._id)}
                className="text-red-600 hover:text-red-900"
              >
                Delete
              </button>
            </div>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>


      )}

      {pagination.totalPages > 1 && (
        <div className="mt-8 flex justify-center">
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
};

export default StudioVideos;