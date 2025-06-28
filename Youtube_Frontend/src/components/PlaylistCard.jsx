import React from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

const PlaylistCard = ({ playlist }) => {
  if (!playlist) return null;
  
  // Determine the thumbnail to use (first video thumbnail or placeholder)
  const thumbnail = playlist.videos && playlist.videos.length > 0
    ? playlist.videos[0].thumbnail
    : 'https://via.placeholder.com/480x270?text=No+Videos';
    
  return (
    <div className="playlist-card bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow">
      <Link to={`/playlist/${playlist._id}`} className="block">
        <div className="relative">
          {/* Playlist thumbnail */}
          <div className="aspect-video bg-gray-200 dark:bg-gray-700">
            <img 
              src={thumbnail} 
              alt={playlist.name}
              className="w-full h-full object-cover"
            />
          </div>
          
          {/* Video count overlay */}
          <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
            {playlist.videos?.length || 0} {playlist.videos?.length === 1 ? 'video' : 'videos'}
          </div>
        </div>
        
        <div className="p-3">
          <h3 className="font-medium text-gray-900 dark:text-white line-clamp-2">
            {playlist.name}
          </h3>
          
          <div className="mt-1 text-xs text-gray-600 dark:text-gray-400">
            <p className="line-clamp-1">
              Created by {playlist.owner?.name || 'Unknown'}
            </p>
            <p>
              {playlist.updatedAt && 
                `Updated ${formatDistanceToNow(new Date(playlist.updatedAt), { addSuffix: true })}`
              }
            </p>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default PlaylistCard; 