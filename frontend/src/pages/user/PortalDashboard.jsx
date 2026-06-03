import { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Badge, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiCreditCard, FiBook, FiFileText, FiUser, FiAward,
  FiClock, FiGlobe, FiBookOpen, FiCalendar,
} from 'react-icons/fi';
import { MdCardMembership } from 'react-icons/md';
import API from '../../utils/api';
import { useAuth } from '../../hooks/useAuth';

const EXAM_STATUS_BADGE = {
  pending_payment: ['warning', 'Pending Payment'],
  confirmed: ['primary', 'Confirmed'],
  expired: ['danger', 'Expired'],
  cancelled: ['secondary', 'Cancelled'],
  completed: ['success', 'Completed'],
};

function canStartNow(app) {
  if (app.status !== 'confirmed') return false;
  const exam = app.exam || {};
  if (!exam.start_datetime) return false;
  const now = new Date();
  const start = new Date(exam.start_datetime);
  const end = new Date(start.getTime() + (exam.duration_minutes || 0) * 60 * 1000);
  return now >= start && now <= end;
}

export default function PortalDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/exams/student/my-applications')
      .then(r => setApplications(r.data.applications || []))
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>;

  const confirmed = applications.filter(a => a.status === 'confirmed');
  const pending = applications.filter(a => a.status === 'pending_payment');

  return (
    <>
      <div className="mb-1" style={{ color: '#888', fontSize: '0.82rem' }}>Welcome back,</div>
      <h4 style={{ fontWeight: 800, color: '#1a3a35', marginBottom: 24 }}>{user?.name || 'Student'}</h4>

      {/* Stats */}
      <Row className="g-3 mb-4">
        {[
          { label: 'Registered Exams', value: confirmed.length, color: '#007d6f', icon: <FiAward size={20} /> },
          { label: 'Pending Payment', value: pending.length, color: '#f59e0b', icon: <FiFileText size={20} /> },
          { label: 'Total Applied', value: applications.length, color: '#6366f1', icon: <FiCalendar size={20} /> },
        ].map(s => (
          <Col xs={12} sm={4} key={s.label}>
            <Card style={{ borderRadius: 14, border: 'none', boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}>
              <Card.Body className="p-3 d-flex align-items-center gap-3">
                <div style={{ width: 44, height: 44, borderRadius: 12, background: `${s.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color, flexShrink: 0 }}>
                  {s.icon}
                </div>
                <div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
                  <div style={{ fontSize: '0.75rem', color: '#888', marginTop: 2 }}>{s.label}</div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* My Exams */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h6 style={{ fontWeight: 700, color: '#1a3a35', margin: 0 }}>My Exams</h6>
        <Button as={Link} to="/portal/exams" size="sm" variant="outline-primary" style={{ borderRadius: 20, fontSize: '0.78rem' }}>
          View All
        </Button>
      </div>

      {applications.length === 0 ? (
        <Card style={{ borderRadius: 14, border: '2px dashed #dee2e6', marginBottom: 24 }}>
          <Card.Body className="text-center p-4">
            <FiAward size={36} className="text-muted mb-2 d-block mx-auto" />
            <p className="text-muted small mb-2">No exams registered yet</p>
            <Button as={Link} to="/geeta-exam" size="sm" style={{ background: 'linear-gradient(135deg,#007d6f,#005a50)', border: 'none', borderRadius: 20, fontWeight: 600 }}>
              Browse Exams
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <Row className="g-3 mb-4">
          {applications.slice(0, 3).map(app => {
            const [badgeBg, badgeLabel] = EXAM_STATUS_BADGE[app.status] || ['secondary', app.status];
            const exam = app.exam || {};
            const canStart = canStartNow(app);
            const hasResult = app.attempts?.some(a => a.status === 'completed');

            return (
              <Col key={app.id} xs={12} md={6} lg={4}>
                <Card style={{ borderRadius: 14, border: 'none', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', borderTop: '3px solid #007d6f', height: '100%' }}>
                  <Card.Body className="p-3 d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <h6 style={{ fontWeight: 700, fontSize: '0.88rem', color: '#1a3a35', margin: 0 }}>{exam.title || 'Exam'}</h6>
                      <Badge bg={badgeBg} style={{ fontSize: '0.68rem', flexShrink: 0, marginLeft: 6 }}>{badgeLabel}</Badge>
                    </div>
                    <div style={{ fontSize: '0.76rem', color: '#666', marginBottom: 10 }}>
                      {exam.start_datetime && (
                        <div className="d-flex align-items-center gap-1 mb-1">
                          <FiCalendar size={11} style={{ color: '#007d6f' }} />
                          <span>{new Date(exam.start_datetime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                        </div>
                      )}
                      {exam.duration_minutes && (
                        <div className="d-flex align-items-center gap-1">
                          <FiClock size={11} style={{ color: '#007d6f' }} />
                          <span>{exam.duration_minutes} min</span>
                        </div>
                      )}
                    </div>
                    <div className="mt-auto">
                      {canStart && !hasResult && (
                        <Button size="sm" variant="success" className="w-100" onClick={() => navigate(`/portal/exams/${app.uuid}/session`)}>
                          🎯 Start Exam
                        </Button>
                      )}
                      {!canStart && app.status === 'confirmed' && !hasResult && (
                        <div style={{ fontSize: '0.73rem', color: '#888', textAlign: 'center', background: '#f8f9fa', borderRadius: 8, padding: '5px 8px' }}>
                          ⏰ Starts {new Date(exam.start_datetime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                        </div>
                      )}
                      {hasResult && (
                        <Button size="sm" variant="outline-primary" className="w-100" as={Link} to={`/portal/exams/${app.uuid}/result`}>
                          📊 View Result
                        </Button>
                      )}
                      {app.status === 'pending_payment' && (
                        <Button size="sm" variant="outline-warning" className="w-100" as={Link} to={`/exams/${exam.id}`}>
                          Complete Payment
                        </Button>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}

      {/* Quick links */}
      <h6 style={{ fontWeight: 700, color: '#1a3a35', marginBottom: 12 }}>Quick Links</h6>
      <div className="d-flex flex-wrap gap-2">
        {[
          { icon: <FiAward size={13} />, label: 'My Exams', to: '/portal/exams' },
          { icon: <FiFileText size={13} />, label: 'Browse Exams', to: '/exams' },
          { icon: <FiBookOpen size={13} />, label: 'Geeta Exam', to: '/geeta-exam' },
          { icon: <FiGlobe size={13} />, label: 'Main Site', to: '/' },
        ].map(l => (
          <Button key={l.to} as={Link} to={l.to} size="sm" variant="outline-secondary" style={{ borderRadius: 20, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 5 }}>
            {l.icon} {l.label}
          </Button>
        ))}
      </div>
    </>
  );
}
