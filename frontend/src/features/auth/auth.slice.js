import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getMeApi,
  loginApi,
  logoutApi,
  updateNameApi,
  updatePhoneApi,
  updatePhotoApi,
  changePasswordApi,
  forgotPasswordApi,
  resetPasswordApi,
  sendRegistrationOtpApi,
  verifyRegistrationOtpApi,
  sendEmailChangeOtpApi,
  verifyEmailChangeOtpApi,
} from './auth.service';

// ── Thunks ────────────────────────────────────────────────────────────────────

/** Fetch current session — call once on app boot */
export const fetchMe = createAsyncThunk(
  'auth/fetchMe',
  async (_, { rejectWithValue }) => {
    try {
      return await getMeApi();
    } catch (err) {
      if (!err.response) return rejectWithValue({ serverDown: true });
      return rejectWithValue({ serverDown: false });
    }
  }
);

/** Login — works for both admin and member (role determined by backend) */
export const login = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      return await loginApi(credentials);
    } catch (err) {
      return rejectWithValue({
        message: err.response?.data?.message || 'Login failed',
      });
    }
  }
);

/** Logout — shared for all roles */
export const logout = createAsyncThunk('auth/logout', async () => {
  await logoutApi().catch(() => {}); // swallow — cookie cleared server-side regardless
});

/** Update display name — shared for all roles */
export const updateName = createAsyncThunk(
  'auth/updateName',
  async (name, { rejectWithValue }) => {
    try {
      return await updateNameApi(name);
    } catch (err) {
      return rejectWithValue({
        message: err.response?.data?.message || 'Update failed',
      });
    }
  }
);

/** Update phone number — shared for all roles */
export const updatePhone = createAsyncThunk(
  'auth/updatePhone',
  async (phone, { rejectWithValue }) => {
    try {
      return await updatePhoneApi(phone);
    } catch (err) {
      return rejectWithValue({
        message: err.response?.data?.message || 'Update failed',
      });
    }
  }
);

/** Change password — requires old password */
export const changePassword = createAsyncThunk(
  'auth/changePassword',
  async (payload, { rejectWithValue }) => {
    try {
      return await changePasswordApi(payload);
    } catch (err) {
      return rejectWithValue({
        message: err.response?.data?.message || 'Password change failed',
      });
    }
  }
);

/** Upload profile photo */
export const updatePhoto = createAsyncThunk(
  'auth/updatePhoto',
  async (formData, { rejectWithValue }) => {
    try {
      return await updatePhotoApi(formData);
    } catch (err) {
      return rejectWithValue({
        message: err.response?.data?.message || 'Photo upload failed',
      });
    }
  }
);

/** Forgot password — shared for all roles, sends reset link to email */
export const forgotPassword = createAsyncThunk(
  'auth/forgotPassword',
  async (email, { rejectWithValue }) => {
    try {
      return await forgotPasswordApi(email);
    } catch (err) {
      return rejectWithValue({
        message: err.response?.data?.message || 'Failed',
      });
    }
  }
);

/** Reset password — shared for all roles, uses token from email link */
export const resetPassword = createAsyncThunk(
  'auth/resetPassword',
  async (payload, { rejectWithValue }) => {
    try {
      return await resetPasswordApi(payload);
    } catch (err) {
      return rejectWithValue({
        message: err.response?.data?.message || 'Reset failed',
      });
    }
  }
);

/** Step 1 of member registration — send OTP to email (captcha required) */
export const sendRegistrationOtp = createAsyncThunk(
  'auth/sendRegistrationOtp',
  async (payload, { rejectWithValue }) => {
    try {
      return await sendRegistrationOtpApi(payload);
    } catch (err) {
      return rejectWithValue({
        message: err.response?.data?.message || 'Failed to send OTP',
        remaining: err.response?.data?.remaining,
      });
    }
  }
);

/** Step 2 of member registration — verify OTP and create account */
export const verifyRegistrationOtp = createAsyncThunk(
  'auth/verifyRegistrationOtp',
  async (payload, { rejectWithValue }) => {
    try {
      return await verifyRegistrationOtpApi(payload);
    } catch (err) {
      return rejectWithValue({
        message: err.response?.data?.message || 'Verification failed',
      });
    }
  }
);

/** Send OTP to new email for email change */
export const sendEmailChangeOtp = createAsyncThunk(
  'auth/sendEmailChangeOtp',
  async (newEmail, { rejectWithValue }) => {
    try {
      return await sendEmailChangeOtpApi(newEmail);
    } catch (err) {
      return rejectWithValue({
        message: err.response?.data?.message || 'Failed to send OTP',
        remaining: err.response?.data?.remaining,
      });
    }
  }
);

