import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { Container, Row, Col, Modal, Pagination } from "react-bootstrap";
import { FaPlay, FaTimes, FaVideo, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { fetchVideoItems } from "../features/videos/video.slice";
import { getFileUrl } from "../utils/api";
import { getPageRange } from "../utils/pagination";
import "./Videos.scss";

const LIMIT = 20;

function extractYouTubeId(url) {
  if (!url) return null;
  const patterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtube\.com\/live\/([^?&/]+)/,
    /youtu\.be\/([^?&/]+)/,
    /youtube\.com\/shorts\/([^?&/]+)/,
    /youtube\.com\/embed\/([^?&/]+)/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

function Videos() {
  const { t } = useTranslation("videos");
  const dispatch = useDispatch();
  const { items, total, status } = useSelector((s) => s.videos);

  const [searchParams, setSearchParams] = useSearchParams();
  const [active, setActive] = useState(null);

  const page = Math.max(1, parseInt(searchParams.get("page")) || 1);
  const totalPages = Math.ceil(total / LIMIT);
  const loading = status === "loading";

  useEffect(() => {
    dispatch(fetchVideoItems({ page, limit: LIMIT }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [dispatch, page]);

  const goTo = (p) => {
    if (p < 1 || p > totalPages) return;
    setSearchParams({ page: String(p) });
  };

  const thumbSrc = (v) => (v.thumbnail ? getFileUrl(v.thumbnail) : null);

  return (
    <>
      <div className="page-hero">
        <Container>
          <h1 className="page-hero__title">{t("heroTitle")}</h1>
          <p className="page-hero__subtitle">{t("heroSubtitle")}</p>
        </Container>
      </div>

      <section className="videos-section">
        <Container>
          {loading ? (
            <p className="text-center text-muted py-5">{t("loading")}</p>
          ) : items.length === 0 ? (
            <div className="videos-empty">
              <FaVideo size={40} className="videos-empty__icon" />
              <p>{t("noVideos")}</p>
            </div>
          ) : (
            <>
              <Row className="g-4">
                {items.map((v) => (
                  <Col key={v.id} md={6} lg={4}>
                    <div className="video-card" onClick={() => setActive(v)}>
                      <div className="video-card__thumb">
                        {thumbSrc(v) ? (
                          <img src={thumbSrc(v)} alt={v.title} className="video-card__img" />
                        ) : (
                          <div className="video-card__thumb-placeholder"><FaVideo /></div>
                        )}
                        <div className="video-card__play"><FaPlay size={20} /></div>
                      </div>
                      <div className="video-card__body">
                        <h6 className="video-card__title">{v.title}</h6>
                        <small className="text-muted">
                          {new Date(v.createdAt).toLocaleDateString("en-GB")}
                        </small>
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>

              {totalPages > 1 && (
                <div className="videos-pagination-row">
                  <small className="text-muted">
                    {t("showing", {
                      from: (page - 1) * LIMIT + 1,
                      to: Math.min(page * LIMIT, total),
                      total,
                    })}
                  </small>
                  <Pagination className="mb-0">
                    <Pagination.Prev disabled={page === 1} onClick={() => goTo(page - 1)}>
                      <FaChevronLeft size={12} />
                    </Pagination.Prev>
                    {getPageRange(page, totalPages).map((p, i) =>
                      p === null ? (
                        <Pagination.Ellipsis key={`e-${i}`} disabled />
                      ) : (
                        <Pagination.Item key={p} active={p === page} onClick={() => goTo(p)}>
                          {p}
                        </Pagination.Item>
                      )
                    )}
                    <Pagination.Next disabled={page === totalPages} onClick={() => goTo(page + 1)}>
                      <FaChevronRight size={12} />
                    </Pagination.Next>
                  </Pagination>
                </div>
              )}
            </>
          )}
        </Container>
      </section>

      <Modal show={!!active} onHide={() => setActive(null)} centered size="lg" backdrop="static">
        <Modal.Header className="video-modal-header">
          <Modal.Title className="video-modal-title">{active?.title}</Modal.Title>
          <button className="video-modal-close" onClick={() => setActive(null)} aria-label="Close">
            <FaTimes />
          </button>
        </Modal.Header>
        <Modal.Body className="video-modal-body">
          {active && (
            <div className="video-embed-wrap">
              <iframe
                key={active.id}
                src={`https://www.youtube.com/embed/${extractYouTubeId(active.videoUrl)}?autoplay=1`}
                title={active.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="video-embed-iframe"
              />
            </div>
          )}
        </Modal.Body>
      </Modal>
    </>
  );
}

export default Videos;
