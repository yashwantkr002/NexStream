import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { ROUTES, APP_CONFIG } from '../constants/routes';

const Dashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isLoggedIn, user } = useSelector(state => state.auth);
  
  const [statistics, setStatistics] = useState({
    totalViews: 0,
    totalVideos: 0,
    totalSubscribers: 0,
    recentComments: 0,
    lastVideoPerformance: { views: 0, likes: 0, comments: 0 }
  });
  const [isLoading, setIsLoading] = useState(true);
  
  // Auth Boundary Check
  useEffect(() => {
    if (!isLoggedIn) {
      navigate(ROUTES.LOGIN, { state: { from: ROUTES.STUDIO_DASHBOARD } });
    }
  }, [isLoggedIn, navigate]);
  
  // Dashboard Metrics Initializers Engine
  useEffect(() => {
    if (isLoggedIn) {
      // Real API Integration Mocking Pipeline
      const timer = setTimeout(() => {
        setStatistics({
          totalViews: 1250,
          totalVideos: 8,
          totalSubscribers: 124,
          recentComments: 12,
          lastVideoPerformance: { views: 45, likes: 12, comments: 3 }
        });
        setIsLoading(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isLoggedIn, dispatch]);
  
  if (!isLoggedIn) {
    return (
      <div className="w-full flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // ⚡ आर्किटेक्चरल फिक्स: राउट्स को 'ROUTES' कांस्टेंट्स पर मैप किया
  const studioLinks = [
    {
      title: 'Content Index',
      description: 'Upload & monitor stream catalogs',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
        </svg>
      ),
      link: ROUTES.STUDIO_VIDEOS
    },
    {
      title: 'Metrics Analytics',
      description: 'Analyze telemetry and performance',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      link: ROUTES.STUDIO_ANALYTICS
    },
    {
      title: 'Discussions Control',
      description: 'Moderate community feedback logs',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      ),
      link: ROUTES.STUDIO_COMMENTS
    },
    {
      title: 'Playlists Matrix',
      description: 'Structure custom media streams',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
      link: ROUTES.STUDIO_PLAYLISTS
    }
  ];
  
  return (
    <div className="w-full max-w-[1600px] mx-auto transition-colors duration-200">
      
      {/* ⚡ रिब्रांडेड स्टूडियो हेडर */}
      <div className="mb-8 px-1">
        <h1 className="text-2xl md:text-3xl font-black tracking-tight text-gray-900 dark:text-gray-50">
          {APP_CONFIG.BRAND_NAME} <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-purple-400">Studio</span>
        </h1>
        <p className="text-xs sm:text-sm font-medium text-gray-400 dark:text-gray-500 mt-1 uppercase tracking-wider">
          Node Central Operations Dashboard
        </p>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner size="md" />
        </div>
      ) : (
        <div className="space-y-8 animate-fadeIn">
          
          {/* SECTION 1: Channel Overview Cards Grid */}
          <div>
            <h2 className="text-sm font-bold text-gray-400 dark:text-gray-550 uppercase tracking-wider mb-4 px-1">
              Telemetry Metrics Summary
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              
              <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm hover:border-indigo-500/20 transition-all duration-300">
                <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wide">Total Stream Views</h3>
                <p className="text-3xl font-black mt-2 text-gray-900 dark:text-white tracking-tight">
                  {statistics.totalViews.toLocaleString()}
                </p>
              </div>
              
              <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm hover:border-indigo-500/20 transition-all duration-300">
                <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wide">Subscribed Nodes</h3>
                <p className="text-3xl font-black mt-2 text-gray-900 dark:text-white tracking-tight">
                  {statistics.totalSubscribers.toLocaleString()}
                </p>
              </div>
              
              <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm hover:border-indigo-500/20 transition-all duration-300 sm:col-span-2 lg:col-span-15">
                <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wide">Published Media Units</h3>
                <p className="text-3xl font-black mt-2 text-gray-900 dark:text-white tracking-tight">
                  {statistics.totalVideos.toLocaleString()}
                </p>
              </div>
              
            </div>
          </div>
          
          {/* SECTION 2: Interactive Navigation Directives */}
          <div>
            <h2 className="text-sm font-bold text-gray-400 dark:text-gray-550 uppercase tracking-wider mb-4 px-1">
              Core Studio Directives
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {studioLinks.map((link, index) => (
                <Link 
                  key={index}
                  to={link.link}
                  className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-start group hover:border-indigo-500 dark:hover:border-indigo-500 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300"
                >
                  <div className="mr-4 p-2 rounded-xl bg-gray-50 dark:bg-gray-850 text-gray-600 dark:text-gray-400 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/30 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {link.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-sm text-gray-900 dark:text-gray-100 tracking-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {link.title}
                    </h3>
                    <p className="text-gray-400 dark:text-gray-500 text-xs font-medium mt-1 leading-normal">
                      {link.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
          
          {/* SECTION 3: Premium Rebranded Call-to-Action Panel */}
          {/* ⚡ यूट्यूब ब्लू से बदलकर प्रीमियम डार्क-साइबर ग्रेडिएंट डिजाइन किया */}
          <div className="bg-gradient-to-r from-indigo-900/40 via-purple-950/20 to-gray-900 border border-indigo-500/20 dark:bg-none rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(99,102,241,0.08),transparent_50%)] pointer-events-none" />
            
            <div className="z-10">
              <h2 className="text-xl font-black tracking-tight text-gray-900 dark:text-white">
                Initialize Pipeline Transmissions
              </h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mt-1 max-w-xl">
                Deploy distributed raw asset pipelines into the global NexStream stream cluster network.
              </p>
            </div>
            
            <button 
              onClick={() => navigate(ROUTES.STUDIO_UPLOAD)} 
              className="w-full md:w-auto px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-indigo-600/10 active:scale-[0.99] transition-all whitespace-nowrap"
            >
              🚀 Broadcast Stream Asset
            </button>
          </div>

        </div>
      )}
    </div>
  );
};

export default Dashboard;