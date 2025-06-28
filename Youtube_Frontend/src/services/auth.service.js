import api from "./api.js";

const AuthService = {
  // Register a new user
  register: async (userData) => {
    try {
      // For FormData, don't set Content-Type header as it will be set automatically with boundary
      const config = {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      };

      const response = await api.post("/users/register", userData, config);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Login user
  login: async (credentials) => {
    try {
      const response = await api.post("/users/login", credentials);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Logout user
  logout: async () => {
    try {
      const response = await api.post("/users/logout");
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Get current user data
  getCurrentUser: async () => {
    try {
      const response = await api.get("/users/current-user");
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Update user profile
  updateProfile: async (userData) => {
    try {
      const response = await api.patch("/users/update-profile", userData);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Change password
  changePassword: async (passwordData) => {
    try {
      const response = await api.post("/users/change-password", passwordData);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Request password reset
  requestPasswordReset: async (email) => {
    try {
      const response = await api.post("/users/forgot-password", { email });
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Reset password with token
  resetPassword: async (token, newPassword) => {
    try {
      const response = await api.post("/users/reset-password", {
        token,
        newPassword,
      });
      return response;
    } catch (error) {
      throw error.response?.data|| error;
    }
  },

  // Fetch current user
  fetchCurrentUser: async () => {
    try {
      const response = await api.get("/users/current-user");
      return response.data.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Update avatar
  updateAvatar: async (formData) => {
    try {
      const response = await api.patch("/users/avatar", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      // Update stored user data
      const currentUser = await AuthService.getCurrentUser();
      const updatedUser = { ...currentUser, avatar: response.data.data.avatar };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Update cover image
  updateCoverImage: async (formData) => {
    try {
      const response = await api.patch("/users/cover-image", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      // Update stored user data
      const currentUser = await AuthService.getCurrentUser();
      const updatedUser = {
        ...currentUser,
        coverImage: response.data.data.coverImage,
      };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Forgot password (send reset link)
  forgotPassword: async ({ email }) => {
    try {
      const response = await api.post("/users/forgot-password", { email });
      return response;
    } catch (error) {
      throw error.response?.data|| error;
    }
  },
  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem("accessToken");
  },
};

export default AuthService;
