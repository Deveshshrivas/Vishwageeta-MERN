import { useEffect, useState } from "react";
import { Badge, Button, Card, Col, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FiAward,
  FiBookOpen,
  FiExternalLink,
  FiFileText,
  FiGlobe,
} from "react-icons/fi";
import API from "../../utils/api";
import { useAuth } from "../../hooks/useAuth";

export default function PortalDashboard() {
  const { user } = useAuth();
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/google-form-exams")
      .then((res) => setExams(res.data.exams || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <>
      <div className="mb-1" style={{ color: "#888", fontSize: "0.82rem" }}>
        Welcome back,
      </div>
      <h4
        style={{
          fontWeight: 800,
          color: "#1a3a35",
          marginBottom: 24,
        }}
      >
        {user?.name || "Student"}
      </h4>

      <Row className="g-3 mb-4">
        {[
          {
            label: "Available Exams",
            value: exams.length,
            color: "#007d6f",
            icon: <FiAward size={20} />,
          },
          {
            label: "Google Forms",
            value: exams.length,
            color: "#f59e0b",
            icon: <FiFileText size={20} />,
          },
          {
            label: "Member Portal",
            value: "Active",
            color: "#6366f1",
            icon: <FiBookOpen size={20} />,
          },
        ].map((item) => (
          <Col xs={12} sm={4} key={item.label}>
            <Card
              style={{
                borderRadius: 14,
                border: "none",
                boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
              }}
            >
              <Card.Body className="p-3 d-flex align-items-center gap-3">
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: `${item.color}18`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: item.color,
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </div>
                <div>
                  <div
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: 800,
                      color: item.color,
                      lineHeight: 1,
                    }}
                  >
                    {item.value}
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "#888", marginTop: 2 }}>
                    {item.label}
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h6 style={{ fontWeight: 700, color: "#1a3a35", margin: 0 }}>
          Available Exams
        </h6>
        <Button
          as={Link}
          to="/exams"
          size="sm"
          variant="outline-primary"
          style={{ borderRadius: 20, fontSize: "0.78rem" }}
        >
          View All
        </Button>
      </div>

      {exams.length === 0 ? (
        <Card
          style={{
            borderRadius: 14,
            border: "2px dashed #dee2e6",
            marginBottom: 24,
          }}
        >
          <Card.Body className="text-center p-4">
            <FiAward size={36} className="text-muted mb-2 d-block mx-auto" />
            <p className="text-muted small mb-2">No exams available right now</p>
            <Button
              as={Link}
              to="/exams"
              size="sm"
              style={{
                background: "linear-gradient(135deg,#007d6f,#005a50)",
                border: "none",
                borderRadius: 20,
                fontWeight: 600,
              }}
            >
              Browse Exams
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <Row className="g-3 mb-4">
          {exams.slice(0, 3).map((exam) => (
            <Col key={exam.id} xs={12} md={6} lg={4}>
              <Card
                style={{
                  borderRadius: 14,
                  border: "none",
                  boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
                  borderTop: "3px solid #007d6f",
                  height: "100%",
                }}
              >
                <Card.Body className="p-3 d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h6
                      style={{
                        fontWeight: 700,
                        fontSize: "0.88rem",
                        color: "#1a3a35",
                        margin: 0,
                      }}
                    >
                      {exam.title || "Exam"}
                    </h6>
                    <Badge
                      bg="success"
                      style={{ fontSize: "0.68rem", flexShrink: 0, marginLeft: 6 }}
                    >
                      Open
                    </Badge>
                  </div>
                  <p className="text-muted small mb-3">
                    {exam.description || "Open the Google Form to apply for this exam."}
                  </p>
                  <Button
                    size="sm"
                    variant="outline-primary"
                    className="w-100 mt-auto d-flex align-items-center justify-content-center gap-1"
                    href={exam.google_form_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FiExternalLink size={13} /> Apply
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <h6 style={{ fontWeight: 700, color: "#1a3a35", marginBottom: 12 }}>
        Quick Links
      </h6>
      <div className="d-flex flex-wrap gap-2">
        {[
          { icon: <FiAward size={13} />, label: "Exams", to: "/exams" },
          { icon: <FiFileText size={13} />, label: "Browse Exams", to: "/exams" },
          { icon: <FiBookOpen size={13} />, label: "Books", to: "/portal/books" },
          { icon: <FiGlobe size={13} />, label: "Main Site", to: "/" },
        ].map((link) => (
          <Button
            key={`${link.label}-${link.to}`}
            as={Link}
            to={link.to}
            size="sm"
            variant="outline-secondary"
            style={{
              borderRadius: 20,
              fontSize: "0.8rem",
              display: "flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            {link.icon} {link.label}
          </Button>
        ))}
      </div>
    </>
  );
}
