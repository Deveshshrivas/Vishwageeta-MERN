import { Container, Row, Col, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import { useTranslation } from "react-i18next";

const YOUTUBE_EMBED = "https://www.youtube.com/embed/Tt0gj81wkOU"; // replace with actual video ID

export default function AboutSection() {
    const { t } = useTranslation('home');

    return (
        <section className="about-section">
            <Container className="about-section__container">
                <Row className="align-items-center g-5">
                    {/* Video */}
                    <Col lg={5}>
                        <div className="about-video">
                            <iframe
                                src={YOUTUBE_EMBED}
                                title="About Vishwa Geeta Pratishthanam"
                                allowFullScreen
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            />
                        </div>
                    </Col>

                    {/* Text */}
                    <Col lg={7}>
                        <div className="about-content">
                            <span className="about-content__eyebrow">{t('about.eyebrow')}</span>
                            <h2 className="about-content__title">{t('about.sectionTitle')}</h2>
                            <div className="about-content__divider" />
                            <p className="about-content__para">{t('about.para1')}</p>
                            <p className="about-content__para">{t('about.para2')}</p>
                            <Button as={Link} to="/about" className="about-content__btn">
                                {t('about.readMore')} <FaArrowRight size={13} />
                            </Button>
                        </div>
                    </Col>
                </Row>
            </Container>
        </section>
    );
}
