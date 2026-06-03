import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { MdEmail, MdPhone, MdLocationOn } from 'react-icons/md';
import { SITE_DEFAULTS } from '../constants/siteDefaults';
import { useTranslation } from 'react-i18next';
import SocialLinks from './SocialLinks';
import './Footer.scss';


function Footer() {
  const { t } = useTranslation('footer');
  const currentYear = new Date().getFullYear();
  const settings = useSelector((s) => s.siteSettings.data);

  const quickLinks = [
    ['/', t('links.home')],
    ['/about', t('links.aboutUs')],
    ['/events', t('links.events')],
    ['/gita-classes', t('links.geetaEducation')],
    ['/gallery', t('links.gallery')],
    ['/contact', t('links.contact')],
  ];

  const serviceLinks = [
    ['/donate', t('links.donations')],
    ['/events', t('links.spiritualEvents')],
    ['/gallery', t('links.photoGallery')],
    ['/videos', t('links.videos')],
    ['/team', t('links.ourTeam')],
  ];

  return (
    <footer className="site-footer">
      <Container className="py-5">
        <Row>
          {/* About */}
          <Col lg={3} md={6} className="mb-4 footer-about">
            <h5 className="footer-heading">Vishwageeta</h5>
            <p>{t('tagline')}</p>
            <div className="footer-social">
              <SocialLinks size={16} />
            </div>
          </Col>

          {/* Quick Links */}
          <Col lg={3} md={6} className="mb-4">
            <h5 className="footer-heading">{t('quickLinks')}</h5>
            <ul className="footer-links">
              {quickLinks.map(([to, label]) => (
                <li key={to}><Link to={to}>{label}</Link></li>
              ))}
            </ul>
          </Col>

          {/* Services */}
          <Col lg={3} md={6} className="mb-4">
            <h5 className="footer-heading">{t('ourServices')}</h5>
            <ul className="footer-links">
              {serviceLinks.map(([to, label]) => (
                <li key={to}><Link to={to}>{label}</Link></li>
              ))}
            </ul>
          </Col>

          {/* Contact */}
          <Col lg={3} md={6} className="mb-4">
            <h5 className="footer-heading">{t('contactInfo')}</h5>
            <div className="footer-contact">
              {(settings?.contactAddress || SITE_DEFAULTS.contactAddress) && (
                <div className="contact-row">
                  <MdLocationOn size={20} className="contact-icon" />
                  <span>{settings?.contactAddress || SITE_DEFAULTS.contactAddress}</span>
                </div>
              )}
              <div className="contact-row">
                <MdPhone size={20} className="contact-icon" />
                <a href={`tel:${settings?.contactPhone || SITE_DEFAULTS.contactPhone}`}>
                  {settings?.contactPhone || SITE_DEFAULTS.contactPhone}
                </a>
              </div>
              <div className="contact-row">
                <MdEmail size={20} className="contact-icon" />
                <a href={`mailto:${settings?.contactEmail || SITE_DEFAULTS.contactEmail}`}>
                  {settings?.contactEmail || SITE_DEFAULTS.contactEmail}
                </a>
              </div>
            </div>
          </Col>
        </Row>
      </Container>

      {/* Bottom Bar */}
      <div className="footer-bottom">
        <Container>
          <Row className="align-items-center">
            <Col md={5} className="text-center text-md-start mb-2 mb-md-0">
              <p>{t('copyright', { year: currentYear })}</p>
            </Col>
            <Col md={7} className="text-center text-md-end">
              <div className="footer-bottom-links">
                <Link to="/privacy">{t('privacyPolicy')}</Link>
                <Link to="/terms">{t('termsConditions')}</Link>
                <Link to="/contact">{t('contactUs')}</Link>
                <Link to="/admin/login" className="admin-link">{t('adminLogin')}</Link>
              </div>
            </Col>
          </Row>
        </Container>
      </div>
    </footer>
  );
}

export default Footer;
