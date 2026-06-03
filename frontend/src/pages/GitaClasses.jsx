import { useState, useEffect } from "react";
import { Container, Row, Col, Modal, Badge } from "react-bootstrap";
import { FiWifi, FiMapPin, FiClock, FiUser, FiExternalLink } from "react-icons/fi";
import { FaOm, FaBook, FaSearch } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import API, { getFileUrl } from "../utils/api";
import "./GitaClasses.scss";

const MODE_CONFIG = {
  online: { icon: <FiWifi size={13} />, label: "Online", bg: "#e8f5e9", color: "#2e7d32" },
  offline: { icon: <FiMapPin size={13} />, label: "Offline", bg: "#fff3e0", color: "#e65100" },
  both: { icon: <FiWifi size={13} />, label: "Online + Offline", bg: "#e8eaf6", color: "#3949ab" },
};

const CATEGORIES = [
  "All",
  "स्वाध्याय शिक्षा वर्ग", "गीता शिक्षा वर्ग", "संस्कृत शिक्षा वर्ग",
  "ज्योतिष शिक्षा वर्ग", "आरोग्य शिक्षा वर्ग", "योगविज्ञान शिक्षा वर्ग",
  "व्याकरण शिक्षा वर्ग", "संगीत शिक्षा वर्ग", "संस्कार शिक्षा वर्ग",
  "गीत संगीत शिक्षा वर्ग", "स्तोत्र गान शिक्षा वर्ग", "प्रबन्धन शिक्षा वर्ग",
];

