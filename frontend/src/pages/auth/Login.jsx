import { useState, useEffect, useRef } from 'react';
import {
  Container,
  Row,
  Col,
  Form,
  InputGroup,
  ProgressBar,
} from 'react-bootstrap';
import { Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import {
  FiEye,
  FiEyeOff,
  FiUser,
  FiMail,
  FiPhone,
  FiLock,
} from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import CaptchaBox from '../../components/CaptchaBox';
import './Login.scss';

function getStrength(pw = '') {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}
const SL = ['', 'Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
const SC = ['', 'danger', 'warning', 'info', 'primary', 'success'];

function PwStrength({ pw }) {
  if (!pw) return null;
  const s = getStrength(pw);
  return (
    <div className="mt-1">
      <ProgressBar
        now={s * 20}
        variant={SC[s]}
        style={{ height: 3, borderRadius: 4 }}
      />
      <span style={{ fontSize: '0.7rem', color: `var(--bs-${SC[s]})` }}>
        {SL[s]}
      </span>
    </div>
  );
}

function PwField({ label, registration, error, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <Form.Group>
      {label && <Form.Label className="ma-label">{label}</Form.Label>}
      <InputGroup>
        <InputGroup.Text className="ma-input-addon">
          <FiLock size={14} />
        </InputGroup.Text>
        <Form.Control
          type={show ? 'text' : 'password'}
          placeholder={placeholder || 'Password'}
          isInvalid={!!error}
          {...registration}
        />
        <InputGroup.Text
          className="ma-input-addon"
          onClick={() => setShow((s) => !s)}
          style={{ cursor: 'pointer' }}
        >
          {show ? <FiEyeOff size={14} /> : <FiEye size={14} />}
        </InputGroup.Text>
        <Form.Control.Feedback type="invalid">
          {error?.message}
        </Form.Control.Feedback>
      </InputGroup>
    </Form.Group>
  );
}

function useCooldown() {
  const [remaining, setRemaining] = useState(0);
  const ref = useRef(null);
  const start = (secs) => {
    setRemaining(secs);
    clearInterval(ref.current);
    ref.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(ref.current);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
  };
  useEffect(() => () => clearInterval(ref.current), []);
  return { remaining, start };
}

export default function Login() {
  const {
    user,
    loading,
    login,
    forgotPassword,
    sendRegistrationOtp,
    verifyRegistrationOtp,
    clearUser,
  } = useAuth();

  const [mode, setMode] = useState('login');
  const [showForgot, setShowForgot] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [regStep, setRegStep] = useState('form');
  const navigate = useNavigate();
  const [regEmail, setRegEmail] = useState('');

  const [lCaptcha, setLCaptcha] = useState('');
  const [lCaptchaToken, setLCaptchaToken] = useState('');
  const [lCaptchaError, setLCaptchaError] = useState('');
  const [rCaptcha, setRCaptcha] = useState('');
  const [rCaptchaToken, setRCaptchaToken] = useState('');
  const [rCaptchaError, setRCaptchaError] = useState('');

  const { remaining: cooldown, start: startCooldown } = useCooldown();

  const {
    register: lReg,
    handleSubmit: lSubmit,
    formState: { errors: lErr, isSubmitting: lBusy },
  } = useForm();
  const {
    register: fReg,
    handleSubmit: fSubmit,
    getValues: fGet,
    formState: { errors: fErr, isSubmitting: fBusy },
  } = useForm();
  const {
    register: rReg,
    handleSubmit: rSubmit,
    watch: rWatch,
    getValues: rGet,
    reset: rReset,
    formState: { errors: rErr, isSubmitting: rBusy },
  } = useForm();
  const {
    register: oReg,
    handleSubmit: oSubmit,
    reset: oReset,
    formState: { errors: oErr, isSubmitting: oBusy },
  } = useForm();

  if (loading) return null;

  if (user?.role === 'user') return <Navigate to="/portal/dashboard" replace />;
  if (user?.role === 'admin') null;

  const switchMode = (m) => {
    setMode(m);
    setShowForgot(false);
    setForgotSent(false);
    setRegStep('form');
    setLCaptcha('');
    setLCaptchaToken('');
    setLCaptchaError('');
    setRCaptcha('');
    setRCaptchaToken('');
    setRCaptchaError('');
    rReset();
    oReset();
  };

  const onLogin = async (data) => {
    if (!lCaptcha) {
      setLCaptchaError('Please complete the CAPTCHA first');
      return;
    }
    setLCaptchaError('');
    try {
      await login({ ...data, captcha: lCaptcha, captchaToken: lCaptchaToken, role: 'user' });
      toast.success('Welcome back!');
      const planId = sessionStorage.getItem('selectedPlanId');
      const target = planId ? '/membership' : '/portal/dashboard';
      setTimeout(() => navigate(target, { replace: true }), 1200);
    } catch (err) {
      toast.error(err?.message || 'Login failed');
    }
  };

  const onForgot = async ({ email }) => {
    try {
      await forgotPassword(email);
      setForgotSent(true);
    } catch (err) {
      toast.error(err?.message || 'Failed');
    }
  };

  const onSendOtp = async (data) => {
    if (!rCaptcha) {
      setRCaptchaError('Please complete the CAPTCHA first');
      return;
    }
    setRCaptchaError('');
    if (getStrength(data.password) < 3)
      return toast.error(
        'Password too weak — use 8+ chars, uppercase, numbers & symbols'
      );
    try {
      await sendRegistrationOtp({
        email: data.email,
        name: data.name,
        captcha: rCaptcha,
        captchaToken: rCaptchaToken,
      });
      toast.success('OTP sent!');
      setRegEmail(data.email);
      setRegStep('otp');
      startCooldown(30);
    } catch (err) {
      const rem = err?.remaining;
      if (rem) {
        toast.error(`Wait ${rem}s before resending`);
        startCooldown(rem);
      } else toast.error(err?.message || 'Failed to send OTP');
      setRCaptcha('');
    }
  };

  const onResend = async () => {
    if (cooldown > 0) return;
    const { name, email } = rGet();
    try {
      await sendRegistrationOtp({ email, name });
      toast.success('OTP resent');
      startCooldown(30);
    } catch (err) {
      const rem = err?.remaining;
      if (rem) {
        startCooldown(rem);
        toast.error(`Wait ${rem}s`);
      } else toast.error(err?.message || 'Failed');
    }
  };

  const onVerifyOtp = async ({ otp }) => {
    const { name, email, password } = rGet();
    try {
      await verifyRegistrationOtp({ name, email, password, otp });
      toast.success('Account created! Please log in.');
      switchMode('login');
    } catch (err) {
      toast.error(err?.message || 'Verification failed');
    }
  };

  const btn = {
    background: 'linear-gradient(135deg,#ff7900,#cc6000)',
    border: 'none',
    borderRadius: 30,
    padding: '11px',
    fontWeight: 700,
    fontSize: '0.95rem',
    width: '100%',
    color: 'white',
    cursor: 'pointer',
  };

  return (
    <div className="ma-page">
      <Container>
        <Row className="justify-content-center g-0 ma-row">
          <Col xs={12} className="ma-right">
            <div className="ma-tabs">
              <button
                className={`ma-tab ${mode === 'login' ? 'active' : ''}`}
                onClick={() => switchMode('login')}
              >
                Login
              </button>
              <button
                className={`ma-tab ${mode === 'register' ? 'active' : ''}`}
                onClick={() => switchMode('register')}
              >
                Register
              </button>
            </div>

            <div className="ma-form-area">
              {mode === 'login' && (
                <div className="ma-animate-in">
                  {!showForgot ? (
                    <>
                      <h5 className="ma-form-title">Welcome Back</h5>
                      <p className="ma-form-subtitle">
                        Sign in to your account
                      </p>
                      <Form
                        onSubmit={lSubmit(onLogin)}
                        noValidate
                        className="d-flex flex-column gap-3"
                      >
                        <Form.Group>
                          <Form.Label className="ma-label">Email</Form.Label>
                          <InputGroup>
                            <InputGroup.Text className="ma-input-addon">
                              <FiMail size={14} />
                            </InputGroup.Text>
                            <Form.Control
                              type="email"
                              placeholder="Enter email"
                              isInvalid={!!lErr.email}
                              {...lReg('email', {
                                required: 'Email is required',
                                pattern: {
                                  value: /^\S+@\S+\.\S+$/,
                                  message: 'Invalid email',
                                },
                              })}
                            />
                            <Form.Control.Feedback type="invalid">
                              {lErr.email?.message}
                            </Form.Control.Feedback>
                          </InputGroup>
                        </Form.Group>

                        <div>
                          <PwField
                            label="Password"
                            registration={lReg('password', {
                              required: 'Password is required',
                            })}
                            error={lErr.password}
                            placeholder="Enter password"
                          />
                          <div className="text-end mt-1">
                            <button
                              type="button"
                              className="ma-link"
                              onClick={() => setShowForgot(true)}
                            >
                              Forgot password?
                            </button>
                          </div>
                        </div>

                        <Form.Group>
                          <Form.Label className="ma-label">
                            CAPTCHA Verification
                          </Form.Label>
                          <CaptchaBox
                            onChange={(val, token) => {
                              setLCaptcha(val);
                              setLCaptchaToken(token);
                              if (val) setLCaptchaError('');
                            }}
                          />
                          {lCaptchaError && (
                            <div className="invalid-feedback d-block mt-1">
                              {lCaptchaError}
                            </div>
                          )}
                        </Form.Group>

                        <button
                          type="submit"
                          disabled={lBusy}
                          style={{ ...btn, opacity: lBusy ? 0.7 : 1 }}
                        >
                          {lBusy ? '...' : 'Login'}
                        </button>
                      </Form>
                    </>
                  ) : forgotSent ? (
                    <div className="ma-animate-in text-center py-3">
                      <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>
                        📧
                      </div>
                      <h6 style={{ fontWeight: 700 }}>Check your inbox</h6>
                      <p style={{ color: '#666', fontSize: '0.88rem' }}>
                        Reset link sent to <strong>{fGet('email')}</strong>.
                        Check your spam too.
                      </p>
                      <button
                        className="ma-link mt-2"
                        onClick={() => {
                          setShowForgot(false);
                          setForgotSent(false);
                        }}
                      >
                        ← Back to Login
                      </button>
                    </div>
                  ) : (
                    <>
                      <h5 className="ma-form-title">Reset Password</h5>
                      <div className="ma-info-box mb-3">
                        Enter your registered email to receive a reset link.
                      </div>
                      <Form
                        onSubmit={fSubmit(onForgot)}
                        noValidate
                        className="d-flex flex-column gap-3"
                      >
                        <Form.Group>
                          <Form.Label className="ma-label">
                            Email Address
                          </Form.Label>
                          <InputGroup>
                            <InputGroup.Text className="ma-input-addon">
                              <FiMail size={14} />
                            </InputGroup.Text>
                            <Form.Control
                              type="email"
                              placeholder="Enter email"
                              isInvalid={!!fErr.email}
                              {...fReg('email', {
                                required: 'Email is required',
                                pattern: {
                                  value: /^\S+@\S+\.\S+$/,
                                  message: 'Invalid email',
                                },
                              })}
                            />
                            <Form.Control.Feedback type="invalid">
                              {fErr.email?.message}
                            </Form.Control.Feedback>
                          </InputGroup>
                        </Form.Group>
                        <button
                          type="submit"
                          disabled={fBusy}
                          style={{ ...btn, opacity: fBusy ? 0.7 : 1 }}
                        >
                          {fBusy ? '...' : 'Send Reset Link'}
                        </button>
                        <button
                          type="button"
                          className="ma-link text-center"
                          onClick={() => setShowForgot(false)}
                        >
                          ← Back to Login
                        </button>
                      </Form>
                    </>
                  )}
                </div>
              )}

              {mode === 'register' && (
                <div className="ma-animate-in">
                  {regStep === 'form' ? (
                    <>
                      <h5 className="ma-form-title">Create Account</h5>
                      <p className="ma-form-subtitle">
                        Join the Vishwa Geeta community
                      </p>
                      <Form
                        onSubmit={rSubmit(onSendOtp)}
                        noValidate
                        className="d-flex flex-column gap-3"
                      >
                        <Row className="g-2">
                          <Col xs={12}>
                            <Form.Group>
                              <Form.Label className="ma-label">
                                Full Name *
                              </Form.Label>
                              <InputGroup>
                                <InputGroup.Text className="ma-input-addon">
                                  <FiUser size={14} />
                                </InputGroup.Text>
                                <Form.Control
                                  placeholder="Enter full name"
                                  isInvalid={!!rErr.name}
                                  {...rReg('name', {
                                    required: 'Name is required',
                                  })}
                                />
                                <Form.Control.Feedback type="invalid">
                                  {rErr.name?.message}
                                </Form.Control.Feedback>
                              </InputGroup>
                            </Form.Group>
                          </Col>
                          <Col xs={12}>
                            <Form.Group>
                              <Form.Label className="ma-label">
                                Email *
                              </Form.Label>
                              <InputGroup>
                                <InputGroup.Text className="ma-input-addon">
                                  <FiMail size={14} />
                                </InputGroup.Text>
                                <Form.Control
                                  type="email"
                                  placeholder="Enter email"
                                  isInvalid={!!rErr.email}
                                  {...rReg('email', {
                                    required: 'Email is required',
                                    pattern: {
                                      value: /^\S+@\S+\.\S+$/,
                                      message: 'Invalid email',
                                    },
                                  })}
                                />
                                <Form.Control.Feedback type="invalid">
                                  {rErr.email?.message}
                                </Form.Control.Feedback>
                              </InputGroup>
                            </Form.Group>
                          </Col>
                          <Col xs={12}>
                            <Form.Group>
                              <Form.Label className="ma-label">
                                Phone Number *
                              </Form.Label>
                              <InputGroup>
                                <InputGroup.Text className="ma-input-addon">
                                  <FiPhone size={14} />
                                </InputGroup.Text>
                                <Form.Control
                                  type="tel"
                                  placeholder="+91 XXXXX XXXXX"
                                  isInvalid={!!rErr.phone}
                                  {...rReg('phone', {
                                    required: 'Phone is required',
                                  })}
                                />
                                <Form.Control.Feedback type="invalid">
                                  {rErr.phone?.message}
                                </Form.Control.Feedback>
                              </InputGroup>
                            </Form.Group>
                          </Col>
                          <Col xs={12}>
                            <PwField
                              label="Password *"
                              registration={rReg('password', {
                                required: 'Password is required',
                                minLength: {
                                  value: 8,
                                  message: 'Minimum 8 characters',
                                },
                              })}
                              error={rErr.password}
                              placeholder="Password"
                            />
                            <PwStrength pw={rWatch('password', '')} />
                          </Col>
                          <Col xs={12}>
                            <PwField
                              label="Confirm Password *"
                              registration={rReg('confirm', {
                                required: 'Please confirm your password',
                                validate: (v) =>
                                  v === rWatch('password') ||
                                  'Passwords do not match',
                              })}
                              error={rErr.confirm}
                              placeholder="Confirm password"
                            />
                          </Col>
                        </Row>

                        <Form.Group>
                          <Form.Label className="ma-label">
                            CAPTCHA Verification
                          </Form.Label>
                          <CaptchaBox
                            onChange={(val, token) => {
                              setRCaptcha(val);
                              setRCaptchaToken(token);
                              if (val) setRCaptchaError('');
                            }}
                          />
                          {rCaptchaError && (
                            <div className="invalid-feedback d-block mt-1">
                              {rCaptchaError}
                            </div>
                          )}
                        </Form.Group>

                        <button
                          type="submit"
                          disabled={rBusy}
                          style={{ ...btn, opacity: rBusy ? 0.7 : 1 }}
                        >
                          {rBusy ? '...' : 'Send OTP to Email'}
                        </button>
                      </Form>
                    </>
                  ) : (
                    <>
                      <h5 className="ma-form-title">Verify Email</h5>
                      <div className="ma-info-box mb-3">
                        OTP sent to <strong>{regEmail}</strong>. Valid for 10
                        minutes.
                      </div>
                      <Form
                        onSubmit={oSubmit(onVerifyOtp)}
                        noValidate
                        className="d-flex flex-column gap-3"
                      >
                        <Form.Group>
                          <Form.Label className="ma-label">
                            Enter 6-digit OTP
                          </Form.Label>
                          <Form.Control
                            maxLength={6}
                            placeholder="• • • • • •"
                            isInvalid={!!oErr.otp}
                            style={{
                              fontSize: '1.8rem',
                              letterSpacing: 12,
                              textAlign: 'center',
                              fontWeight: 800,
                              borderRadius: 12,
                              padding: '12px',
                            }}
                            {...oReg('otp', {
                              required: 'OTP is required',
                              pattern: {
                                value: /^\d{6}$/,
                                message: 'Enter a valid 6-digit OTP',
                              },
                            })}
                          />
                          <Form.Control.Feedback type="invalid">
                            {oErr.otp?.message}
                          </Form.Control.Feedback>
                        </Form.Group>

                        <button
                          type="submit"
                          disabled={oBusy}
                          style={{ ...btn, opacity: oBusy ? 0.7 : 1 }}
                        >
                          {oBusy ? '...' : 'Verify & Create Account'}
                        </button>

                        <div className="d-flex justify-content-between">
                          <button
                            type="button"
                            className="ma-link"
                            onClick={() => {
                              setRegStep('form');
                              oReset();
                            }}
                          >
                            ← Change email
                          </button>
                          <button
                            type="button"
                            className="ma-link"
                            onClick={onResend}
                            disabled={cooldown > 0}
                            style={{ opacity: cooldown > 0 ? 0.5 : 1 }}
                          >
                            {cooldown > 0
                              ? `Resend in ${cooldown}s`
                              : 'Resend OTP'}
                          </button>
                        </div>
                      </Form>
                    </>
                  )}
                </div>
              )}
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
