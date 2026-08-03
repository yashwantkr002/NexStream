import React, { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addToWatchHistory } from "../../store/slices/videoSlice";
import VideoService from "../../services/video.service";
import { VideoProgressService } from "../../services/index.js";

// Icons Components (Imported context)
import { PlayIcon } from "../icons";
import PauseIcon from "../icons/PauseIcon";
import VolumeIcon from "../icons/VolumeIcon";
import MuteIcon from "../icons/MuteIcon";
import FullscreenIcon from "../icons/FullscreenIcon";

const SAVE_INTERVAL = 5;

const VideoPlayer = ({ video }) => {
  const dispatch = useDispatch();
  const { isLoggedIn } = useSelector((state) => state.auth);

  const videoRef = useRef(null);
  const controlsTimer = useRef(null);
  const containerRef = useRef(null);

  // ================= STATE ENGINE =================
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showTimeInput, setShowTimeInput] = useState(false);
  const [timeInput, setTimeInput] = useState("");
  const [viewIncremented, setViewIncremented] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState(0);

  const formatTime = (t) => {
    if (isNaN(t)) return "00:00";
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    const s = Math.floor(t % 60);
    return h > 0
      ? `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
      : `${m}:${s.toString().padStart(2, "0")}`;
  };

  // ================= ACTION CONTROLS =================
  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    v.paused ? v.play().catch(() => {}) : v.pause();
  };

  const skip = (sec) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = Math.min(duration, Math.max(0, videoRef.current.currentTime + sec));
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setIsMuted(v.muted);
  };

  const changeVolume = (e) => {
    const val = parseFloat(e.target.value);
    if (!videoRef.current) return;
    videoRef.current.volume = val;
    videoRef.current.muted = val === 0;
    setVolume(val);
    setIsMuted(val === 0);
  };

  const changeSpeed = (speed) => {
    if (!videoRef.current) return;
    videoRef.current.playbackRate = speed;
    setPlaybackRate(speed);
    setShowSpeedMenu(false);
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) el.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  };

  const togglePiP = async () => {
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else if (videoRef.current) await videoRef.current.requestPictureInPicture();
    } catch (err) {
      console.warn("PiP mode interaction exception:", err.message);
    }
  };

  const seek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    if (videoRef.current) videoRef.current.currentTime = percent * duration;
  };

  // ================= LIFECYCLE EVENTS (FIXED MEMORY LEAKS) =================
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const onTime = () => setCurrentTime(v.currentTime);
    const onLoad = () => setDuration(v.duration);
    
    const onPlay = async () => {
      setIsPlaying(true);
      if (!viewIncremented && video?._id) {
        setViewIncremented(true);
        try {
          await VideoService.incrementVideoViews(video._id);
          if (isLoggedIn) dispatch(addToWatchHistory(video._id));
        } catch (err) {
          console.error("Watch tracking initialization error:", err.message);
        }
      }
    };
    
    const onPause = () => setIsPlaying(false);

    v.addEventListener("timeupdate", onTime);
    v.addEventListener("loadedmetadata", onLoad);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);

    // ⚡ Reset variables on video node mutation
    setViewIncremented(false);

    return () => {
      // ⚡ मेमोरी लीक्स हटाने के लिए सभी इवेंट्स को पूरी तरह अनबाउंड किया
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("loadedmetadata", onLoad);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
    };
  }, [video?._id, isLoggedIn, dispatch]);

  // ================= KEYBOARD CONTROL HANDLERS (BUGS FIXED) =================
  useEffect(() => {
    const handleKey = (e) => {
      const container = containerRef.current;
      // ⚡ केवल तभी ट्रिगर करें जब फोकस वास्तव में प्लेयर के ऊपर हो, सर्च बार में नहीं!
      if (!container || document.activeElement !== container) return;
      if (e.target.tagName === "INPUT") return;

      const v = videoRef.current;
      if (!v) return;

      switch (e.key.toLowerCase()) {
        case " ":
          e.preventDefault();
          togglePlay();
          break;
        case "f":
          e.preventDefault();
          toggleFullscreen();
          break;
        case "m":
          e.preventDefault();
          toggleMute();
          break;
        case "p":
          e.preventDefault();
          togglePiP();
          break;
        case "arrowleft":
          e.preventDefault();
          skip(-10);
          break;
        case "arrowright":
          e.preventDefault();
          skip(10);
          break;
        case "arrowup":
          e.preventDefault();
          v.volume = Math.min(1, v.volume + 0.1);
          setVolume(v.volume);
          break;
        case "arrowdown":
          e.preventDefault();
          v.volume = Math.max(0, v.volume - 0.1);
          setVolume(v.volume);
          break;
        case "?":
          setShowShortcuts(true);
          break;
        default:
          if (e.key >= "0" && e.key <= "9") {
            const percent = parseInt(e.key) * 10;
            v.currentTime = (percent / 100) * duration;
          }
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [duration]);

  // ================= CONTROLS TIMER DISMISSAL =================
  const showControlsTemp = () => {
    setShowControls(true);
    clearTimeout(controlsTimer.current);
    controlsTimer.current = setTimeout(() => {
      if (isPlaying && !showSpeedMenu && !showTimeInput) setShowControls(false);
    }, 3000);
  };

  // ================= AUTO SAVE TIME TIMELINE LOGGING =================
  useEffect(() => {
    if (!isLoggedIn || !video?._id) return;

    const interval = setInterval(() => {
      if (videoRef.current && Math.abs(videoRef.current.currentTime - lastSavedTime) >= SAVE_INTERVAL) {
        VideoProgressService.saveProgress(
          video._id,
          Math.floor(videoRef.current.currentTime),
          Math.floor(videoRef.current.duration || 0)
        ).catch(() => {});
        setLastSavedTime(videoRef.current.currentTime);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [lastSavedTime, video?._id, isLoggedIn]);

  const handleJump = () => {
    const parts = timeInput.split(":").map(Number);
    let sec = 0;
    if (parts.length === 2) sec = parts[0] * 60 + parts[1];
    if (parts.length === 3) sec = parts[0] * 3600 + parts[1] * 60 + parts[2];

    if (videoRef.current && !isNaN(sec)) videoRef.current.currentTime = Math.min(duration, sec);
    setShowTimeInput(false);
    setTimeInput("");
  };

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden outline-none focus:ring-2 focus:ring-indigo-500/50 group"
      onMouseMove={showControlsTemp}
      onMouseLeave={() => isPlaying && setShowControls(false)}
      onClick={(e) => {
        if (e.target.tagName !== "BUTTON" && e.target.tagName !== "INPUT") {
          togglePlay();
          containerRef.current?.focus();
        }
      }}
    >
      <video
        ref={videoRef}
        src={video?.videoUrl}
        poster={video?.thumbnail}
        className="w-full h-full object-contain cursor-pointer"
        autoPlay
      />

      {/* OVERLAY CONTROLS MATRIX LAYER (Fluid Gradient Fade) */}
      <div
        className={`absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 flex flex-col justify-end p-4 transition-opacity duration-300 pointer-events-auto ${
          showControls ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ⚡ रिब्रांडेड टाइमलाइन प्रोग्रेस बार: साइबर इंडिगो नियन ट्रैक */}
        <div className="w-full group/track py-2 cursor-pointer" onClick={seek}>
          <div className="h-1 group-hover/track:h-1.5 bg-white/20 rounded-full transition-all w-full relative">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full shadow-[0_0_8px_rgba(99,102,241,0.8)] relative"
              style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full scale-0 group-hover/track:scale-100 transition-transform shadow-md" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-2 text-white px-1">
          <div className="flex gap-4 items-center">
            <button onClick={togglePlay} className="hover:text-indigo-400 transition-colors p-1" aria-label="Play/Pause">
              {isPlaying ? <PauseIcon className="w-5 h-5" /> : <PlayIcon className="w-5 h-5" />}
            </button>

            <div className="flex items-center gap-2 text-sm text-white/80">
              <button onClick={() => skip(-10)} className="hover:text-indigo-400 font-medium text-xs tracking-wider transition-colors">10s ↺</button>
              <button onClick={() => skip(10)} className="hover:text-indigo-400 font-medium text-xs tracking-wider transition-colors">↻ 10s</button>
            </div>

            <div className="flex items-center gap-2 group/volume">
              <button onClick={toggleMute} className="hover:text-indigo-400 transition-colors p-1" aria-label="Mute/Unmute">
                {isMuted ? <MuteIcon className="w-5 h-5" /> : <VolumeIcon className="w-5 h-5" />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={isMuted ? 0 : volume}
                onChange={changeVolume}
                className="w-0 group-hover/volume:w-16 h-1 bg-white/30 rounded-full appearance-none cursor-pointer transition-all duration-300 accent-indigo-500"
              />
            </div>

            <div className="text-xs md:text-sm font-semibold tracking-wide text-gray-300">
              {!showTimeInput ? (
                <span onClick={() => setShowTimeInput(true)} className="cursor-pointer hover:text-white transition-colors">
                  {formatTime(currentTime)} <span className="text-white/40">/</span> {formatTime(duration)}
                </span>
              ) : (
                <div className="flex items-center gap-1.5 animate-fadeIn">
                  <input
                    value={timeInput}
                    placeholder="02:30"
                    autoFocus
                    onKeyDown={(e) => e.key === "Enter" && handleJump()}
                    onChange={(e) => setTimeInput(e.target.value)}
                    className="w-16 bg-gray-900/90 border border-gray-700 text-white rounded-md px-1.5 py-0.5 text-xs text-center focus:outline-none focus:border-indigo-500"
                  />
                  <button onClick={handleJump} className="bg-indigo-600 hover:bg-indigo-500 px-2 py-0.5 rounded text-xs font-bold transition-colors">Go</button>
                  <button onClick={() => setShowTimeInput(false)} className="text-white/40 hover:text-white text-xs pl-1">✕</button>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-4 items-center">
            {/* PLAYBACK SPEED MODAL GLASS CONTROL */}
            <div className="relative">
              <button 
                onClick={() => setShowSpeedMenu(!showSpeedMenu)} 
                className="text-xs md:text-sm font-bold tracking-wider hover:text-indigo-400 px-2 py-1 rounded-lg border border-white/10 bg-white/5 transition-all"
              >
                {playbackRate}x
              </button>

              {showSpeedMenu && (
                <div className="absolute bottom-12 right-0 bg-gray-950/95 backdrop-blur-md border border-gray-800 rounded-xl p-1 shadow-2xl min-w-[70px] space-y-0.5 animate-scaleIn">
                  {[0.5, 1, 1.5, 2].map((s) => (
                    <button
                      key={s}
                      onClick={() => changeSpeed(s)}
                      className={`w-full text-center py-1.5 rounded-lg text-xs font-semibold transition-colors block ${
                        playbackRate === s ? "bg-indigo-600 text-white" : "text-gray-400 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button onClick={togglePiP} className="text-lg hover:scale-110 transition-transform p-1" title="Picture-in-Picture">🖼️</button>
            
            <button onClick={toggleFullscreen} className="hover:text-indigo-400 transition-colors p-1" aria-label="Fullscreen">
              <FullscreenIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* KEYBOARD SHORTCUT DETAILS CONTEXT FRAME */}
      {showShortcuts && (
        <div className="absolute inset-0 bg-gray-950/90 backdrop-blur-md flex items-center justify-center text-white z-50 animate-fadeIn">
          <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl max-w-sm w-full shadow-2xl mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-black text-lg tracking-tight bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">Keyboard Shortcuts</h3>
              <button onClick={() => setShowShortcuts(false)} className="text-gray-400 hover:text-white text-sm">✕</button>
            </div>
            <div className="space-y-2 text-sm font-medium text-gray-300">
              <div className="flex justify-between border-b border-gray-800/60 pb-1.5"><span>Space</span> <span className="text-indigo-400 font-bold">Play / Pause</span></div>
              <div className="flex justify-between border-b border-gray-800/60 pb-1.5"><span>F Key</span> <span className="text-indigo-400 font-bold">Fullscreen toggle</span></div>
              <div className="flex justify-between border-b border-gray-800/60 pb-1.5"><span>M Key</span> <span className="text-indigo-400 font-bold">Mute toggle</span></div>
              <div className="flex justify-between border-b border-gray-800/60 pb-1.5"><span>P Key</span> <span className="text-indigo-400 font-bold">Picture-in-Picture</span></div>
              <div className="flex justify-between border-b border-gray-800/60 pb-1.5"><span>← / → Arrow</span> <span className="text-indigo-400 font-bold">Skip 10 seconds</span></div>
              <div className="flex justify-between pb-1"><span>0 - 9 Keys</span> <span className="text-indigo-400 font-bold">Seek 0% to 90%</span></div>
            </div>
            <button 
              onClick={() => setShowShortcuts(false)} 
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm py-2 rounded-xl mt-5 transition-colors shadow-lg shadow-indigo-600/20"
            >
              Acknowledge Controls
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;