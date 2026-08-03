import api from './api.js';

const PlaylistService = {
  // Get all playlists of the logged-in user
  getUserPlaylists: async () => {
    return await api.get('/playlists');
  },
  
  // Get a single playlist by ID
  getPlaylistById: async (playlistId) => {
    return await api.get(`/playlists/${playlistId}`);
  },
  
  // Create a new playlist
  createPlaylist: async (playlistData) => {
    return await api.post('/playlists', playlistData);
  },
  
  // Update playlist details (name/description)
  updatePlaylist: async (playlistId, updateData) => {
    return await api.put(`/playlists/${playlistId}`, updateData);
  },
  
  // Delete a playlist
  deletePlaylist: async (playlistId) => {
    return await api.delete(`/playlists/${playlistId}`);
  },
  
  // Add a video to a specific playlist
  addVideoToPlaylist: async (playlistId, videoId) => {
    return await api.post(`/playlists/${playlistId}/add/${videoId}`);
  },
  
  // Remove a video from a specific playlist
  removeVideoFromPlaylist: async (playlistId, videoId) => {
    return await api.delete(`/playlists/${playlistId}/remove/${videoId}`);
  },
};

export default PlaylistService;