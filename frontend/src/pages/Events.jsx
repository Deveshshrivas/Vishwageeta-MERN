import { useState, useMemo, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { Container, Row, Col, Form, Badge, Pagination, Modal } from "react-bootstrap";
import { FaMapMarkerAlt, FaClock, FaSearch, FaTimes, FaOm, FaGlobe, FaCalendarAlt, FaMapMarkedAlt, FaBuilding, FaLandmark, FaClipboardList, FaChevronRight } from 'react-icons/fa';
import { MdLocationOn } from 'react-icons/md';
import { useTranslation } from "react-i18next";
import { getFileUrl } from "../utils/api";
import { fetchEventItems, fetchGeoRegions } from "../features/events/events.slice";
import { getPageRange } from "../utils/pagination";
import "./Events.scss";

const ITEMS_PER_PAGE = 20;

function formatDate(dateStr) {
  if (!dateStr) return { day: "—", month: "—" };
  const d = new Date(dateStr);
  return {
    day: d.toLocaleDateString("en-IN", { day: "2-digit" }),
    month: d.toLocaleDateString("en-IN", { month: "long", year: "numeric" }),
  };
}

function to12h(t) {
  if (!t) return "";
  const [hStr, mStr] = t.split(":");
  let h = parseInt(hStr, 10);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${mStr} ${ampm}`;
}

function getImageSrc(image) {
  if (!image) return null;
  return getFileUrl(image) || null;
}

function Events() {
  const { t } = useTranslation("events");
  const dispatch = useDispatch();
  const { items, total, listStatus, geoRegions } = useSelector((s) => s.events);

  const [searchParams, setSearchParams] = useSearchParams();
  const [preview, setPreview] = useState(null);

  const page = Math.max(1, parseInt(searchParams.get("page")) || 1);
  const search = searchParams.get("search") || "";
  const regionName = searchParams.get("region") || "";
  const stateName = searchParams.get("state") || "";

  const loading = listStatus === "loading";
  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  // Derive IDs from names for API calls
  const selectedRegion = useMemo(
    () => geoRegions.find((r) => r.name === regionName),
    [geoRegions, regionName]
  );
  const stateOptions = selectedRegion?.states || [];
  const selectedState = useMemo(
    () => stateOptions.find((s) => s.name === stateName),
    [stateOptions, stateName]
  );

  const setParams = (updates) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(updates).forEach(([k, v]) => {
        if (v === "" || v === null || v === undefined) next.delete(k);
        else next.set(k, String(v));
      });
      return next;
    });
  };

  useEffect(() => { dispatch(fetchGeoRegions()); }, [dispatch]);

  useEffect(() => {
    dispatch(fetchEventItems({
      page,
      limit: ITEMS_PER_PAGE,
      search,
      state_id: selectedState?.id || undefined,
    }));
  }, [dispatch, page, search, selectedState?.id]);

  const handleRegion = (v) => setParams({ region: v, state: null, page: 1 });
  const handleState = (v) => setParams({ state: v, page: 1 });
  const handleSearch = (v) => setParams({ search: v, page: 1 });

  const goTo = (p) => {
    if (p < 1 || p > totalPages) return;
    setParams({ page: p });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div className="page-hero">
        <Container>
          <h1 className="page-hero__title">{t('heroTitle')}</h1>
          <p className="page-hero__subtitle">{t('heroSubtitle')}</p>
        </Container>
      </div>

      {/* Akhil Bharatiya Geeta Mahotsav */}
      <div className="agm-section">
        <Container>
          <Row className="align-items-center g-5">
            <Col lg={6}>
              <div className="agm-badge"><FaOm /> {t('mahotsav.badge')}</div>
              <h2 className="agm-title">{t('mahotsav.title')}</h2>
              <p className="agm-desc">{t('mahotsav.desc')}</p>
              <div className="agm-highlights">
                {[
                  { icon: <FaGlobe />, text: t('mahotsav.highlights.provinces') },
                  { icon: <FaCalendarAlt />, text: t('mahotsav.highlights.annual') },
                  { icon: <FaOm />, text: t('mahotsav.highlights.spiritual') },
                  { icon: <FaClipboardList />, text: t('mahotsav.highlights.workPlan') },
                ].map((h, i) => (
                  <div key={i} className="agm-highlight-item">
                    <span className="agm-highlight-icon">{h.icon}</span>
                    <span>{h.text}</span>
                  </div>
                ))}
              </div>
            </Col>
            <Col lg={6}>
              <div className="agm-card">
                <div className="agm-card-header">{t('mahotsav.programmesTitle')}</div>
                <ol className="agm-programmes-list">
                  {(t('mahotsav.programmes', { returnObjects: true })).map((name, i) => (
                    <li key={i}>{name}</li>
                  ))}
                </ol>
              </div>
            </Col>
          </Row>
        </Container>
      </div>

      {/* Annual Work Plan */}
      <div className="vky-section">
        <Container>
          <Row className="align-items-center g-5">
            <Col lg={5} className="text-center text-lg-start">
              <div className="vky-icon-wrap"><FaClipboardList /></div>
              <div className="vky-badge">{t('workPlan.badge')}</div>
              <h2 className="vky-title">{t('workPlan.title')}</h2>
              <p className="vky-desc">{t('workPlan.desc')}</p>
            </Col>
            <Col lg={7}>
              <Row className="g-3">
                {[
                  { icon: <FaBuilding />, title: t('workPlan.levels.district.title'), desc: t('workPlan.levels.district.desc') },
                  { icon: <FaMapMarkedAlt />, title: t('workPlan.levels.province.title'), desc: t('workPlan.levels.province.desc') },
                  { icon: <FaLandmark />, title: t('workPlan.levels.central.title'), desc: t('workPlan.levels.central.desc') },
                  { icon: <FaCalendarAlt />, title: t('workPlan.levels.annual.title'), desc: t('workPlan.levels.annual.desc') },
                ].map((item, i) => (
                  <Col sm={6} key={i}>
                    <div className="vky-card">
                      <div className="vky-card-icon">{item.icon}</div>
                      <h6 className="vky-card-title">{item.title}</h6>
                      <p className="vky-card-desc">{item.desc}</p>
                    </div>
                  </Col>
                ))}
              </Row>
            </Col>
          </Row>
        </Container>
      </div>

      <section className="events-section">
        <Container>
          {/* Filters */}
          <div className="events-filters">
            <Row className="g-3 align-items-end">
              <Col md={4}>
                <div className="search-box">
                  <FaSearch className="search-icon" />
                  <Form.Control placeholder={t('filters.searchPlaceholder')} value={search} onChange={(e) => handleSearch(e.target.value)} />
                </div>
              </Col>
              <Col md={3}>
                <Form.Select value={regionName} onChange={(e) => handleRegion(e.target.value)}>
                  <option value="">{t('filters.allRegions')}</option>
                  {geoRegions.map((r) => <option key={r.id} value={r.name}>{r.name}</option>)}
                </Form.Select>
              </Col>
              <Col md={3}>
                <Form.Select value={stateName} onChange={(e) => handleState(e.target.value)} disabled={!regionName}>
                  <option value="">{t('filters.allStates')}</option>
                  {stateOptions.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
                </Form.Select>
              </Col>
              <Col md={2} className="text-end">
                <span className="result-count">{t('filters.found', { count: total })}</span>
              </Col>
            </Row>
          </div>

          {/* Event List */}
          <div className="event-list">
            {loading ? (
              <div className="no-events">{t('list.loading')}</div>
            ) : items.length > 0 ? (
              items.map((event) => {
                const { day, month } = formatDate(event.date);
                return (
                  <div key={event.id} className="event-card">
                    <div className="event-image-wrap" onClick={() => setPreview(event)} title={t('list.preview')}>
                      {getImageSrc(event.image)
                        ? <img src={getImageSrc(event.image)} alt={event.title} className="event-image" />
                        : <div className="event-image-placeholder"><FaCalendarAlt /></div>}
                      <div className="image-overlay"><span>{t('list.preview')}</span></div>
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
                          <span className="join-label">{t('list.joinInfo')}</span>
                          {event.link.startsWith("http")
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
                          <FaClock size={11} /> {to12h(event.startTime)}{event.endTime ? ` – ${to12h(event.endTime)}` : ""}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="no-events">{t('list.noEvents')}</div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="events-pagination-row">
              <span className="page-info">
                {t('pagination.showing', { from: (page - 1) * ITEMS_PER_PAGE + 1, to: Math.min(page * ITEMS_PER_PAGE, total), total })}
              </span>
              <Pagination className="mb-0">
                <Pagination.Prev disabled={page === 1} onClick={() => goTo(page - 1)} />
                {getPageRange(page, totalPages).map((p, i) =>
                  p === null ? <Pagination.Ellipsis key={`e-${i}`} disabled /> :
                    <Pagination.Item key={p} active={p === page} onClick={() => goTo(p)}>{p}</Pagination.Item>
                )}
                <Pagination.Next disabled={page === totalPages} onClick={() => goTo(page + 1)} />
              </Pagination>
            </div>
          )}
        </Container>
      </section>

      {/* Event Detail Modal */}
      <Modal show={!!preview} onHide={() => setPreview(null)} centered size="lg" className="preview-modal">
        <Modal.Body className="preview-body p-0">
          <button className="preview-close-btn" onClick={() => setPreview(null)}><FaTimes /></button>
          <div className="preview-layout">
            <div className="preview-img-panel">
              {getImageSrc(preview?.image)
                ? <img src={getImageSrc(preview.image)} alt={preview?.title} className="preview-img" />
                : <div className="event-image-placeholder"><FaCalendarAlt /></div>}
            </div>
            <div className="preview-info">
              <h4 className="preview-title">{preview?.title}</h4>
              <div className="preview-meta-grid">
                <div className="preview-meta-item">
                  <span className="meta-label"><FaCalendarAlt /> {t('modal.date')}</span>
                  <span className="meta-value">{preview?.date ? `${formatDate(preview.date).day} ${formatDate(preview.date).month}` : "—"}</span>
                </div>
                {(preview?.startTime || preview?.endTime) && (
                  <div className="preview-meta-item">
                    <span className="meta-label"><FaClock /> {t('modal.time')}</span>
                    <span className="meta-value">{to12h(preview.startTime)}{preview.endTime ? ` – ${to12h(preview.endTime)}` : ""}</span>
                  </div>
                )}
                <div className="preview-meta-item">
                  <span className="meta-label"><MdLocationOn /> {t('modal.location')}</span>
                  <span className="meta-value">{preview?.location || "—"}</span>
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
              {preview?.link && (preview.link.startsWith("http")
                ? <a href={preview.link} target="_blank" rel="noopener noreferrer" className="preview-link">{t('list.joinInfoArrow')}</a>
                : <span className="preview-link-text">{preview.link}</span>)}
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
}

export default Events;
