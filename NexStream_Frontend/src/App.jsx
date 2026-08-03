import React, { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getCurrentUser } from './store/slices/authSlice';

// Layouts & Common Components
import Layout from './components/layouts/Layout';
import AuthLayout from './components/layouts/AuthLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import Notifications from './components/common/Notifications';
import ErrorBoundary from './components/common/ErrorBoundary';
import LoadingSpinner from './components/common/LoadingSpinner';

// ROUTES CONSTANTS
import { ROUTES } from './constants/routes';

// Lazy Load Pages
const Home = lazy(() => import('./pages/Home'));
const Watch = lazy(() => import('./pages/Watch'));
const Channel = lazy(() => import('./pages/Channel'));
const Search = lazy(() => import('./pages/Search'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Trending = lazy(() => import('./pages/Trending'));
const Subscriptions = lazy(() => import('./pages/Subscriptions'));
const Library = lazy(() => import('./pages/Library'));
const History = lazy(() => import('./pages/History'));
const LikedVideos = lazy(() => import('./pages/LikedVideos'));
const Playlist = lazy(() => import('./pages/Playlist'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const StudioVideos = lazy(() => import('./pages/studio/Videos'));
const StudioAnalytics = lazy(() => import('./pages/studio/Analytics'));
const StudioComments = lazy(() => import('./pages/studio/Comments'));
const StudioPlaylists = lazy(() => import('./pages/studio/Playlists'));
const StudioUpload = lazy(() => import('./pages/studio/Upload'));
const EditVideo = lazy(() => import('./pages/EditVideo'));
const Settings = lazy(() => import('./pages/Settings'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));

const App = () => {
  const dispatch = useDispatch();
  const { accessToken, isLoading, isLoggedIn } = useSelector(state => state.auth);
  const theme = useSelector(state => state.ui?.theme || 'dark'); // थीम स्टेट को ट्रैक करने के लिए

  useEffect(() => {
    const validateSession = async () => {
      try {
        if (accessToken) {
          await dispatch(getCurrentUser()).unwrap();
        }
      } catch (error) {
        console.error('Failed to validate session:', error);
        localStorage.removeItem('accessToken');
      }
    };
    validateSession();
  }, [dispatch, accessToken]);

  // पूरे HTML डॉक्युमेंट पर डार्क मोड क्लास को सिंक करें
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  if (isLoading && accessToken) {
    return <LoadingSpinner size="xl" className="min-h-screen" />;
  }

  return (
    // <ErrorBoundary>
      <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
        <Notifications />
        
        <Suspense fallback={<LoadingSpinner size="lg" className="min-h-[60vh]" />}>
          <Routes>
            {/* Auth routes */}
            <Route element={<AuthLayout />}>
              <Route 
                path={ROUTES.LOGIN} 
                element={isLoggedIn ? <Navigate to={ROUTES.HOME} replace /> : <Login />} 
              />
              <Route 
                path={ROUTES.REGISTER} 
                element={isLoggedIn ? <Navigate to={ROUTES.HOME} replace /> : <Register />} 
              />
              <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
              <Route path={ROUTES.RESET_PASSWORD} element={<ResetPassword />} />
            </Route>
            
            {/* Main layout routes */}
            <Route element={<Layout />}>
              <Route path={ROUTES.HOME} element={<Home />} />
              <Route path={`${ROUTES.WATCH}/:videoId`} element={<Watch />} />
              <Route path={`${ROUTES.CHANNEL}/:channelId`} element={<Channel />} />
              <Route path={ROUTES.SEARCH} element={<Search />} />
              <Route path={ROUTES.TRENDING} element={<Trending />} />
              <Route path={`${ROUTES.PLAYLIST}/:playlistId`} element={<Playlist />} />
              
              {/* Protected routes */}
              <Route element={<ProtectedRoute />}>
                <Route path={ROUTES.SUBSCRIPTIONS} element={<Subscriptions />} />
                <Route path={ROUTES.LIBRARY} element={<Library />} />
                <Route path={ROUTES.HISTORY} element={<History />} />
                <Route path={ROUTES.LIKED_VIDEOS} element={<LikedVideos />} />
                
                {/* Studio routes */}
                <Route path={ROUTES.STUDIO_DASHBOARD} element={<Dashboard />} />
                <Route path={ROUTES.STUDIO_VIDEOS} element={<StudioVideos />} />
                <Route path={ROUTES.STUDIO_ANALYTICS} element={<StudioAnalytics />} />
                <Route path={ROUTES.STUDIO_COMMENTS} element={<StudioComments />} />
                <Route path={ROUTES.STUDIO_PLAYLISTS} element={<StudioPlaylists />} />
                <Route path={ROUTES.STUDIO_UPLOAD} element={<StudioUpload />} />
                
                {/* Content creation & User settings */}
                <Route path={`${ROUTES.EDIT_VIDEO}/:videoId`} element={<EditVideo />} />
                <Route path={ROUTES.SETTINGS} element={<Settings />} />
              </Route>
            </Route>
            
            {/* Fallbacks */}
            <Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
            <Route path="*" element={<Navigate to={ROUTES.NOT_FOUND} replace />} />
          </Routes>
        </Suspense>
      </div>
    // </ErrorBoundary>
  );
};

export default App;