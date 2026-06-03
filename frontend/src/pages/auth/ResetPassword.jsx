import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Form, InputGroup } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { FiEye, FiEyeOff, FiLock } from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import './AdminLogin.scss';

function PwField({ label, name, register: reg, errors, rules, show, onToggle }) {
  return (
    <Form.Group>
      <Form.Label>{label}</Form.Label>
      <InputGroup>
        <InputGroup.Text className="login-input-addon">
          <FiLock size={15} />
        </InputGroup.Text>
        <Form.Control
          type={show ? 'text' : 'password'}
          isInvalid={!!errors[name]}
          {...reg(name, rules)}
        />
        <InputGroup.Text
          className="login-input-addon login-eye-addon"
          onClick={onToggle}
          style={{ cursor: 'pointer' }}
        >
          {show ? <FiEyeOff size={15} /> : <FiEye size={15} />}
        </InputGroup.Text>
        <Form.Control.Feedback type="invalid">
          {errors[name]?.message}
        </Form.Control.Feedback>
      </InputGroup>
    </Form.Group>
  );
}

export default function ResetPassword() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { resetPassword } = useAuth();
  const [show, setShow] = useState({ newPassword: false, confirm: false });

  const email = params.get('email') || '';
  const token = params.get('token') || '';

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async ({ newPassword }) => {
    try {
      await resetPassword({ email, token, newPassword });
      toast.success('Password reset! Please login.');
      navigate('/login');
    } catch (err) {
      toast.error(err?.message || 'Reset failed');
    }
  };

  return (
    <div className="login-page">
      <div className="login-blob login-blob-1" />
      <div className="login-blob login-blob-2" />
      <div className="login-blob login-blob-3" />

      <div className="login-card" style={{ maxWidth: 480 }}>
        <div className="login-form-panel">
          <div className="login-form-inner">
            <div className="login-icon-wrap">
              <FiLock size={26} color="white" />
            </div>
            <h4 className="login-title">Reset Password</h4>
            <p className="login-subtitle">Enter your new password below.</p>

            <Form onSubmit={handleSubmit(onSubmit)} className="login-form" noValidate>
              <PwField
                label="New Password"
                name="newPassword"
                register={register}
                errors={errors}
                show={show.newPassword}
                onToggle={() => setShow(s => ({ ...s, newPassword: !s.newPassword }))}
                rules={{
                  required: 'Password is required',
                  minLength: { value: 8, message: 'Minimum 8 characters' },
                }}
              />
              <PwField
                label="Confirm Password"
                name="confirm"
                register={register}
                errors={errors}
                show={show.confirm}
                onToggle={() => setShow(s => ({ ...s, confirm: !s.confirm }))}
                rules={{
                  required: 'Please confirm your password',
                  validate: v => v === watch('newPassword') || 'Passwords do not match',
                }}
              />

              <button type="submit" disabled={isSubmitting} className="login-btn">
                {isSubmitting ? <span className="login-spinner" /> : <><FiLock size={15} /> Reset Password</>}
              </button>

              <div style={{ textAlign: 'center', marginTop: 4 }}>
                <Link to="/login" style={{ fontSize: '0.82rem', color: '#6b2c91', textDecoration: 'none' }}>
                  ← Back to Login
                </Link>
              </div>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
