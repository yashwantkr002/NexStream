import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import  LogoIcon  from '../icons/LogoIcon';

const AuthLayout = () => {
  const { isLoggedIn } = useSelector(state => state.auth);
  
  // Redirect to home if already logged in
  if (isLoggedIn) {
    return <Navigate to="/" replace />;
  }
  
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <div className="py-4 border-b bg-white">
        <div className="container mx-auto px-4">
          <Link to="/" className="flex items-center justify-center md:justify-start">
          <LogoIcon className="h-12" /> 
          <h1 className="text-2xl font-bold ml-2">YouTube Clone</h1>
          </Link>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center py-2">
        <Outlet />
      </div>
      <div className="py-4 text-center text-gray-500 text-sm">
        <p>© 2023 YouTube Clone</p>
      </div>
    </div>
  );
};

export default AuthLayout; 