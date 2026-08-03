import { createSlice } from '@reduxjs/toolkit';

// सुरक्षित रूप से डिफ़ॉल्ट थीम चेक करें (2026 एनवायरनमेंट कंपैटिबल)
const getInitialTheme = () => {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme;
  
  // अगर लोकलस्टोरेज खाली है, तो सिस्टम प्रेफरेंस चेक करें
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  return systemPrefersDark ? 'dark' : 'light';
};

const initialState = {
  sidebarOpen: false,
  theme: getInitialTheme(), // 'darkMode: boolean' से बदलकर 'theme: string' किया ताकि App.jsx से सिंक रहे
  uploadModalOpen: false,
  createPlaylistModalOpen: false,
  notifications: [],
  searchQuery: '',
  isSearching: false,
  mobileMenuOpen: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {      
      state.sidebarOpen = !state.sidebarOpen;
    },
    
    toggleDarkMode: (state) => {
      // 'dark' और 'light' के बीच स्टेट टॉगल करें
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('theme', state.theme);
    },
    
    openUploadModal: (state) => {
      state.uploadModalOpen = true;
    },
    closeUploadModal: (state) => {
      state.uploadModalOpen = false;
    },
    
    openCreatePlaylistModal: (state) => {
      state.createPlaylistModalOpen = true;
    },
    closeCreatePlaylistModal: (state) => {
      state.createPlaylistModalOpen = false;
    },
    
    addNotification: (state, action) => {
      // ⚡ मेमोरी लीक प्रोटेक्शन: अगर एरे में 5 से ज़्यादा नोटिफिकेशन्स हैं, तो सबसे पुराना हटा दें
      if (state.notifications.length >= 5) {
        state.notifications.shift();
      }

      state.notifications.push({
        id: crypto.randomUUID ? crypto.randomUUID() : Date.now(), // Modern unique identifier node standard
        message: action.payload.message || "Operation executed",
        type: action.payload.type || 'info', // 'success' | 'error' | 'info' | 'warning'
        duration: action.payload.duration || 4000,
      });
    },
    
    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter(
        (notification) => notification.id !== action.payload
      );
    },
    
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    
    setIsSearching: (state, action) => {
      state.isSearching = action.payload;
    },
    
    toggleMobileMenu: (state) => {
      state.mobileMenuOpen = !state.mobileMenuOpen;
    },
    
    closeMobileMenu: (state) => {
      state.mobileMenuOpen = false;
    },
  },
});

export const {
  toggleSidebar,
  toggleDarkMode,
  openUploadModal,
  closeUploadModal,
  openCreatePlaylistModal,
  closeCreatePlaylistModal,
  addNotification,
  removeNotification,
  setSearchQuery,
  setIsSearching,
  toggleMobileMenu,
  closeMobileMenu,
} = uiSlice.actions;

export default uiSlice.reducer;