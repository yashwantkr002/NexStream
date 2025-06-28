import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import formatViews from '../../utils/formatViews';
import { formatDuration } from '../../utils/formatDuration';
import { formatDistanceToNow } from 'date-fns';
import { useSelector } from 'react-redux';

const VideoCard = ({ video }) => {
  if (!video) {
    return null;
  }
  const {
    _id,
    title,
    thumbnail,
    views,
    createdAt,
    duration,
    user
  } = video;
  return (
    <div className="flex flex-col mb-4">
      <Link to={`/watch/${_id}`} className="relative block w-full h-0 pb-[56.25%] overflow-hidden rounded-lg">
        <img 
          src={thumbnail} 
          alt={title}
          className="absolute top-0 left-0 w-full h-full object-cover"
        />
        <span className="absolute bottom-1 right-1 bg-black bg-opacity-70 text-white text-xs px-1 py-0.5 rounded">
          {formatDuration(duration)}
        </span>
      </Link>
      
      <div className="flex mt-2">
        <Link to={`/channel/${user._id}`} className="flex-shrink-0 mr-2">
          <img 
            src={user?.avatar} 
            alt={user?.fullName}
            className="w-9 h-9 rounded-full object-cover"
          />
        </Link>
        
        <div className="flex-1 min-w-0">
          <Link to={`/watch/${_id}`} className="text-sm font-medium line-clamp-2 mb-1 hover:text-blue-600">
            {title}
          </Link>
          
          <Link to={`/channel/${user._id}`} className="text-xs text-gray-600 hover:text-gray-900 block mb-1">
            {user?.fullName}
          </Link>
          
          <div className="text-xs text-gray-600">
            <span>{formatViews(views)} views</span>
            <span className="mx-1">•</span>
            <span>{formatDistanceToNow(new Date(createdAt), { addSuffix: true })}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

VideoCard.propTypes = {
  video: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    thumbnail: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    views: PropTypes.number.isRequired,
    duration: PropTypes.number.isRequired,
    createdAt: PropTypes.string.isRequired,
    user: PropTypes.shape({
    username: PropTypes.string.isRequired,
    avatar: PropTypes.string,
    fullName: PropTypes.string,
    _id: PropTypes.string,
    }).isRequired,
  }).isRequired,
  horizontal: PropTypes.bool,
};

export default VideoCard;