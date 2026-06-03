import { useState } from "react";
import { Container, Row, Col, Modal } from "react-bootstrap";
import { FaArrowRight, FaTimes } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { GITA_ITEMS } from "../../../data/homeData";

// Renders translated modal content based on item id
function ModalContent({ itemId, color, t }) {
    const base = `gitaSwadhyay.items.${itemId}.content`;

    if (itemId === "gita-swadhyay-mandal") {
        return (
            <>
                <div className="gita-shloka" style={{ borderLeft: `3px solid ${color}` }}>
                    {t(`${base}.shloka`)}
                </div>
                {["para1", "para2", "para3", "para4", "para5"].map((k) => (
                    <p key={k} className="gita-para">{t(`${base}.${k}`)}</p>
                ))}
            </>
        );
    }

    if (itemId === "swadhyay-patrak") {
        return (
            <>
                {["para1", "para2", "para3", "para4"].map((k) => (
                    <p key={k} className="gita-para">{t(`${base}.${k}`)}</p>
                ))}
            </>
        );
    }

    if (itemId === "geeta-saptotsav") {
        const festivals = t(`${base}.festivals`, { returnObjects: true });
        return (
            <>
                <p className="gita-para">{t(`${base}.intro`)}</p>
                <div className="gita-utsav">
                    {(Array.isArray(festivals) ? festivals : []).map((f, j, arr) => (
                        <div key={j} className="gita-utsav__row">
                            <div className="gita-utsav__spine">
                                <div className="gita-utsav__dot" style={{ background: `linear-gradient(135deg, ${color}, ${color}aa)`, boxShadow: `0 3px 10px ${color}55` }}>
                                    {GITA_ITEMS.find(x => x.id === "geeta-saptotsav")?.content[1]?.items[j]?.icon}
                                </div>
                                {j < arr.length - 1 && <div className="gita-utsav__line" style={{ background: `linear-gradient(180deg, ${color}66, transparent)` }} />}
                            </div>
                            <div className="gita-utsav__content" style={{ paddingBottom: j < arr.length - 1 ? 20 : 0 }}>
                                <div className="gita-utsav__meta">
                                    <span className="gita-utsav__badge" style={{ background: color }}>{f.label}</span>
                                    <span className="gita-utsav__date">{f.date}</span>
                                </div>
                                <h6 className="gita-utsav__title">{f.title}</h6>
                                <p className="gita-utsav__desc">{f.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </>
        );
    }

    if (itemId === "geeta-jayanti") {
        const days = t(`${base}.days`, { returnObjects: true });
        return (
            <>
                <p className="gita-para">{t(`${base}.intro`)}</p>
                <div className="gita-utsav">
                    {(Array.isArray(days) ? days : []).map((d, j, arr) => (
                        <div key={j} className="gita-utsav__row">
                            <div className="gita-utsav__spine">
                                <div className="gita-utsav__dot" style={{ background: `linear-gradient(135deg, ${color}, ${color}aa)`, boxShadow: `0 3px 10px ${color}55` }}>
                                    {GITA_ITEMS.find(x => x.id === "geeta-jayanti")?.content[1]?.items[j]?.icon}
                                </div>
                                {j < arr.length - 1 && <div className="gita-utsav__line" style={{ background: `linear-gradient(180deg, ${color}66, transparent)` }} />}
                            </div>
                            <div className="gita-utsav__content" style={{ paddingBottom: j < arr.length - 1 ? 20 : 0 }}>
                                <div className="gita-utsav__meta">
                                    <span className="gita-utsav__badge" style={{ background: color }}>{d.label}</span>
                                    <span className="gita-utsav__date">{d.date}</span>
                                </div>
                                <h6 className="gita-utsav__title">{d.title}</h6>
                                <p className="gita-utsav__desc">{d.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </>
        );
    }

    if (itemId === "membership") {
        return (
            <>
                {["para1", "para2", "para3"].map((k) => (
                    <p key={k} className="gita-para">{t(`${base}.${k}`)}</p>
                ))}
            </>
        );
    }

    return null;
}

export default function GitaSwadhyaySection() {
    const { t } = useTranslation('home');
    const [activeId, setActiveId] = useState(null);
    const activeItem = GITA_ITEMS.find((x) => x.id === activeId) || null;

    return (
        <section className="home-gita-section">
            <Container>
                <div className="text-center mb-5">
                    <h2 className="home-section-heading home-section-heading--lg">{t('gita.title')}</h2>
                    <p className="home-section-subtitle">{t('gita.subtitle')}</p>
                    <div className="home-section-divider" />
                </div>
                <Row className="g-4 justify-content-center">
                    {GITA_ITEMS.map((item) => (
                        <Col key={item.id} xs={12} sm={6} md={4} lg={true}>
                            <div
                                className="home-gita-card"
                                onClick={() => setActiveId(item.id)}
                                onMouseOver={(e) => { e.currentTarget.style.transform = "translateY(-6px)"; e.currentTarget.style.boxShadow = `0 10px 28px ${item.color}35`; e.currentTarget.style.borderColor = item.color; }}
                                onMouseOut={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 3px 12px rgba(0,0,0,0.1)"; e.currentTarget.style.borderColor = "transparent"; }}
                            >
                                <div className="home-gita-card__header" style={{ background: item.gradient }}>
                                    <div className="home-gita-card__icon">{item.icon}</div>
                                    <h5 className="home-gita-card__title">{t(`gitaSwadhyay.items.${item.id}.title`)}</h5>
                                    <p className="home-gita-card__subtitle">{t(`gitaSwadhyay.items.${item.id}.subtitle`)}</p>
                                </div>
                                <div className="home-gita-card__body">
                                    <p className="home-gita-card__desc">{t(`gitaSwadhyay.items.${item.id}.shortDesc`)}</p>
                                    <div className="home-gita-card__read-more" style={{ color: item.color }}>
                                        {t('gita.readMore')} <FaArrowRight size={10} />
                                    </div>
                                </div>
                            </div>
                        </Col>
                    ))}
                </Row>
            </Container>

            <Modal show={!!activeItem} onHide={() => setActiveId(null)} size="lg" centered scrollable>
                {activeItem && (
                    <>
                        <Modal.Header className="home-gita-modal-header" style={{ background: activeItem.gradient }} closeButton={false}>
                            <div className="home-gita-modal-inner">
                                <span className="home-gita-modal-icon">{activeItem.icon}</span>
                                <div style={{ flex: 1 }}>
                                    <Modal.Title style={{ color: "white", fontWeight: 700, fontSize: "1.2rem", margin: 0 }}>
                                        {t(`gitaSwadhyay.items.${activeItem.id}.title`)}
                                    </Modal.Title>
                                    <p style={{ color: "rgba(255,255,255,0.82)", margin: 0, fontSize: "0.85rem" }}>
                                        {t(`gitaSwadhyay.items.${activeItem.id}.subtitle`)}
                                    </p>
                                </div>
                                <button className="home-gita-modal-close" onClick={() => setActiveId(null)}>
                                    <FaTimes size={14} />
                                </button>
                            </div>
                        </Modal.Header>
                        <Modal.Body className="home-gita-modal-body" style={{ color: activeItem.color }}>
                            <ModalContent itemId={activeItem.id} color={activeItem.color} t={t} />
                            {activeItem.cta && (
                                <div style={{ marginTop: 20 }}>
                                    <a
                                        href={activeItem.cta.link}
                                        style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "10px 28px", background: activeItem.gradient, color: "white", borderRadius: 25, textDecoration: "none", fontWeight: 600, fontSize: "0.92rem", boxShadow: `0 4px 14px ${activeItem.color}40` }}
                                    >
                                        {t(`gitaSwadhyay.items.${activeItem.id}.cta`)} <FaArrowRight size={12} />
                                    </a>
                                </div>
                            )}
                        </Modal.Body>
                    </>
                )}
            </Modal>
        </section>
    );
}
