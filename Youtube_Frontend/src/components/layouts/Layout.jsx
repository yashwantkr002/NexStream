import React from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Header from '../header/Header';
import Sidebar from '../sidebar/Sidebar';
import {
  toggleSidebar,
  setSearchQuery,
  setIsSearching,
} from '../../store/slices/uiSlice';
import { useDispatch } from 'react-redux';
const Layout = () => {
  const { sidebarOpen } = useSelector(state => state.ui);
  const dispatch = useDispatch();
  
  return (
    <div onClick={() => dispatch(toggleSidebar())} className="flex flex-col min-h-screen">
      <Header />
      <div className="flex flex-1 ">
        {sidebarOpen && <Sidebar />}
        <main className={`flex-1 ${sidebarOpen ? 'md:ml-64' : ''} md:pt-4 md:pb-8 md:px-4`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout; 