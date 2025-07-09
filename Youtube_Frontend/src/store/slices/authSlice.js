import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { AuthService } from "../../services/index.js";

// Check if user data exists in localStorage
const getUserFromStorage = () => {
  try {
    const userData = localStorage.getItem("user");
    const accessToken = localStorage.getItem("accessToken");
    if (userData && accessToken) {
      return {
        user: JSON.parse(userData),
        accessToken,
        isLoggedIn: true,
      };
    }

    return { user: null, accessToken: null, isLoggedIn: false };
  } catch (error) {
    console.error("Error parsing user data from localStorage:", error);
    return { user: null, accessToken: null, isLoggedIn: false };
  }
};

const initialState = {
  ...getUserFromStorage(),
  isLoading: false,
  error: null,
};

// Login thunk
export const login = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await AuthService.login(credentials);
      const { accessToken, user } = response.data.data;
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("user", JSON.stringify(user));
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || error.message || "Login failed"
      );
    }
  }
);

// Register thunk
export const register = createAsyncThunk(
  "auth/register",
  async (userData, { rejectWithValue }) => {
    try {
      // Handle FormData for avatar upload
      const response = await AuthService.register(userData);
      const { accessToken, user } = response.data.data;

      // Save to localStorage
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("user", JSON.stringify(user));

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Registration failed"
      );
    }
  }
);

// Get current user thunk
export const getCurrentUser = createAsyncThunk(
  "auth/getCurrentUser",
  async (_, { getState, rejectWithValue, dispatch }) => {
    const { auth } = getState();
    // Check if accessToken exists
    if (!auth.accessToken) {
      return rejectWithValue("No access token available");
    }
    try {
      const response = await AuthService.getCurrentUser();
      // Update localStorage
      localStorage.setItem("user", JSON.stringify(response.data.data.user));
      return response.data;
    } catch (error) {
      // If token is invalid, logout

      // alert(error)
      if (error.response?.status === 401) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
        localStorage.removeItem("refreshToken");
        // Dispatch logout to update Redux state
        dispatch(logout());
      }
      return rejectWithValue(
        error.response?.data?.message || "Failed to get user data"
      );
    }
  }
);

// Logout thunk
export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await AuthService.logout();

      // Clear localStorage
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");

      return null;
    } catch (error) {
      // Even if the logout fails on the server, clear local storage
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");

      return rejectWithValue(error.response?.data?.message || "Logout failed");
    }
  }
);

export const updateUserProfile = createAsyncThunk(
  "auth/updateProfile",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await AuthService.updateProfile(userData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to update profile");
    }
  }
);

export const updateUserAvatar = createAsyncThunk(
  "auth/updateAvatar",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await AuthService.updateAvatar(formData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to update avatar");
    }
  }
);

export const updateUserCoverImage = createAsyncThunk(
  "auth/updateCoverImage",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await AuthService.updateCoverImage(formData);

      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to update cover image");
    }
  }
);

export const changeUserPassword = createAsyncThunk(
  "auth/changePassword",
  async (passwordData, { rejectWithValue }) => {
    try {
      const response = await AuthService.changePassword(passwordData);
      return response;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to change password");
    }
  }
);

export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async ({ email }, { rejectWithValue }) => {
    try {
      const response = await AuthService.forgotPassword({ email });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error.message ||
          "Failed to send reset email"
      );
    }
  }
);

export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async ({ token, newPassword }, { rejectWithValue }) => {
    try {
      const response = await AuthService.resetPassword(token, newPassword);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to reset password"
      );
    }
  }
);

export const saveUserSettings = createAsyncThunk(
  "auth/saveUserSettings",
  async (settings, { rejectWithValue }) => {
    try {
      // Replace with your actual API call
      console.log("Saving settings:", settings);
      const response = await AuthService.saveSettings(settings);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to save settings"
      );
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login cases
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isLoggedIn = true;
        state.user = action.payload.data.user || action.payload.user || null;
        state.accessToken =
          action.payload.data.accessToken || action.payload.accessToken || null;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Register cases
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isLoggedIn = true;
        state.user =
          (action.payload.data && action.payload.data.user) ||
          action.payload.user ||
          null;
        state.accessToken =
          (action.payload.data && action.payload.data.accessToken) ||
          action.payload.accessToken ||
          null;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Get current user cases
      .addCase(getCurrentUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isLoggedIn = true;
        state.user = action.payload.data.user || action.payload.user || null;
      })
      .addCase(getCurrentUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        // If getting the current user fails, assume user is logged out
        state.isLoggedIn = false;
        state.user = null;
        state.accessToken = null;
      })

      // Logout cases
      .addCase(logout.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.isLoading = false;
        state.isLoggedIn = false;
        state.user = null;
        state.accessToken = null;
        state.error = null;
      })
      .addCase(logout.rejected, (state) => {
        state.isLoading = false;
        state.isLoggedIn = false;
        state.user = null;
        state.accessToken = null;
      })

      // Update user profile
      .addCase(updateUserProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = { ...state.user, ...action.payload };
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Update user avatar
      .addCase(updateUserAvatar.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUserAvatar.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.user) {
          state.user.avatar = action.payload.avatar;
        }
      })
      .addCase(updateUserAvatar.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Update user cover image
      .addCase(updateUserCoverImage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUserCoverImage.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.user) {
          state.user.coverImage = action.payload.coverImage;
        }
      })
      .addCase(updateUserCoverImage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Forgot password cases
      .addCase(forgotPassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(forgotPassword.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Reset password
      .addCase(resetPassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Change user password
      .addCase(changeUserPassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(changeUserPassword.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(changeUserPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Save user settings
      .addCase(saveUserSettings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(saveUserSettings.fulfilled, (state, action) => {
        state.isLoading = false;
        // Optionally update user/settings in state
      })
      .addCase(saveUserSettings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
