import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Modal, Button, Form, Row, Col, Table, Badge, Pagination } from "react-bootstrap";
import { FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiSearch, FiX } from "react-icons/fi";
import { toast } from "react-toastify";
import { getFileUrl } from "../../utils/api";
import { getPageRange } from "../../utils/pagination";
import {
  fetchExecutiveItems,
  createExecutiveItem,
  updateExecutiveItem,
  deleteExecutiveItem,
} from "../../features/executive/executive.slice";

const PAGE_SIZE_OPTIONS = [10, 20, 50];
const CATEGORIES = ["central_patron", "executive_committee", "international"];
const CAT_COLOR = { "central_patron": "warning", "executive_committee": "danger", "international": "primary" };
const CAT_LABEL = { "central_patron": "Central Patron", "executive_committee": "Executive Committee", "international": "International" };

const EMPTY = { name: "", role: "", category: "executive_committee", phone: "", location: "", bio: "", sortOrder: 0, isActive: "true" };

export default function ManageExecutive() {
  const dispatch = useDispatch();
  const { items, total, status, saving } = useSelector((s) => s.executive);

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get("page")) || 1);
  const limit = parseInt(searchParams.get("limit")) || 10;
  const search = searchParams.get("search") || "";

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [imgFile, setImgFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const loading = status === "loading";
  const totalPages = Math.ceil(total / limit);

  const { register: regSearch, handleSubmit: handleSearch, reset: resetSearch, watch: watchSearch } =
    useForm({ defaultValues: { search } });
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ defaultValues: EMPTY });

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

  const loadData = () => dispatch(fetchExecutiveItems({ page, limit, search, admin: true }));

  useEffect(() => { loadData(); }, [page, limit, search]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSearchSubmit = ({ search: q }) => setParams({ search: q.trim(), page: 1 });
  const clearSearch = () => { resetSearch({ search: "" }); setParams({ search: null, page: 1 }); };
  const handleLimitChange = (e) => setParams({ limit: e.target.value, page: 1 });
  const goTo = (p) => { if (p < 1 || p > totalPages) return; setParams({ page: p }); };

  const openAdd = () => {
    setEditing(null); setImgFile(null); setPreview(null);
    reset(EMPTY); setShowModal(true);
  };

  const openEdit = (m) => {
    setEditing(m); setImgFile(null);
    setPreview(m.image ? getFileUrl(m.image) : null);
    reset({ name: m.name, role: m.role, category: m.category, phone: m.phone || "", location: m.location || "", bio: m.bio || "", sortOrder: m.sortOrder || 0, isActive: String(m.isActive) });
    setShowModal(true);
  };

  const onSubmit = async (data) => {
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => fd.append(k, v));
    if (imgFile) fd.append("image", imgFile);

    const action = editing
      ? dispatch(updateExecutiveItem({ id: editing.id, formData: fd }))
      : dispatch(createExecutiveItem(fd));

    const result = await action;
    if (result.meta.requestStatus === "fulfilled") {
      toast.success(editing ? "Updated" : "Added");
      setShowModal(false);
      loadData();
    } else {
      toast.error(result.payload || "Failed to save");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this member?")) return;
    const result = await dispatch(deleteExecutiveItem(id));
    if (result.meta.requestStatus === "fulfilled") {
      toast.success("Deleted");
      const maxPage = Math.max(1, Math.ceil((total - 1) / limit));
      setParams({ page: Math.min(page, maxPage) });
    } else {
      toast.error(result.payload || "Failed to delete");
    }
  };

  const searchValue = watchSearch("search");

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title" title="कार्यकारी समिति">Executive Committee</h1>
          <p className="admin-page-subtitle">Manage executive committee members</p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary btn-sm" onClick={() => loadData()} title="Refresh">
            <FiRefreshCw size={14} className={loading ? "spin" : ""} />
          </button>
          <Button className="btn-admin-primary d-flex align-items-center gap-2" onClick={openAdd}>
            <FiPlus /> Add Member
          </Button>
        </div>
      </div>

      {/* Category stats */}
      <Row className="g-3 mb-4">
        {CATEGORIES.map((cat) => (
          <Col xs={6} md={3} key={cat}>
            <div className="admin-card p-3">
              <div className="fs-4 fw-bold text-primary">{items.filter((m) => m.category === cat).length}</div>
              <div className="small text-muted mt-1">{CAT_LABEL[cat]}</div>
            </div>
          </Col>
        ))}
        <Col xs={6} md={3}>
          <div className="admin-card p-3">
            <div className="fs-4 fw-bold text-success">{total}</div>
            <div className="small text-muted mt-1">Total Members</div>
          </div>
        </Col>
      </Row>

      <div className="admin-card">
        <div className="admin-card-header">
          <h6 className="mb-0">All Members</h6>
          <div className="d-flex align-items-center gap-2">
            <div className="d-flex align-items-center gap-1">
              <Form.Label className="mb-0 text-muted small">Show</Form.Label>
              <Form.Select size="sm" className="w-auto" value={limit} onChange={handleLimitChange}>
                {PAGE_SIZE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </Form.Select>
            </div>
            <Form className="d-flex align-items-center gap-1" onSubmit={handleSearch(onSearchSubmit)}>
              <div className="admin-search">
                <FiSearch className="admin-search-icon" />
                <Form.Control size="sm" placeholder="Search by name, role…" {...regSearch("search")} />
              </div>
              <Button type="submit" size="sm" variant="outline-primary"><FiSearch size={13} /></Button>
              {searchValue && (
                <Button type="button" size="sm" variant="outline-secondary" onClick={clearSearch} title="Clear">
                  <FiX size={13} />
                </Button>
              )}
            </Form>
          </div>
        </div>

        <div className="admin-card-body">
          {loading ? (
            <div className="admin-empty">Loading…</div>
          ) : items.length === 0 ? (
            <div className="admin-empty d-flex flex-column align-items-center justify-content-center"><FiSearch size={28} />No data found</div>
          ) : (
            <>
              <Table className="admin-table" responsive hover>
                <thead>
                  <tr>
                    <th className="col-1">Photo</th>
                    <th>Name</th>
                    <th>Role</th>
                    <th className="col-2">Category</th>
                    <th className="col-2">Phone</th>
                    <th className="col-2">Location</th>
                    <th className="col-1">Order</th>
                    <th className="col-1">Status</th>
                    <th className="col-1">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((m) => (
                    <tr key={m.id}>
                      <td className="align-middle">
                        {m.image ? (
                          <img src={getFileUrl(m.image)} alt={m.name} className="rounded-circle object-fit-cover" width={40} height={40} />
                        ) : (
                          <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold" style={{ width: 40, height: 40 }}>
                            {m.name?.charAt(0)}
                          </div>
                        )}
                      </td>
                      <td className="fw-semibold align-middle">{m.name}</td>
                      <td className="small text-muted align-middle">{m.role}</td>
                      <td className="align-middle">
                        <Badge bg={CAT_COLOR[m.category] || "secondary"}>{CAT_LABEL[m.category] || m.category}</Badge>
                      </td>
                      <td className="small align-middle">{m.phone || "—"}</td>
                      <td className="small align-middle">{m.location || "—"}</td>
                      <td className="text-center align-middle">{m.sortOrder}</td>
                      <td className="align-middle">
                        <Badge bg={m.isActive ? "success" : "secondary"}>{m.isActive ? "Active" : "Inactive"}</Badge>
                      </td>
                      <td className="align-middle">
                        <div className="d-flex gap-1">
                          <Button size="sm" variant="outline-warning" className="py-1 px-2" onClick={() => openEdit(m)} title="Edit">
                            <FiEdit2 size={13} />
                          </Button>
                          <Button size="sm" variant="outline-danger" className="py-1 px-2" onClick={() => handleDelete(m.id)} title="Delete">
                            <FiTrash2 size={13} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              {totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2 px-2 pb-2">
                  <small className="text-muted">
                    Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
                  </small>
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
            </>
          )}
        </div>
      </div>

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered className="admin-modal">
        <Modal.Header closeButton>
          <Modal.Title>{editing ? "Edit Member" : "Add Member"}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Modal.Body>
            <Row className="g-3">
              <Col md={8}>
                <Form.Group>
                  <Form.Label>Full Name <span className="text-danger">*</span></Form.Label>
                  <Form.Control isInvalid={!!errors.name} placeholder="Enter full name"
                    {...register("name", { required: "Name is required" })} />
                  <Form.Control.Feedback type="invalid">{errors.name?.message}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Category <span className="text-danger">*</span></Form.Label>
                  <Form.Select {...register("category")}>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{CAT_LABEL[c]}</option>)}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={8}>
                <Form.Group>
                  <Form.Label>Role / Designation <span className="text-danger">*</span></Form.Label>
                  <Form.Control isInvalid={!!errors.role} placeholder="Enter role or designation"
                    {...register("role", { required: "Role is required" })} />
                  <Form.Control.Feedback type="invalid">{errors.role?.message}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Sort Order</Form.Label>
                  <Form.Control type="number" placeholder="0" {...register("sortOrder")} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Phone</Form.Label>
                  <Form.Control placeholder="Enter phone number" {...register("phone")} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Location</Form.Label>
                  <Form.Control placeholder="Enter location" {...register("location")} />
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group>
                  <Form.Label>Bio / Description</Form.Label>
                  <Form.Control as="textarea" rows={3} placeholder="Enter bio or description" {...register("bio")} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Status</Form.Label>
                  <Form.Select {...register("isActive")}>
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Photo</Form.Label>
                  <Form.Control type="file" accept="image/*" onChange={(e) => {
                    const f = e.target.files[0];
                    if (f) { setImgFile(f); setPreview(URL.createObjectURL(f)); }
                  }} />
                  {editing && !imgFile && <Form.Text className="text-muted">Leave empty to keep current</Form.Text>}
                </Form.Group>
              </Col>
              {preview && (
                <Col md={12}>
                  <img src={preview} alt="preview" className="rounded-circle object-fit-cover border border-primary" width={80} height={80} />
                </Col>
              )}
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" className="btn-admin-primary" disabled={isSubmitting || saving}>
              {isSubmitting || saving ? "Saving…" : editing ? "Update" : "Add Member"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <style>{`.spin { animation: spin 1s linear infinite; } @keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}
