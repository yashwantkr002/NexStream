import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleSidebar, setSearchQuery, setIsSearching, toggleDarkMode } from '../../store/slices/uiSlice';
import { logout } from '../../store/slices/authSlice';
import { searchVideos } from '../../store/slices/videoSlice';
import { ROUTES, APP_CONFIG } from '../../constants/routes';

import MenuIcon from '../icons/MenuIcon';
import SearchIcon from '../icons/SearchIcon';
import VideoIcon from '../icons/VideoIcon';
import BellIcon from '../icons/BellIcon';
import UserIcon from '../icons/UserIcon';
import LogoIcon from '../icons/LogoIcon';

const Header = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isLoggedIn } = useSelector((state) => state.auth);
  const { searchQuery, theme } = useSelector((state) => state.ui);

  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showOnlySearch, setShowOnlySearch] = useState(false);

  const handleMenuClick = () => dispatch(toggleSidebar());

  const handleSearchInputChange = (e) => setLocalSearchQuery(e.target.value);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!localSearchQuery.trim()) return;

    dispatch(setSearchQuery(localSearchQuery));
    dispatch(setIsSearching(true));
    dispatch(searchVideos({ query: localSearchQuery }));
    navigate(`${ROUTES.SEARCH}?q=${encodeURIComponent(localSearchQuery)}`);
    setShowOnlySearch(false);
  };

  const handleUploadClick = () => {
    navigate(isLoggedIn ? ROUTES.STUDIO_UPLOAD : ROUTES.LOGIN);
    setShowUserMenu(false);
  };

  return (
    // ⚡ डार्क मोड सपोर्ट और प्रीमियम ग्लास-इफ़ेक्ट बॉर्डर
    <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-4 md:px-6 py-2.5 transition-colors duration-200">
      {showOnlySearch ? (
        <div className="flex items-center gap-2 sm:hidden">
          <button
            className="p-2 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
            onClick={() => setShowOnlySearch(false)}
            aria-label="Back"
          >
            <span className="text-lg">&larr;</span>
          </button>
          <form onSubmit={handleSearch} className="flex-1 flex">
            <input
              className="flex-1 border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white rounded-l-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              type="text"
              placeholder="Search videos, creators..."
              value={localSearchQuery}
              onChange={handleSearchInputChange}
            />
            <button
              className="bg-gray-100 dark:bg-gray-700 border border-l-0 border-gray-300 dark:border-gray-700 px-4 py-2 rounded-r-xl text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
              type="submit"
            >
              <SearchIcon />
            </button>
          </form>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-4">
          
          {/* LEFT CONTAINER: Brand Logo Matrix */}
          <div className="flex items-center gap-3">
            <button
              className="p-2 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              onClick={handleMenuClick}
              aria-label="Toggle sidebar"
            >
              <MenuIcon className="h-5 w-5" />
            </button>
            <Link to={ROUTES.HOME} className="flex items-center gap-2 group">
              <LogoIcon className="h-8 w-auto text-indigo-600 dark:text-indigo-400 transition-transform group-hover:scale-105" />
              <span className="text-xl font-black tracking-tight hidden sm:block bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-purple-400">
                {APP_CONFIG.BRAND_NAME}
              </span>
            </Link>
          </div>

          {/* CENTER CONTAINER: Fluid Input Form Matrix */}
          <div className="flex-1 relative max-w-2xl mx-4 hidden sm:block">
            <form className="flex w-full" onSubmit={handleSearch}>
              <input
                className="flex-1 border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-850 text-gray-900 dark:text-white rounded-l-xl px-4 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                type="text"
                placeholder="Search NexStream content engine..."
                value={localSearchQuery}
                onChange={handleSearchInputChange}
              />
              <button
                className="bg-gray-100 dark:bg-gray-800 border border-l-0 border-gray-300 dark:border-gray-700 px-5 py-2 rounded-r-xl text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-750 transition-colors"
                type="submit"
                aria-label="Search"
              >
                <SearchIcon className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* RIGHT CONTAINER: Interactive User Menu Matrix */}
          <div className="flex items-center gap-2 md:gap-3">
            <button
              className="sm:hidden p-2 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              onClick={() => setShowOnlySearch(true)}
              aria-label="Mobile Search"
            >
              <SearchIcon className="h-5 w-5" />
            </button>

            {/* Dark Mode Theme Selector Icon */}
            <button 
              onClick={() => dispatch(toggleDarkMode())}
              className="p-2 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>

            {isLoggedIn ? (
              <>
                <button
                  className="p-2 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  onClick={handleUploadClick}
                  aria-label="Upload video"
                >
                  <VideoIcon className="h-5 w-5" />
                </button>
                <button className="p-2 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" aria-label="Notifications">
                  <BellIcon className="h-5 w-5" />
                </button>
                
                {/* User Options Drawer Anchor Component */}
                <div className="relative">
                  <button
                    className="flex items-center justify-center h-9 w-9 rounded-xl overflow-hidden ring-2 ring-gray-100 dark:ring-gray-800 hover:ring-indigo-500 transition-all duration-200"
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    aria-label="User menu"
                  >
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.fullName} className="h-full w-full object-cover" />
                    ) : (
                      <div className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white h-full w-full flex items-center justify-center text-sm font-bold">
                        {user?.fullName?.charAt(0) || <UserIcon />}
                      </div>
                    )}
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-3 w-64 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-2xl overflow-hidden z-50 transform origin-top-right animate-scaleIn">
                      <div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-850">
                        <div className="flex items-center">
                          <img
                            src={user?.avatar || '/default-avatar.png'}
                            alt={user?.fullName}
                            className="h-10 w-10 rounded-xl object-cover mr-3 border border-gray-200 dark:border-gray-700"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-sm truncate text-gray-900 dark:text-white">{user?.fullName}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email}</p>
                          </div>
                        </div>
                      </div>
                      <div className="p-1.5 space-y-0.5">
                        <Link
                          to={`${ROUTES.CHANNEL}/${user?._id}`}
                          className="block px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
                          onClick={() => setShowUserMenu(false)}
                        >
                          🚀 Open Channel Studio
                        </Link>
                        <Link
                          to={ROUTES.STUDIO_DASHBOARD}
                          className="block px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
                          onClick={() => setShowUserMenu(false)}
                        >
                          ⚙️ NexStream Studio
                        </Link>
                        <Link
                          to={ROUTES.SETTINGS}
                          className="block px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
                          onClick={() => setShowUserMenu(false)}
                        >
                          🔧 Platform Settings
                        </Link>
                        <div className="border-t border-gray-100 dark:border-gray-800 my-1"></div>
                        <button
                          className="w-full text-left px-4 py-2.5 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-colors"
                          onClick={() => { dispatch(logout()); setShowUserMenu(false); }}
                        >
                          🔒 Terminate Session (Sign out)
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Link
                to={ROUTES.LOGIN}
                className="flex items-center gap-1.5 bg-indigo-600 dark:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md shadow-indigo-200 dark:shadow-none hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-all hover:translate-y-[-1px]"
              >
                <UserIcon className="h-4 w-4" />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;