import { useState, useEffect } from 'react';
import { Form, Button, Row, Col, Spinner, Image } from 'react-bootstrap';
import { toast } from 'react-toastify';
import API from '../../utils/api';
import { useAuth } from '../../hooks/useAuth';

const BACKEND = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu & Kashmir', 'Ladakh'];

export default function PortalProfile() {
  const { fetchMe } = useAuth();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [preview, setPreview] = useState(null);
  const [form, setForm] = useState({ fullName: '', phone: '', dob: '', fatherName: '', state: '', city: '', address: '', occupation: '', photo: null });

  useEffect(() => {
    API.get('/membership/profile')
      .then(r => {
        const p = r.data.profile;
        if (p) {
          setForm({ fullName: p.fullName || '', phone: p.phone || '', dob: p.date_of_birth || '', fatherName: p.fatherName || '', state: p.state || '', city: p.city || '', address: p.address || '', occupation: p.occupation || '', photo: null });
          if (p.photo_url) setPreview(`${BACKEND}/uploads/${p.photo_url}`);
        }
      }).catch(() => { }).finally(() => setFetching(false));
  }, []);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const fd = new FormData();
      // Map frontend field names to backend column names
      const fieldMap = {
        fullName: 'fullName',
        phone: 'phone',
        dob: 'date_of_birth',
        fatherName: 'fatherName',
        state: 'state',
        city: 'city',
        address: 'address',
        occupation: 'occupation',
        photo: 'photo',
      };
      Object.entries(form).forEach(([k, v]) => {
        if (v !== null) {
          const backendKey = fieldMap[k] || k;
          fd.append(backendKey, v);
        }
      });
      await API.post('/membership/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      // Also sync fullName → User.name so sidebar updates
      if (form.fullName?.trim()) {
        await API.put('/auth/profile/name', { name: form.fullName.trim() }).catch(() => { });
      }
      await fetchMe();
      window.dispatchEvent(new Event('profile-updated'));
      toast.success('Profile saved!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setLoading(false); }
  };

  if (fetching) return <><div className="text-center py-5"><Spinner animation="border" variant="warning" /></div></>;

  return (
    <>
      <div style={{ maxWidth: 680, margin: '0 auto', background: 'white', borderRadius: 16, padding: '32px', boxShadow: '0 4px 24px rgba(107,44,145,0.08)' }}>
        <div className="text-center mb-4">
          <div style={{ position: 'relative', display: 'inline-block' }}>
            {preview ? <Image src={preview} roundedCircle style={{ width: 90, height: 90, objectFit: 'cover', border: '3px solid #6B2C91' }} /> : <div style={{ width: 90, height: 90, borderRadius: '50%', background: '#f0e8ff', border: '3px dashed #6B2C91', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem' }}>👤</div>}
            <label htmlFor="pp-photo" style={{ position: 'absolute', bottom: 0, right: 0, background: '#6B2C91', color: 'white', borderRadius: '50%', width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '0.75rem' }}>✏️</label>
            <input id="pp-photo" type="file" accept="image/*" style={{ display: 'none' }} onChange={e => { const f = e.target.files[0]; if (f) { set('photo', f); setPreview(URL.createObjectURL(f)); } }} />
          </div>
        </div>
        <Form onSubmit={handleSubmit}>
          <Row className="g-3">
            <Col md={6}><Form.Group><Form.Label>Full Name *</Form.Label><Form.Control value={form.fullName} onChange={e => set('fullName', e.target.value)} required /></Form.Group></Col>
            <Col md={6}><Form.Group><Form.Label>Phone *</Form.Label><Form.Control value={form.phone} onChange={e => set('phone', e.target.value)} required /></Form.Group></Col>
            <Col md={6}><Form.Group><Form.Label>Date of Birth *</Form.Label><Form.Control type="date" value={form.dob} onChange={e => set('dob', e.target.value)} required /></Form.Group></Col>
            <Col md={6}><Form.Group><Form.Label>Father's Name *</Form.Label><Form.Control value={form.fatherName} onChange={e => set('fatherName', e.target.value)} required /></Form.Group></Col>
            <Col md={6}><Form.Group><Form.Label>State *</Form.Label><Form.Select value={form.state} onChange={e => set('state', e.target.value)} required><option value="">Select State</option>{STATES.map(s => <option key={s} value={s}>{s}</option>)}</Form.Select></Form.Group></Col>
            <Col md={6}><Form.Group><Form.Label>City *</Form.Label><Form.Control value={form.city} onChange={e => set('city', e.target.value)} required /></Form.Group></Col>
            <Col md={12}><Form.Group><Form.Label>Address *</Form.Label><Form.Control as="textarea" rows={2} value={form.address} onChange={e => set('address', e.target.value)} required /></Form.Group></Col>
            <Col md={12}><Form.Group><Form.Label>Occupation</Form.Label><Form.Control value={form.occupation} onChange={e => set('occupation', e.target.value)} /></Form.Group></Col>
          </Row>
          <Button type="submit" disabled={loading} className="mt-4 w-100" style={{ background: 'linear-gradient(135deg,#6B2C91,#4a1a6b)', border: 'none', borderRadius: 30, fontWeight: 600, padding: '11px' }}>
            {loading ? <Spinner size="sm" /> : 'Save Profile'}
          </Button>
        </Form>
      </div>
    </>
  );
}
