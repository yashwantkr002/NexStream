import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';

const StudioComments = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isLoggedIn } = useSelector(state => state.auth);
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 0,
    totalComments: 0
  });
  
  // Redirect to login if not logged in
  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: '/studio/comments' } });
    }
  }, [isLoggedIn, navigate]);
  
  // Fetch comments
  useEffect(() => {
    if (isLoggedIn) {
      setIsLoading(true);
      setError(null);
      
      // Mock data for demo purposes
      setTimeout(() => {
        // Sample comments data
        const mockComments = [
          {
            id: '1',
            content: 'This was really helpful, thanks for making it!',
            createdAt: '2023-03-15T14:22:30Z',
            videoId: 'abc123',
            videoTitle: 'How to Build a React App',
            user: {
              id: 'user1',
              name: 'John Doe',
              avatar: 'https://randomuser.me/api/portraits/men/32.jpg'
            },
            isHidden: false,
            replies: 2,
            likes: 14
          },
          {
            id: '2',
            content: 'Could you make a tutorial on Redux next?',
            createdAt: '2023-03-14T09:15:22Z',
            videoId: 'abc123',
            videoTitle: 'How to Build a React App',
            user: {
              id: 'user2',
              name: 'Sarah Johnson',
              avatar: 'https://randomuser.me/api/portraits/women/44.jpg'
            },
            isHidden: false,
            replies: 1,
            likes: 8
          },
          {
            id: '3',
            content: 'I\'ve been stuck on this for days! Your explanation is so clear.',
            createdAt: '2023-03-13T18:42:10Z',
            videoId: 'def456',
            videoTitle: 'JavaScript Tips and Tricks',
            user: {
              id: 'user3',
              name: 'Mike Smith',
              avatar: 'https://randomuser.me/api/portraits/men/45.jpg'
            },
            isHidden: false,
            replies: 0,
            likes: 5
          }
        ];
        
        setComments(mockComments);
        setPagination({
          page: 1,
          limit: 10,
          totalPages: 1,
          totalComments: mockComments.length
        });
        setIsLoading(false);
      }, 1000);
    }
  }, [isLoggedIn, activeTab, pagination.page]);
  
  if (!isLoggedIn) {
    return <LoadingSpinner />;
  }
  
  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, page }));
  };
  
  const handleDeleteComment = (commentId) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      // In a real app, dispatch an action to delete the comment
      setComments(prev => prev.filter(comment => comment.id !== commentId));
    }
  };
  
  const handleHideComment = (commentId) => {
    // In a real app, dispatch an action to hide the comment
    setComments(prev => prev.map(comment => 
      comment.id === commentId 
        ? { ...comment, isHidden: !comment.isHidden } 
        : comment
    ));
  };
  
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric'
    });
  };
  
  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Comments</h1>
      
      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'all', label: 'All comments' },
            { id: 'pending', label: 'Pending' },
            { id: 'published', label: 'Published' },
            { id: 'hidden', label: 'Hidden' }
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
      ) : error ? (
        <div className="p-6 bg-red-50 rounded-lg text-center">
          <p className="text-red-600 mb-3">Error loading comments: {error}</p>
          <button 
            onClick={() => setPagination(prev => ({ ...prev }))}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center p-10 bg-white rounded-lg shadow-sm">
          <h3 className="text-xl font-medium mb-2">No comments found</h3>
          <p className="text-gray-600">There are no comments to display in this section.</p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {comments.map(comment => (
              <div 
                key={comment.id} 
                className={`bg-white rounded-lg shadow-sm p-4 ${comment.isHidden ? 'opacity-60' : ''}`}
              >
                <div className="flex">
                  <img 
                    src={comment.user.avatar} 
                    alt={comment.user.name}
                    className="w-10 h-10 rounded-full mr-4" 
                  />
                  <div className="flex-1">
                    <div className="flex items-center mb-1">
                      <span className="font-medium mr-2">{comment.user.name}</span>
                      <span className="text-gray-500 text-sm">{formatDate(comment.createdAt)}</span>
                    </div>
                    <p className="text-gray-800 mb-2">{comment.content}</p>
                    <div className="text-sm text-gray-500">
                      On: <Link 
                        to={`/watch/${comment.videoId}`} 
                        className="text-blue-600 hover:underline"
                      >
                        {comment.videoTitle}
                      </Link>
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-500 mt-2">
                      <span className="mr-4">{comment.likes} likes</span>
                      <span>{comment.replies} replies</span>
                    </div>
                  </div>
                  
                  <div className="ml-4 flex flex-col space-y-2">
                    <button
                      onClick={() => handleHideComment(comment.id)}
                      className="text-sm text-gray-700 hover:text-gray-900"
                    >
                      {comment.isHidden ? 'Unhide' : 'Hide'}
                    </button>
                    <button
                      onClick={() => handleDeleteComment(comment.id)}
                      className="text-sm text-red-600 hover:text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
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

export default StudioComments; 