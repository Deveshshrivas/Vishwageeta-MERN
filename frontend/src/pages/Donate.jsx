import { Container, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import DonationForm from "../components/DonationForm";
import { DONATE_DEFAULT_BANK } from "../constants/donate";
import "./Donate.scss";

export default function Donate() {
  const { t } = useTranslation("donate");

  const bd = DONATE_DEFAULT_BANK;

  return (
    <div className="donate-page">
      {/* Hero */}
      <div className="donate-hero">
        <Container className="donate-hero-content">
          <h1>{t('heroTitle')}</h1>
        </Container>
      </div>

      {/* Main Content */}
      <Container className="py-5">
          <Row className="g-4">
            {/* Left — Form */}
            <Col lg={7}>
              <div className="donate-form-card">
                <div className="donate-form-header">
                  <div>
                    <h4>Donate Online</h4>
                  </div>
                </div>
                <div className="donate-form-body">
                  <DonationForm />
                </div>
              </div>
            </Col>

            {/* Right — Info */}
            <Col lg={5}>
              {/* Akshay Nidhi CTA */}
              <div className="donate-akshay-cta mb-4">
                <div className="donate-akshay-cta-icon">🪔</div>
                <div>
                  <div className="donate-akshay-cta-title">Akshay Nidhi Contribution</div>
                  <div className="donate-akshay-cta-desc">
                    Contribute as per your capacity to the Akshay Nidhi fund established for Shri Gita Ji.
                  </div>
                </div>
                <Link to="/akshay-nidhi" className="donate-akshay-cta-btn">Contribute Now →</Link>
              </div>

              {/* QR + Bank Details Card */}
              <div className="donate-bank-card mb-4">
                <h5 className="donate-info-title">
                  <span>🏦</span> {t('bankDetails.title')}
                </h5>
                <p className="donate-bank-subtitle">
                  {t('bankDetails.subtitle')}
                </p>

                {/* QR Image */}
                <div className="donate-qr-image-wrap mb-3">
                  <img src="/images/payment_qrcode.jpeg" alt="UPI QR Code" className="donate-qr-image" />
                </div>

                {/* Bank Details */}
                <div className="donate-bank-details">
                  <div className="donate-bank-row">
                    <span className="donate-bank-label">{t('bankDetails.accountHolder')}</span>
                    <span className="donate-bank-value">{bd.accountHolder}</span>
                  </div>
                  <div className="donate-bank-row">
                    <span className="donate-bank-label">{t('bankDetails.bank')}</span>
                    <span className="donate-bank-value">{bd.bankName}</span>
                  </div>
                  <div className="donate-bank-row">
                    <span className="donate-bank-label">{t('bankDetails.branch')}</span>
                    <span className="donate-bank-value">{bd.branch}</span>
                  </div>
                  <div className="donate-bank-row">
                    <span className="donate-bank-label">{t('bankDetails.accountType')}</span>
                    <span className="donate-bank-value">{bd.accountType}</span>
                  </div>
                  <div className="donate-bank-row highlight">
                    <span className="donate-bank-label">{t('bankDetails.accountNumber')}</span>
                    <span className="donate-bank-value mono">{bd.accountNumber}</span>
                  </div>
                  <div className="donate-bank-row highlight">
                    <span className="donate-bank-label">{t('bankDetails.ifsc')}</span>
                    <span className="donate-bank-value mono">{bd.ifsc}</span>
                  </div>
                </div>
              </div>

              {/* Help Section */}
              <div className="donate-info-card">
                <h5 className="donate-info-title">
                  <span>🙋</span> Help
                </h5>
                <p
                  style={{
                    fontSize: "0.88rem",
                    color: "#555",
                    lineHeight: 1.6,
                    margin: 0,
                  }}
                >
                  Help content
                </p>
              </div>
            </Col>
          </Row>
      </Container>

      {/* -- Participation Section -- */}
      <div className="donate-sahbhagita">
        <Container>
          <div className="text-center mb-5">
            <div className="donate-sahbhagita-badge">
              {t('participation.badge')}
            </div>
            <h2 className="donate-sahbhagita-title">{t('participation.title')}</h2>
            <p className="donate-sahbhagita-sub">
              {t('participation.subtitle')}
            </p>
          </div>
          <div className="donate-sahbhagita-grid">
            {[
              {
                icon: "🏠",
                text: "By organising Gita self-study at your home",
              },
              {
                icon: "📚",
                text: "By donating Shrimad Bhagavad Gita books published by Gita Press",
              },
              {
                icon: "⏰",
                text: "By donating your time for Gita propagation",
              },
              {
                icon: "🤝",
                text: "By contacting various sections of society for Gita self-study",
              },
              {
                icon: "⛪",
                text: "By organising Gita Chaupal and Gita self-study in temples, societies, institutions and gurukuls",
              },
              {
                icon: "🏫",
                text: "By organising Gita verse recitation, essays, competitions and seminars in private and government educational institutions",
              },
              {
                icon: "🌿",
                text: "By organising Gita Chaupal in the locality and nearby villages",
              },
              {
                icon: "🏢",
                text: "By joining various responsibilities in the branches of Vishwa Geeta Pratishthanam",
              },
              {
                icon: "📢",
                text: "By cooperating in publication, propagation and management according to your capacity",
              },
              {
                icon: "💰",
                text: "By donating money to the Akshay Nidhi account",
              },
            ].map((item, i) => (
              <div key={i} className="donate-sahbhagita-item">
                <div className="donate-sahbhagita-icon">{item.icon}</div>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </div>

      {/* Quote Banner */}
      <div className="donate-quote-banner">
        <Container>
          <blockquote>
            {t('quote.verse')}
          </blockquote>
          <p>
            {t('quote.ref')}
          </p>
        </Container>
      </div>
    </div>
  );
}
