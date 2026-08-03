import React from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ROUTES, APP_CONFIG } from '../../constants/routes';

// Icons Context Nodes
import HomeIcon from '../icons/HomeIcon';
import ExploreIcon from '../icons/ExploreIcon';
import SubscriptionsIcon from '../icons/SubscriptionsIcon';
import LibraryIcon from '../icons/LibraryIcon';
import HistoryIcon from '../icons/HistoryIcon';
import YourVideosIcon from '../icons/YourVideosIcon';
import LikedVideosIcon from '../icons/LikedVideosIcon';
import SettingsIcon from '../icons/SettingsIcon';

const Sidebar = () => {
  const { isLoggedIn } = useSelector(state => state.auth);
  const { subscribedChannels } = useSelector(state => state.subscriptions) || { subscribedChannels: [] };

  // रीयूजेबल एक्टिव-लिंक स्टाइलिंग इंजन (NexStream Neon Indigo Glow)
  const navLinkStyles = ({ isActive }) => 
    `flex items-center px-5 py-3 mx-2 my-0.5 rounded-xl transition-all duration-200 group font-medium text-sm ${
      isActive 
        ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 shadow-sm' 
        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/60 hover:text-gray-900 dark:hover:text-white'
    }`;

  const iconStyles = "w-5 h-5 transition-transform group-hover:scale-105";

  return (
    <aside className="w-64 h-[calc(100vh-64px)] bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 overflow-y-auto fixed left-0 top-[61px] pt-4 pb-6 block z-20 transition-colors duration-200 scrollbar-thin">
      
      {/* SECTION 1: Discovery Nodes */}
      <div className="space-y-0.5">
        <NavLink to={ROUTES.HOME} className={navLinkStyles}>
          <HomeIcon className={iconStyles} />
          <span className="ml-5">Home</span>
        </NavLink>
        
        <NavLink to={ROUTES.TRENDING} className={navLinkStyles}>
          <ExploreIcon className={iconStyles} />
          <span className="ml-5">Explore Feeds</span>
        </NavLink>
        
        <NavLink to={ROUTES.SUBSCRIPTIONS} className={navLinkStyles}>
          <SubscriptionsIcon className={iconStyles} />
          <span className="ml-5">Subscriptions</span>
        </NavLink>
      </div>
      
      {/* SECTION 2: User Aggregated Data Context (Authenticated Profile Access Only) */}
      {isLoggedIn && (
        <>
          <div className="border-t border-gray-100 dark:border-gray-800 my-3 mx-4"></div>
          
          <div className="space-y-0.5">
            <h3 className="px-5 py-1.5 text-xs font-bold text-gray-400 dark:text-gray-505 uppercase tracking-wider">Library</h3>
            
            <NavLink to={ROUTES.LIBRARY} className={navLinkStyles}>
              <LibraryIcon className={iconStyles} />
              <span className="ml-5">Collections</span>
            </NavLink>
            
            <NavLink to={ROUTES.HISTORY} className={navLinkStyles}>
              <HistoryIcon className={iconStyles} />
              <span className="ml-5">Watch History</span>
            </NavLink>
            
            <NavLink to={ROUTES.STUDIO_VIDEOS} className={navLinkStyles}>
              <YourVideosIcon className={iconStyles} />
              <span className="ml-5">Studio Content</span>
            </NavLink>
            
            <NavLink to={ROUTES.LIKED_VIDEOS} className={navLinkStyles}>
              <LikedVideosIcon className={iconStyles} />
              <span className="ml-5">Liked Streams</span>
            </NavLink>
          </div>
          
          {/* SECTION 3: Real-time Live Channels Subscription Sync Node */}
          {subscribedChannels.length > 0 && (
            <>
              <div className="border-t border-gray-100 dark:border-gray-800 my-3 mx-4"></div>
              
              <div className="space-y-0.5">
                <h3 className="px-5 py-1.5 text-xs font-bold text-gray-400 dark:text-gray-505 uppercase tracking-wider">Followed Creators</h3>
                
                <div className="max-h-60 overflow-y-auto pr-1">
                  {subscribedChannels.map(channel => (
                    <NavLink 
                      key={channel._id}
                      to={`${ROUTES.CHANNEL}/${channel._id}`} 
                      className={navLinkStyles}
                    >
                      <img 
                        src={channel.avatar || APP_CONFIG.DEFAULT_AVATAR} 
                        alt={channel.fullName} 
                        className="w-6 h-6 rounded-lg object-cover ring-1 ring-gray-200 dark:ring-gray-700 group-hover:ring-indigo-500 transition-all" 
                      />
                      <span className="ml-5 truncate font-normal">{channel.fullName}</span>
                    </NavLink>
                  ))}
                </div>
              </div>
            </>
          )}
        </>
      )}
      
      {/* SECTION 4: System Parameters Controls */}
      <div className="border-t border-gray-100 dark:border-gray-800 my-3 mx-4"></div>
      
      <div className="space-y-0.5">
        <NavLink to={ROUTES.SETTINGS} className={navLinkStyles}>
          <SettingsIcon className={iconStyles} />
          <span className="ml-5">Configuration</span>
        </NavLink>
      </div>
      
      {/* NexStream Corporate Identity Meta Node */}
      <div className="px-7 mt-8 transition-opacity duration-200">
        <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500 tracking-wide">
          © {APP_CONFIG.CURRENT_YEAR} {APP_CONFIG.BRAND_NAME} Engine
        </p>
        <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
          Stream Beyond Limits.
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;