export default function GitaShikshan() {
  const { t } = useTranslation("gitaClasses");
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [activeTab, setActiveTab] = useState("All");
  const [modeFilter, setModeFilter] = useState("all");

  useEffect(() => {
    API.get("/gita-classes?active=true")
      .then((r) => setClasses(r.data.classes || []))
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  const filtered = classes.filter((c) => {
    const catMatch = activeTab === "All" || c.category === activeTab;
    const modeMatch = modeFilter === "all" || c.mode === modeFilter || (modeFilter !== "both" && c.mode === "both");
    return catMatch && modeMatch;
  });

  return (
    <div className="gs-page">
      {/* Hero */}
      <div className="gs-hero">
        <div className="gs-hero-overlay" />
        <Container className="gs-hero-content">
          <h1>{t("heroTitle")}</h1>
        </Container>
      </div>

      {/* About strip */}
      <div className="gs-about-strip">
        <Container>
          <p>{t("about.para")}</p>
        </Container>
      </div>

      {/* Classes */}
      <div className="gs-classes-section">
        <Container>
          <div className="gs-section-header">
            <h2>{t("classes.title")}</h2>
            <p>{t("classes.subtitle")}</p>
          </div>

          {/* Filters */}
          <div className="gs-filters">
            <div className="gs-mode-btns">
              {[
                { val: "all", label: t("filters.allModes") },
                { val: "online", label: t("filters.online") },
                { val: "offline", label: t("filters.offline") },
              ].map(({ val, label }) => (
                <button key={val}
                  className={`gs-mode-btn${modeFilter === val ? " active" : ""}`}
                  onClick={() => setModeFilter(val)}>
                  {label}
                </button>
              ))}
            </div>
            <div className="gs-cat-btns">
              {CATEGORIES.map((cat) => (
                <button key={cat}
                  className={`gs-cat-btn${activeTab === cat ? " active" : ""}`}
                  onClick={() => setActiveTab(cat)}>
                  {cat === "All" ? t("filters.allCategories") : cat}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border" style={{ color: "#ff7900" }} />
            </div>
          ) : filtered.length === 0 ? (
            <div className="gs-empty">
              <div><FaSearch size={28} /></div>
              <p>{t("classes.noClasses")}</p>
            </div>
          ) : (
            <Row className="g-4 mt-1">
              {filtered.map((item) => (
                <Col md={6} lg={4} key={item.id}>
                  <div className="gs-class-card" onClick={() => setSelected(item)}>
                    <div className="gs-class-img">
                      {item.image
                        ? <img src={getFileUrl(item.image)} alt={item.title} />
                        : <div className="gs-class-no-img"><FaOm /></div>}
                      <div className="gs-class-mode-badge"
                        style={{ background: MODE_CONFIG[item.mode].bg, color: MODE_CONFIG[item.mode].color }}>
                        {MODE_CONFIG[item.mode].icon} {MODE_CONFIG[item.mode].label}
                      </div>
                      {item.isFree && <div className="gs-free-badge">{t("classes.free")}</div>}
                    </div>
                    <div className="gs-class-body">
                      <div className="gs-class-cat">{item.category}</div>
                      <h5>{item.title}</h5>
                      <div className="gs-class-meta">
                        {item.schedule && <span><FiClock size={12} /> {item.schedule}</span>}
                        {item.instructor && <span><FiUser size={12} /> {item.instructor}</span>}
                        {item.medium && <span><FaBook size={12} /> {item.medium}</span>}
                      </div>
                      {item.description && <p>{item.description}</p>}
                      <div className="gs-class-footer">
                        <span className="gs-join-btn">{t("classes.viewDetails")}</span>
                      </div>
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          )}
        </Container>
      </div>

      {/* Detail Modal */}
      <Modal show={!!selected} onHide={() => setSelected(null)} size="lg" centered>
        {selected && (
          <>
            <Modal.Header closeButton
              style={{ background: "linear-gradient(135deg,#ff7900,#cc6000)", color: "white", border: "none" }}>
              <Modal.Title style={{ fontSize: "1.1rem", fontWeight: 700 }}>{selected.title}</Modal.Title>
            </Modal.Header>
            <Modal.Body className="p-0">
              {selected.image && (
                <img src={getFileUrl(selected.image)} alt={selected.title}
                  style={{ width: "100%", maxHeight: 280, objectFit: "cover" }} />
              )}
              <div className="p-4">
                <div className="d-flex flex-wrap gap-2 mb-3">
                  <Badge style={{ background: "#cc6000", color: "#fff", fontWeight: 600, fontSize: "0.85rem", padding: "6px 12px" }}>
                    {selected.category}
                  </Badge>
                  <Badge style={{ background: MODE_CONFIG[selected.mode].color, color: "#fff", fontWeight: 600, fontSize: "0.85rem", padding: "6px 12px" }}>
                    {MODE_CONFIG[selected.mode].label}
                  </Badge>
                  {selected.isFree && <Badge bg="success" style={{ fontSize: "0.85rem", padding: "6px 12px" }}>{t("classes.free")}</Badge>}
                </div>
                <div className="gs-modal-info">
                  {selected.schedule && <div><FiClock size={14} /> <strong>{t("modal.time")}:</strong> {selected.schedule}</div>}
                  {selected.instructor && <div><FiUser size={14} /> <strong>{t("modal.instructor")}:</strong> {selected.instructor}</div>}
                  {selected.medium && <div><FaBook size={14} /> <strong>{t("modal.medium")}:</strong> {selected.medium}</div>}
                  {selected.location && <div><FiMapPin size={14} /> <strong>{t("modal.location")}:</strong> {selected.location}</div>}
                </div>
                {selected.description && (
                  <p style={{ color: "#444", lineHeight: 1.8, fontSize: "1rem", marginTop: 16, whiteSpace: "pre-wrap" }}>
                    {selected.description}
                  </p>
                )}
                {selected.meetLink && (
                  <a href={selected.meetLink} target="_blank" rel="noopener noreferrer"
                    className="btn mt-3"
                    style={{ background: "linear-gradient(135deg,#ff7900,#cc6000)", color: "white", border: "none", borderRadius: 20, fontWeight: 600 }}>
                    <FiExternalLink size={14} className="me-1" /> {t("classes.joinOnline")}
                  </a>
                )}
              </div>
            </Modal.Body>
          </>
        )}
      </Modal>
    </div>
  );
}
