import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Container, Row, Col, Modal } from "react-bootstrap";
import { MdPhone, MdLocationOn } from "react-icons/md";
import { FaPrayingHands, FaLandmark, FaGlobe, FaUser } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { fetchExecutiveItems } from "../features/executive/executive.slice";
import { getFileUrl } from "../utils/api";
import "./ExecutiveCommittee.scss";

const CATEGORY_ORDER = ["central_patron", "executive_committee", "international"];

const CATEGORY_META = {
  "central_patron": { icon: <FaPrayingHands />, color: "#cc6000", bg: "#fff3cc" },
  "executive_committee": { icon: <FaLandmark />, color: "#ff7900", bg: "#fff8f0" },
  "international": { icon: <FaGlobe />, color: "#ffbf00", bg: "#fffbf0" },
};

function Avatar({ name, image, size = 80, fill = false }) {
  const initials = name?.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  if (image)
    return <img src={getFileUrl(image)} alt={name} className={fill ? "ec-card__photo-img" : "ec-card-avatar-img"} style={fill ? {} : { width: size, height: size }} />;
  return (
    <div className={fill ? "ec-card__photo-placeholder" : "ec-card-avatar-placeholder"} style={fill ? {} : { width: size, height: size, fontSize: size * 0.35 }}>
      {initials}
    </div>
  );
}

export default function ExecutiveCommittee() {
  const { t } = useTranslation("executive");
  const dispatch = useDispatch();
  const { items, status } = useSelector((s) => s.executive);
  const [selected, setSelected] = useState(null);

  const loading = status === "loading";

  useEffect(() => {
    dispatch(fetchExecutiveItems({ limit: 500 }));
  }, [dispatch]);

  const grouped = CATEGORY_ORDER.reduce((acc, cat) => {
    const list = items.filter((m) => m.category === cat);
    if (list.length) acc[cat] = list;
    return acc;
  }, {});

  return (
    <>
      <div className="page-hero">
        <Container>
          <h1 className="page-hero__title">{t("heroTitle")}</h1>
          <p className="page-hero__subtitle">{t("heroSubtitle")}</p>
        </Container>
      </div>

      <div className="ec-page">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border" style={{ color: "#ff7900" }} />
          </div>
        ) : (
          <Container className="py-5">
            {Object.entries(grouped).map(([cat, list]) => {
              const meta = CATEGORY_META[cat] || { icon: <FaUser />, color: "#ff7900", bg: "#fff8f0" };
              const label = t(`categories.${cat}`, { defaultValue: cat });
              return (
                <div key={cat} className="ec-section mb-5">
                  <div className="ec-section-header" style={{ borderColor: meta.color }}>
                    <span className="ec-section-icon" style={{ background: meta.bg, color: meta.color }}>{meta.icon}</span>
                    <h3 style={{ color: meta.color }}>{label}</h3>
                  </div>
                  <Row className="g-4">
                    {list.map((m) => (
                      <Col key={m.id} xs={6} sm={4} md={3} lg={2}>
                        <div className="ec-card" onClick={() => setSelected(m)} style={{ "--accent": meta.color }}>
                          <div className="ec-card__photo"><Avatar name={m.name} image={m.image} fill /></div>
                          <div className="ec-card__body">
                            <h6 className="ec-card__name">{m.name}</h6>
                            <span className="ec-card__role" style={{ color: meta.color }}>{m.role}</span>
                          </div>
                        </div>
                      </Col>
                    ))}
                  </Row>
                </div>
              );
            })}
            {!loading && items.length === 0 && (
              <div className="ec-empty">
                <FaLandmark size={48} className="ec-empty-icon" />
                <p className="mt-3">{t("noMembers")}</p>
              </div>
            )}
          </Container>
        )}
      </div>

      <Modal show={!!selected} onHide={() => setSelected(null)} centered size="md">
        {selected && (() => {
          const meta = CATEGORY_META[selected.category] || { color: "#ff7900", bg: "#fff8f0", icon: <FaUser /> };
          const label = t(`categories.${selected.category}`, { defaultValue: selected.category });
          return (
            <Modal.Body className="p-0 ec-modal">
              <button className="ec-modal-close" onClick={() => setSelected(null)}>✕</button>
              <div className="ec-modal-layout" style={{ "--accent": meta.color }}>
                <div className="ec-modal-left">
                  <div className="ec-modal-avatar"><Avatar name={selected.name} image={selected.image} size={96} /></div>
                  <h4 className="ec-modal-name">{selected.name}</h4>
                  <span className="ec-modal-role">{selected.role}</span>
                  {selected.category && <span className="ec-modal-category">{label}</span>}
                </div>
                <div className="ec-modal-right">
                  {selected.bio && <p className="ec-modal-bio">{selected.bio}</p>}
                  <div className="ec-modal-contact">
                    {selected.phone && (
                      <a href={`tel:${selected.phone}`} className="ec-modal-contact-item" style={{ color: meta.color }}>
                        <span className="ec-modal-contact-icon" style={{ background: `${meta.color}18` }}><MdPhone size={16} /></span>
                        {selected.phone}
                      </a>
                    )}
                    {selected.location && (
                      <div className="ec-modal-contact-item">
                        <span className="ec-modal-contact-icon" style={{ background: `${meta.color}18`, color: meta.color }}><MdLocationOn size={16} /></span>
                        {selected.location}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Modal.Body>
          );
        })()}
      </Modal>
    </>
  );
}
