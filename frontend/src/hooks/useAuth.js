import { useDispatch, useSelector } from 'react-redux';
import {
  selectUser,
  selectAuthLoading,
  selectServerDown,
  selectAuthError,
  selectSubmitting,
  selectIsAdmin,
  selectIsUser,
  fetchMe,
  login,
  logout as logoutThunk,
  updateName,
  forgotPassword,
  resetPassword,
  sendRegistrationOtp,
  verifyRegistrationOtp,
  clearError,
  clearUser,
} from '../features/auth/auth.slice';

/**
 * Auth hook backed by Redux.
 * All action functions return a promise that resolves with the payload
 * or throws on error — use try/catch in components.
 */
export function useAuth() {
  const dispatch = useDispatch();

  // Wrap dispatch so .unwrap() surfaces the real value or throws the rejection
  const run = (thunk) => dispatch(thunk).unwrap();

  return {
    // ── State
    user: useSelector(selectUser),
    loading: useSelector(selectAuthLoading),
    serverDown: useSelector(selectServerDown),
    error: useSelector(selectAuthError),
    submitting: useSelector(selectSubmitting),
    isAdmin: useSelector(selectIsAdmin),
    isUser: useSelector(selectIsUser),
    isAuthenticated: !!useSelector(selectUser),

    // ── Actions — all return promises, throw on failure
    fetchMe: () => run(fetchMe()),
    login: (creds) => run(login(creds)),
    logout: () => run(logoutThunk()),
    updateName: (name) => run(updateName(name)),
    forgotPassword: (email) => run(forgotPassword(email)),
    resetPassword: (payload) => run(resetPassword(payload)),
    sendRegistrationOtp: (payload) => run(sendRegistrationOtp(payload)),
    verifyRegistrationOtp: (payload) => run(verifyRegistrationOtp(payload)),
    clearError: () => dispatch(clearError()),
    clearUser: () => dispatch(clearUser()),
  };
}
