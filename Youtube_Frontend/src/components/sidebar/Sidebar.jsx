import React from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';

// Icons
import HomeIcon from '../icons/HomeIcon';
import ExploreIcon from '../icons/ExploreIcon';
import SubscriptionsIcon from '../icons/SubscriptionsIcon';
import LibraryIcon from '../icons/LibraryIcon';
import HistoryIcon from '../icons/HistoryIcon';
import YourVideosIcon from '../icons/YourVideosIcon';
import WatchLaterIcon from '../icons/WatchLaterIcon';
import LikedVideosIcon from '../icons/LikedVideosIcon';
import SettingsIcon from '../icons/SettingsIcon';

const Sidebar = () => {
  const { isLoggedIn } = useSelector(state => state.auth);
  const { subscribedChannels } = useSelector(state => state.subscriptions);
  
  return (
    <aside className="w-64 h-screen bg-white overflow-y-auto fixed left-0 top-14 pt-2 pb-4 md:block z-20">
      <div className="mb-4">
        <NavLink 
          to="/" 
          className={({ isActive }) => 
            `flex items-center px-6 py-2 hover:bg-gray-100 ${isActive ? 'bg-gray-100' : ''}`
          }
        >
          <HomeIcon className="w-6 h-6 text-gray-700" />
          <span className="ml-6 text-sm">Home</span>
        </NavLink>
        
        <NavLink 
          to="/trending" 
          className={({ isActive }) => 
            `flex items-center px-6 py-2 hover:bg-gray-100 ${isActive ? 'bg-gray-100' : ''}`
          }
        >
          <ExploreIcon className="w-6 h-6 text-gray-700" />
          <span className="ml-6 text-sm">Explore</span>
        </NavLink>
        
        <NavLink 
          to="/subscriptions" 
          className={({ isActive }) => 
            `flex items-center px-6 py-2 hover:bg-gray-100 ${isActive ? 'bg-gray-100' : ''}`
          }
        >
          <SubscriptionsIcon className="w-6 h-6 text-gray-700" />
          <span className="ml-6 text-sm">Subscriptions</span>
        </NavLink>
      </div>
      
      {isLoggedIn && (
        <>
          <div className="border-t border-gray-200 my-2"></div>
          
          <div className="mb-4">
            <NavLink 
              to="/library" 
              className={({ isActive }) => 
                `flex items-center px-6 py-2 hover:bg-gray-100 ${isActive ? 'bg-gray-100' : ''}`
              }
            >
              <LibraryIcon className="w-6 h-6 text-gray-700" />
              <span className="ml-6 text-sm">Library</span>
            </NavLink>
            
            <NavLink 
              to="/history" 
              className={({ isActive }) => 
                `flex items-center px-6 py-2 hover:bg-gray-100 ${isActive ? 'bg-gray-100' : ''}`
              }
            >
              <HistoryIcon className="w-6 h-6 text-gray-700" />
              <span className="ml-6 text-sm">History</span>
            </NavLink>
            
            <NavLink 
              to="/studio/videos" 
              className={({ isActive }) => 
                `flex items-center px-6 py-2 hover:bg-gray-100 ${isActive ? 'bg-gray-100' : ''}`
              }
            >
              <YourVideosIcon className="w-6 h-6 text-gray-700" />
              <span className="ml-6 text-sm">Your videos</span>
            </NavLink>
            
            <NavLink 
              to="/liked-videos" 
              className={({ isActive }) => 
                `flex items-center px-6 py-2 hover:bg-gray-100 ${isActive ? 'bg-gray-100' : ''}`
              }
            >
              <LikedVideosIcon className="w-6 h-6 text-gray-700" />
              <span className="ml-6 text-sm">Liked videos</span>
            </NavLink>
          </div>
          
          {subscribedChannels.length > 0 && (
            <>
              <div className="border-t border-gray-200 my-2"></div>
              
              <div className="mb-4">
                <h3 className="px-6 py-2 text-xs font-semibold text-gray-500 uppercase">Subscriptions</h3>
                
                {subscribedChannels.map(channel => (
                  <NavLink 
                    key={channel._id}
                    to={`/channel/${channel._id}`} 
                    className={({ isActive }) => 
                      `flex items-center px-6 py-2 hover:bg-gray-100 ${isActive ? 'bg-gray-100' : ''}`
                    }
                  >
                    <img 
                      src={channel.avatar || '/default-avatar.png'} 
                      alt={channel.fullName} 
                      className="w-6 h-6 rounded-full object-cover" 
                    />
                    <span className="ml-6 text-sm truncate">{channel.fullName}</span>
                  </NavLink>
                ))}
              </div>
            </>
          )}
        </>
      )}
      
      <div className="border-t border-gray-200 my-2"></div>
      
      <div className="mb-4">
        <NavLink 
          to="/settings" 
          className={({ isActive }) => 
            `flex items-center px-6 py-2 hover:bg-gray-100 ${isActive ? 'bg-gray-100' : ''}`
          }
        >
          <SettingsIcon className="w-6 h-6 text-gray-700" />
          <span className="ml-6 text-sm">Settings</span>
        </NavLink>
      </div>
      
      <div className="px-6 mt-6">
        <p className="text-xs text-gray-500">© 2023 YouTube Clone</p>
      </div>
    </aside>
  );
};

export default Sidebar;