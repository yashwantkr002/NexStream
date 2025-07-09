import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import formatViews from '../../utils/formatViews';
import { formatDuration } from '../../utils/formatDuration';
import { formatDistanceToNow } from 'date-fns';
import { useSelector } from 'react-redux';
import { useVideoProgress } from './useVideoProgress';

const VideoCard = ({ video }) => {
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

  const { isLoggedIn } = useSelector(state => state.auth);
  const progressData = useVideoProgress(video._id, isLoggedIn);
  const percentWatched = progressData && progressData.duration > 0 ? Math.min(100, (progressData.progress / progressData.duration) * 100) : 0;

  return (
    <div className="flex flex-col w-full mb-5">
      {/* Thumbnail */}
      <Link to={`/watch/${_id}`} className="relative w-full aspect-video rounded-xl overflow-hidden">
        <img
          src={thumbnail}
          alt={title}
          className="w-full h-full object-cover"
        />
        {/* Progress Bar Overlay */}
        {percentWatched > 0 && (
          <div className="absolute bottom-0 left-0 h-1.5 bg-red-600" style={{ width: `${percentWatched}%` }} />
        )}
        <span className="absolute bottom-1 right-1 bg-black bg-opacity-80 text-white text-xs px-1.5 py-0.5 rounded-sm">
          {formatDuration(duration)}
        </span>
      </Link>

      {/* Info */}
      <div className="flex mt-3">
        <Link to={`/channel/${user._id}`} className="flex-shrink-0 mr-3">
          <img
            src={user?.avatar || "/default-avatar.png"}
            alt={user?.fullName}
            className="w-9 h-9 rounded-full object-cover"
          />
        </Link>
        <div className="flex-1 min-w-0">
          <Link
            to={`/watch/${_id}`}
            className="text-sm font-semibold text-gray-900 dark:text-white leading-snug line-clamp-2 hover:text-blue-600"
          >
            {title}
          </Link>
          <Link
            to={`/channel/${user._id}`}
            className="text-xs text-gray-600 dark:text-gray-400 block mt-0.5"
          >
            {user?.fullName}
          </Link>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            {formatViews(views)} views • {formatDistanceToNow(new Date(createdAt), { addSuffix: true })}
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
      username: PropTypes.string,
      avatar: PropTypes.string,
      fullName: PropTypes.string,
      _id: PropTypes.string,
    }).isRequired,
  }).isRequired,
};

export default VideoCard;
