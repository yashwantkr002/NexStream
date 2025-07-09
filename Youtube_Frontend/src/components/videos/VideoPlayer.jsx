import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addToWatchHistory } from '../../store/slices/videoSlice';
import { formatDistanceToNow } from 'date-fns';
import VideoService from '../../services/video.service';
import { VideoProgressService } from '../../services/videoProgress.service';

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

const SAVE_INTERVAL = 5; // seconds

const VideoPlayer = ({ video }) => {
  const dispatch = useDispatch();
  const { isLoggedIn } = useSelector(state => state.auth);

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
  const [viewIncremented, setViewIncremented] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState(0);

  // Helpers
  const formatTime = (time) => {
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60).toString().padStart(2, '0');
    return `${min}:${sec}`;
  };

  const formatViewCount = (count) => {
    if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
    if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
    return count;
  };

  // Handlers
  const togglePlay = () => {
    if (!videoRef.current) return;
    isPlaying ? videoRef.current.pause() : videoRef.current.play();
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    if (isMuted) {
      videoRef.current.volume = volume;
      setIsMuted(false);
    } else {
      setVolume(videoRef.current.volume);
      videoRef.current.volume = 0;
      setIsMuted(true);
    }
  };

  const toggleFullscreen = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (!isFullscreen) {
      if (videoEl.requestFullscreen) videoEl.requestFullscreen();
      else if (videoEl.webkitEnterFullscreen) videoEl.webkitEnterFullscreen(); // iOS Safari
      else if (videoEl.webkitRequestFullscreen) videoEl.webkitRequestFullscreen();
      else if (videoEl.msRequestFullscreen) videoEl.msRequestFullscreen();
    } else {
      document.exitFullscreen?.() ||
        document.webkitExitFullscreen?.() ||
        document.msExitFullscreen?.();
    }

    if (videoEl.paused) {
      videoEl.play();
      setIsPlaying(true);
    }
  };

  const handleTimeUpdate = () => {
    const current = videoRef.current?.currentTime || 0;
    const total = videoRef.current?.duration || 1;
    setCurrentTime(current);
    if (progressRef.current) {
      progressRef.current.style.width = `${(current / total) * 100}%`;
    }
  };

  const handleSeek = (e) => {
    const bounds = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - bounds.left;
    const percent = clickX / bounds.width;
    if (videoRef.current) {
      videoRef.current.currentTime = percent * videoRef.current.duration;
    }
  };

  const handleVolumeChange = (e) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    if (videoRef.current) {
      videoRef.current.volume = newVol;
      setIsMuted(newVol === 0);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) setDuration(videoRef.current.duration);
  };

  const handlePlay = async () => {
    setIsPlaying(true);
    if (!viewIncremented && video?._id) {
      try {
        await VideoService.incrementVideoViews(video._id);
        setViewIncremented(true);
        if (isLoggedIn) dispatch(addToWatchHistory(video._id));
      } catch (err) {}
    }
  };

  const showControlsTemporarily = () => {
    setShowControls(true);
    clearTimeout(controlsTimerRef.current);
    controlsTimerRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  // Effects
  useEffect(() => {
    const fullscreenHandler = () => {
      setIsFullscreen(
        Boolean(
          document.fullscreenElement ||
          document.webkitFullscreenElement ||
          document.msFullscreenElement
        )
      );
    };

    document.addEventListener('fullscreenchange', fullscreenHandler);
    document.addEventListener('webkitfullscreenchange', fullscreenHandler);
    document.addEventListener('msfullscreenchange', fullscreenHandler);

    return () => {
      document.removeEventListener('fullscreenchange', fullscreenHandler);
      document.removeEventListener('webkitfullscreenchange', fullscreenHandler);
      document.removeEventListener('msfullscreenchange', fullscreenHandler);
      clearTimeout(controlsTimerRef.current);
    };
  }, []);

  useEffect(() => {
    setViewIncremented(false);
  }, [video?._id]);

  // Fetch and seek to last progress
  useEffect(() => {
    let ignore = false;
    async function fetchProgress() {
      if (video?._id && isLoggedIn && videoRef.current) {
        try {
          const res = await VideoProgressService.getProgress(video._id);
          const progress = res.data?.data?.progress;
          if (progress && !ignore) {
            videoRef.current.currentTime = progress;
            setCurrentTime(progress);
          }
        } catch {}
      }
    }
    fetchProgress();
    return () => { ignore = true; };
  }, [video?._id, isLoggedIn]);

  // Save progress periodically
  useEffect(() => {
    if (!isLoggedIn || !video?._id) return;
    const interval = setInterval(() => {
      if (videoRef.current && Math.abs(videoRef.current.currentTime - lastSavedTime) >= SAVE_INTERVAL) {
        VideoProgressService.saveProgress(
          video._id,
          Math.floor(videoRef.current.currentTime),
          Math.floor(videoRef.current.duration || 0)
        );
        setLastSavedTime(videoRef.current.currentTime);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [isLoggedIn, video?._id, lastSavedTime]);

  // Save on pause or exit
  useEffect(() => {
    const saveOnPauseOrUnload = () => {
      if (isLoggedIn && video?._id && videoRef.current) {
        VideoProgressService.saveProgress(
          video._id,
          Math.floor(videoRef.current.currentTime),
          Math.floor(videoRef.current.duration || 0)
        );
      }
    };
    window.addEventListener('beforeunload', saveOnPauseOrUnload);
    if (videoRef.current) {
      videoRef.current.addEventListener('pause', saveOnPauseOrUnload);
    }
    return () => {
      window.removeEventListener('beforeunload', saveOnPauseOrUnload);
      if (videoRef.current) {
        videoRef.current.removeEventListener('pause', saveOnPauseOrUnload);
      }
    };
  }, [isLoggedIn, video?._id]);

  // JSX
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
            autoPlay
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onPlay={handlePlay}
            onPause={() => setIsPlaying(false)}
            onClick={(e) => e.stopPropagation()}
          />

          {/* Controls */}
          <div
            className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full h-1 bg-gray-600 rounded-full mb-4 cursor-pointer" onClick={handleSeek}>
              <div className="h-full bg-red-600 rounded-full" ref={progressRef}></div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button onClick={togglePlay} className="text-white">
                  {isPlaying ? <PauseIcon className="w-6 h-6" /> : <PlayIcon className="w-6 h-6" />}
                </button>
                <button onClick={toggleMute} className="text-white">
                  {isMuted ? <MuteIcon className="w-6 h-6" /> : <VolumeIcon className="w-6 h-6" />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  ref={volumeRef}
                  className="w-20 accent-red-600"
                />
                <span className="text-white text-sm">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>
              <button onClick={toggleFullscreen} className="text-white">
                <FullscreenIcon className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Video Info */}
        <div className="mt-4 px-4">
          <h1 className="text-xl font-bold mb-2">{video?.title}</h1>
          <div className="text-gray-600 text-sm">
            {formatViewCount(video?.views || 0)} views •{" "}
            {video?.createdAt ? formatDistanceToNow(new Date(video.createdAt), { addSuffix: true }) : "recently"}
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
};

export default VideoPlayer;
