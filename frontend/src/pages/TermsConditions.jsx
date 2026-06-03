import { useEffect, useState } from 'react';
import { Container, Spinner } from 'react-bootstrap';
import axios from 'axios';
import './PolicyPages.scss';

const API = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

export default function TermsConditions() {
  const [data, setData] = useState(null);

  useEffect(() => {
    axios.get(`${API}/api/site-settings`).then(r => setData(r.data.data)).catch(() => { });
  }, []);

  return (
    <>
      <div className="page-hero">
        <Container>
          <h1 className="page-hero__title">Terms &amp; Conditions</h1>
          <p className="page-hero__subtitle">Please read these terms carefully before using our services</p>
        </Container>
      </div>
      <Container className="my-5">
        {!data ? (
          <div className="text-center py-5"><Spinner animation="border" variant="warning" /></div>
        ) : (
          <>
            {data.termsUpdated && <p style={{ color: '#888', fontSize: '0.88rem' }}>Last updated: {data.termsUpdated}</p>}
            <div
              style={{ lineHeight: 1.9, color: '#444', fontSize: '0.97rem' }}
              dangerouslySetInnerHTML={{ __html: data.termsContent }}
            />
          </>
        )}
      </Container>
    </>
  );
}
