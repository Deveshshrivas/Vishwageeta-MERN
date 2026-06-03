import { Container, Row, Col, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FaMapMarkerAlt, FaClock, FaArrowRight, FaUsers, FaHeart, FaCalendarAlt } from "react-icons/fa";
import { useTranslation } from "react-i18next";

export default function EventsSection({ events }) {
    const { t } = useTranslation('home');
    return (
        <section className="events-section">
            <Container>
                <Row className="g-4">
                    {/* ── Event list ── */}
                    <Col lg={8}>
                        <div className="events-section__header">
                            <div>
                                <span className="section-eyebrow">{t('events.eyebrow')}</span>
                                <h2 className="section-title">{t('events.title')}</h2>
                            </div>
                            <Button as={Link} to="/events" className="events-section__view-all">
                                {t('events.viewAll')} <FaArrowRight size={12} />
                            </Button>
                        </div>

                        <div className="event-list">
                            {events.length === 0 ? (
                                <div className="events-empty-state">
                                    <FaCalendarAlt size={36} className="events-empty-state__icon" />
                                    <p className="events-empty-state__msg">No upcoming events at the moment.</p>
                                    <Link to="/events" className="events-empty-state__link">
                                        View all events <FaArrowRight size={11} />
                                    </Link>
                                </div>
                            ) : events.map((ev) => {
                                const d = new Date(ev.date);
                                const mon = d.toLocaleDateString("en-IN", { month: "short" });
                                const day = d.getDate();
                                return (
                                    <div key={ev.id} className="event-card">
                                        <div className="event-card__date">
                                            <span className="event-card__date-month">{mon}</span>
                                            <span className="event-card__date-day">{day}</span>
                                        </div>
                                        <div className="event-card__body">
                                            <h5 className="event-card__title">{ev.title}</h5>
                                            <div className="event-card__meta">
                                                {ev.location && (
                                                    <span className="event-card__meta-item">
                                                        <FaMapMarkerAlt size={11} /> {ev.location}
                                                    </span>
                                                )}
                                                {ev.startTime && (
                                                    <span className="event-card__meta-item">
                                                        <FaClock size={11} /> {ev.startTime}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <Button as={Link} to="/events" className="event-card__btn" size="sm">
                                            {t('events.details')}
                                        </Button>
                                    </div>
                                );
                            })}
                        </div>
                    </Col>

                    {/* ── Sidebar cards ── */}
                    <Col lg={4} className="d-flex flex-column gap-4">
                        <div className="sidebar-card sidebar-card--join">
                            <div className="sidebar-card__icon-wrap">
                                <FaUsers size={28} />
                            </div>
                            <h4 className="sidebar-card__title">{t('community.joinTitle')}</h4>
                            <p className="sidebar-card__text">{t('community.joinText')}</p>
                            <Button as={Link} to="/membership" className="sidebar-card__btn">
                                {t('community.joinBtn')} <FaArrowRight size={12} />
                            </Button>
                        </div>

                        <div className="sidebar-card sidebar-card--donate">
                            <div className="sidebar-card__icon-wrap">
                                <FaHeart size={28} />
                            </div>
                            <h4 className="sidebar-card__title">{t('community.supportTitle')}</h4>
                            <p className="sidebar-card__text">{t('community.supportText')}</p>
                            <Button as={Link} to="/donate" className="sidebar-card__btn sidebar-card__btn--light">
                                {t('community.donateBtn')} <FaArrowRight size={12} />
                            </Button>
                        </div>
                    </Col>
                </Row>
            </Container>
        </section>
    );
}
