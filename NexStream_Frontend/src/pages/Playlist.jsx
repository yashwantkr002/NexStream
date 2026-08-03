import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPlaylistById } from '../store/slices/playlistSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatViews } from '../../utils/formatViews';
import { formatDuration } from '../../utils/formatDuration';
import { formatDistanceToNow } from 'date-fns';
import { PlayIcon, TrashIcon, ShareIcon } from '../components/icons';
import { ROUTES } from '../../constants/routes';

const Playlist = () => {
  const { playlistId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  
  const { currentPlaylist, isLoading, error } = useSelector((state) => state.playlists);
  const { user, isLoggedIn } = useSelector((state) => state.auth);
  
  useEffect(() => {
    if (playlistId) {
      dispatch(fetchPlaylistById(playlistId));
      window.scrollTo(0, 0);
    }
  }, [dispatch, playlistId]);
  
  const handleVideoClick = (index) => {
    setActiveVideoIndex(index);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const handlePlayAll = () => {
    if (currentPlaylist?.videos?.length > 0) {
      navigate(`${ROUTES.WATCH}/${currentPlaylist.videos[0]._id}?playlist=${playlistId}`);
    }
  };
  
  const handleDeletePlaylist = () => {
    if (window.confirm('Are you sure you want to terminate this playlist matrix node?')) {
      console.log('Purging playlist:', playlistId);
      // TODO: Implement delete functionality action dispatch
      navigate(ROUTES.LIBRARY);
    }
  };
  
  if (isLoading && !currentPlaylist) {
    return (
      <div className="w-full flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="w-full max-w-xl mx-auto my-12 p-6 bg-red-50 dark:bg-red-950/10 border border-red-100 dark:border-red-900 rounded-2xl text-center">
        <p className="text-sm font-bold text-red-700 dark:text-red-400">{error || 'Playlist Stream Resolution Failed'}</p>
        <Link to={ROUTES.LIBRARY} className="mt-4 inline-block text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider hover:underline">
          &larr; Return to Library Matrix
        </Link>
      </div>
    );
  }
  
  if (!currentPlaylist) {
    return (
      <div className="w-full max-w-xl mx-auto my-12 p-8 bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-2xl text-center shadow-sm">
        <h2 className="text-lg font-black text-gray-800 dark:text-gray-200">Playlist Cluster Missing</h2>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">The playlist index identifier does not exist within the current runtime.</p>
        <Link to={ROUTES.LIBRARY} className="mt-5 inline-block text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider hover:underline">
          &larr; Return to Library Matrix
        </Link>
      </div>
    );
  }
  
  const activeVideo = currentPlaylist.videos?.[activeVideoIndex] || null;
  const isOwner = isLoggedIn && user?._id === currentPlaylist.owner?._id;
  
  return (
    <div className="w-full transition-colors duration-200">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 xl:gap-8">
        
        {/* ================= MAIN METADATA / PREVIEW CONTAINER (LEFT) ================= */}
        <div className="lg:col-span-2">
          {activeVideo ? (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm mb-6 group">
              <div className="aspect-video bg-gray-950 relative overflow-hidden">
                <Link to={`${ROUTES.WATCH}/${activeVideo._id}?playlist=${playlistId}`}>
                  <img 
                    src={activeVideo.thumbnail} 
                    alt={activeVideo.title} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                    <div className="bg-gray-950/80 backdrop-blur-sm p-4 rounded-full shadow-2xl border border-white/10 group-hover:bg-indigo-600 group-hover:border-indigo-500 transition-all duration-300 scale-95 group-hover:scale-100">
                      <PlayIcon className="h-8 w-8 text-white" />
                    </div>
                  </div>
                </Link>
              </div>
              
              <div className="p-5">
                <Link to={`${ROUTES.WATCH}/${activeVideo._id}?playlist=${playlistId}`} className="block">
                  <h2 className="text-xl font-black text-gray-900 dark:text-gray-50 line-clamp-2 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                    {activeVideo.title}
                  </h2>
                </Link>
                <div className="mt-3 flex items-center">
                  <Link to={`${ROUTES.CHANNEL}/${activeVideo.owner?._id}`} className="flex items-center group">
                    <img 
                      src={activeVideo.owner?.avatar || '/default-avatar.png'} 
                      alt={activeVideo.owner?.name} 
                      className="w-8 h-8 rounded-xl object-cover ring-2 ring-gray-100 dark:ring-gray-800 group-hover:ring-indigo-500/40 transition-all"
                    />
                    <span className="ml-2.5 text-sm font-bold text-gray-700 dark:text-gray-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {activeVideo.owner?.name}
                    </span>
                  </Link>
                </div>
                <div className="mt-3 text-xs font-medium text-gray-400 dark:text-gray-500 tracking-wide">
                  <span>{formatViews(activeVideo.views)}</span>
                  <span className="mx-2">•</span>
                  <span>{formatDistanceToNow(new Date(activeVideo.createdAt), { addSuffix: true })}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-900 border border-dashed border-gray-200 dark:border-gray-800 p-8 rounded-2xl text-center mb-6">
              <h3 className="text-base font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">No streams located in playlist</h3>
            </div>
          )}
          
          {/* Playlist Information Card */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-6">
            <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{currentPlaylist.name}</h1>
            {currentPlaylist.description && (
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 whitespace-pre-line mt-2 leading-relaxed">{currentPlaylist.description}</p>
            )}
            
            <div className="border-t border-gray-100 dark:border-gray-800 my-4"></div>
            
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider space-y-0.5">
                <div>Items Count: <span className="text-gray-700 dark:text-gray-300">{currentPlaylist.videos?.length || 0} Streams</span></div>
                <div>Author Node: <Link to={`${ROUTES.CHANNEL}/${currentPlaylist.owner?._id}`} className="text-indigo-600 dark:text-indigo-400 hover:underline">{currentPlaylist.owner?.name}</Link></div>
                <div>Timeline Sync: <span className="text-gray-700 dark:text-gray-300">{formatDistanceToNow(new Date(currentPlaylist.updatedAt), { addSuffix: true })}</span></div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {/* ⚡ रिब्रांडेड प्ले बटन: साइबर इंडिगो विज़ुअल्स */}
                <button 
                  onClick={handlePlayAll}
                  disabled={!currentPlaylist.videos?.length}
                  className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md shadow-indigo-600/10 disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed transition-all"
                >
                  <PlayIcon className="h-4 w-4" />
                  <span>Play Catalog</span>
                </button>
                {isOwner && (
                  <button 
                    onClick={handleDeletePlaylist}
                    className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 dark:bg-gray-850 text-red-600 dark:text-red-400 font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-red-50 dark:hover:bg-red-950/20 transition-all"
                  >
                    <TrashIcon className="h-4 w-4" />
                    <span>Purge</span>
                  </button>
                )}
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    alert("Catalog share node copied to transmission buffer!");
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 dark:bg-gray-850 text-gray-700 dark:text-gray-300 font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-gray-200 dark:hover:bg-gray-800 transition-all"
                >
                  <ShareIcon className="h-4 w-4" />
                  <span>Share Node</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        
        {/* ================= PLAYLIST VIDEos FEED INDEX (RIGHT) ================= */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden sticky top-[84px]">
            <div className="p-4 bg-gray-50 dark:bg-gray-850 border-b border-gray-100 dark:border-gray-800">
              <h3 className="font-bold text-sm tracking-tight text-gray-900 dark:text-white">
                Queue Manifest <span className="text-gray-400 dark:text-gray-500 font-medium text-xs ml-1">({currentPlaylist.videos?.length || 0} Nodes)</span>
              </h3>
            </div>
            
            {currentPlaylist.videos?.length ? (
              <div className="max-h-[550px] overflow-y-auto scrollbar-thin space-y-0.5 p-1.5">
                {currentPlaylist.videos.map((video, index) => {
                  const isActive = index === activeVideoIndex;
                  return (
                    <div 
                      key={video._id} 
                      className={`flex p-2.5 rounded-xl cursor-pointer transition-colors group/row ${
                        isActive 
                          ? 'bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100/40 dark:border-indigo-900/30' 
                          : 'hover:bg-gray-50 dark:hover:bg-gray-850 border border-transparent'
                      }`}
                      onClick={() => handleVideoClick(index)}
                    >
                      {/* Video Row Thumbnail Meta */}
                      <div className="relative flex-shrink-0 w-24 aspect-video rounded-lg overflow-hidden bg-gray-950 mr-3 border border-gray-100 dark:border-gray-800">
                        <img 
                          src={video.thumbnail} 
                          alt={video.title} 
                          className="w-full h-full object-cover"
                        />
                        {/* ⚡ LAYOUT BUG FIXED: रॉ ड्यूरेशन को 'formatDuration' यूटिलिटी से फ़ॉर्मेट किया */}
                        <span className="absolute bottom-1 right-1 bg-black/80 dark:bg-gray-900/90 backdrop-blur-sm text-white text-[10px] font-bold px-1 rounded-md border border-white/5">
                          {formatDuration(video.duration)}
                        </span>
                      </div>
                      
                      {/* Video Row Descriptions */}
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <h4 className={`text-xs md:text-sm font-bold line-clamp-2 group-hover/row:text-indigo-600 dark:group-hover/row:text-indigo-400 transition-colors ${
                          isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-900 dark:text-gray-100'
                        }`}>
                          {video.title}
                        </h4>
                        <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500 mt-0.5 truncate">
                          {video.owner?.name}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center">
                <p className="text-sm font-medium text-gray-400 dark:text-gray-500">Manifest inventory empty.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Playlist;