import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { Container, Row, Col, Pagination, Modal } from "react-bootstrap";
import { FaTimes, FaSearchPlus, FaImages, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { fetchGalleryItems } from "../features/gallery/gallery.slice";
import { getFileUrl } from "../utils/api";
import { getPageRange } from "../utils/pagination";
import "./Gallery.scss";

const LIMIT = 20;

function Gallery() {
  const { t } = useTranslation("gallery");
  const dispatch = useDispatch();
  const { items, total, status } = useSelector((s) => s.gallery);

  const [searchParams, setSearchParams] = useSearchParams();
  const [lightbox, setLightbox] = useState(null);

  const page = Math.max(1, parseInt(searchParams.get("page")) || 1);
  const totalPages = Math.ceil(total / LIMIT);
  const loading = status === "loading";

  useEffect(() => {
    dispatch(fetchGalleryItems({ page, limit: LIMIT }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [dispatch, page]);

  const goTo = (p) => {
    if (p < 1 || p > totalPages) return;
    setSearchParams({ page: String(p) });
  };

  return (
    <>
      <div className="page-hero">
        <Container>
          <h1 className="page-hero__title">{t("heroTitle")}</h1>
          <p className="page-hero__subtitle">{t("heroSubtitle")}</p>
        </Container>
      </div>

      <section className="gallery-section">
        <Container>
          {loading ? (
            <div className="gallery-empty">{t("loading")}</div>
          ) : items.length === 0 ? (
            <div className="gallery-empty">
              <FaImages size={40} className="gallery-empty__icon" />
              <p>{t("noImages")}</p>
            </div>
          ) : (
            <>
              <Row className="g-3">
                {items.map((item) => (
                  <Col key={item.id} xs={6} sm={4} md={3}>
                    <div className="gallery-item" onClick={() => setLightbox(item)}>
                      <img
                        src={getFileUrl(item.imageUrl)}
                        alt={item.title}
                        className="gallery-img"
                      />
                      <div className="gallery-item-overlay">
                        <FaSearchPlus size={20} color="white" />
                        <span>{item.title}</span>
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>

              {totalPages > 1 && (
                <div className="gallery-pagination-row">
                  <small className="text-muted">
                    {t("showing", {
                      from: (page - 1) * LIMIT + 1,
                      to: Math.min(page * LIMIT, total),
                      total,
                    })}
                  </small>
                  <Pagination className="mb-0">
                    <Pagination.Prev
                      disabled={page === 1}
                      onClick={() => goTo(page - 1)}
                    >
                      <FaChevronLeft size={12} />
                    </Pagination.Prev>
                    {getPageRange(page, totalPages).map((p, i) =>
                      p === null ? (
                        <Pagination.Ellipsis key={`e-${i}`} disabled />
                      ) : (
                        <Pagination.Item
                          key={p}
                          active={p === page}
                          onClick={() => goTo(p)}
                        >
                          {p}
                        </Pagination.Item>
                      )
                    )}
                    <Pagination.Next
                      disabled={page === totalPages}
                      onClick={() => goTo(page + 1)}
                    >
                      <FaChevronRight size={12} />
                    </Pagination.Next>
                  </Pagination>
                </div>
              )}
            </>
          )}
        </Container>
      </section>

      <Modal
        show={!!lightbox}
        onHide={() => setLightbox(null)}
        centered
        size="lg"
        className="gallery-lightbox"
      >
        <Modal.Header>
          <Modal.Title>{lightbox?.title}</Modal.Title>
          <button className="lightbox-close" onClick={() => setLightbox(null)}>
            <FaTimes />
          </button>
        </Modal.Header>
        <Modal.Body>
          {lightbox && (
            <img
              src={getFileUrl(lightbox.imageUrl)}
              alt={lightbox.title}
              className="lightbox-img"
            />
          )}
        </Modal.Body>
        {lightbox && (
          <Modal.Footer>
            <span className="lightbox-meta">
              {new Date(lightbox.createdAt).toLocaleDateString("en-GB")}
            </span>
          </Modal.Footer>
        )}
      </Modal>
    </>
  );
}

export default Gallery;
