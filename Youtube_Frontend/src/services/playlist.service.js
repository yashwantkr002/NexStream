import api from './api';

const PlaylistService = {
  getUserPlaylists: async () => {
    try {
      const response = await api.get('/playlists');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  

  
  createPlaylist: async (playlistData) => {
    try {
      const response = await api.post('/playlists', playlistData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  
  updatePlaylist: async (playlistId, name) => {
    try {
      const response = await api.put(`/playlists/${playlistId}`, { name });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  
  deletePlaylist: async (playlistId) => {
    try {
      const response = await api.delete(`/playlists/${playlistId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  
  addVideoToPlaylist: async (playlistId, videoId) => {
    try {
      const response = await api.post(`/playlists/${playlistId}/add/${videoId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  
  removeVideoFromPlaylist: async (playlistId, videoId) => {
    try {
      const response = await api.delete(`/playlists/${playlistId}/remove/${videoId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  

};

export default PlaylistService;