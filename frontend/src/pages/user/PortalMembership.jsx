import { useState, useEffect } from 'react';
import { Card, Button, Badge, Spinner, Alert, Row, Col, Modal } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiRefreshCw, FiClock, FiCalendar, FiCreditCard } from 'react-icons/fi';
import { MdCardMembership } from 'react-icons/md';
import API from '../../utils/api';
import PortalMemberCard from './PortalMemberCard';

function daysLeft(d) {
  return d ? Math.ceil((new Date(d) - new Date()) / 86400000) : null;
}

export default function PortalMembership() {
  const [sub, setSub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCard, setShowCard] = useState(false);

  useEffect(() => {
    API.get('/membership/my-subscription')
      .then(r => setSub(r.data.subscription))
      .catch(() => toast.error('Failed to load subscription'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-5"><Spinner animation="border" variant="warning" /></div>;

  const isActive = sub?.status === 'active' && (!sub.endDate || new Date(sub.endDate) > new Date());
  const isExpired = sub?.status === 'expired' || (sub?.endDate && new Date(sub.endDate) <= new Date());
  const days = sub?.endDate ? daysLeft(sub.endDate) : null;
  const expiringSoon = days !== null && days <= 30 && days > 0;

  if (!sub) return (
    <div style={{ textAlign: 'center', padding: '56px 20px' }}>
      <MdCardMembership size={52} style={{ color: '#c8b0e8', marginBottom: 16 }} />
      <h5 style={{ fontWeight: 700, color: '#2d1b3d', marginBottom: 8 }}>No Membership Yet</h5>
      <p style={{ color: '#888', marginBottom: 24, fontSize: '0.9rem' }}>Choose a plan to unlock books and exclusive content.</p>
      <Button as={Link} to="/membership"
        style={{ background: 'linear-gradient(135deg,#6B2C91,#4a1a6b)', border: 'none', borderRadius: 30, fontWeight: 600, padding: '10px 32px' }}>
        View Plans
      </Button>
    </div>
  );

  return (
    <div style={{ maxWidth: 520 }}>

      {/* Renew alerts */}
      {expiringSoon && (
        <Alert variant="warning" style={{ borderRadius: 12, marginBottom: 16, fontSize: '0.88rem' }}>
          ⚠️ Your membership expires in <strong>{days} days</strong>.{' '}
          <Link to="/membership" style={{ fontWeight: 700 }}>Renew Now →</Link>
        </Alert>
      )}
      {isExpired && (
        <Alert variant="danger" style={{ borderRadius: 12, marginBottom: 16, fontSize: '0.88rem' }}>
          ❌ Your membership has expired.{' '}
          <Link to="/membership" style={{ fontWeight: 700, color: '#721c24' }}>Renew Now →</Link>
        </Alert>
      )}

      {/* Plan card */}
      <Card style={{ borderRadius: 18, border: 'none', boxShadow: '0 4px 24px rgba(107,44,145,0.12)', overflow: 'hidden' }}>
        {/* Card header strip */}
        <div style={{ background: isActive ? 'linear-gradient(135deg,#6B2C91,#4a1a6b)' : '#888', padding: '20px 24px', color: '#fff' }}>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <div style={{ fontSize: '0.72rem', opacity: 0.75, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>Current Plan</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800 }}>{sub.plan?.name || 'Membership'}</div>
            </div>
            <Badge bg={isActive ? 'light' : 'secondary'} text={isActive ? 'dark' : 'light'}
              style={{ fontSize: '0.75rem', padding: '6px 12px', borderRadius: 20 }}>
              {isActive ? '✅ Active' : isExpired ? '❌ Expired' : sub.status}
            </Badge>
          </div>
        </div>

        <Card.Body className="p-4">
          <Row className="g-3 mb-4">
            {[
              { icon: <FiCreditCard size={15} />, label: 'Amount Paid', value: `₹${Math.round(Number(sub.amount)).toLocaleString('en-IN')}` },
              { icon: <FiClock size={15} />, label: 'Receipt', value: sub.receiptNumber || `#${sub.id}` },
              { icon: <FiCalendar size={15} />, label: 'Start Date', value: sub.startDate ? new Date(sub.startDate).toLocaleDateString('en-IN') : '—' },
              { icon: <FiCalendar size={15} />, label: 'Valid Till', value: sub.endDate ? new Date(sub.endDate).toLocaleDateString('en-IN') : 'Lifetime' },
            ].map(({ icon, label, value }) => (
              <Col xs={6} key={label}>
                <div style={{ background: '#f8f4ff', borderRadius: 10, padding: '10px 12px' }}>
                  <div style={{ color: '#9b59b6', marginBottom: 4 }}>{icon}</div>
                  <div style={{ fontSize: '0.7rem', color: '#888' }}>{label}</div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#2d1b3d' }}>{value}</div>
                </div>
              </Col>
            ))}
          </Row>

          {/* Renew section — always visible */}
          <div style={{ background: isActive && !expiringSoon ? '#f0faf5' : '#fff8f0', border: `1px solid ${isActive && !expiringSoon ? '#b2dfdb' : '#f4a27a'}`, borderRadius: 12, padding: '14px 16px', marginBottom: 16 }}>
            <div style={{ fontSize: '0.82rem', color: '#555', marginBottom: 8 }}>
              {isActive && !expiringSoon
                ? '🎉 Your membership is active. You can renew after it expires.'
                : isExpired
                  ? '🔄 Renew your membership to continue accessing all features.'
                  : `⏰ Renew soon — only ${days} days remaining.`}
            </div>
            <Button as={Link} to="/membership" size="sm"
              style={{ background: 'linear-gradient(135deg,#6B2C91,#4a1a6b)', border: 'none', borderRadius: 20, fontWeight: 600, fontSize: '0.82rem' }}>
              <FiRefreshCw size={12} className="me-1" />
              {isExpired ? 'Renew Membership' : 'View / Renew Plans'}
            </Button>
          </div>

          <Button as={Link} to="/portal/membership/history" variant="outline-secondary" size="sm"
            style={{ borderRadius: 20, fontSize: '0.82rem', width: '100%' }}>
            💳 Payment History
          </Button>

          {isActive && (
            <Button onClick={() => setShowCard(true)} size="sm" className="mt-2"
              style={{ background: 'linear-gradient(135deg,#6B2C91,#4a1a6b)', border: 'none', borderRadius: 20, fontWeight: 600, fontSize: '0.82rem', width: '100%' }}>
              🪪 View Membership Card
            </Button>
          )}
        </Card.Body>
      </Card>

      {/* Membership Card Modal */}
      <Modal show={showCard} onHide={() => setShowCard(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title style={{ fontSize: '1rem', fontWeight: 700 }}>Membership Card</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          <PortalMemberCard />
        </Modal.Body>
      </Modal>
    </div>
  );
}
