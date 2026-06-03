import { useSelector } from 'react-redux';
import { Container, Row, Col } from 'react-bootstrap';
import { MdPhone, MdEmail, MdLocationOn, MdAccessTime } from 'react-icons/md';
import { useTranslation } from 'react-i18next';
import { SITE_DEFAULTS } from '../constants/siteDefaults';
import SocialLinks from '../components/SocialLinks';
import './Contact.scss';

export default function Contact() {
  const { t } = useTranslation('contact');
  const settings = useSelector((s) => s.siteSettings.data);

  const s = settings || {};

  const phone = s.contactPhone || SITE_DEFAULTS.contactPhone;
  const phone2 = s.contactPhone2 || null;
  const email = s.contactEmail || SITE_DEFAULTS.contactEmail;
  const email2 = s.contactEmail2 || null;
  const address = s.contactAddress || SITE_DEFAULTS.contactAddress;
  const hours = s.contactHours || SITE_DEFAULTS.contactHours;

  // Use stored URL only if it's already an embed URL, otherwise build one from address
  const rawMap = s.contactMapUrl || '';
  const mapSrc = rawMap.includes('output=embed')
    ? rawMap
    : `https://maps.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;

  return (
    <>
      {/* Hero */}
      <div className="ct-hero">
        <Container>
          <h1 className="ct-hero__title">{t('heroTitle')}</h1>
          <p className="ct-hero__sub">{t('heroSubtitle')}</p>
        </Container>
      </div>

      {/* Main */}
      <div className="ct-body">
        <Container>
          <Row className="g-5 align-items-start">

            {/* Left — contact details */}
            <Col lg={5}>
              <div className="ct-details">
                <p className="ct-section-label">{t('infoCards.address')}</p>
                <div className="ct-row">
                  <MdLocationOn className="ct-icon ct-icon--address" size={20} />
                  <span>{address}</span>
                </div>

                <p className="ct-section-label">{t('infoCards.phone')}</p>
                <div className="ct-row">
                  <MdPhone className="ct-icon ct-icon--phone" size={20} />
                  <div>
                    <a href={`tel:${phone}`}>{phone}</a>
                    {phone2 && <><br /><a href={`tel:${phone2}`}>{phone2}</a></>}
                  </div>
                </div>

                <p className="ct-section-label">{t('infoCards.email')}</p>
                <div className="ct-row">
                  <MdEmail className="ct-icon ct-icon--email" size={20} />
                  <div>
                    <a href={`mailto:${email}`}>{email}</a>
                    {email2 && <><br /><a href={`mailto:${email2}`}>{email2}</a></>}
                  </div>
                </div>

                <p className="ct-section-label">Office Hours</p>
                <div className="ct-row">
                  <MdAccessTime className="ct-icon ct-icon--hours" size={20} />
                  <span>{hours}</span>
                </div>

                <div className="ct-social">
                  <p className="ct-section-label">{t('sidebar.followUs')}</p>
                  <div className="ct-social-icons">
                    <SocialLinks size={18} />
                  </div>
                </div>
              </div>
            </Col>

            {/* Right — map */}
            <Col lg={7}>
              <div className="ct-map">
                <iframe
                  title="Location Map"
                  src={mapSrc}
                  width="100%"
                  height="100%"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </Col>

          </Row>
        </Container>
      </div>
    </>
  );
}
