import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {addToWatchHistory } from '../../store/slices/videoSlice';
import { formatDistanceToNow } from 'date-fns';
import VideoService from '../../services/video.service';

// Icons
import { PlayIcon } from '../icons';
import PauseIcon from '../icons/PauseIcon';
import VolumeIcon from '../icons/VolumeIcon';
import MuteIcon from '../icons/MuteIcon';
import FullscreenIcon from '../icons/FullscreenIcon';


class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error caught by ErrorBoundary:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center h-full bg-gray-900 text-white">
          <p className="text-lg">Something went wrong. Please try again later.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

const VideoPlayer = ({ video }) => {
  const dispatch = useDispatch();
  const { isLoggedIn } = useSelector(state => state.auth);
  const currentVideo = useSelector(state => state.videos.currentVideo);
  const videoRef = useRef(null);
  const progressRef = useRef(null);
  const volumeRef = useRef(null);
  const controlsTimerRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  // Track if view has been incremented for this video
  const [viewIncremented, setViewIncremented] = useState(false);

  const formatTime = (time) => {
    if (!Number.isFinite(time) || time < 0) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const formatViewCount = (count) => {
    if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
    if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
    return count;
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
    if (progressRef.current) {
      const percentage = (videoRef.current.currentTime / videoRef.current.duration) * 100;
      progressRef.current.style.width = `${percentage}%`;
    }
  };

  const handleMetadataLoaded = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (e) => {
    const bounds = e.currentTarget.getBoundingClientRect();
    const percentage = (e.clientX - bounds.left) / bounds.width;
    if (videoRef.current && videoRef.current.duration) {
      videoRef.current.currentTime = percentage * videoRef.current.duration;
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      setIsMuted(newVolume === 0);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    if (isMuted) {
      videoRef.current.volume = volume;
      setIsMuted(false);
    } else {
      setVolume(videoRef.current.volume); // preserve current
      videoRef.current.volume = 0;
      setIsMuted(true);
    }
  };

  const toggleFullscreen = () => {
    const playerContainer = document.querySelector('.video-player');
    if (!isFullscreen) {
      playerContainer.requestFullscreen?.() ||
      playerContainer.webkitRequestFullscreen?.() ||
      playerContainer.msRequestFullscreen?.();
    } else {
      document.exitFullscreen?.() ||
      document.webkitExitFullscreen?.() ||
      document.msExitFullscreen?.();
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(
        Boolean(document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement)
      );
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('msfullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('msfullscreenchange', handleFullscreenChange);
      clearTimeout(controlsTimerRef.current);
    };
  }, []);

  useEffect(() => {
    setViewIncremented(false); // reset when video changes
  }, [video?._id]);

  const handlePlay = async () => {
    setIsPlaying(true);
    if (!viewIncremented && video?._id) {
      try {
        await VideoService.incrementVideoViews(video._id);
        setViewIncremented(true);
        
        // Dispatch to Redux to add to history
      if (isLoggedIn) {
        dispatch(addToWatchHistory(video._id));
      }

      } catch (err) {
        // Optionally handle error
      }
    }
  };

  const showControlsTemporarily = () => {
    setShowControls(true);
    clearTimeout(controlsTimerRef.current);
    controlsTimerRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

 
  return (
    <ErrorBoundary>
      <div className="video-player w-full relative overflow-hidden bg-black">
        <div
          className="relative w-full aspect-video cursor-pointer"
          onMouseMove={showControlsTemporarily}
          onClick={togglePlay}
        >
          <video
            ref={videoRef}
            className="w-full h-full object-contain"
            src={video?.videoUrl}
            poster={video?.thumbnail}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleMetadataLoaded}
            onPlay={handlePlay}
            onPause={() => setIsPlaying(false)}
            onClick={(e) => e.stopPropagation()}
            autoPlay
          />
          {/* Video Controls */}
          <div
            className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full h-1 bg-gray-600 rounded-full mb-4 cursor-pointer" onClick={handleSeek}>
              <div className="h-full bg-red-600 rounded-full relative" ref={progressRef}></div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button onClick={togglePlay} className="text-white hover:text-gray-300">
                  {isPlaying ? <PauseIcon className="w-6 h-6" /> : <PlayIcon className="w-6 h-6" />}
                </button>
                <div className="flex items-center">
                  <button onClick={toggleMute} className="text-white hover:text-gray-300 mr-2">
                    {isMuted ? <MuteIcon className="w-6 h-6" /> : <VolumeIcon className="w-6 h-6" />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    className="w-20 accent-red-600"
                    ref={volumeRef}
                  />
                </div>
                <span className="text-white text-sm">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>
              <button onClick={toggleFullscreen} className="text-white hover:text-gray-300">
                <FullscreenIcon className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Video Info */}
        <div className="mt-4 px-4">
          <h1 className="text-xl font-bold mb-2">{video?.title}</h1>
          <div className="flex flex-wrap justify-between items-center mb-4">
            <div className="text-gray-600 text-sm">
              {formatViewCount(video?.views || 0)} views • {video?.createdAt ? formatDistanceToNow(new Date(video.createdAt), { addSuffix: true }) : 'recently'}
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
};

export default VideoPlayer;