/** Verify OTP and update email */
export const verifyEmailChangeOtp = createAsyncThunk(
  'auth/verifyEmailChangeOtp',
  async (payload, { rejectWithValue }) => {
    try {
      return await verifyEmailChangeOtpApi(payload);
    } catch (err) {
      return rejectWithValue({
        message: err.response?.data?.message || 'Verification failed',
      });
    }
  }
);

// ── Helpers ───────────────────────────────────────────────────────────────────

const pending = (state) => {
  state.submitting = true;
  state.error = null;
};
const done = (state) => {
  state.submitting = false;
};
const rejected = (state, action) => {
  state.submitting = false;
  state.error = action.payload?.message ?? action.payload;
};

// ── Slice ─────────────────────────────────────────────────────────────────────

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    loading: true, // true until auth bootstrapping resolves
    serverDown: false,
    error: null,
    submitting: false,
  },
  reducers: {
    clearError(state) {
      state.error = null;
    },
    clearUser(state) {
      state.user = null;
    },
    authChecked(state) {
      state.loading = false;
      state.serverDown = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchMe
      .addCase(fetchMe.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
        state.serverDown = false;
      })
      .addCase(fetchMe.rejected, (state, action) => {
        state.loading = false;
        if (action.payload?.serverDown) {
          state.serverDown = true; // preserve existing user on network error
        } else {
          state.user = null;
          state.serverDown = false;
        }
      })

      // login
      .addCase(login.pending, pending)
      .addCase(login.fulfilled, (state, action) => {
        done(state);
        state.user = action.payload;
      })
      .addCase(login.rejected, rejected)

      // logout — clear user optimistically so UI reacts immediately
      .addCase(logout.pending, (state) => {
        state.user = null;
      })
      .addCase(logout.fulfilled, (state) => {
        // already cleared in pending — no-op
      })

      // updateName
      .addCase(updateName.fulfilled, (state, action) => {
        state.user = action.payload;
      })

      // updatePhone
      .addCase(updatePhone.pending, pending)
      .addCase(updatePhone.fulfilled, (state, action) => {
        done(state);
        // action.payload is the profile — merge into user.userProfile
        if (state.user) {
          state.user.userProfile = {
            ...(state.user.userProfile || {}),
            ...action.payload,
          };
        }
      })
      .addCase(updatePhone.rejected, rejected)

      // changePassword
      .addCase(changePassword.pending, pending)
      .addCase(changePassword.fulfilled, done)
      .addCase(changePassword.rejected, rejected)

      // updatePhoto
      .addCase(updatePhoto.pending, pending)
      .addCase(updatePhoto.fulfilled, (state, action) => {
        done(state);
        // action.payload is the profile — merge into user.userProfile
        if (state.user) {
          state.user.userProfile = {
            ...(state.user.userProfile || {}),
            ...action.payload,
          };
        }
      })
      .addCase(updatePhoto.rejected, rejected)

      // forgotPassword / resetPassword
      .addCase(forgotPassword.pending, pending)
      .addCase(forgotPassword.fulfilled, done)
      .addCase(forgotPassword.rejected, rejected)

      .addCase(resetPassword.pending, pending)
      .addCase(resetPassword.fulfilled, done)
      .addCase(resetPassword.rejected, rejected)

      // sendRegistrationOtp
      .addCase(sendRegistrationOtp.pending, pending)
      .addCase(sendRegistrationOtp.fulfilled, done)
      .addCase(sendRegistrationOtp.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload?.message;
      })

      // verifyRegistrationOtp
      .addCase(verifyRegistrationOtp.pending, pending)
      .addCase(verifyRegistrationOtp.fulfilled, done)
      .addCase(verifyRegistrationOtp.rejected, rejected)

      // sendEmailChangeOtp — uses local loading state, don't touch global submitting
      .addCase(sendEmailChangeOtp.fulfilled, (s) => {
        s.error = null;
      })

      // verifyEmailChangeOtp — uses local loading state, don't touch global submitting
      .addCase(verifyEmailChangeOtp.fulfilled, (s) => {
        s.error = null;
      });
  },
});

export const { authChecked, clearError, clearUser } = authSlice.actions;

// Selectors
export const selectUser = (state) => state.auth.user;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectServerDown = (state) => state.auth.serverDown;
export const selectAuthError = (state) => state.auth.error;
export const selectSubmitting = (state) => state.auth.submitting;
export const selectIsAdmin = (state) => state.auth.user?.role === 'admin';
export const selectIsUser = (state) => state.auth.user?.role === 'user';

export default authSlice.reducer;
