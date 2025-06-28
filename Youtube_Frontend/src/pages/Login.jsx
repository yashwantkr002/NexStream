import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login, clearAuthError } from '../store/slices/authSlice';
import { addNotification } from '../store/slices/uiSlice';
import LoadingSpinner from '../components/common/LoadingSpinner'; 

const Login = () => {
  const dispatch = useDispatch();
  const { isLoading, error,} = useSelector(state => state.auth);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [formErrors, setFormErrors] = useState({});
  
  // Clear error when the component unmounts
  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);
  // Remove internal redirect, let App.jsx handle it

  const validateForm = () => {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for the field being changed
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      const result = await dispatch(login(formData)).unwrap();
      if (result) {
        dispatch(addNotification({
          message: 'Login successful!',
          type: 'success',
          duration: 3000,
        }));
      }
    } catch (error) {
      console.error('Login error:', error);
      // Error is already handled in the auth reducer
    }
  };
  
  return (
    <div className="min-h-screen flex">
      {/* Left side - Form */}
      <div className="w-full md:w-1/2 flex flex-col justify-center items-center p-8 bg-white dark:bg-gray-800">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Welcome Back</h1>
            <p className="text-gray-600 dark:text-gray-400">Sign in to continue to your YouTube account</p>
          </div>
          
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 p-4 rounded-lg mb-6 text-sm">
              {error}
            </div>
          )}
          
          <form className="space-y-6" onSubmit={handleSubmit} noValidate>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent dark:bg-gray-700 dark:text-white ${
                  formErrors.email ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                }`}
                placeholder="Enter your email"
                disabled={isLoading}
                aria-invalid={!!formErrors.email}
                aria-describedby={formErrors.email ? 'email-error' : undefined}
              />
              {formErrors.email && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400" id="email-error">
                  {formErrors.email}
                </p>
              )}
            </div>
            
            <div>
              <div className="flex justify-between mb-1">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Password
                </label>
                <Link to="/forgot-password" className="text-sm text-red-600 dark:text-red-400 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent dark:bg-gray-700 dark:text-white ${
                  formErrors.password ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                }`}
                placeholder="Enter your password"
                disabled={isLoading}
                aria-invalid={!!formErrors.password}
                aria-describedby={formErrors.password ? 'password-error' : undefined}
              />
              {formErrors.password && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400" id="password-error">
                  {formErrors.password}
                </p>
              )}
            </div>
            
            <button 
              type="submit" 
              className="w-full py-3 bg-red-600 text-white font-medium rounded-lg flex justify-center items-center hover:bg-red-700 transition-colors disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
              disabled={isLoading}
              aria-busy={isLoading}
            >
              {isLoading ? <LoadingSpinner size="small" /> : 'Sign In'}
            </button>
          </form>
          
          <div className="mt-8 text-center">
            <p className="text-gray-600 dark:text-gray-400">
              Don't have an account?{' '}
              <Link to="/register" className="text-red-600 dark:text-red-400 font-medium hover:underline">
                Sign up now
              </Link>
            </p>
          </div>
        </div>
      </div>
      
      {/* Right side - Image */}
      <div className="hidden md:block md:w-1/2 bg-red-600">
        <div className="h-full w-full flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-800 opacity-90"></div>
          <div className="relative z-10 text-center p-8">
            <h2 className="text-4xl font-bold text-white mb-6">Discover the World of Videos</h2>
            <p className="text-xl text-white/80 max-w-md mx-auto">
              Sign in to access your favorite videos, channels, and playlists.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;