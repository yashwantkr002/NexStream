import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarOpen: false,
    darkMode: localStorage.getItem('darkMode') === 'true',
    uploadModalOpen: false,
    createPlaylistModalOpen: false,
    notifications: [],
    searchQuery: '',
    isSearching: false,
    mobileMenuOpen: false,
  },
  reducers: {
    toggleSidebar: (state,action) => {      
      state.sidebarOpen = !state.sidebarOpen;

    },
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
      localStorage.setItem('darkMode', state.darkMode);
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
      state.notifications.push({
        id: Date.now(),
        message: action.payload.message,
        type: action.payload.type || 'info',
        duration: action.payload.duration || 3000,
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