import { useState, useEffect } from "react";
import { Container, Row, Col, Spinner, Badge } from "react-bootstrap";
import { useParams, Link } from "react-router-dom";
import { FiCalendar, FiUser, FiTag, FiArrowLeft, FiFolder } from "react-icons/fi";
import { FaNewspaper } from "react-icons/fa";
import { fetchNewsByIdApi, fetchNewsApi } from "../features/news/news.service";
import { getFileUrl } from "../utils/api";
import "./NewsDetail.scss";

export default function NewsDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchNewsByIdApi(id)
      .then((data) => {
        setItem(data);
        return fetchNewsApi({ published: true, limit: 100 });
      })
      .then((data) => {
        const all = data.items || [];
        setRelated(all.filter((n) => String(n.id) !== String(id)).slice(0, 5));
      })
      .catch(() => setItem(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="text-center py-5"><Spinner animation="border" variant="warning" /></div>;
  if (!item) return <div className="text-center py-5 text-muted">News not found.</div>;

  const tags = item.tags ? item.tags.split(',').map(t => t.trim()).filter(Boolean) : [];

  return (
    <section className="nd-section">
      <Container>
        <Link to="/news" className="nd-back">
          <FiArrowLeft size={15} /> Back to News
        </Link>

        <Row className="g-4 mt-1">
          {/* ── Left: Main Article ── */}
          <Col lg={8}>
            <article className="nd-article">
              {item.image && (
                <img src={getFileUrl(item.image)} alt={item.title} className="nd-hero-img" />
              )}

              <div className="nd-article-body">
                {item.category && (
                  <span className="nd-cat-badge">{item.category}</span>
                )}
                <h1 className="nd-title">{item.title}</h1>

                <div className="nd-meta">
                  <span><FiUser size={13} /> {item.author}</span>
                  <span className="nd-meta-dot">·</span>
                  <span><FiCalendar size={13} /> {new Date(item.createdAt).toLocaleDateString("en-GB")}</span>
                </div>

                {item.excerpt && (
                  <p className="nd-excerpt">{item.excerpt}</p>
                )}

                <div className="nd-divider" />

                <div className="nd-content">
                  {item.content.split('\n').map((para, i) =>
                    para.trim() ? <p key={i}>{para}</p> : null
                  )}
                </div>

                {tags.length > 0 && (
                  <div className="nd-tags-row">
                    <FiTag size={13} />
                    {tags.map(t => (
                      <Badge key={t} className="nd-tag">{t}</Badge>
                    ))}
                  </div>
                )}
              </div>
            </article>
          </Col>

          {/* ── Right: Sidebar ── */}
          <Col lg={4}>
            <aside className="nd-sidebar">

              {/* Category */}
              <div className="nd-sidebar-card">
                <h6 className="nd-sidebar-heading"><FiFolder size={14} /> Category</h6>
                <span className="nd-cat-badge">{item.category || 'General'}</span>
              </div>

              {/* Tags */}
              {tags.length > 0 && (
                <div className="nd-sidebar-card">
                  <h6 className="nd-sidebar-heading"><FiTag size={14} /> Tags</h6>
                  <div className="nd-sidebar-tags">
                    {tags.map(t => (
                      <Badge key={t} className="nd-tag">{t}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Related News */}
              {related.length > 0 && (
                <div className="nd-sidebar-card">
                  <h6 className="nd-sidebar-heading"><FaNewspaper size={14} /> Related News</h6>
                  <ul className="nd-related-list">
                    {related.map(n => (
                      <li key={n.id} className="nd-related-item">
                        <Link to={`/news/${n.id}`} className="nd-related-link">
                          {n.image && (
                            <img src={getFileUrl(n.image)} alt={n.title} className="nd-related-img" />
                          )}
                          <div className="nd-related-info">
                            <span className="nd-related-title">{n.title}</span>
                            <span className="nd-related-date">
                              <FiCalendar size={11} /> {new Date(n.createdAt).toLocaleDateString("en-GB")}
                            </span>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            </aside>
          </Col>
        </Row>
      </Container>
    </section>
  );
}
