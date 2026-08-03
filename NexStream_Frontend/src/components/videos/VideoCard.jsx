import React from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { formatViews } from '../../utils/formatViews';
import { formatDuration } from '../../utils/formatDuration';
import { formatDistanceToNow } from 'date-fns';
import { useSelector } from 'react-redux';
import { useVideoProgress } from './useVideoProgress'; 
import { ROUTES } from '../../constants/routes';

// ⚡ horizontal प्रोप को रिसीव करने के लिए डिस्ट्रक्चर किया
const VideoCard = ({ video, horizontal = false }) => {
  if (!video) return null;

  const {
    _id,
    title,
    thumbnail,
    views,
    createdAt,
    duration,
    user
  } = video;
  console.log('duration data in VideoCard:',duration); // Debugging log
  const { isLoggedIn } = useSelector(state => state.auth);
  
  const progressData = useVideoProgress(_id, isLoggedIn);
  const percentWatched = progressData && progressData.duration > 0 
    ? Math.min(100, (progressData.progress / progressData.duration) * 100) 
    : 0;

  return (
    // ⚡ ड्युअल लेआउट स्विच: horizontal होने पर flex-row (लेफ्ट-राइट), सामान्य होने पर flex-col (ग्रिड)
    <div 
      className={`flex w-full group transition-all duration-300 ${
        horizontal 
          ? 'flex-row gap-3 items-start mb-3 bg-white dark:bg-gray-900/40 p-2 rounded-xl border border-transparent hover:border-gray-100 dark:hover:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-850' 
          : 'flex-col mb-2'
      }`}
    >
      
      {/* 1. THUMBNAIL MATRIX LAYER */}
      {/* ⚡ horizontal मोड में थंबनेल की विड्थ को निश्चित (max-w-[160px] या md:max-w-[180px]) किया गया */}
      <Link 
        to={`${ROUTES.WATCH}/${_id}`} 
        className={`relative aspect-video rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm transition-all duration-300 ease-out group-hover:scale-[1.01] group-hover:shadow-xl group-hover:shadow-indigo-500/5 ${
          horizontal ? 'w-[40%] max-w-[180px] min-w-[120px] rounded-xl' : 'w-full group-hover:scale-[1.02] group-hover:shadow-indigo-500/10 group-hover:border-indigo-500/20'
        }`}
      >
        <img
          src={thumbnail}
          alt={title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        
        {/* Progress Bar Overlay */}
        {percentWatched > 0 && (
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gray-200 dark:bg-gray-800">
            <div 
              className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]" 
              style={{ width: `${percentWatched}%` }} 
            />
          </div>
        )}
        
        {/* Duration Badge */}
        <span className="absolute bottom-2 right-2 bg-gray-950/80 dark:bg-gray-900/90 backdrop-blur-sm text-white text-[10px] sm:text-[11px] font-bold px-1.5 py-0.5 rounded-lg tracking-wider border border-white/10">
          {formatDuration(duration)}
        </span>
      </Link>

      {/* 2. METADATA INFRASTRUCTURE LAYER */}
      {/* ⚡ horizontal होने पर पैडिंग और मार्जिन्स को कॉम्पैक्ट साइडबार के हिसाब से एडजस्ट किया */}
      <div className={`flex flex-1 min-w-0 ${horizontal ? 'mt-0 px-0' : 'mt-3.5 px-1'}`}>
        
        {/* Avatar Container: ⚡ केवल ग्रिड मोड में दिखेगा, horizontal साइडबार में क्लटर रोकने के लिए हाइड किया */}
        {!horizontal && (
          <Link to={`${ROUTES.CHANNEL}/${user?._id}`} className="flex-shrink-0 mr-3">
            <img
              src={user?.avatar || "/default-avatar.png"}
              alt={user?.fullName}
              className="w-9 h-9 rounded-xl object-cover ring-2 ring-transparent group-hover:ring-indigo-500/40 transition-all duration-300"
            />
          </Link>
        )}
        
        {/* Core Metadata Texts Node */}
        <div className="flex-1 min-w-0">
          <Link
            to={`${ROUTES.WATCH}/${_id}`}
            className={`font-bold text-gray-900 dark:text-gray-100 leading-snug line-clamp-2 transition-colors duration-200 hover:text-indigo-600 dark:hover:text-indigo-400 ${
              horizontal ? 'text-xs md:text-sm' : 'text-sm'
            }`}
          >
            {title}
          </Link>
          
          <Link
            to={`${ROUTES.CHANNEL}/${user?._id}`}
            className="text-xs font-medium text-gray-500 dark:text-gray-400 block mt-1 hover:text-gray-900 dark:hover:text-white transition-colors truncate"
          >
            {user?.fullName}
          </Link>
          
          <div className="text-[10px] md:text-[11px] font-medium text-gray-400 dark:text-gray-500 mt-0.5 tracking-wide truncate">
            {formatViews(views)} • {formatDistanceToNow(new Date(createdAt), { addSuffix: true })}
          </div>
        </div>

      </div>
    </div>
  );
};

VideoCard.propTypes = {
  horizontal: PropTypes.bool, // ⚡ प्रॉपटाइप वैलीडेशन नोड जोड़ा
  video: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    thumbnail: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    views: PropTypes.number.isRequired,
    duration: PropTypes.number.isRequired,
    createdAt: PropTypes.string.isRequired,
    user: PropTypes.shape({
      username: PropTypes.string,
      avatar: PropTypes.string,
      fullName: PropTypes.string,
      _id: PropTypes.string,
    }).isRequired,
  }).isRequired,
};

export default VideoCard;