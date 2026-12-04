
import api from "./api.js";

const AuthService = {
  register: async (userData) => {
    return await api.post("/users/register", userData);
  },

  login: async (credentials) => {
    return await api.post("/users/login", credentials);
  },

  logout: async () => {
    return await api.post("/users/logout");
  },

  getCurrentUser: async () => {
    return await api.get("/users/current-user");
  },

  updateProfile: async (userData) => {
    return await api.patch("/users/update-profile", userData);
  },

  changePassword: async (passwordData) => {
    return await api.post("/users/change-password", passwordData);
  },

  requestPasswordReset: async (email) => {
    return await api.post("/users/forgot-password", { email });
  },

  resetPassword: async (token, newPassword) => {
    return await api.post("/users/reset-password", {
      token,
      newPassword,
    });
  },

  updateAvatar: async (formData) => {
    return await api.patch("/users/avatar", formData);
  },

  updateCoverImage: async (formData) => {
    return await api.patch("/users/cover-image", formData);
  },
};

export default AuthService;
