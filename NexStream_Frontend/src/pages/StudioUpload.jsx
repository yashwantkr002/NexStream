import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { publishNewVideo } from "../store/slices/videoSlice";
import { addNotification } from "../store/slices/uiSlice";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { ROUTES } from "../constants/routes";

const StudioUpload = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isLoggedIn } = useSelector((state) => state.auth);
  const { isLoading } = useSelector((state) => state.videos);

  const videoInputRef = useRef(null);
  const thumbnailInputRef = useRef(null);

  // ================= STATE ENGINE =================
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "tech",
  });

  const [files, setFiles] = useState({
    video: null,
    thumbnail: null,
  });

  const [previews, setPreviews] = useState({
    videoName: "",
    thumbnailUrl: "",
  });

  const [formErrors, setFormErrors] = useState({});

  // Auth Guard
  useEffect(() => {
    if (!isLoggedIn) {
      navigate(ROUTES.LOGIN, { state: { from: ROUTES.STUDIO_DASHBOARD } });
    }
  }, [isLoggedIn, navigate]);

  // ================= HANDLERS =================
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("video/")) {
        setFormErrors((prev) => ({ ...prev, video: "Invalid transmission asset type. Must be a video file." }));
        return;
      }
      setFiles((prev) => ({ ...prev, video: file }));
      setPreviews((prev) => ({ ...prev, videoName: file.name }));
      setFormErrors((prev) => ({ ...prev, video: "" }));
    }
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setFormErrors((prev) => ({ ...prev, thumbnail: "Invalid media node type. Must be an image asset." }));
        return;
      }
      setFiles((prev) => ({ ...prev, thumbnail: file }));
      setPreviews((prev) => ({ ...prev, thumbnailUrl: URL.createObjectURL(file) }));
      setFormErrors((prev) => ({ ...prev, thumbnail: "" }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.title.trim()) errors.title = "Pipeline identity title is required.";
    if (!files.video) errors.video = "Raw video stream chunk file is required.";
    if (!files.thumbnail) errors.thumbnail = "Thumbnail catalog image asset is required.";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    // ⚡ आर्किटेक्चरल स्टैंडर्ड: एक्सप्रेस मल्टर के लिए FormData ऑब्जेक्ट तैयार किया
    const uploadPayload = new FormData();
    uploadPayload.append("title", formData.title);
    uploadPayload.append("description", formData.description);
    uploadPayload.append("category", formData.category);
    uploadPayload.append("videoFile", files.video); // बैकएंड स्कीमा की फ़ील्ड का नाम
    uploadPayload.append("thumbnail", files.thumbnail); // बैकएंड स्कीमा की फ़ील्ड का नाम

    try {
      // Redux Thunk Action Dispatcher Pipeline
      const resultAction = await dispatch(publishNewVideo(uploadPayload));
      
      if (publishNewVideo.fulfilled.match(resultAction)) {
        dispatch(addNotification({ message: "Media payload deployment success! Stream is now live.", type: "success" }));
        navigate(ROUTES.STUDIO_VIDEOS);
      } else {
        setFormErrors((prev) => ({ ...prev, general: resultAction.payload || "Ingestion pipeline aborted." }));
      }
    } catch (err) {
      setFormErrors((prev) => ({ ...prev, general: "Network connection node exception during asset transmission." }));
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6 transition-colors duration-200 animate-fadeIn">
      
      {/* Header Matrix */}
      <div className="mb-8 border-b border-gray-150 dark:border-gray-800 pb-5">
        <h1 className="text-2xl md:text-3xl font-black tracking-tight text-gray-900 dark:text-white">
          Deploy <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-purple-400">Stream Pipeline</span>
        </h1>
        <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mt-1">
          Ingest raw video assets into the distributed NexStream cluster network
        </p>
      </div>

      {formErrors.general && (
        <div className="mb-6 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900 text-red-600 dark:text-red-400 p-4 rounded-2xl text-sm font-bold text-center">
          ⚠️ Ingestion Exception: {formErrors.general}
        </div>
      )}

      <form onSubmit={handleFormSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 xl:gap-8">
        
        {/* ================= LEFT COLUMN: UPLOAD METRICS & DRAG-ZONES ================= */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* VIDEO DROPAWAY TARGET ZONE */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-5 rounded-2xl shadow-sm">
            <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-3">
              Stream Source File
            </label>
            
            <div 
              onClick={() => videoInputRef.current.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                files.video 
                  ? "border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/10" 
                  : "border-gray-200 dark:border-gray-800 hover:border-indigo-500 bg-gray-50 dark:bg-gray-850"
              }`}
            >
              <div className={`mx-auto w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${files.video ? 'text-indigo-600 bg-indigo-100 dark:bg-indigo-950/50 dark:text-indigo-400' : 'text-gray-400 bg-gray-100 dark:bg-gray-800'}`}>
                📡
              </div>
              <p className="text-xs font-bold text-gray-700 dark:text-gray-300 truncate">
                {files.video ? previews.videoName : "Select Raw Video File"}
              </p>
              <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1 font-medium">
                MP4, MKV or WebM chunk matrices
              </p>
            </div>
            <input type="file" ref={videoInputRef} hidden accept="video/*" onChange={handleVideoChange} />
            {formErrors.video && <p className="text-[11px] font-bold text-red-500 mt-2 pl-1">⚠️ {formErrors.video}</p>}
          </div>

          {/* THUMBNAIL PLACEMENT NODES */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-5 rounded-2xl shadow-sm">
            <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-3">
              Catalog Poster Node
            </label>
            
            <div 
              onClick={() => thumbnailInputRef.current.click()}
              className={`border-2 border-dashed rounded-xl p-2 text-center cursor-pointer transition-all aspect-video flex items-center justify-center overflow-hidden ${
                files.thumbnail 
                  ? "border-indigo-500 bg-transparent" 
                  : "border-gray-200 dark:border-gray-800 hover:border-indigo-500 bg-gray-50 dark:bg-gray-850"
              }`}
            >
              {files.thumbnail ? (
                <img src={previews.thumbnailUrl} alt="Thumbnail preview" className="w-full h-full object-cover rounded-lg" />
              ) : (
                <div className="text-gray-400 flex flex-col items-center gap-1">
                  <span className="text-lg">🖼️</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider">Poster Image</span>
                </div>
              )}
            </div>
            <input type="file" ref={thumbnailInputRef} hidden accept="image/*" onChange={handleThumbnailChange} />
            {formErrors.thumbnail && <p className="text-[11px] font-bold text-red-500 mt-2 pl-1">⚠️ {formErrors.thumbnail}</p>}
          </div>

        </div>

        {/* ================= RIGHT COLUMN: DATA METRICS FIELDS FORM ================= */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-2xl shadow-sm space-y-6">
          
          {/* TITLE INPUT METRICS */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block">
              Pipeline Metadata Title
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Catchy asset index identity node name..."
              className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-850 text-gray-900 dark:text-white border rounded-xl text-sm focus:outline-none focus:ring-2 focus:bg-white dark:focus:bg-gray-900 transition-all ${
                formErrors.title ? "border-red-500 focus:ring-red-500/30" : "border-gray-200 dark:border-gray-800 focus:ring-indigo-500/30 focus:border-indigo-500"
              }`}
            />
            {formErrors.title && <p className="text-[11px] font-bold text-red-500 pl-1">⚠️ {formErrors.title}</p>}
          </div>

          {/* DESCRIPTION TEXTAREA METRICS */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block">
              Stream Logs Context Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows="5"
              placeholder="Provide a detailed telemetry log overview regarding this transmission stream..."
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-850 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 focus:bg-white dark:focus:bg-gray-900 transition-all resize-none"
            />
          </div>

          {/* CATEGORY MATRIX DROP CONTROL */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block">
              Indexing Cluster Category
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-850 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 focus:bg-white dark:focus:bg-gray-900 transition-all cursor-pointer font-medium"
            >
              <option value="tech">Technology</option>
              <option value="gaming">Gaming</option>
              <option value="music">Music</option>
              <option value="education">Education</option>
              <option value="entertainment">Entertainment</option>
              <option value="news">News & Media</option>
            </select>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800 pt-5 flex items-center justify-end gap-3">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => navigate(ROUTES.STUDIO_DASHBOARD)}
              className="px-5 py-2.5 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider bg-gray-50 dark:bg-gray-850 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
            >
              Abort Matrix
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-indigo-600/10 active:scale-[0.99] disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed transition-all flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span>Transmitting Chunks...</span>
                </>
              ) : (
                <>
                  <span>Deploy Stream Live</span>
                </>
              )}
            </button>
          </div>

        </div>

      </form>
    </div>
  );
};

export default StudioUpload;