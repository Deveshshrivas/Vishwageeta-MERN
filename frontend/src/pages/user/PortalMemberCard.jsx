import { useState, useEffect, useRef } from 'react';
import { Button, Spinner } from 'react-bootstrap';
import { toast } from 'react-toastify';
import jsPDF from 'jspdf';
import API from '../../utils/api';
import { useAuth } from '../../hooks/useAuth';

const BACKEND = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
const PUR = '#4a1a6b', PUR2 = '#6B2C91';

async function toBase64(url) {
  try {
    const res = await fetch(url, { credentials: 'include' });
    if (!res.ok) return null;
    const blob = await res.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  } catch { return null; }
}

function userIconSrc() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
    <rect width="100" height="100" fill="#ede8f5"/>
    <circle cx="50" cy="36" r="20" fill="#9b59b6"/>
    <ellipse cx="50" cy="85" rx="32" ry="22" fill="#9b59b6"/>
  </svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

export default function PortalMemberCard() {
  const { user } = useAuth();
  const cardRef = useRef(null);
  const [profile, setProfile] = useState(null);
  const [sub, setSub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [photoSrc, setPhotoSrc] = useState(userIconSrc());
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    Promise.all([
      API.get('/membership/profile'),
      API.get('/membership/my-subscription'),
    ]).then(async ([p, s]) => {
      const prof = p.data.profile;
      setProfile(prof);
      setSub(s.data.subscription);
      if (prof?.photo) {
        const b64 = await toBase64(`${BACKEND}/uploads/${prof.photo}`);
        if (b64) setPhotoSrc(b64);
      }
    }).catch(() => toast.error('Failed to load card data'))
      .finally(() => setLoading(false));
  }, []);

  const isActive = sub?.status === 'active';

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(cardRef.current, {
        scale: 3,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        logging: false,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.85);

      // Page slightly larger than CR80 with a background
      const pageW = 110, pageH = 74; // mm
      const cardW = 85.6, cardH = 54;
      const x = (pageW - cardW) / 2;
      const y = (pageH - cardH) / 2;

      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [pageW, pageH] });

      // Light purple-grey background
      pdf.setFillColor(237, 232, 245);
      pdf.rect(0, 0, pageW, pageH, 'F');

      // Card with subtle shadow effect (slightly larger dark rect behind)
      pdf.setFillColor(180, 160, 210);
      pdf.roundedRect(x + 1.5, y + 1.5, cardW, cardH, 3, 3, 'F');

      // Card image
      pdf.addImage(imgData, 'JPEG', x, y, cardW, cardH);

      pdf.save(`MemberCard-${profile.fullName.replace(/\s+/g, '-')}.pdf`);
    } catch {
      toast.error('Download failed');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <div className="text-center py-4"><Spinner animation="border" variant="warning" /></div>;

  if (!isActive || !profile) {
    return (
      <div className="text-center py-4 text-muted">
        <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>🔒</div>
        <p className="mb-0">{!isActive ? 'Active membership required.' : 'Complete your profile first.'}</p>
      </div>
    );
  }

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
        {/* Card — this exact div is screenshotted for the PDF */}
        <div ref={cardRef} style={{
          width: 380, background: '#fff', borderRadius: 14,
          overflow: 'hidden', fontFamily: 'Arial, sans-serif',
        }}>
          {/* Header */}
          <div style={{ background: `linear-gradient(135deg,${PUR},${PUR2})`, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src="/images/wb_logo1.png" alt="logo" crossOrigin="anonymous"
              style={{ width: 36, height: 36, objectFit: 'contain', background: 'white', borderRadius: '50%', padding: 3, flexShrink: 0 }} />
            <div>
              <div style={{ color: '#fff', fontWeight: 800, fontSize: '0.9rem' }}>Vishwa Geeta Pratishthan</div>
              <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.62rem', letterSpacing: '0.1em' }}>MEMBERSHIP CARD</div>
            </div>
          </div>

          {/* Body */}
          <div style={{ padding: '16px', display: 'flex', gap: 14 }}>
            <div style={{ flexShrink: 0 }}>
              <img src={photoSrc} alt="member" crossOrigin="anonymous"
                style={{ width: 72, height: 72, borderRadius: 8, objectFit: 'cover', border: `2px solid ${PUR2}` }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: '1rem', color: '#2d1b3d', marginBottom: 2 }}>{profile.fullName}</div>
              <div style={{ fontSize: '0.7rem', color: '#9b59b6', marginBottom: 8 }}>
                VGP-{String(user.id || '').padStart(5, '0')}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 12px' }}>
                {[
                  ['Plan', sub?.plan?.name],
                  ['Phone', profile.phone],
                  ['Valid From', sub?.startDate ? new Date(sub.startDate).toLocaleDateString('en-IN') : '—'],
                  ['Valid Till', sub?.endDate ? new Date(sub.endDate).toLocaleDateString('en-IN') : 'Lifetime'],
                ].map(([l, v]) => (
                  <div key={l}>
                    <div style={{ fontSize: '0.6rem', color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{l}</div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#2d1b3d' }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div style={{ background: '#f5f0ff', padding: '6px 16px', display: 'flex', justifyContent: 'space-between', fontSize: '0.62rem', color: '#9b59b6' }}>
            <span>www.vishwageeta.org</span>
            <span>Issued: {new Date().toLocaleDateString('en-IN')}</span>
          </div>
        </div>
      </div>

      <div className="text-center">
        <Button onClick={handleDownload} disabled={downloading}
          style={{ background: `linear-gradient(135deg,${PUR},${PUR2})`, border: 'none', borderRadius: 20, fontWeight: 600, padding: '8px 28px' }}>
          {downloading ? <><Spinner size="sm" className="me-1" />Generating…</> : '⬇ Download Card (PDF)'}
        </Button>
      </div>
    </>
  );
}
