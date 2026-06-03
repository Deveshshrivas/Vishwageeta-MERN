import { useState, useEffect } from "react";
import {
  Button,
  Table,
  Modal,
  Form,
  Badge,
  Spinner,
  Row,
  Col,
} from "react-bootstrap";
import { toast } from "react-toastify";
import API from "../../utils/api";

const EMPTY = {
  name: "",
  description: "",
  price: "",
  durationType: "months",
  durationValue: 1,
  features: "",
  isActive: true,
  sortOrder: 0,
};

export default function ManagePlans() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    API.get("/membership/admin/plans")
      .then((r) => setPlans(
        (r.data.plans || []).map((p) => ({
          ...p,
          features: Array.isArray(p.features)
            ? p.features
            : typeof p.features === "string"
              ? (() => { try { return JSON.parse(p.features); } catch { return []; } })()
              : [],
        }))
      ))
      .catch(() => toast.error("Failed to load plans"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setShow(true);
  };
  const openEdit = (p) => {
    setEditing(p);
    let features = p.features;
    if (typeof features === "string") {
      try { features = JSON.parse(features); } catch { features = [features]; }
    }
    const featuresStr = Array.isArray(features) ? features.join("\n") : "";
    setForm({
      ...p,
      features: featuresStr,
      durationValue: p.durationValue || 1,
    });
    setShow(true);
  };

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        features: form.features
          ? form.features
            .split("\n")
            .map((f) => f.trim())
            .filter(Boolean)
          : [],
        durationValue:
          form.durationType === "lifetime" ? null : Number(form.durationValue),
        price: Number(form.price),
        sortOrder: Number(form.sortOrder),
      };
      if (editing) {
        await API.put(`/membership/admin/plans/${editing.id}`, payload);
        toast.success("Plan updated");
      } else {
        await API.post("/membership/admin/plans", payload);
        toast.success("Plan created");
      }
      setShow(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this plan?")) return;
    try {
      await API.delete(`/membership/admin/plans/${id}`);
      toast.success("Deleted");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 style={{ fontWeight: 700 }}>Membership Plans</h4>
        <div className="d-flex gap-2">
          <Button
            variant="outline-secondary"
            onClick={load}
            style={{ borderRadius: 8 }}
          >
            🔄 Refresh
          </Button>
          <Button
            onClick={openCreate}
            style={{
              background: "linear-gradient(135deg,#6B2C91,#4a1a6b)",
              border: "none",
              borderRadius: 8,
            }}
          >
            + New Plan
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" />
        </div>
      ) : (
        <div className="table-responsive">
          <Table hover className="align-middle">
            <thead style={{ background: "#f8f5ff" }}>
              <tr>
                <th>Name</th>
                <th>Price</th>
                <th>Duration</th>
                <th>Status</th>
                <th>Sort</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{p.name}</div>
                    {p.description && (
                      <div style={{ fontSize: "0.8rem", color: "#888" }}>
                        {p.description}
                      </div>
                    )}
                  </td>
                  <td>₹{Number(p.price).toLocaleString("en-IN")}</td>
                  <td>
                    {p.durationType === "lifetime"
                      ? "Lifetime"
                      : `${p.durationValue} ${p.durationType}`}
                  </td>
                  <td>
                    <Badge bg={p.isActive ? "success" : "secondary"}>
                      {p.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td>{p.sortOrder}</td>
                  <td>
                    <Button
                      size="sm"
                      variant="outline-primary"
                      className="me-2"
                      onClick={() => openEdit(p)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline-danger"
                      onClick={() => handleDelete(p.id)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
              {plans.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-muted py-4">
                    No plans yet
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      )}

      <Modal show={show} onHide={() => setShow(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{editing ? "Edit Plan" : "New Plan"}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSave}>
          <Modal.Body>
            <Row className="g-3">
              <Col md={8}>
                <Form.Group>
                  <Form.Label>Plan Name *</Form.Label>
                  <Form.Control
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Price (₹) *</Form.Label>
                  <Form.Control
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={(e) => set("price", e.target.value)}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group>
                  <Form.Label>Description</Form.Label>
                  <Form.Control
                    value={form.description}
                    onChange={(e) => set("description", e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Duration Type *</Form.Label>
                  <Form.Select
                    value={form.durationType}
                    onChange={(e) => set("durationType", e.target.value)}
                  >
                    <option value="months">Months</option>
                    <option value="years">Years</option>
                    <option value="lifetime">Lifetime</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              {form.durationType !== "lifetime" && (
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Duration Value *</Form.Label>
                    <Form.Control
                      type="number"
                      min="1"
                      value={form.durationValue}
                      onChange={(e) => set("durationValue", e.target.value)}
                      required
                    />
                  </Form.Group>
                </Col>
              )}
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Sort Order</Form.Label>
                  <Form.Control
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => set("sortOrder", e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group>
                  <Form.Label>Features (one per line)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    value={form.features}
                    onChange={(e) => set("features", e.target.value)}
                    placeholder="Download all books&#10;Access exclusive content&#10;..."
                  />
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Check
                  type="switch"
                  label="Active"
                  checked={form.isActive}
                  onChange={(e) => set("isActive", e.target.checked)}
                />
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShow(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saving}
              style={{
                background: "linear-gradient(135deg,#6B2C91,#4a1a6b)",
                border: "none",
              }}
            >
              {saving ? <Spinner size="sm" /> : "Save"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
}
