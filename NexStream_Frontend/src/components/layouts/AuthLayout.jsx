import React from 'react';
import { Outlet, Link, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import LogoIcon from '../icons/LogoIcon';
import { ROUTES, APP_CONFIG } from '../../constants/routes';

const AuthLayout = () => {
  const { isLoggedIn } = useSelector(state => state.auth);
  
  if (isLoggedIn) {
    return <Navigate to={ROUTES.HOME} replace />;
  }
  
  return (
    <div className=" w-full min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-200">
      {/* Premium NexStream Top Header Anchor */}
      <div className="py-5 border-b bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 backdrop-blur-md bg-opacity-90 dark:bg-opacity-90 sticky top-0 z-50">
        <div className="container mx-auto px-6">
          <Link to={ROUTES.HOME} className="flex items-center justify-center md:justify-start gap-3 group">
            {/* YouTube Red से बदलकर Premium NexStream Cyber Indigo किया */}
            <LogoIcon className="h-9 w-auto text-indigo-600 dark:text-indigo-400 transition-transform group-hover:scale-105" /> 
            <span className="text-2xl font-black tracking-tight bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-purple-400">
              {APP_CONFIG.BRAND_NAME}
            </span>
          </Link>
        </div>
      </div>

      {/* Main Form Box Node Section */}
      <div className=" flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full  bg-white dark:bg-gray-900 rounded-2xl shadow-xl dark:shadow-2xl border border-gray-100 dark:border-gray-800 p-8 transition-all duration-300">
          <Outlet /> 
        </div>
      </div>

      {/* Footer Meta Node */}
      <div className="py-6 text-center text-gray-500 dark:text-gray-400 text-xs border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <p>© {APP_CONFIG.CURRENT_YEAR} {APP_CONFIG.BRAND_NAME} Platform Core Inc. All rights reserved.</p>
      </div>
    </div>
  );
};

export default AuthLayout;