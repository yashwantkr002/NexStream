import api from "./api.js";

const AuthService = {
  // Register a new user with media data
  register: async (userData) => {
    // Content-Type मैन्युअल रूप से सेट नहीं करना है, Axios FormData को खुद हैंडल करेगा
    return await api.post("/users/register", userData);
  },

  // Login user
  login: async (credentials) => {
    const user = await api.post("/users/login", credentials);
    console.log("Login response from AuthService:", user); // लॉगिंग के लिए जोड़ा गया
    return user;
  },

  // Logout user
  logout: async () => {
    return await api.post("/users/logout");
  },

  // Get current user data
  getCurrentUser: async () => {
    return await api.get("/users/current-user");
  },

  // Update user profile metadata
  updateProfile: async (userData) => {
    return await api.patch("/users/update-profile", userData);
  },

  // Change password profile node
  changePassword: async (passwordData) => {
    return await api.post("/users/change-password", passwordData);
  },

  // Request password reset link
  requestPasswordReset: async (email) => {
    return await api.post("/users/forgot-password", { email });
  },

  // Reset password via explicit email crypt token
  resetPassword: async (token, newPassword) => {
    return await api.post("/users/reset-password", { token, newPassword });
  },

  // Single entity avatars patch
  updateAvatar: async (formData) => {
    // लोकलस्टोरेज म्यूटेशन को यहाँ से पूरी तरह हटा दिया गया है
    return await api.patch("/users/avatar", formData);
  },

  // Channel cover image patch
  updateCoverImage: async (formData) => {
    return await api.patch("/users/cover-image", formData);
  }
};

export default AuthService;