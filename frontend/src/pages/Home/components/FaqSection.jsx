import { useState } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { FaPlus, FaMinus, FaQuestionCircle } from "react-icons/fa";
import { useTranslation } from "react-i18next";

function FaqItem({ question, answer, isOpen, onToggle }) {
    return (
        <div className={`faq-item${isOpen ? " faq-item--open" : ""}`}>
            <button className="faq-item__question" onClick={onToggle} aria-expanded={isOpen}>
                <span>{question}</span>
                <span className="faq-item__icon">
                    {isOpen ? <FaMinus size={14} /> : <FaPlus size={14} />}
                </span>
            </button>
            <div className="faq-item__answer">
                <p>{answer}</p>
            </div>
        </div>
    );
}

export default function FaqSection({ items = [] }) {
    const { t } = useTranslation('home');
    const [openIndex, setOpenIndex] = useState(null);

    return (
        <section className="faq-section">
            <div className="faq-section__bg-shape" aria-hidden="true" />
            <Container>
                <Row className="justify-content-center">
                    <Col lg={7} className="text-center mb-5">
                        <div className="faq-section__icon-wrap">
                            <FaQuestionCircle size={32} />
                        </div>
                        <h2 className="section-title">{t('faq.title')}</h2>
                        <p className="section-subtitle">{t('faq.subtitle')}</p>
                    </Col>
                </Row>
                <Row className="justify-content-center">
                    <Col lg={8}>
                        {items.length === 0 ? (
                            <div className="faq-empty">
                                <FaQuestionCircle size={40} className="faq-empty__icon" />
                                <p>{t('faq.empty')}</p>
                            </div>
                        ) : (
                            <div className="faq-list">
                                {items.map((f, i) => (
                                    <FaqItem
                                        key={i}
                                        question={f.question}
                                        answer={f.answer}
                                        isOpen={openIndex === i}
                                        onToggle={() => setOpenIndex(openIndex === i ? null : i)}
                                    />
                                ))}
                            </div>
                        )}
                    </Col>
                </Row>
            </Container>
        </section>
    );
}
