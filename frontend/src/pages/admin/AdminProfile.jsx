import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Spinner,
  Badge,
  InputGroup,
} from 'react-bootstrap';
import { toast } from 'react-toastify';
import {
  FiUser,
  FiPhone,
  FiLock,
  FiCamera,
  FiEye,
  FiEyeOff,
  FiMail,
} from 'react-icons/fi';
import { getFileUrl } from '../../utils/api';
import {
  updateName,
  updatePhone,
  updatePhoto,
  changePassword,
  sendEmailChangeOtp,
  verifyEmailChangeOtp,
  selectUser,
  selectSubmitting,
} from '../../features/auth/auth.slice';

export default function AdminProfile() {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const submitting = useSelector(selectSubmitting);
  const photoInputRef = useRef(null);

  const [showOldPwd, setShowOldPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);

  // ── Email change state
  const [emailStep, setEmailStep] = useState('idle'); // idle | otp
  const [newEmail, setNewEmail] = useState('');
  const [emailOtp, setEmailOtp] = useState('');
  const [emailError, setEmailError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [emailLoading, setEmailLoading] = useState(false);

  // ── Name form
  const {
    register: regName,
    handleSubmit: submitName,
    reset: resetName,
    formState: { errors: nameErrors, isDirty: nameDirty },
  } = useForm({ defaultValues: { name: '' } });

  // ── Phone form
  const {
    register: regPhone,
    handleSubmit: submitPhone,
    reset: resetPhone,
    formState: { errors: phoneErrors, isDirty: phoneDirty },
  } = useForm({ defaultValues: { phone: '' } });

  // ── Password form
  const {
    register: regPwd,
    handleSubmit: submitPwd,
    reset: resetPwd,
    watch: watchPwd,
    formState: { errors: pwdErrors },
  } = useForm({
    defaultValues: { oldPassword: '', newPassword: '', confirmPassword: '' },
  });

  // Populate forms when user loads
  useEffect(() => {
    if (user) {
      resetName({ name: user.name || '' });
      resetPhone({ phone: user.phone || '' });
    }
  }, [user, resetName, resetPhone]);

  // ── Handlers ─
  const onSaveName = async ({ name }) => {
    const res = await dispatch(updateName(name));
    if (updateName.fulfilled.match(res)) toast.success('Name updated');
    else toast.error(res.payload?.message || 'Failed');
  };

  const onSavePhone = async ({ phone }) => {
    const res = await dispatch(updatePhone(phone));
    if (updatePhone.fulfilled.match(res)) toast.success('Phone updated');
    else toast.error(res.payload?.message || 'Failed');
  };

  const onChangePassword = async ({ oldPassword, newPassword }) => {
    const res = await dispatch(changePassword({ oldPassword, newPassword }));
    if (changePassword.fulfilled.match(res)) {
      toast.success('Password changed successfully');
      resetPwd();
    } else {
      toast.error(res.payload?.message || 'Failed');
    }
  };

  const onSendEmailOtp = async () => {
    setEmailError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      setEmailError('Enter a valid email address');
      return;
    }
    setEmailLoading(true);
    const res = await dispatch(sendEmailChangeOtp(newEmail));
    setEmailLoading(false);
    if (sendEmailChangeOtp.fulfilled.match(res)) {
      toast.success('OTP sent to new email');
      setEmailStep('otp');
    } else {
      const remaining = res.payload?.remaining;
      if (remaining) setCooldown(remaining);
      setEmailError(res.payload?.message || 'Failed to send OTP');
    }
  };

  const onVerifyEmailOtp = async () => {
    setEmailError('');
    if (emailOtp.length !== 6) {
      setEmailError('Enter the 6-digit OTP');
      return;
    }
    setEmailLoading(true);
    const res = await dispatch(
      verifyEmailChangeOtp({ newEmail, otp: emailOtp })
    );
    setEmailLoading(false);
    if (verifyEmailChangeOtp.fulfilled.match(res)) {
      toast.success('Email updated! Please log in again.');
      setTimeout(() => (window.location.href = '/admin/login'), 1500);
    } else {
      setEmailError(res.payload?.message || 'Verification failed');
    }
  };

  const onPhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('photo', file);
    const res = await dispatch(updatePhoto(fd));
    if (updatePhoto.fulfilled.match(res)) toast.success('Photo updated');
    else toast.error(res.payload?.message || 'Failed');
    e.target.value = '';
  };

  if (!user) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: '60vh' }}
      >
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  const initials = user.name
    ?.split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <Container className="py-4" style={{ maxWidth: 900 }}>
      <Row className="g-4">
        {/* Left — Avatar + Info */}
        <Col xs={12} md={3}>
          <Card
            className="text-center border-0 shadow-sm sticky-top"
            style={{ top: 80 }}
          >
            <Card.Body className="py-4">
              <div className="position-relative d-inline-block mb-3">
                {user.photo ? (
                  <img
                    src={getFileUrl(user.photo)}
                    alt={user.name}
                    className="rounded-circle object-fit-cover"
                    style={{ width: 72, height: 72 }}
                  />
                ) : (
                  <div
                    className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center"
                    style={{
                      width: 72,
                      height: 72,
                      fontSize: '1.5rem',
                      fontWeight: 700,
                    }}
                  >
                    {initials}
                  </div>
                )}
                <button
                  type="button"
                  className="btn btn-sm btn-light border position-absolute bottom-0 end-0 rounded-circle p-1"
                  style={{ width: 26, height: 26 }}
                  onClick={() => photoInputRef.current?.click()}
                  title="Change photo"
                  disabled={submitting}
                >
                  <FiCamera size={12} />
                </button>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="d-none"
                  onChange={onPhotoChange}
                />
              </div>
              <h6 className="mb-1 fw-bold">{user.name}</h6>
              <p className="text-muted" style={{ fontSize: '0.78rem' }}>
                {user.email}
              </p>
              <Badge bg="primary" className="text-uppercase">
                {user.role}
              </Badge>
            </Card.Body>
          </Card>
        </Col>

        {/* Right — Forms */}
        <Col xs={12} md={9}>
          {/* Name + Phone in one row */}
          <Card className="mb-3 border-0 shadow-sm">
            <Card.Body>
              <Row className="g-3">
                <Col sm={6}>
                  <h6 className="fw-semibold mb-2 d-flex align-items-center gap-2">
                    <FiUser size={14} /> Display Name
                  </h6>
                  <Form onSubmit={submitName(onSaveName)}>
                    <Form.Group className="mb-2">
                      <Form.Control
                        size="sm"
                        placeholder="Full name"
                        isInvalid={!!nameErrors.name}
                        {...regName('name', { required: 'Name is required' })}
                      />
                      <Form.Control.Feedback type="invalid">
                        {nameErrors.name?.message}
                      </Form.Control.Feedback>
                    </Form.Group>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={submitting || !nameDirty}
                    >
                      {submitting ? (
                        <Spinner size="sm" animation="border" />
                      ) : (
                        'Save'
                      )}
                    </Button>
                  </Form>
                </Col>
                <Col sm={6}>
                  <h6 className="fw-semibold mb-2 d-flex align-items-center gap-2">
                    <FiPhone size={14} /> Phone Number
                  </h6>
                  <Form onSubmit={submitPhone(onSavePhone)}>
                    <Form.Group className="mb-2">
                      <Form.Control
                        size="sm"
                        type="tel"
                        placeholder="+91 XXXXX XXXXX"
                        isInvalid={!!phoneErrors.phone}
                        {...regPhone('phone', {
                          pattern: {
                            value: /^[+\d\s\-()]{7,20}$/,
                            message: 'Invalid phone number',
                          },
                        })}
                      />
                      <Form.Control.Feedback type="invalid">
                        {phoneErrors.phone?.message}
                      </Form.Control.Feedback>
                    </Form.Group>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={submitting || !phoneDirty}
                    >
                      {submitting ? (
                        <Spinner size="sm" animation="border" />
                      ) : (
                        'Save'
                      )}
                    </Button>
                  </Form>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Email */}
          <Card className="mb-3 border-0 shadow-sm">
            <Card.Body>
              <h6 className="fw-semibold mb-2 d-flex align-items-center gap-2">
                <FiMail size={14} /> Email Address
              </h6>
              <Form.Control
                size="sm"
                value={user.email}
                readOnly
                className="bg-light mb-2"
              />

              {emailStep === 'idle' && (
                <Row className="g-2 align-items-end">
                  <Col sm={8}>
                    <Form.Control
                      size="sm"
                      type="email"
                      placeholder="New email address"
                      value={newEmail}
                      onChange={(e) => {
                        setNewEmail(e.target.value);
                        setEmailError('');
                      }}
                      isInvalid={!!emailError}
                    />
                    {emailError && (
                      <Form.Control.Feedback type="invalid">
                        {emailError}
                      </Form.Control.Feedback>
                    )}
                  </Col>
                  <Col sm={4}>
                    <Button
                      size="sm"
                      variant="primary"
                      className="w-100"
                      onClick={onSendEmailOtp}
                      disabled={emailLoading || !newEmail}
                    >
                      {emailLoading ? (
                        <Spinner size="sm" animation="border" />
                      ) : (
                        'Send OTP'
                      )}
                    </Button>
                  </Col>
                </Row>
              )}

              {emailStep === 'otp' && (
                <>
                  <p className="small text-muted mb-2">
                    OTP sent to <strong>{newEmail}</strong>
                  </p>
                  <Row className="g-2 align-items-end">
                    <Col sm={5}>
                      <Form.Control
                        size="sm"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="6-digit OTP"
                        value={emailOtp}
                        onChange={(e) => {
                          setEmailOtp(
                            e.target.value.replace(/\D/g, '').slice(0, 6)
                          );
                          setEmailError('');
                        }}
                        isInvalid={!!emailError}
                      />
                      {emailError && (
                        <Form.Control.Feedback type="invalid">
                          {emailError}
                        </Form.Control.Feedback>
                      )}
                    </Col>
                    <Col sm="auto">
                      <Button
                        size="sm"
                        variant="success"
                        onClick={onVerifyEmailOtp}
                        disabled={emailLoading}
                      >
                        {emailLoading ? (
                          <Spinner size="sm" animation="border" />
                        ) : (
                          'Verify'
                        )}
                      </Button>
                    </Col>
                    <Col sm="auto">
                      <Button
                        size="sm"
                        variant="outline-secondary"
                        onClick={() => {
                          setEmailStep('idle');
                          setEmailOtp('');
                          setEmailError('');
                        }}
                      >
                        Cancel
                      </Button>
                    </Col>
                  </Row>
                </>
              )}
            </Card.Body>
          </Card>

          {/* Change Password */}
          <Card className="mb-3 border-0 shadow-sm">
            <Card.Body>
              <h6 className="fw-semibold mb-3 d-flex align-items-center gap-2">
                <FiLock size={14} /> Change Password
              </h6>
              <Form onSubmit={submitPwd(onChangePassword)}>
                <Row className="g-3">
                  <Col sm={4}>
                    <Form.Label className="small mb-1">
                      Current Password
                    </Form.Label>
                    <InputGroup size="sm">
                      <Form.Control
                        type={showOldPwd ? 'text' : 'password'}
                        placeholder="Current password"
                        isInvalid={!!pwdErrors.oldPassword}
                        {...regPwd('oldPassword', { required: 'Required' })}
                      />
                      <Button
                        variant="outline-secondary"
                        type="button"
                        tabIndex={-1}
                        onClick={() => setShowOldPwd((v) => !v)}
                      >
                        {showOldPwd ? (
                          <FiEyeOff size={13} />
                        ) : (
                          <FiEye size={13} />
                        )}
                      </Button>
                      <Form.Control.Feedback type="invalid">
                        {pwdErrors.oldPassword?.message}
                      </Form.Control.Feedback>
                    </InputGroup>
                  </Col>
                  <Col sm={4}>
                    <Form.Label className="small mb-1">New Password</Form.Label>
                    <InputGroup size="sm">
                      <Form.Control
                        type={showNewPwd ? 'text' : 'password'}
                        placeholder="Min 6 characters"
                        isInvalid={!!pwdErrors.newPassword}
                        {...regPwd('newPassword', {
                          required: 'Required',
                          minLength: { value: 6, message: 'Min 6 chars' },
                        })}
                      />
                      <Button
                        variant="outline-secondary"
                        type="button"
                        tabIndex={-1}
                        onClick={() => setShowNewPwd((v) => !v)}
                      >
                        {showNewPwd ? (
                          <FiEyeOff size={13} />
                        ) : (
                          <FiEye size={13} />
                        )}
                      </Button>
                      <Form.Control.Feedback type="invalid">
                        {pwdErrors.newPassword?.message}
                      </Form.Control.Feedback>
                    </InputGroup>
                  </Col>
                  <Col sm={4}>
                    <Form.Label className="small mb-1">
                      Confirm Password
                    </Form.Label>
                    <InputGroup size="sm">
                      <Form.Control
                        type={showConfirmPwd ? 'text' : 'password'}
                        placeholder="Repeat new password"
                        isInvalid={!!pwdErrors.confirmPassword}
                        {...regPwd('confirmPassword', {
                          required: 'Required',
                          validate: (v) =>
                            v === watchPwd('newPassword') ||
                            'Passwords do not match',
                        })}
                      />
                      <Button
                        variant="outline-secondary"
                        type="button"
                        tabIndex={-1}
                        onClick={() => setShowConfirmPwd((v) => !v)}
                      >
                        {showConfirmPwd ? (
                          <FiEyeOff size={13} />
                        ) : (
                          <FiEye size={13} />
                        )}
                      </Button>
                      <Form.Control.Feedback type="invalid">
                        {pwdErrors.confirmPassword?.message}
                      </Form.Control.Feedback>
                    </InputGroup>
                  </Col>
                </Row>
                <div className="mt-3">
                  <Button
                    type="submit"
                    variant="danger"
                    size="sm"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <Spinner size="sm" animation="border" />
                    ) : (
                      'Change Password'
                    )}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
