import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Form, Button, Row, Col, Alert } from 'react-bootstrap';
import { toast } from 'react-toastify';
import DonationSlip from './DonationSlip';
import CaptchaBox from './CaptchaBox';
import { createDonationOrderApi } from '../features/donations/donations.service';
import { INDIAN_STATES } from '../constants/indianStates';

const QUICK_AMOUNTS = [500, 1000, 2500, 5000, 10000];

function DonationForm() {
  const [loading, setLoading] = useState(false);
  const [slipData, setSlipData] = useState(null);
  const [quickAmt, setQuickAmt] = useState(null);

  // captcha state (FIXED)
  const [captchaValue, setCaptchaValue] = useState('');
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [captchaError, setCaptchaError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    trigger,
    formState: { errors }
  } = useForm({
    defaultValues: { amount: '' }
  });

  const amountVal = watch('amount');

  const resetAll = () => {
    reset();
    setQuickAmt(null);
    setCaptchaValue('');
    setCaptchaResetKey(k => k + 1);
    setCaptchaError('');
  };

  const pickQuick = (amt) => {
    setQuickAmt(amt);
    setValue('amount', amt, { shouldValidate: true });
    trigger('panNumber');
  };

  const onSubmit = async (data) => {
    // captcha validation
    if (!captchaValue || captchaValue.length !== 6) {
      setCaptchaError('Please enter the captcha correctly.');
      return;
    }

    setCaptchaError('');
    setLoading(true);

    try {
      const payload = {
        ...data,
        captcha: captchaValue
      };

      const orderData = await createDonationOrderApi({ ...payload });

      if (!orderData.success) throw new Error(orderData.message);

      resetAll();
      window.location.href = orderData.redirectUrl;

    } catch (err) {
      const msg = err?.response?.data?.message;

      if (msg?.toLowerCase().includes('captcha')) {
        setCaptchaError(msg);
      } else {
        toast.error('Unable to process your donation right now. Please try again later.');
      }

      setCaptchaValue('');
      setCaptchaResetKey(k => k + 1);
      setLoading(false);
    }
  };

  if (slipData) {
    return <DonationSlip donation={slipData} onClose={() => setSlipData(null)} />;
  }

  return (
    <Form onSubmit={handleSubmit(onSubmit)} noValidate>

      {/* Amount */}
      <h6 className="fw-bold mb-3" style={{ color: '#007d6f' }}>Donation Amount</h6>

      <div className="d-flex gap-2 flex-wrap mb-2">
        {QUICK_AMOUNTS.map(amt => (
          <button
            key={amt}
            type="button"
            onClick={() => pickQuick(amt)}
            style={{
              padding: '6px 16px',
              borderRadius: 20,
              border: '2px solid #007d6f',
              cursor: 'pointer',
              background: quickAmt === amt ? '#007d6f' : 'white',
              color: quickAmt === amt ? 'white' : '#007d6f',
              fontWeight: 600,
              fontSize: '0.88rem',
            }}
          >
            ₹{amt.toLocaleString('en-IN')}
          </button>
        ))}
      </div>

      <Form.Group className="mb-1">
        <Form.Control
          type="number"
          placeholder="Enter amount (min ₹100)"
          isInvalid={!!errors.amount}
          {...register('amount', {
            required: 'Amount is required',
            min: { value: 100, message: 'Minimum donation is ₹100' },
          })}
          onChange={(e) => {
            setQuickAmt(null);
            setValue('amount', e.target.value, { shouldValidate: true });
            trigger('panNumber');
          }}
        />
        <Form.Control.Feedback type="invalid">
          {errors.amount?.message}
        </Form.Control.Feedback>
      </Form.Group>

      {amountVal >= 100 && (
        <small className="text-muted d-block mb-3">
          You are donating <strong>₹{Number(amountVal).toLocaleString('en-IN')}</strong>
        </small>
      )}

      {/* Personal Info */}
      <h6 className="fw-bold mb-3 mt-4" style={{ color: '#007d6f' }}>Personal Information</h6>

      <Form.Group className="mb-3">
        <Form.Label>Full Name *</Form.Label>
        <Form.Control
          type="text"
          isInvalid={!!errors.donorName}
          placeholder='Enter full name'
          {...register('donorName', {
            required: 'Full name is required',
            minLength: { value: 3, message: 'Minimum 3 characters' },
          })}
        />
      </Form.Group>

      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Email *</Form.Label>
            <Form.Control
              type="email"
              isInvalid={!!errors.email}
              placeholder='Enter email'
              {...register('email', {
                required: 'Email required',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' },
              })}
            />
          </Form.Group>
        </Col>

        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Mobile *</Form.Label>
            <Form.Control
              type="tel"
              isInvalid={!!errors.mobile}
              placeholder='Enter mobile number'
              {...register('mobile', {
                required: 'Mobile required',
                pattern: { value: /^[6-9]\d{9}$/, message: 'Invalid mobile' },
              })}
            />
          </Form.Group>
        </Col>
      </Row>

      {/* PAN */}
      <Form.Group className="mb-3">
        <Form.Label>
          PAN Number{' '}
          {Number(amountVal) > 2000 ? (
            <span className="text-danger">*</span>
          ) : (
            <span className="text-muted" style={{ fontSize: '0.8rem' }}>
              (Required only for donations above ₹2,000)
            </span>
          )}
        </Form.Label>

        <Form.Control
          type="text"
          maxLength={10}
          isInvalid={!!errors.panNumber}
          placeholder="Enter PAN number"
          {...register('panNumber', {
            validate: (val) => {
              const amt = Number(amountVal);
              if (amt > 2000 && !val) return 'PAN required above ₹2,000';
              if (val && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(val)) return 'Invalid PAN';
              return true;
            },
          })}
          onChange={(e) =>
            setValue('panNumber', e.target.value.toUpperCase(), { shouldValidate: true })
          }
        />

        <Form.Control.Feedback type="invalid">
          {errors.panNumber?.message}
        </Form.Control.Feedback>

        {/* Help text */}
        {!errors.panNumber && (
          <Form.Text className="text-muted">
            {Number(amountVal) > 2000 && (
              <span className="text-warning fw-semibold">
                ⚠ PAN is mandatory for donations exceeding ₹2,000
              </span>
            )}
          </Form.Text>
        )}
      </Form.Group>


      {/* Address */}
      <h6 className="fw-bold mb-3 mt-4" style={{ color: '#007d6f' }}>Address</h6>

      <Row>
        <Col md={4}>
          <Form.Control
            placeholder="Pincode"
            {...register('pincode', { required: true })}
          />
        </Col>
        <Col md={4}>
          <Form.Select {...register('state', { required: true })}>
            <option value="">State</option>
            {INDIAN_STATES.map(s => <option key={s}>{s}</option>)}
          </Form.Select>
        </Col>
        <Col md={4}>
          <Form.Control placeholder="City" {...register('city', { required: true })} />
        </Col>
      </Row>

      <Form.Group className="mt-3">
        <Form.Control
          as="textarea"
          rows={2}
          placeholder="Full Address"
          {...register('address', { required: true })}
        />
      </Form.Group>

      {/* CAPTCHA */}
      <h6 className="fw-bold mt-4" style={{ color: '#007d6f' }}>Security Verification</h6>

      <div className="p-3 border rounded bg-light mb-3">
        <CaptchaBox
          onChange={setCaptchaValue}   // FIXED
          resetKey={captchaResetKey}
        />

        {captchaError && (
          <div className="text-danger mt-2" style={{ fontSize: '0.85rem' }}>
            {captchaError}
          </div>
        )}
      </div>

      <Alert variant="info" className="py-2">
        🔒 Secure payment via PhonePe
      </Alert>

      <Button type="submit" disabled={loading} className="w-100">
        {loading ? 'Processing...' : 'Submit'}
      </Button>

    </Form>
  );
}

export default DonationForm;


