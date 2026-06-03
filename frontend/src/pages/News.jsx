import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { Container, Row, Col, Badge, Form, InputGroup, Pagination } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FiSearch, FiCalendar, FiUser, FiTag, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { FaNewspaper } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { fetchNewsItems } from "../features/news/news.slice";
import { getFileUrl } from "../utils/api";
import { getPageRange } from "../utils/pagination";
import "./News.scss";

const LIMIT = 20;

export default function News() {
  const { t } = useTranslation("news");
  const dispatch = useDispatch();
  const { items, total, status } = useSelector((s) => s.news);

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get("page")) || 1);
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";

  const loading = status === "loading";
  const totalPages = Math.ceil(total / LIMIT);

  const categories = [...new Set(items.map((n) => n.category).filter(Boolean))];

  useEffect(() => {
    dispatch(fetchNewsItems({ page, limit: LIMIT, search, category, published: true }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [dispatch, page, search, category]);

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

  const goTo = (p) => {
    if (p < 1 || p > totalPages) return;
    setParams({ page: p });
  };

  return (
    <>
      <div className="page-hero">
        <Container>
          <h1 className="page-hero__title">{t("heroTitle")}</h1>
          <p className="page-hero__subtitle">{t("heroSubtitle")}</p>
        </Container>
      </div>

      <section className="news-section">
        <Container>
          <Row className="news-filters mb-5 g-3 justify-content-center">
            <Col md={6}>
              <InputGroup className="news-search-group">
                <InputGroup.Text><FiSearch /></InputGroup.Text>
                <Form.Control
                  placeholder={t("filters.searchPlaceholder")}
                  value={search}
                  onChange={(e) => setParams({ search: e.target.value, page: 1 })}
                />
              </InputGroup>
            </Col>
            <Col md={3}>
              <Form.Select
                value={category}
                onChange={(e) => setParams({ category: e.target.value, page: 1 })}
                className="news-select"
              >
                <option value="">{t("filters.allCategories")}</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Form.Select>
            </Col>
            <Col md={2} className="d-flex align-items-center news-count">
              {t("count", { count: total })}
            </Col>
          </Row>

          {loading ? (
            <div className="text-center py-5 text-muted">{t("loading")}</div>
          ) : items.length === 0 ? (
            <div className="text-center py-5 text-muted">{t("noNews")}</div>
          ) : (
            <>
              <Row className="g-4">
                {items.map((item) => (
                  <Col key={item.id} xs={12} sm={6} lg={4}>
                    <Link to={`/news/${item.id}`} className="news-card-link">
                      <div className="news-card">
                        <div className="news-img-wrap">
                          {item.image ? (
                            <img src={getFileUrl(item.image)} alt={item.title} className="news-img" />
                          ) : (
                            <div className="news-img-placeholder"><FaNewspaper /></div>
                          )}
                          {item.category && <span className="news-cat-badge">{item.category}</span>}
                        </div>
                        <div className="news-body">
                          <h3 className="news-title">{item.title}</h3>
                          <p className="news-excerpt">
                            {item.excerpt || item.content.substring(0, 120)}...
                          </p>
                          <div className="news-meta">
                            <span><FiUser size={12} /> {item.author}</span>
                            <span><FiCalendar size={12} /> {new Date(item.createdAt).toLocaleDateString("en-GB")}</span>
                          </div>
                          {item.tags && (
                            <div className="news-tags">
                              <FiTag size={11} />
                              {item.tags.split(",").slice(0, 3).map((tag) => (
                                <Badge key={tag} bg="light" text="dark" className="news-tag">
                                  {tag.trim()}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </Link>
                  </Col>
                ))}
              </Row>

              {totalPages > 1 && (
                <div className="news-pagination">
                  <Pagination className="mb-0">
                    <Pagination.Prev disabled={page === 1} onClick={() => goTo(page - 1)}>
                      <FiChevronLeft size={12} />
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
                      <FiChevronRight size={12} />
                    </Pagination.Next>
                  </Pagination>
                </div>
              )}
            </>
          )}
        </Container>
      </section>
    </>
  );
}
