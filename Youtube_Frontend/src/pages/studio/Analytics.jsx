import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const StudioAnalytics = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isLoggedIn } = useSelector(state => state.auth);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [analytics, setAnalytics] = useState({
    overview: {
      totalViews: 0,
      watchTime: 0,
      subscribersGained: 0,
      revenue: 0
    },
    topVideos: [],
    viewsGraph: [],
    demographics: {
      ageGroups: [],
      genders: [],
      countries: []
    }
  });
  const [timeRange, setTimeRange] = useState('last28Days');
  
  // Redirect to login if not logged in
  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: '/studio/analytics' } });
    }
  }, [isLoggedIn, navigate]);
  
  // Fetch analytics data
  useEffect(() => {
    if (isLoggedIn) {
      setIsLoading(true);
      setError(null);
      
      // Mock data for demo purposes
      setTimeout(() => {
        // Simulated analytics data
        setAnalytics({
          overview: {
            totalViews: 12540,
            watchTime: 543600, // in seconds
            subscribersGained: 124,
            revenue: 53.42
          },
          topVideos: [
            { id: '1', title: 'How to Build a React App', views: 2450, watchTime: 124800, likes: 145 },
            { id: '2', title: 'JavaScript Tips and Tricks', views: 1840, watchTime: 98400, likes: 112 },
            { id: '3', title: 'CSS Grid Tutorial', views: 1250, watchTime: 78000, likes: 95 }
          ],
          viewsGraph: [
            { date: '2023-03-01', views: 145 },
            { date: '2023-03-02', views: 132 },
            { date: '2023-03-03', views: 164 },
            { date: '2023-03-04', views: 187 },
            { date: '2023-03-05', views: 201 },
            { date: '2023-03-06', views: 176 },
            { date: '2023-03-07', views: 159 }
          ],
          demographics: {
            ageGroups: [
              { group: '18-24', percentage: 35 },
              { group: '25-34', percentage: 42 },
              { group: '35-44', percentage: 15 },
              { group: '45-54', percentage: 5 },
              { group: '55+', percentage: 3 }
            ],
            genders: [
              { gender: 'Male', percentage: 68 },
              { gender: 'Female', percentage: 30 },
              { gender: 'Other', percentage: 2 }
            ],
            countries: [
              { country: 'United States', views: 5420 },
              { country: 'India', views: 2130 },
              { country: 'United Kingdom', views: 1250 },
              { country: 'Canada', views: 980 },
              { country: 'Germany', views: 760 }
            ]
          }
        });
        setIsLoading(false);
      }, 1500);
    }
  }, [isLoggedIn, timeRange]);
  
  if (!isLoggedIn) {
    return <LoadingSpinner />;
  }
  
  const formatWatchTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    return `${hours} hours`;
  };
  
  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
  };
  
  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Channel Analytics</h1>
      
      {/* Time range selector */}
      <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
        <div className="flex space-x-4">
          {[
            { id: 'last7Days', label: 'Last 7 days' },
            { id: 'last28Days', label: 'Last 28 days' },
            { id: 'last90Days', label: 'Last 90 days' },
            { id: 'lastYear', label: 'Last 12 months' }
          ].map(range => (
            <button
              key={range.id}
              className={`px-4 py-2 rounded-md ${
                timeRange === range.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
              onClick={() => handleTimeRangeChange(range.id)}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner />
        </div>
      ) : error ? (
        <div className="p-6 bg-red-50 rounded-lg text-center">
          <p className="text-red-600 mb-3">Error loading analytics: {error}</p>
          <button 
            onClick={() => setTimeRange(timeRange)}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          {/* Overview metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Views</h3>
              <p className="text-3xl font-bold">{analytics.overview.totalViews.toLocaleString()}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Watch time</h3>
              <p className="text-3xl font-bold">{formatWatchTime(analytics.overview.watchTime)}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Subscribers</h3>
              <p className="text-3xl font-bold">+{analytics.overview.subscribersGained.toLocaleString()}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Estimated revenue</h3>
              <p className="text-3xl font-bold">${analytics.overview.revenue.toFixed(2)}</p>
            </div>
          </div>
          
          {/* Top videos */}
          <div className="bg-white rounded-lg shadow-sm mb-8">
            <div className="p-4 border-b">
              <h2 className="text-lg font-medium">Top videos</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Video
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Views
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Watch time
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Likes
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {analytics.topVideos.map(video => (
                    <tr key={video.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-blue-600 hover:underline cursor-pointer">
                          {video.title}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {video.views.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatWatchTime(video.watchTime)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {video.likes.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          
          {/* Demographics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-sm">
              <div className="p-4 border-b">
                <h2 className="text-lg font-medium">Audience demographics</h2>
              </div>
              <div className="p-4">
                <h3 className="text-md font-medium mb-3">Age</h3>
                <div className="space-y-2">
                  {analytics.demographics.ageGroups.map(item => (
                    <div key={item.group}>
                      <div className="flex justify-between text-sm mb-1">
                        <span>{item.group}</span>
                        <span>{item.percentage}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div 
                          className="bg-blue-600 h-2.5 rounded-full" 
                          style={{ width: `${item.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm">
              <div className="p-4 border-b">
                <h2 className="text-lg font-medium">Geography</h2>
              </div>
              <div className="p-4">
                <h3 className="text-md font-medium mb-3">Top countries</h3>
                <ul className="space-y-4">
                  {analytics.demographics.countries.map(item => (
                    <li key={item.country} className="flex justify-between">
                      <span className="text-gray-700">{item.country}</span>
                      <span className="font-medium">{item.views.toLocaleString()} views</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default StudioAnalytics; 