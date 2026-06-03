import { Link } from "react-router-dom";
import { Container, Button } from "react-bootstrap";
import { useTranslation } from "react-i18next";
import './NotFound.scss';

export default function NotFound() {
  const { t } = useTranslation('notFound');
  return (
    <div className="bg-light min-vh-100 d-flex align-items-center">
      <Container>
        <div className="text-center py-5">
          <h1 className="display-1 fw-bold text-dark mb-3">404</h1>
          <h2 className="fw-bold mb-2">{t('title')}</h2>
          <p className="text-muted mx-auto mb-4" style={{ maxWidth: "400px" }}>
            {t('subtitle')}
          </p>
          <div className="d-flex justify-content-center gap-3 flex-wrap">
            <Link to="/"><Button variant="primary" size="md">{t('goHome')}</Button></Link>
            <Button variant="outline-secondary" size="md" onClick={() => window.history.back()}>{t('goBack')}</Button>
          </div>
        </div>
      </Container>
    </div>
  );
}
