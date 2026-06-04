import { useEffect, useMemo, useState } from "react";
import {
  Badge,
  Button,
  Form,
  InputGroup,
  Modal,
  Spinner,
  Table,
} from "react-bootstrap";
import {
  FiEdit2,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import { toast } from "react-toastify";
import API from "../../utils/api";

const EMPTY_OFFLINE_FORM = {
  name: "",
  email: "",
  password: "",
  phone: "",
  planId: "",
};

const statusVariant = {
  active: "success",
  pending: "warning",
  expired: "secondary",
  cancelled: "dark",
};

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "-";

const latestSubscription = (member) => member.subscriptions?.[0] || null;

export default function ManageMembers() {
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("active");
  const [editing, setEditing] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [offlineForm, setOfflineForm] = useState(EMPTY_OFFLINE_FORM);

  const activePlans = useMemo(
    () => plans.filter((plan) => plan.isActive !== false),
    [plans],
  );

  const loadMembers = (overrides = {}) => {
    const nextSearch = overrides.search ?? search;
    const nextStatus = overrides.status ?? status;

    setLoading(true);
    API.get("/membership/admin/members", {
      params: {
        search: nextSearch.trim() || undefined,
        status: nextStatus,
      },
    })
      .then((res) => setMembers(res.data.members || []))
      .catch((err) =>
        toast.error(err.response?.data?.message || "Failed to load members"),
      )
      .finally(() => setLoading(false));
  };

  const loadPlans = () => {
    API.get("/membership/admin/plans")
      .then((res) => setPlans(res.data.plans || []))
      .catch(() => toast.error("Failed to load membership plans"));
  };

  useEffect(() => {
    loadMembers();
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    loadPlans();
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    loadMembers();
  };

  const clearSearch = () => {
    setSearch("");
    loadMembers({ search: "" });
  };

  const openAdd = () => {
    setOfflineForm({
      ...EMPTY_OFFLINE_FORM,
      planId: activePlans[0]?.id || "",
    });
    setShowAdd(true);
  };

  const createOfflineMember = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await API.post("/membership/admin/offline", offlineForm);
      toast.success("Member added");
      setShowAdd(false);
      loadMembers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add member");
    } finally {
      setSaving(false);
    }
  };

  const saveMember = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await API.put(`/membership/admin/members/${editing.user.id}/edit`, {
        phone: editing.phone || "",
        dob: editing.dob || "",
      });
      toast.success("Member updated");
      setEditing(null);
      loadMembers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const disableMember = async (member) => {
    if (!window.confirm(`Disable ${member.user.name}?`)) return;
    setSaving(true);
    try {
      await API.delete(`/membership/admin/members/${member.user.id}/soft`);
      toast.success("Member disabled");
      loadMembers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to disable member");
    } finally {
      setSaving(false);
    }
  };

  const deleteMember = async (member) => {
    if (!window.confirm(`Permanently delete ${member.user.name}?`)) return;
    setSaving(true);
    try {
      await API.delete(`/membership/admin/members/${member.user.id}/hard`);
      toast.success("Member deleted");
      loadMembers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete member");
    } finally {
      setSaving(false);
    }
  };

  const viewHistory = async (member) => {
    setShowHistory(true);
    setHistory([]);
    try {
      const res = await API.get(
        `/membership/admin/members/${member.user.id}/payment-history`,
      );
      setHistory(res.data.history || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load history");
    }
  };

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Members</h1>
          <p className="admin-page-subtitle">{members.length} members shown</p>
        </div>
        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={loadMembers}
            title="Refresh"
          >
            <FiRefreshCw size={14} className={loading ? "spin" : ""} />
          </button>
          <Button
            className="btn-admin-primary d-flex align-items-center gap-2"
            onClick={openAdd}
          >
            <FiPlus /> Add Offline Member
          </Button>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h6 className="mb-0">Membership Records</h6>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <Form.Select
              size="sm"
              className="w-auto"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="active">Active Users</option>
              <option value="disabled">Disabled Users</option>
            </Form.Select>
            <Form className="d-flex align-items-center gap-1" onSubmit={handleSearch}>
              <InputGroup size="sm">
                <InputGroup.Text>
                  <FiSearch size={12} />
                </InputGroup.Text>
                <Form.Control
                  placeholder="Name or email..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </InputGroup>
              <Button type="submit" size="sm" variant="outline-primary">
                <FiSearch size={13} />
              </Button>
              {search && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline-secondary"
                  onClick={clearSearch}
                  title="Clear"
                >
                  <FiX size={13} />
                </Button>
              )}
            </Form>
          </div>
        </div>

        <div className="admin-card-body">
          {loading ? (
            <div className="admin-empty">
              <Spinner animation="border" size="sm" /> Loading...
            </div>
          ) : members.length === 0 ? (
            <div className="admin-empty">No members found</div>
          ) : (
            <Table className="admin-table" responsive hover>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Member</th>
                  <th>Phone</th>
                  <th>Plan</th>
                  <th>Status</th>
                  <th>Valid Until</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member, index) => {
                  const sub = latestSubscription(member);
                  return (
                    <tr key={member.id || member.user?.id}>
                      <td className="text-muted align-middle">{index + 1}</td>
                      <td className="align-middle">
                        <div className="fw-semibold">
                          {member.fullName || member.user?.name}
                        </div>
                        <div className="text-muted small">
                          {member.user?.email}
                        </div>
                      </td>
                      <td className="align-middle text-muted small">
                        {member.phone || "-"}
                      </td>
                      <td className="align-middle">
                        {sub?.plan?.name || "-"}
                      </td>
                      <td className="align-middle">
                        <Badge bg={statusVariant[sub?.status] || "secondary"}>
                          {sub?.status || "none"}
                        </Badge>
                      </td>
                      <td className="align-middle text-muted small">
                        {sub ? (sub.endDate ? formatDate(sub.endDate) : "Lifetime") : "-"}
                      </td>
                      <td className="align-middle">
                        <div className="d-flex gap-1 flex-wrap">
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            className="py-1 px-2"
                            onClick={() => viewHistory(member)}
                          >
                            History
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-warning"
                            className="py-1 px-2"
                            onClick={() => setEditing(member)}
                            title="Edit"
                          >
                            <FiEdit2 size={13} />
                          </Button>
                          {member.user?.isActive && (
                            <Button
                              size="sm"
                              variant="outline-danger"
                              className="py-1 px-2"
                              onClick={() => disableMember(member)}
                              disabled={saving}
                            >
                              Disable
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline-danger"
                            className="py-1 px-2"
                            onClick={() => deleteMember(member)}
                            disabled={saving}
                            title="Delete permanently"
                          >
                            <FiTrash2 size={13} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </div>
      </div>

      <Modal show={showAdd} onHide={() => setShowAdd(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Add Offline Member</Modal.Title>
        </Modal.Header>
        <Form onSubmit={createOfflineMember}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                required
                value={offlineForm.name}
                onChange={(event) =>
                  setOfflineForm((prev) => ({ ...prev, name: event.target.value }))
                }
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                required
                value={offlineForm.email}
                onChange={(event) =>
                  setOfflineForm((prev) => ({ ...prev, email: event.target.value }))
                }
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                required
                minLength={6}
                value={offlineForm.password}
                onChange={(event) =>
                  setOfflineForm((prev) => ({
                    ...prev,
                    password: event.target.value,
                  }))
                }
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Phone</Form.Label>
              <Form.Control
                required
                value={offlineForm.phone}
                onChange={(event) =>
                  setOfflineForm((prev) => ({ ...prev, phone: event.target.value }))
                }
              />
            </Form.Group>
            <Form.Group>
              <Form.Label>Plan</Form.Label>
              <Form.Select
                required
                value={offlineForm.planId}
                onChange={(event) =>
                  setOfflineForm((prev) => ({ ...prev, planId: event.target.value }))
                }
              >
                <option value="">Select a plan</option>
                {activePlans.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowAdd(false)}>
              Cancel
            </Button>
            <Button type="submit" className="btn-admin-primary" disabled={saving}>
              {saving ? "Saving..." : "Add Member"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={!!editing} onHide={() => setEditing(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Edit Member</Modal.Title>
        </Modal.Header>
        {editing && (
          <Form onSubmit={saveMember}>
            <Modal.Body>
              <Form.Group className="mb-3">
                <Form.Label>Name</Form.Label>
                <Form.Control value={editing.user?.name || ""} readOnly />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Phone</Form.Label>
                <Form.Control
                  value={editing.phone || ""}
                  onChange={(event) =>
                    setEditing((prev) => ({
                      ...prev,
                      phone: event.target.value,
                    }))
                  }
                />
              </Form.Group>
              <Form.Group>
                <Form.Label>Date of Birth</Form.Label>
                <Form.Control
                  type="date"
                  value={editing.dob || ""}
                  onChange={(event) =>
                    setEditing((prev) => ({
                      ...prev,
                      dob: event.target.value,
                    }))
                  }
                />
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" className="btn-admin-primary" disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </Button>
            </Modal.Footer>
          </Form>
        )}
      </Modal>

      <Modal show={showHistory} onHide={() => setShowHistory(false)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Payment History</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {history.length === 0 ? (
            <div className="admin-empty">No payment history found</div>
          ) : (
            <Table responsive hover className="admin-table">
              <thead>
                <tr>
                  <th>Receipt</th>
                  <th>Plan</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Start</th>
                  <th>End</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <code>{item.receiptNumber || "-"}</code>
                    </td>
                    <td>{item.plan?.name || "-"}</td>
                    <td>Rs. {Number(item.amount || 0).toLocaleString("en-IN")}</td>
                    <td>
                      <Badge bg={statusVariant[item.status] || "secondary"}>
                        {item.status}
                      </Badge>
                    </td>
                    <td>{formatDate(item.startDate)}</td>
                    <td>{item.endDate ? formatDate(item.endDate) : "Lifetime"}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Modal.Body>
      </Modal>

      <style>{`.spin{animation:spin .8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </>
  );
}
