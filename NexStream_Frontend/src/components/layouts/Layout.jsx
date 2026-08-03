import React from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Header from '../header/Header';
import Sidebar from '../sidebar/Sidebar';

const Layout = () => {
  const { sidebarOpen } = useSelector(state => state.ui);
  
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-200">
      {/* Global Application Header Navigation */}
      <Header />
      
      <div className="flex flex-1 relative w-full">  
        {/* Navigation Sidebar Drawer Control Node */}
        {sidebarOpen && <Sidebar />}
        
        {/* Dynamic Margin Adjustment Context Layer */}
        <main className={`flex-1 min-w-0 w-full transition-all duration-300 ease-in-out ${sidebarOpen ? 'md:pl-64' : 'pl-0'} pt-4 pb-12 px-4 md:px-6 lg:px-8`}>
          <div className="max-w-[1800px] mx-auto animate-fadeIn">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;