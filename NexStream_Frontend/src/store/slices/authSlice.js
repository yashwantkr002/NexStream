import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import AuthService from "../../services/auth.service.js";

const normalizeErrorMessage = (error, fallback = "Something went wrong") => {
  if (typeof error === "string") return error;
  if (error?.message) return error.message;
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.data?.message) return error.data.message;
  return fallback;
};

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
    console.error("LocalStorage sync exception context corrupt:", error);
    return { user: null, accessToken: null, isLoggedIn: false };
  }
};

const getUserSettingsFromStorage = () => {
  try {
    const raw = localStorage.getItem("userSettings");
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    console.warn("Failed to parse userSettings from localStorage", e);
    return null;
  }
};

const initialState = {
  ...getUserFromStorage(),
  userSettings: getUserSettingsFromStorage() || null,
  isLoading: false,
  error: null,
};

export const login = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await AuthService.login(credentials);
      const { accessToken, user } = response.data;

      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.removeItem("refreshToken");

      return response;
    } catch (error) {
      return rejectWithValue(
        normalizeErrorMessage(error, "Authentication execution failed"),
      );
    }
  },
);

export const register = createAsyncThunk(
  "auth/register",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await AuthService.register(userData);
      const { accessToken, user } = response.data;

      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.removeItem("refreshToken");

      return response;
    } catch (error) {
      return rejectWithValue(
        normalizeErrorMessage(error, "Account provision pipeline failed"),
      );
    }
  },
);

export const getCurrentUser = createAsyncThunk(
  "auth/getCurrentUser",
  async (_, { rejectWithValue, dispatch }) => {
    try {
      const response = await AuthService.getCurrentUser();
      localStorage.setItem("user", JSON.stringify(response.data.user));
      return response;
    } catch (error) {
      // यदि इंटरसेप्टर फेल हुआ या 401 आया
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
      localStorage.removeItem("refreshToken");
      dispatch(authSlice.actions.forceLogout());
      return rejectWithValue(
        normalizeErrorMessage(error, "Session validation sync failed"),
      );
    }
  },
);

export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await AuthService.logout();
    } catch (error) {
      console.warn(
        "Server state session drop skipped, performing absolute local purge",
      );
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
      localStorage.removeItem("refreshToken");
    }
    return null;
  },
);

export const updateUserProfile = createAsyncThunk(
  "auth/updateProfile",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await AuthService.updateProfile(userData);
      // अपडेटेड यूजर को लोकलस्टोरेज में री-फ्लश करें
      localStorage.setItem("user", JSON.stringify(response.data.user));
      return response.data;
    } catch (error) {
      return rejectWithValue(
        normalizeErrorMessage(error, "Profile updates sync failed"),
      );
    }
  },
);

export const updateUserAvatar = createAsyncThunk(
  "auth/updateAvatar",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await AuthService.updateAvatar(formData);
      // सिंगल सोर्स ऑफ़ ट्रुथ अपडेशन
      const localUser = JSON.parse(localStorage.getItem("user") || "{}");
      const updatedUser = { ...localUser, avatar: response.data.avatar };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      return response.data;
    } catch (error) {
      return rejectWithValue(
        normalizeErrorMessage(
          error,
          "Avatar asset update pipeline execution failed",
        ),
      );
    }
  },
);

export const updateUserCoverImage = createAsyncThunk(
  "auth/updateCoverImage",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await AuthService.updateCoverImage(formData);
      const localUser = JSON.parse(localStorage.getItem("user") || "{}");
      const updatedUser = {
        ...localUser,
        coverImage: response.data.coverImage,
      };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      return response.data;
    } catch (error) {
      return rejectWithValue(
        normalizeErrorMessage(error, "Cover media asset update failed"),
      );
    }
  },
);

export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async ({ email }, { rejectWithValue }) => {
    try {
      const response = await AuthService.requestPasswordReset(email);
      return response.data;
    } catch (error) {
      const message = normalizeErrorMessage(
        error,
        "Failed to send reset email",
      );
      return rejectWithValue({
        message,
        statusCode: error?.statusCode || error?.response?.status || 500,
      });
    }
  },
);

export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async ({ token, newPassword }, { rejectWithValue }) => {
    try {
      const response = await AuthService.resetPassword(token, newPassword);

      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");

      return response.data;
    } catch (error) {
      const message = normalizeErrorMessage(error, "Failed to reset password");

      return rejectWithValue({
        message,
        statusCode: error?.statusCode || error?.response?.status || 500,
      });
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    forceLogout: (state) => {
      state.isLoggedIn = false;
      state.user = null;
      state.accessToken = null;
    },
    saveUserSettings: (state, action) => {
      const settings = action.payload || {};
      // persist full settings object separately
      try {
        localStorage.setItem("userSettings", JSON.stringify(settings));
      } catch (e) {
        console.warn("Failed to persist userSettings to localStorage", e);
      }

      // If account info included, merge into `state.user` and localStorage `user`
      if (settings.account) {
        state.user = { ...(state.user || {}), ...settings.account };
        try {
          localStorage.setItem("user", JSON.stringify(state.user));
        } catch (e) {
          console.warn("Failed to update user in localStorage", e);
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Login Context Blocks
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isLoggedIn = true;
        state.user = action.payload.data.user;
        state.accessToken = action.payload.data.accessToken;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          typeof action.payload === "string"
            ? action.payload
            : action.payload?.message || action.error?.message || null;
      })

      // Register Context Blocks
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isLoggedIn = true;
        state.user = action.payload.data.user;
        state.accessToken = action.payload.data.accessToken;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          typeof action.payload === "string"
            ? action.payload
            : action.payload?.message || action.error?.message || null;
      })

      // Get Current User Nodes
      .addCase(getCurrentUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isLoggedIn = true;
        state.user = action.payload.data.user;
      })
      .addCase(getCurrentUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          typeof action.payload === "string"
            ? action.payload
            : action.payload?.message || action.error?.message || null;
        state.isLoggedIn = false;
        state.user = null;
        state.accessToken = null;
      })

      // Absolute Logout Nodes
      .addCase(logout.fulfilled, (state) => {
        state.isLoading = false;
        state.isLoggedIn = false;
        state.user = null;
        state.accessToken = null;
        state.error = null;
      })

      // Profile Sync Mutators
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
      })
      .addCase(updateUserAvatar.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.user) state.user.avatar = action.payload.avatar;
      })
      .addCase(updateUserCoverImage.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.user) state.user.coverImage = action.payload.coverImage;
      });

    // Forgot password flow
    builder
      .addCase(forgotPassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(forgotPassword.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          typeof action.payload === "string"
            ? action.payload
            : action.payload?.message || action.error?.message || null;
      })
      .addCase(resetPassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.isLoading = false;
        state.isLoggedIn = false;
        state.user = null;
        state.accessToken = null;
        state.error = null;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          typeof action.payload === "string"
            ? action.payload
            : action.payload?.message || action.error?.message || null;
      });
  },
});

export const { clearAuthError, forceLogout, saveUserSettings } =
  authSlice.actions;
export default authSlice.reducer;
