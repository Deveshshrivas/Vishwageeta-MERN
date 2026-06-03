import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Form, InputGroup } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { FiMail, FiArrowLeft } from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import './AdminLogin.scss';

export default function AdminForgotPassword() {
  const { forgotPassword } = useAuth();
  const [sent, setSent] = useState(false);
  const [sentEmail, setSentEmail] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async ({ email }) => {
    try {
      await forgotPassword(email);
      setSentEmail(email);
      setSent(true);
    } catch (err) {
      toast.error(err?.message || 'Something went wrong');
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
              <FiMail size={26} color="white" />
            </div>
            <h4 className="login-title">Forgot Password</h4>
            <p className="login-subtitle">
              {sent ? 'Check your inbox' : "Enter your admin email and we'll send a reset link."}
            </p>

            {sent ? (
              <div style={{ textAlign: 'center', padding: '8px 0' }}>
                <div style={{ fontSize: '3rem', marginBottom: 16 }}>📧</div>
                <p style={{ color: '#555', fontSize: '0.9rem', lineHeight: 1.7 }}>
                  If <strong>{sentEmail}</strong> is registered, a password reset link has been sent.
                  Check your spam folder too.
                </p>
                <Link
                  to="/admin/login"
                  className="login-btn"
                  style={{ display: 'inline-flex', marginTop: 16, textDecoration: 'none', width: '100%', justifyContent: 'center' }}
                >
                  <FiArrowLeft size={15} /> Back to Login
                </Link>
              </div>
            ) : (
              <Form onSubmit={handleSubmit(onSubmit)} className="login-form" noValidate>
                <Form.Group>
                  <Form.Label>Email Address</Form.Label>
                  <InputGroup>
                    <InputGroup.Text className="login-input-addon">
                      <FiMail size={15} />
                    </InputGroup.Text>
                    <Form.Control
                      type="email"
                      placeholder="admin@example.com"
                      isInvalid={!!errors.email}
                      {...register('email', {
                        required: 'Email is required',
                        pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' },
                      })}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.email?.message}
                    </Form.Control.Feedback>
                  </InputGroup>
                </Form.Group>

                <button type="submit" disabled={isSubmitting} className="login-btn">
                  {isSubmitting ? <span className="login-spinner" /> : <><FiMail size={15} /> Send Reset Link</>}
                </button>

                <div style={{ textAlign: 'center', marginTop: 4 }}>
                  <Link
                    to="/admin/login"
                    style={{ fontSize: '0.82rem', color: '#6b2c91', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  >
                    <FiArrowLeft size={13} /> Back to Login
                  </Link>
                </div>
              </Form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
