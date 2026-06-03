import { useState, useEffect } from 'react';
import { Row, Col, Spinner, Button, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiBookOpen, FiLock } from 'react-icons/fi';
import { HiOutlineBookOpen } from 'react-icons/hi';
import API, { getFileUrl } from '../../utils/api';

const BACKEND = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

export default function PortalBooks() {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasMembership, setHasMembership] = useState(false);

  useEffect(() => {
    API.get('/membership/my-subscription')
      .then(d => {
        const sub = d.data.subscription;
        const active = sub?.status === 'active' && (!sub.endDate || new Date(sub.endDate) > new Date());
        setHasMembership(active);
      })
      .catch(() => { });
    API.get('/books').then(r => setBooks(r.data.data || [])).catch(() => toast.error('Failed to load books')).finally(() => setLoading(false));
  }, []);

  const openReader = (id) => {
    if (!hasMembership) { navigate('/membership'); return; }
    window.open(`/books/${id}`, '_blank');
  };

  const downloadBook = async (id) => {
    try {
      const r = await API.get(`/books/${id}/pdf-token`);
      const token = r.data.token;
      const a = document.createElement('a');
      a.href = `/api/books/${id}/pdf?token=${token}&download=1`;
      a.target = '_blank';
      a.click();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Download failed');
    }
  };

  return (
    <>
      {!hasMembership && (
        <div style={{ background: '#fff3cd', borderRadius: 12, padding: '12px 20px', marginBottom: 20, fontSize: '0.88rem', color: '#856404' }}>
          🔒 Active membership required to read or download books.{' '}
          <a href="/membership" style={{ fontWeight: 600, color: '#856404' }}>Get Membership →</a>
        </div>
      )}

      {loading ? (
        <div className="text-center py-5"><Spinner animation="border" variant="warning" /></div>
      ) : books.length === 0 ? (
        <div className="text-center py-5 text-muted"><FiBookOpen size={40} className="mb-3 d-block mx-auto" /><p>No books available.</p></div>
      ) : (
        <Row className="g-3">
          {books.map(book => (
            <Col key={book.id} xs={6} sm={4} md={3} lg={2}>
              <div style={{ background: 'white', borderRadius: 12, overflow: 'hidden', boxShadow: '0 2px 12px rgba(107,44,145,0.08)', height: '100%', display: 'flex', flexDirection: 'column' }}>
                <div style={{ position: 'relative', paddingTop: '140%', background: '#f0e8ff' }}>
                  {book.coverImage ? (
                    <img src={getFileUrl(book.coverImage)} alt={book.title} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FiBookOpen size={36} color="#9b59b6" />
                    </div>
                  )}
                  {book.category && (
                    <span style={{ position: 'absolute', top: 6, left: 6, background: '#6B2C91', color: 'white', fontSize: '0.62rem', padding: '2px 7px', borderRadius: 10, fontWeight: 600 }}>{book.category}</span>
                  )}
                </div>
                <div style={{ padding: '10px 10px 12px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#2d1b3d', marginBottom: 2, lineHeight: 1.3 }}>{book.title}</div>
                  <div style={{ fontSize: '0.72rem', color: '#888', marginBottom: 10 }}>by {book.author}</div>
                  <div className="d-flex gap-1 mt-auto">
                    <button onClick={() => openReader(book.id)} style={{ flex: 1, background: hasMembership ? 'linear-gradient(135deg,#6B2C91,#4a1a6b)' : '#e0d8f0', color: hasMembership ? 'white' : '#888', border: 'none', borderRadius: 8, padding: '5px 4px', fontSize: '0.72rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
                      {hasMembership ? <HiOutlineBookOpen size={13} /> : <FiLock size={12} />}
                      {hasMembership ? 'Read' : 'Locked'}
                    </button>
                    {hasMembership && (
                      <button onClick={() => downloadBook(book.id)} style={{ background: '#27ae60', color: 'white', border: 'none', borderRadius: 8, padding: '5px 8px', fontSize: '0.72rem', cursor: 'pointer' }} title="Download">⬇️</button>
                    )}
                  </div>
                </div>
              </div>
            </Col>
          ))}
        </Row>
      )}
    </>
  );
}
