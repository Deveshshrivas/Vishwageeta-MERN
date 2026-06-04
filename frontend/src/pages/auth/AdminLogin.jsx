import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Form, InputGroup } from 'react-bootstrap';
import { toast } from 'react-toastify';
import {
  FiEye,
  FiEyeOff,
  FiMail,
  FiLock,
  FiShield,
  FiAlertTriangle,
} from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import CaptchaBox from '../../components/CaptchaBox';
import './AdminLogin.scss';

export default function AdminLogin() {
  const { user, loading, serverDown, login, clearUser } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();
  const [showPw, setShowPw] = useState(false);
  const [captcha, setCaptcha] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaError, setCaptchaError] = useState('');

  // While auth is resolving
  if (loading) return null;

  // Already logged in as admin — go straight to dashboard
  if (!serverDown && user?.role === 'admin')
    return <Navigate to="/admin" replace />;

  const onSubmit = async (data) => {
    if (!captcha || captcha.length !== 6) {
      setCaptchaError('Please enter the valid 6-digit CAPTCHA');
      return;
    }
    setCaptchaError('');
    try {
      await login({ ...data, captcha, captchaToken, role: 'admin' });
      toast.success('Login successful!');
      // Show redirecting screen for 1.2s, then manually navigate
      setTimeout(() => navigate('/admin', { replace: true }), 1200);
    } catch (err) {
      toast.error(err?.message || 'Login failed');
      clearUser();
    }
  };

  return (
    <div className="login-page">
      <div className="login-blob login-blob-1" />
      <div className="login-blob login-blob-2" />
      <div className="login-blob login-blob-3" />

      <div className="login-card">
        <div className="login-panel">
          <div className="login-panel-inner">
            <h2>Admin Login</h2>
            <div className="login-panel-divider" />
            <p className="login-panel-sub">Admin Portal</p>
            <div className="login-panel-dots">
              <span />
              <span />
              <span />
            </div>
          </div>
        </div>

        <div className="login-form-panel">
          <div className="login-form-inner">
            <div className="login-icon-wrap">
              <FiShield size={28} color="white" />
            </div>
            <h4 className="login-title">Admin Login</h4>

            {!loading && user?.role === 'user' && (
              <div className="login-warning">
                <FiAlertTriangle size={14} />
                You are currently logged in as a member.
              </div>
            )}

            <Form
              onSubmit={handleSubmit(onSubmit)}
              className="login-form"
              noValidate
            >
              {/* Email */}
              <Form.Group>
                <Form.Label>Email Address</Form.Label>
                <InputGroup>
                  <InputGroup.Text className="login-input-addon">
                    <FiMail size={15} />
                  </InputGroup.Text>
                  <Form.Control
                    type="email"
                    placeholder="Enter email"
                    isInvalid={!!errors.email}
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^\S+@\S+\.\S+$/,
                        message: 'Invalid email',
                      },
                    })}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.email?.message}
                  </Form.Control.Feedback>
                </InputGroup>
              </Form.Group>

              {/* Password */}
              <Form.Group>
                <Form.Label>Password</Form.Label>
                <InputGroup>
                  <InputGroup.Text className="login-input-addon">
                    <FiLock size={15} />
                  </InputGroup.Text>
                  <Form.Control
                    type={showPw ? 'text' : 'password'}
                    placeholder="Enter password"
                    isInvalid={!!errors.password}
                    {...register('password', {
                      required: 'Password is required',
                    })}
                  />
                  <InputGroup.Text
                    className="login-input-addon login-eye-addon"
                    onClick={() => setShowPw((s) => !s)}
                    style={{ cursor: 'pointer' }}
                  >
                    {showPw ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                  </InputGroup.Text>
                  <Form.Control.Feedback type="invalid">
                    {errors.password?.message}
                  </Form.Control.Feedback>
                </InputGroup>
                <div className="login-forgot">
                  <Link to="/admin/forgot-password">Forgot password?</Link>
                </div>
              </Form.Group>

              {/* CAPTCHA */}
              <Form.Group>
                <Form.Label>CAPTCHA Verification</Form.Label>
                <CaptchaBox
                  onChange={(val, token) => {
                    setCaptcha(val);
                    setCaptchaToken(token);
                    if (val) setCaptchaError('');
                  }}
                />
                {captchaError && (
                  <div className="invalid-feedback d-block mt-1">
                    {captchaError}
                  </div>
                )}
              </Form.Group>

              <button
                type="submit"
                disabled={isSubmitting}
                className="login-btn"
              >
                {isSubmitting ? (
                  <span className="login-spinner" />
                ) : (
                  <>
                    <FiShield size={16} /> Login
                  </>
                )}
              </button>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
