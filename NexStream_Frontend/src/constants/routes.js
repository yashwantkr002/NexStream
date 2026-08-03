export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  WATCH: '/watch',
  CHANNEL: '/channel',
  SEARCH: '/search',
  TRENDING: '/trending',
  PLAYLIST: '/playlist',
  SUBSCRIPTIONS: '/subscriptions',
  LIBRARY: '/library',
  HISTORY: '/history',
  LIKED_VIDEOS: '/liked-videos',
  STUDIO_DASHBOARD: '/studio/dashboard',
  STUDIO_VIDEOS: '/studio/videos',
  STUDIO_ANALYTICS: '/studio/analytics',
  STUDIO_COMMENTS: '/studio/comments',
  STUDIO_PLAYLISTS: '/studio/playlists',
  STUDIO_UPLOAD: '/studio/upload',
  EDIT_VIDEO: '/edit',
  SETTINGS: '/settings',
  NOT_FOUND: '/404'
};

export const APP_CONFIG = {
  BRAND_NAME: 'NexStream', // 'ViewFlex' से बदलकर 'NexStream' किया
  CURRENT_YEAR: new Date().getFullYear().toString(),
  DEFAULT_AVATAR: '/default-avatar.png', // आपके स्क्रीनशॉट के अनुसार पाथ
  PLACEHOLDER_THUMBNAIL: 'https://via.placeholder.com/480x270?text=No+Thumbnail' // फॉलबैक
};