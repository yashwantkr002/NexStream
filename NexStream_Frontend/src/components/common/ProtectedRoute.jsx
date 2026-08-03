import React, { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { getCurrentUser } from '../../store/slices/authSlice';
import LoadingSpinner from './LoadingSpinner';

const ProtectedRoute = () => {
  const dispatch = useDispatch();
  const { isLoggedIn, isLoading, accessToken } = useSelector((state) => state.auth);
  const location = useLocation();

  useEffect(() => {
    // Validate session if we have a token
    if (accessToken && !isLoggedIn) {
      dispatch(getCurrentUser(accessToken));
    }
  }, [dispatch, accessToken, isLoggedIn]);

  // Show loading spinner while authentication state is being checked
  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // If not logged in, redirect to login with the current path as "from" state
  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // If logged in, render the protected content
  return <Outlet />;
};

export default ProtectedRoute; 