import React from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Header from '../header/Header';
import Sidebar from '../sidebar/Sidebar';

const Layout = () => {
  const { sidebarOpen } = useSelector(state => state.ui);
  
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <div className="flex flex-1">
        {sidebarOpen && <Sidebar />}
        <main className={`flex-1 ${sidebarOpen ? 'md:ml-64' : ''} pt-4 pb-8 px-4`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout; 