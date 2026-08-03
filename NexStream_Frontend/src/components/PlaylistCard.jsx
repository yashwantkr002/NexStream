import React from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { ROUTES, APP_CONFIG } from '../../constants/routes';

const PlaylistCard = ({ playlist }) => {
  if (!playlist) return null;
  
  const thumbnail = playlist.videos && playlist.videos.length > 0
    ? playlist.videos[0].thumbnail
    : APP_CONFIG.PLACEHOLDER_THUMBNAIL;
    
  return (
    <div className="playlist-card bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 border dark:border-gray-700">
      <Link to={`${ROUTES.PLAYLIST}/${playlist._id}`} className="block group">
        <div className="relative aspect-video bg-gray-200 dark:bg-gray-700 overflow-hidden">
          <img 
            src={thumbnail} 
            alt={`Thumbnail for playlist ${playlist.name}`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            loading="lazy"
          />
          <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-semibold px-2 py-1 rounded">
            {playlist.videos?.length || 0} {playlist.videos?.length === 1 ? 'video' : 'videos'}
          </div>
        </div>
        
        <div className="p-3">
          <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 min-h-[2.5rem] text-sm leading-tight">
            {playlist.name}
          </h3>
          <div className="mt-2 text-xs text-gray-600 dark:text-gray-400 space-y-0.5">
            <p className="truncate font-medium">Created by {playlist.owner?.name || 'Unknown'}</p>
            {playlist.updatedAt && (
              <p>{`Updated ${formatDistanceToNow(new Date(playlist.updatedAt), { addSuffix: true })}`}</p>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
};

export default PlaylistCard;