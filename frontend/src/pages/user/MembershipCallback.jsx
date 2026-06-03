import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Spinner, Button } from 'react-bootstrap';
import { toast } from 'react-toastify';
import API from '../../utils/api';
import MembershipSlip from '../../components/MembershipSlip';

export default function MembershipCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying');
  const [sub, setSub] = useState(null);

  useEffect(() => {
    const ref = searchParams.get('ref');
    if (!ref) {
      navigate('/membership');
      return;
    }

    let attempts = 0;
    const poll = async () => {
      try {
        const { data } = await API.get(
          `/membership/subscription-status/${ref}`
        );
        if (data.status === 'active') {
          setSub(data.subscription);
          setStatus('success');
        } else if (data.status === 'failed') {
          setStatus('failed');
        } else if (attempts < 10) {
          attempts++;
          setTimeout(poll, 2000);
        } else {
          setStatus('failed');
          toast.error(
            'Payment status could not be confirmed. Contact support.'
          );
        }
      } catch {
        setStatus('failed');
      }
    };
    poll();
  }, []);

  if (status === 'verifying')
    return (
      <div
        style={{
          minHeight: '60vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <Spinner animation="border" variant="warning" />
        <p style={{ color: '#6B2C91', fontWeight: 600 }}>
          Verifying your payment…
        </p>
      </div>
    );

  if (status === 'failed')
    return (
      <div
        style={{
          minHeight: '60vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 12,
          textAlign: 'center',
          padding: '0 20px',
        }}
      >
        <div style={{ fontSize: '3.5rem' }}>❌</div>
        <h4 style={{ fontWeight: 700, color: '#c0392b' }}>Payment Failed</h4>
        <p className="text-muted mb-1">
          Your membership could not be activated.
        </p>
        <p style={{ fontSize: '0.85rem', color: '#888', maxWidth: 400 }}>
          If your amount was deducted, it will be refunded within 5–7 business
          days.
        </p>
        <div className="d-flex gap-2 flex-wrap justify-content-center mt-2">
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={() => navigate('/membership')}
          >
            ← Try Again
          </Button>
          <Button
            variant="outline-primary"
            size="sm"
            onClick={() => navigate('/portal/membership')}
          >
            View My Membership
          </Button>
        </div>
      </div>
    );

  // Build a normalised data object that Slip understands
  const slipData = sub
    ? {
        receiptNumber: sub.receiptNumber || `MEM-${sub.id}`,
        donorName: sub.profile?.fullName || sub.user?.name || '—',
        email: sub.user?.email || '—',
        mobile: sub.profile?.phone || '—',
        planName: sub.plan?.name || '—',
        duration:
          sub.plan?.durationType === 'lifetime'
            ? 'Lifetime'
            : `${sub.plan?.durationValue} ${sub.plan?.durationType}`,
        startDate: sub.startDate,
        endDate: sub.endDate || null,
        transactionId: sub.transactionId || null,
        amount: sub.amount,
        createdAt: sub.createdAt,
      }
    : null;

  return (
    <div style={{ maxWidth: 680, margin: '40px auto', padding: '0 16px' }}>
      {slipData && (
        <MembershipSlip
          subscription={slipData}
          onClose={() => navigate('/portal/membership')}
          autoDownload
        />
      )}
      <p
        style={{
          textAlign: 'center',
          marginTop: 16,
          fontSize: '0.82rem',
          color: '#888',
        }}
      >
        Your membership is now active. Visit{' '}
        <a
          href="/portal/membership"
          style={{ color: '#6B2C91', fontWeight: 600 }}
        >
          My Membership
        </a>{' '}
        to view your plan details and download your membership card.
      </p>
    </div>
  );
}
