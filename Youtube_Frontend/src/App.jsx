import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getCurrentUser } from './store/slices/authSlice';

// Layout components
import Layout from './components/layouts/Layout';
import AuthLayout from './components/layouts/AuthLayout';

// Pages
import Home from './pages/Home';
import Watch from './pages/Watch';
import Channel from './pages/Channel';
import Search from './pages/Search';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';
import Trending from './pages/Trending';
import Subscriptions from './pages/Subscriptions';
import Library from './pages/Library';
import History from './pages/History';
import LikedVideos from './pages/LikedVideos';
import Playlist from './pages/Playlist';
import Dashboard from './pages/Dashboard';
import StudioVideos from './pages/studio/Videos';
import StudioAnalytics from './pages/studio/Analytics';
import StudioComments from './pages/studio/Comments';
import StudioPlaylists from './pages/studio/Playlists';
import StudioUpload from './pages/studio/Upload';
import EditVideo from './pages/EditVideo';
import Settings from './pages/Settings';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

// Components
import ProtectedRoute from './components/common/ProtectedRoute';
import Notifications from './components/common/Notifications';
import ErrorBoundary from './components/common/ErrorBoundary';


const App = () => {
  const dispatch = useDispatch();
  const { isLoggedIn, accessToken, isLoading} = useSelector(state => state.auth);
  useEffect(() => {
    const validateSession = async () => {
      try {
        if (accessToken) {
          await dispatch(getCurrentUser()).unwrap();
        }
      } catch (error) {
        console.error('Failed to validate session:', error);
        // Token might be invalid, clear it
        localStorage.removeItem('accessToken');
      }
    };

    validateSession();
  }, [dispatch, accessToken]);

  // Show loading state while checking auth
  if (isLoading && accessToken) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
        <Notifications />
        
        <Routes>
          {/* Auth routes */}
          <Route element={<AuthLayout />}>
            <Route 
              path="/login" 
              element={isLoggedIn ? <Navigate to="/" replace /> : <Login />} 
            />
            <Route 
              path="/register" 
              element={isLoggedIn ? <Navigate to="/" replace /> : <Register />} 
            />
            <Route
              path="/forgot-password" 
              element={<ForgotPassword />} 
            />
            <Route 
              path="/reset-password" 
              element={<ResetPassword />} 
            />

          </Route>
          
          {/* Main layout routes */}
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/watch/:videoId" element={<Watch />} />
            <Route path="/channel/:channelId" element={<Channel />} />
            <Route path="/search" element={<Search />} />
            <Route path="/trending" element={<Trending />} />
            <Route path="/playlist/:playlistId" element={<Playlist />} />
            
            {/* Protected routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/subscriptions" element={<Subscriptions />} />
              <Route path="/library" element={<Library />} />
              <Route path="/history" element={<History />} />
              <Route path="/liked-videos" element={<LikedVideos />} />
              
              {/* Studio routes */}
              <Route path="/studio/dashboard" element={<Dashboard />} />
              <Route path="/studio/videos" element={<StudioVideos />} />
              <Route path="/studio/analytics" element={<StudioAnalytics />} />
              <Route path="/studio/comments" element={<StudioComments />} />
              <Route path="/studio/playlists" element={<StudioPlaylists />} />
              <Route path="/studio/upload" element={<StudioUpload />} />
              
              {/* Content creation */}
              <Route path="/edit/:videoId" element={<EditVideo />} />
              
              {/* User settings */}
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Route>
          
          {/* Fallbacks */}
          <Route path="/404" element={<NotFound />} />
          {/* <Route path="*" element={<Navigate to="/404" replace />} /> */}
        </Routes>
      </div>
    </ErrorBoundary>
  );
};

export default App;
