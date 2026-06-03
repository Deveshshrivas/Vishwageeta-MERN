import { useState, useEffect } from 'react';
import { Table, Badge, Spinner, Button } from 'react-bootstrap';
import { toast } from 'react-toastify';
import API from '../../utils/api';

function StatusBadge({ status }) {
  const map = { active: 'success', pending: 'warning', expired: 'danger', cancelled: 'secondary' };
  return <Badge bg={map[status] || 'secondary'} style={{ textTransform: 'capitalize' }}>{status}</Badge>;
}

export default function PortalPaymentHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    API.get('/membership/payment-history')
      .then(r => setHistory(r.data.history || []))
      .catch(() => toast.error('Failed to load history'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div />
        <Button size="sm" variant="outline-secondary" onClick={load} style={{ borderRadius: 20 }}>🔄 Refresh</Button>
      </div>
      {loading ? (
        <div className="text-center py-5"><Spinner animation="border" variant="warning" /></div>
      ) : history.length === 0 ? (
        <div className="text-center py-5 text-muted">No payment records found.</div>
      ) : (
        <div style={{ background: 'white', borderRadius: 16, boxShadow: '0 4px 20px rgba(107,44,145,0.08)', overflow: 'hidden' }}>
          <Table hover className="align-middle mb-0">
            <thead style={{ background: '#f8f5ff' }}>
              <tr><th>Receipt</th><th>Plan</th><th>Amount</th><th>Status</th><th>Start</th><th>Expiry</th><th>Payment ID</th></tr>
            </thead>
            <tbody>
              {history.map(h => (
                <tr key={h.id}>
                  <td style={{ fontSize: '0.82rem', color: '#888' }}>{h.receiptNumber || `#${h.id}`}</td>
                  <td style={{ fontWeight: 600 }}>{h.plan?.name || '—'}</td>
                  <td>₹{Number(h.amount).toLocaleString('en-IN')}</td>
                  <td><StatusBadge status={h.status} /></td>
                  <td style={{ fontSize: '0.85rem' }}>{h.startDate ? new Date(h.startDate).toLocaleDateString('en-IN') : '—'}</td>
                  <td style={{ fontSize: '0.85rem' }}>{h.endDate ? new Date(h.endDate).toLocaleDateString('en-IN') : h.status === 'active' ? 'Lifetime' : '—'}</td>
                  <td style={{ fontSize: '0.75rem', color: '#aaa', maxWidth: 130, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.razorpayPaymentId || '—'}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}
    </>
  );
}
