import { useState } from "react";
import { Container, Row, Col } from "react-bootstrap";
import AkshayNidhiSlip from "../components/AkshayNidhiSlip";
import AkshayNidhiForm from "../components/AkshayNidhiForm";
import "./AkshayNidhi.scss";
import "./Donate.scss";
import { useTranslation } from "react-i18next";
import { AKSHAY_NIDHI_DEFAULT_BANK } from "../constants/donate";

export default function AkshayNidhi() {
  const { t } = useTranslation("akshayNidhi");
  const [slipData, setSlipData] = useState(null);

  const bank = AKSHAY_NIDHI_DEFAULT_BANK;

  // Show Donation Slip
  if (slipData) {
    return (
      <div className="an-slip-wrap">
        <AkshayNidhiSlip
          donation={slipData}
          onClose={() => setSlipData(null)}
        />
      </div>
    );
  }

  return (
    <div className="an-page">
      {/* Hero Section */}
      <div className="an-hero">
        <div className="an-hero-bg" />

        <Container className="an-hero-inner text-center">
          <h1>{t('heroTitle')}</h1>
        </Container>
      </div>

      <div className="an-body">
          <Container>
                <div className="an-info-card mt-3">
                  <h5>About Akshay Nidhi</h5>
                  <p>Contribute as per your capacity to the Akshay Nidhi fund established for Shri Gita Ji. Your contribution helps in the propagation and preservation of the sacred teachings of the Bhagavad Gita.</p>
                </div>
            <Row className="g-4 justify-content-center">

              {/* Left Section */}
              <Col lg={5}>
                <AkshayNidhiForm onSuccess={setSlipData} />
              </Col>

              {/* Right Section */}
              <Col lg={6}>
                <div className="donate-bank-card mb-4">
                  <h5 className="donate-info-title">
                    <span>🏦</span> Bank Details
                  </h5>
                  <p className="donate-bank-subtitle">
                    You can also contribute directly via bank transfer or UPI.
                  </p>

                  <div className="donate-qr-image-wrap mb-3">
                    <img src="/images/payment_qrcode.jpeg" alt="UPI QR Code" className="donate-qr-image" />
                  </div>

                  <div className="donate-bank-details">
                    {[
                      ["Account Holder", bank.accountHolder, false],
                      ["Bank Name",      bank.bankName,      false],
                      ["Branch",         bank.branch,        false],
                      ["Account Type",   bank.accountType,   false],
                      ["Account Number", bank.accountNumber, true],
                      ["IFSC",           bank.ifsc,          true],
                    ].map(([label, value, highlight]) =>
                      value && (
                        <div key={label} className={`donate-bank-row${highlight ? " highlight" : ""}`}>
                          <span className="donate-bank-label">{label}</span>
                          <span className={`donate-bank-value${highlight ? " mono" : ""}`}>{value}</span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </Col>

            </Row>
          </Container>
        </div>
    </div>
  );
}