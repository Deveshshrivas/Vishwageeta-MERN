import { Container, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FaBookOpen, FaGraduationCap, FaUsers, FaHandHoldingHeart, FaArrowRight } from "react-icons/fa";
import { useTranslation } from "react-i18next";

export default function ServicesSection() {
    const { t } = useTranslation('home');

    const SERVICE_CARDS = [
        { icon: FaBookOpen, titleKey: 'services.cards.books.title', descKey: 'services.cards.books.desc', link: "/books", gradient: "linear-gradient(135deg,#FF6B00,#e55000)", color: "#FF6B00" },
        { icon: FaGraduationCap, titleKey: 'services.cards.classes.title', descKey: 'services.cards.classes.desc', link: "/gita-classes", gradient: "linear-gradient(135deg,#6B2C91,#4a1a6b)", color: "#6B2C91" },
        { icon: FaUsers, titleKey: 'services.cards.membership.title', descKey: 'services.cards.membership.desc', link: "/membership", gradient: "linear-gradient(135deg,#2980b9,#1a5a8a)", color: "#2980b9" },
        { icon: FaHandHoldingHeart, titleKey: 'services.cards.donate.title', descKey: 'services.cards.donate.desc', link: "/donate", gradient: "linear-gradient(135deg,#D4A017,#a07800)", color: "#D4A017" },
    ];

    return (
        <section className="home-services-section">
            <Container>
                <div className="text-center mb-5">
                    <h2 className="home-section-heading home-section-heading--lg">{t('services.title')}</h2>
                    <p className="home-section-subtitle home-section-subtitle--narrow">{t('services.subtitle')}</p>
                    <div className="home-section-divider" />
                </div>
                <Row className="g-4 justify-content-center">
                    {SERVICE_CARDS.map((s, i) => {
                        const Icon = s.icon;
                        return (
                            <Col key={i} xs={12} sm={6} lg={3}>
                                <Link
                                    to={s.link}
                                    className="home-service-card"
                                    onMouseOver={(e) => { e.currentTarget.style.transform = "translateY(-8px)"; e.currentTarget.style.boxShadow = `0 14px 32px ${s.color}30`; }}
                                    onMouseOut={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.09)"; }}
                                >
                                    <div className="home-service-card__header" style={{ background: s.gradient }}>
                                        <div className="home-service-card__icon"><Icon size={42} color="white" /></div>
                                        <h5 className="home-service-card__title">{t(s.titleKey)}</h5>
                                    </div>
                                    <div className="home-service-card__body">
                                        <p className="home-service-card__desc">{t(s.descKey)}</p>
                                        <span className="home-service-card__cta" style={{ background: s.gradient }}>
                                            {t('services.explore')} <FaArrowRight size={11} />
                                        </span>
                                    </div>
                                </Link>
                            </Col>
                        );
                    })}
                </Row>
            </Container>
        </section>
    );
}
