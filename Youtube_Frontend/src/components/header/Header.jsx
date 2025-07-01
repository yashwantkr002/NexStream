import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  toggleSidebar,
  setSearchQuery,
  setIsSearching,
} from '../../store/slices/uiSlice';
import { logout } from '../../store/slices/authSlice';
import { searchVideos } from '../../store/slices/videoSlice';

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
  const { searchQuery } = useSelector((state) => state.ui);

  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showOnlySearch, setShowOnlySearch] = useState(false); // 👈 Controls mobile search view

  const handleMenuClick = () => dispatch(toggleSidebar());

  const handleSearchInputChange = (e) => {
    setLocalSearchQuery(e.target.value);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!localSearchQuery.trim()) return;

    dispatch(setSearchQuery(localSearchQuery));
    dispatch(setIsSearching(true));
    dispatch(searchVideos({ query: localSearchQuery }));
    navigate(`/search?q=${encodeURIComponent(localSearchQuery)}`);
    setShowOnlySearch(false); // hide mobile search
  };

  const handleUploadClick = () => {
    navigate(isLoggedIn ? '/studio/upload' : '/login');
  };

  const handleUserMenuToggle = () => setShowUserMenu(!showUserMenu);

  const handleLogout = () => {
    dispatch(logout());
    setShowUserMenu(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white px-4 py-2 shadow-sm">
      {/* Only show mobile search view */}
      {showOnlySearch ? (
        <div className="flex items-center gap-2 sm:hidden">
          <button
            className="p-2 rounded-full hover:bg-gray-100"
            onClick={() => setShowOnlySearch(false)}
            aria-label="Back"
          >
            <span className="text-xl">&larr;</span>
          </button>
          <form onSubmit={handleSearch} className="flex-1 flex">
            <input
              className="flex-1 border border-gray-300 rounded-l px-3 py-2 text-sm focus:outline-none"
              type="text"
              placeholder="Search"
              value={localSearchQuery}
              onChange={handleSearchInputChange}
            />
            <button
              className="bg-gray-100 border border-l-0 border-gray-300 px-3 py-2 rounded-r hover:bg-gray-200"
              type="submit"
            >
              <SearchIcon />
            </button>
          </form>
        </div>
      ) : (
        <div className="flex items-center justify-between flex-wrap gap-2">
          {/* LEFT: Menu + Logo */}
          <div className="flex items-center gap-2">
            <button
              className="p-2 rounded-full hover:bg-gray-100"
              onClick={handleMenuClick}
              aria-label="Toggle sidebar"
            >
              <MenuIcon />
            </button>
            <Link to="/" className="flex items-center">
              <LogoIcon className="h-10 w-auto" />
            </Link>
          </div>

          {/* CENTER: Search (visible only on sm and up) */}
          <div className="flex-1 relative sm:max-w-2xl sm:mx-4 hidden sm:block">
            <form className="flex" onSubmit={handleSearch}>
              <input
                className="flex-1 border border-gray-300 rounded-l-sm px-4 py-2 text-sm focus:outline-none focus:border-blue-400"
                type="text"
                placeholder="Search"
                value={localSearchQuery}
                onChange={handleSearchInputChange}
              />
              <button
                className="bg-gray-100 border border-l-0 border-gray-300 px-4 py-2 rounded-r-sm hover:bg-gray-200"
                type="submit"
                aria-label="Search"
              >
                <SearchIcon />
              </button>
            </form>
          </div>

          {/* RIGHT: Icons + User */}
          <div className="flex items-center gap-2">
            {/* Mobile Search Icon */}
            <button
              className="sm:hidden p-2 rounded-full hover:bg-gray-100"
              onClick={() => setShowOnlySearch(true)}
              aria-label="Mobile Search"
            >
              <SearchIcon />
            </button>

            {isLoggedIn ? (
              <>
                <button
                  className="p-2 rounded-full hover:bg-gray-100"
                  onClick={handleUploadClick}
                  aria-label="Upload video"
                >
                  <VideoIcon />
                </button>
                <button className="p-2 rounded-full hover:bg-gray-100" aria-label="Notifications">
                  <BellIcon />
                </button>
                <div className="relative">
                  <button
                    className="flex items-center justify-center h-8 w-8 rounded-full overflow-hidden hover:ring-2 hover:ring-gray-300"
                    onClick={handleUserMenuToggle}
                    aria-label="User menu"
                  >
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.fullName} className="h-full w-full object-cover" />
                    ) : (
                      <div className="bg-red-600 text-white h-full w-full flex items-center justify-center text-sm font-bold">
                        {user?.fullName?.charAt(0) || <UserIcon />}
                      </div>
                    )}
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-md shadow-lg overflow-hidden z-50">
                      <div className="p-4 border-b">
                        <div className="flex items-center">
                          <img
                            src={user?.avatar || '/default-avatar.png'}
                            alt={user?.fullName}
                            className="h-10 w-10 rounded-full object-cover mr-3"
                          />
                          <div>
                            <p className="font-medium text-sm">{user?.fullName}</p>
                            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                          </div>
                        </div>
                      </div>
                      <Link
                        to={`/channel/${user?._id}`}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setShowUserMenu(false)}
                      >
                        Your channel
                      </Link>
                      <Link
                        to="/studio/dashboard"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setShowUserMenu(false)}
                      >
                        YouTube Studio
                      </Link>
                      <Link
                        to="/settings"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setShowUserMenu(false)}
                      >
                        Settings
                      </Link>
                      <button
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={handleLogout}
                      >
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Link
                to="/login"
                className="flex items-center text-blue-600 border border-blue-600 px-3 py-1.5 rounded text-sm font-medium hover:bg-blue-50"
              >
                <UserIcon className="mr-1 h-4 w-4" />
                Sign in
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
