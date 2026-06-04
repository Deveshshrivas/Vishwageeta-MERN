import API from '../../utils/api';

// ── Shared (all roles) ────────────────────────────────────────────────────────

/** POST /auth/login — works for admin and member, captcha + role required */
export const loginApi = async ({ email, password, captcha, captchaToken, role }) => {
  const res = await API.post('/auth/login', {
    email,
    password,
    captcha,
    captchaToken,
    role,
  });
  if (res.data.token) localStorage.setItem('authToken', res.data.token);
  return res.data.user;
};

/** POST /auth/logout — clears httpOnly cookie for any role */
export const logoutApi = async () => {
  await API.post('/auth/logout');
  localStorage.removeItem('authToken');
};

/** GET /auth/me — returns current authenticated user (any role) */
export const getMeApi = async () => {
  const res = await API.get('/auth/me');
  return res.data.user;
};

/** PUT /auth/profile/name — update display name for any authenticated user */
export const updateNameApi = async (name) => {
  const res = await API.put('/auth/profile/name', { name });
  return res.data.user;
};

/** PUT /auth/profile/phone — update phone on UserProfile */
export const updatePhoneApi = async (phone) => {
  const res = await API.put('/auth/profile/phone', { phone });
  return res.data.profile;
};

/** PUT /auth/profile/password — change password (requires old password) */
export const changePasswordApi = async ({ oldPassword, newPassword }) => {
  const res = await API.put('/auth/profile/password', {
    oldPassword,
    newPassword,
  });
  return res.data;
};

/** PUT /auth/profile/dob — update date of birth on UserProfile */
export const updateDobApi = async (date_of_birth) => {
  const res = await API.put('/auth/profile/dob', { date_of_birth });
  return res.data.profile;
};

/** PUT /auth/profile/photo — upload profile photo to UserProfile */
export const updatePhotoApi = async (formData) => {
  const res = await API.put('/auth/profile/photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.profile;
};

/** POST /auth/forgot-password — sends reset link, works for any role */
export const forgotPasswordApi = async (email) => {
  const res = await API.post('/auth/forgot-password', { email });
  return res.data;
};

/** POST /auth/reset-password — resets password via token, works for any role */
export const resetPasswordApi = async ({ email, token, newPassword }) => {
  const res = await API.post('/auth/reset-password', {
    email,
    token,
    newPassword,
  });
  return res.data;
};

// ── User registration (OTP flow) ─────────────────────────────────────────────

/** POST /auth/register/send-otp — step 1: send OTP to email, captcha required */
export const sendRegistrationOtpApi = async ({ email, name, captcha }) => {
  const res = await API.post('/auth/register/send-otp', {
    email,
    name,
    captcha,
  });
  return res.data;
};

/** POST /auth/register/verify-otp — step 2: verify OTP and create user account */
export const verifyRegistrationOtpApi = async ({
  name,
  email,
  password,
  otp,
}) => {
  const res = await API.post('/auth/register/verify-otp', {
    name,
    email,
    password,
    otp,
  });
  return res.data;
};

/** POST /auth/profile/email/send-otp — send OTP to new email */
export const sendEmailChangeOtpApi = async (newEmail) => {
  const res = await API.post('/auth/profile/email/send-otp', { newEmail });
  return res.data;
};

/** POST /auth/profile/email/verify-otp — verify OTP and update email */
export const verifyEmailChangeOtpApi = async ({ newEmail, otp }) => {
  const res = await API.post('/auth/profile/email/verify-otp', {
    newEmail,
    otp,
  });
  return res.data;
};

/** GET /admin/stats — admin dashboard statistics */
export const fetchAdminStatsApi = async () => {
  const res = await API.get('/admin/stats');
  return res.data.stats;
};
