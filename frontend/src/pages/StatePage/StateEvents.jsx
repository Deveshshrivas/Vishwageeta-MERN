import { useState, useMemo } from 'react';
import { Badge, Modal, Form, Pagination } from 'react-bootstrap';
import {
    FaMapMarkerAlt, FaClock, FaChevronRight, FaTimes,
    FaGlobe, FaCalendarAlt, FaSearch,
} from 'react-icons/fa';
import { MdLocationOn } from 'react-icons/md';
import { useTranslation } from 'react-i18next';
import { getFileUrl } from '../../utils/api';
import { getPageRange } from '../../utils/pagination';
import { formatDate, to12h } from './statePageUtils';

const PAGE_SIZE = 5;

function SectionHeading({ icon, text, tRecords }) {
    return (
        <div className="sp-section-heading">
            <span className="sp-section-heading__icon">{icon}</span>
            <h5 className="sp-section-heading__text">
                {text}
                {tRecords && <span className="sp-section-heading__count">{tRecords}</span>}
            </h5>
        </div>
    );
}

function EmptyState({ icon, text }) {
    return (
        <div className="sp-empty">
            <span className="sp-empty__icon">{icon}</span>
            <p className="sp-empty__text">{text}</p>
        </div>
    );
}

export default function StateEvents({ events, stateName }) {
    const { t } = useTranslation('statePage');
    const [preview, setPreview] = useState(null);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);

    const filtered = useMemo(() => {
        const q = search.toLowerCase();
        return q
            ? events.filter(e =>
                e.title.toLowerCase().includes(q) ||
                e.location.toLowerCase().includes(q) ||
                (e.description || '').toLowerCase().includes(q)
            )
            : events;
    }, [events, search]);

    const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
    const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const handleSearch = (v) => { setSearch(v); setPage(1); };
    const goTo = (p) => { if (p < 1 || p > totalPages) return; setPage(p); };

    return (
        <>
            <div className="sp-block">
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
                    <SectionHeading
                        icon={<FaCalendarAlt />}
                        text={t('eventsIn')}
                    />
                    {events.length > 0 && (
                        <div className="search-box" style={{ maxWidth: 260 }}>
                            <FaSearch className="search-icon" />
                            <Form.Control
                                size="sm"
                                placeholder="Search events…"
                                value={search}
                                onChange={e => handleSearch(e.target.value)}
                            />
                        </div>
                    )}
                </div>

                {filtered.length === 0 ? (
                    <EmptyState icon={<FaCalendarAlt />} text={search ? 'No events match your search.' : t('noEvents')} />
                ) : (
                    <>
                        <div className="event-list">
                            {paginated.map(event => {
                                const { day, month } = formatDate(event.date);
                                return (
                                    <div key={event.id} className="event-card">
                                        <div className="event-image-wrap" onClick={() => setPreview(event)}>
                                            {event.image
                                                ? <img src={getFileUrl(event.image)} alt={event.title} className="event-image" />
                                                : <div className="event-image-placeholder"><FaCalendarAlt /></div>}
                                            <div className="image-overlay"><span>{t('preview')}</span></div>
                                        </div>
                                        <div className="event-details">
                                            <h5 className="event-title"><FaChevronRight className="title-icon" /> {event.title}</h5>
                                            <div className="event-meta">
                                                <span className="event-location"><FaMapMarkerAlt /> {event.location}</span>
                                                {event.geoState?.region && <Badge bg="warning" text="dark" className="level-badge">{event.geoState.region.name}</Badge>}
                                                {event.geoState?.name && <Badge bg="secondary" className="level-badge">{event.geoState.name}</Badge>}
                                            </div>
                                            <p className="event-desc">{event.description}</p>
                                            {event.link && (
                                                <div className="event-link-row">
                                                    <span className="join-label">{t('modal.joinMore')}</span>
                                                    {event.link.startsWith('http')
                                                        ? <a href={event.link} target="_blank" rel="noopener noreferrer" className="event-link">{event.link}</a>
                                                        : <span className="event-link-placeholder">{event.link}</span>}
                                                </div>
                                            )}
                                        </div>
                                        <div className="event-date-box">
                                            <span className="date-number">{day}</span>
                                            <span className="date-month">{month}</span>
                                            {(event.startTime || event.endTime) && (
                                                <span className="date-time">
                                                    <FaClock size={11} /> {to12h(event.startTime)}{event.endTime ? ` – ${to12h(event.endTime)}` : ''}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {totalPages > 1 && (
                            <div className="events-pagination-row">
                                <span className="page-info">
                                    Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
                                </span>
                                <Pagination className="mb-0">
                                    <Pagination.Prev disabled={page === 1} onClick={() => goTo(page - 1)} />
                                    {getPageRange(page, totalPages).map((p, i) =>
                                        p === null
                                            ? <Pagination.Ellipsis key={`e-${i}`} disabled />
                                            : <Pagination.Item key={p} active={p === page} onClick={() => goTo(p)}>{p}</Pagination.Item>
                                    )}
                                    <Pagination.Next disabled={page === totalPages} onClick={() => goTo(page + 1)} />
                                </Pagination>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Preview Modal */}
            <Modal show={!!preview} onHide={() => setPreview(null)} centered size="lg" className="preview-modal">
                <Modal.Body className="preview-body p-0">
                    <button className="preview-close-btn" onClick={() => setPreview(null)}><FaTimes /></button>
                    <div className="preview-layout">
                        <div className="preview-img-panel">
                            {preview?.image
                                ? <img src={getFileUrl(preview.image)} alt={preview?.title} className="preview-img" />
                                : <div className="preview-img-placeholder"><FaCalendarAlt /></div>}
                        </div>
                        <div className="preview-info">
                            <h4 className="preview-title">{preview?.title}</h4>
                            <div className="preview-meta-grid">
                                <div className="preview-meta-item">
                                    <span className="meta-label"><FaCalendarAlt /> {t('modal.date')}</span>
                                    <span className="meta-value">{preview?.date ? `${formatDate(preview.date).day} ${formatDate(preview.date).month}` : '—'}</span>
                                </div>
                                {(preview?.startTime || preview?.endTime) && (
                                    <div className="preview-meta-item">
                                        <span className="meta-label"><FaClock /> {t('modal.time')}</span>
                                        <span className="meta-value">{to12h(preview.startTime)}{preview.endTime ? ` – ${to12h(preview.endTime)}` : ''}</span>
                                    </div>
                                )}
                                <div className="preview-meta-item">
                                    <span className="meta-label"><MdLocationOn /> {t('modal.location')}</span>
                                    <span className="meta-value">{preview?.location || '—'}</span>
                                </div>
                                {preview?.geoState?.region && (
                                    <div className="preview-meta-item">
                                        <span className="meta-label"><FaGlobe /> {t('modal.region')}</span>
                                        <span className="meta-value">{preview.geoState.region.name}</span>
                                    </div>
                                )}
                                {preview?.geoState?.name && (
                                    <div className="preview-meta-item">
                                        <span className="meta-label"><FaMapMarkerAlt /> {t('modal.state')}</span>
                                        <span className="meta-value">{preview.geoState.name}</span>
                                    </div>
                                )}
                            </div>
                            <p className="preview-desc">{preview?.description}</p>
                            {preview?.link && (preview.link.startsWith('http')
                                ? <a href={preview.link} target="_blank" rel="noopener noreferrer" className="preview-link">{t('modal.joinMore')}</a>
                                : <span className="preview-link-text">{preview.link}</span>)}
                        </div>
                    </div>
                </Modal.Body>
            </Modal>
        </>
    );
}
