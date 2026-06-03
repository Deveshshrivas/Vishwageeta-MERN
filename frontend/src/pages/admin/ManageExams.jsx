import { useState, useEffect } from "react";
import { Button, Modal, Form, Table, Pagination } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiX, FiEye, FiExternalLink } from "react-icons/fi";
import { toast } from "react-toastify";
import API from "../../utils/api";
import { getPageRange } from "../../utils/pagination";

const PAGE_SIZE_OPTIONS = [10, 20, 50];

export default function ManageExams() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showView, setShowView] = useState(false);
  const [viewExam, setViewExam] = useState(null);

  const totalPages = Math.ceil(total / limit);

  const { register: regSearch, handleSubmit: handleSearch, reset: resetSearch, watch } =
    useForm({ defaultValues: { search } });
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchItems = async (p, l, s) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: p, limit: l, sort: "desc" });
      if (s.trim()) params.set("search", s.trim());
      const res = await API.get(`/google-form-exams/admin?${params}`);
      setItems(res.data.items);
      setTotal(res.data.total);
    } catch {
      toast.error("Failed to load exams");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchItems(page, limit, search); }, [page, limit, search]);

  const onSearchSubmit = ({ search: q }) => {
    setSearch(q.trim());
    setPage(1);
  };

  const clearSearch = () => {
    resetSearch({ search: "" });
    setSearch("");
    setPage(1);
  };

  const goTo = (p) => { if (p >= 1 && p <= totalPages) setPage(p); };

  const openCreate = () => {
    setEditing(null);
    reset({ title: "", description: "", google_form_url: "", status: "draft" });
    setShowForm(true);
  };

  const openEdit = (exam) => {
    setEditing(exam);
    reset({
      title: exam.title,
      description: exam.description || "",
      google_form_url: exam.google_form_url,
      status: exam.status,
    });
    setShowForm(true);
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      if (editing) {
        await API.put(`/google-form-exams/admin/${editing.id}`, data);
        toast.success("Exam updated");
      } else {
        await API.post("/google-form-exams/admin", data);
        toast.success("Exam created");
      }
      setShowForm(false);
      fetchItems(page, limit, search);
    } catch (err) {
      toast.error(err.response?.data?.message || "Operation failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this exam?")) return;
    try {
      await API.delete(`/google-form-exams/admin/${id}`);
      toast.success("Exam deleted");
      const newTotal = total - 1;
      const maxPage = Math.max(1, Math.ceil(newTotal / limit));
      setPage(Math.min(page, maxPage));
      fetchItems(Math.min(page, maxPage), limit, search);
    } catch {
      toast.error("Delete failed");
    }
  };

  const openView = (exam) => {
    setViewExam(exam);
    setShowView(true);
  };

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

  const searchValue = watch("search");

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Exams</h1>
          <p className="admin-page-subtitle">{total} exams</p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary btn-sm" onClick={() => fetchItems(page, limit, search)} title="Refresh">
            <FiRefreshCw size={14} className={loading ? "spin" : ""} />
          </button>
          <Button className="btn-admin-primary d-flex align-items-center gap-2" onClick={openCreate}>
            <FiPlus /> Add Exam
          </Button>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h6 className="mb-0">All Exams</h6>
          <div className="d-flex align-items-center gap-2">
            <div className="d-flex align-items-center gap-1">
              <Form.Label className="mb-0 text-muted small">Show</Form.Label>
              <Form.Select size="sm" className="w-auto" value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }} aria-label="Page size">
                {PAGE_SIZE_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Form.Select>
            </div>

            <Form className="d-flex align-items-center gap-1" onSubmit={handleSubmit(onSearchSubmit)}>
              <div className="admin-search">
                <FiSearch className="admin-search-icon" />
                <Form.Control size="sm" placeholder="Search by title…" {...regSearch("search")} />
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
                    <th className="col-1">#</th>
                    <th>Title</th>
                    <th style={{ width: 140 }}>Google Form URL</th>
                    <th className="col-1">Status</th>
                    <th className="col-2">Created</th>
                    <th className="col-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((exam, idx) => (
                    <tr key={exam.id}>
                      <td className="text-muted align-middle">{(page - 1) * limit + idx + 1}</td>
                      <td className="fw-semibold align-middle">{exam.title}</td>
                      <td className="align-middle">
                        <a href={exam.google_form_url} target="_blank" rel="noreferrer" className="text-primary text-decoration-none small">
                          <FiExternalLink size={12} className="me-1" />
                          {exam.google_form_url.length > 40 ? exam.google_form_url.slice(0, 40) + "…" : exam.google_form_url}
                        </a>
                      </td>
                      <td className="align-middle">
                        <span className={`badge ${exam.status === "published" ? "bg-success" : "bg-secondary"}`}>
                          {exam.status}
                        </span>
                      </td>
                      <td className="text-muted small align-middle">{formatDate(exam.createdAt)}</td>
                      <td className="align-middle">
                        <div className="d-flex gap-1">
                          <Button size="sm" variant="outline-info" className="py-1 px-2" onClick={() => openView(exam)} title="View">
                            <FiEye size={13} />
                          </Button>
                          <Button size="sm" variant="outline-warning" className="py-1 px-2" onClick={() => openEdit(exam)} title="Edit">
                            <FiEdit2 size={13} />
                          </Button>
                          <Button size="sm" variant="outline-danger" className="py-1 px-2" onClick={() => handleDelete(exam.id)} title="Delete">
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
                      p === null ? (
                        <Pagination.Ellipsis key={`e-${i}`} disabled />
                      ) : (
                        <Pagination.Item key={p} active={p === page} onClick={() => goTo(p)}>{p}</Pagination.Item>
                      )
                    )}
                    <Pagination.Next disabled={page === totalPages} onClick={() => goTo(page + 1)} />
                  </Pagination>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* ── Create/Edit Modal ── */}
      <Modal show={showForm} onHide={() => setShowForm(false)} className="admin-modal">
        <Modal.Header closeButton>
          <Modal.Title>{editing ? "Edit Exam" : "Add Exam"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Form.Group className="mb-3">
              <Form.Label>Title <span className="text-danger">*</span></Form.Label>
              <Form.Control
                isInvalid={!!errors.title}
                placeholder="Exam title"
                {...register("title", { required: "Title is required" })}
              />
              <Form.Control.Feedback type="invalid">{errors.title?.message}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Exam description"
                {...register("description")}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Google Form URL <span className="text-danger">*</span></Form.Label>
              <Form.Control
                isInvalid={!!errors.google_form_url}
                placeholder="https://docs.google.com/forms/..."
                {...register("google_form_url", {
                  required: "Google Form URL is required",
                })}
              />
              <Form.Control.Feedback type="invalid">{errors.google_form_url?.message}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select {...register("status")}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </Form.Select>
            </Form.Group>

            <div className="d-flex gap-2">
              <Button type="submit" className="btn-admin-primary" disabled={saving}>
                {saving ? "Saving…" : editing ? "Update" : "Add Exam"}
              </Button>
              <Button variant="light" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* ── View Modal ── */}
      <Modal show={showView} onHide={() => setShowView(false)} className="admin-modal">
        <Modal.Header closeButton>
          <Modal.Title>Exam Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {viewExam && (
            <>
              <p><strong>Title:</strong> {viewExam.title}</p>
              <p><strong>Description:</strong> {viewExam.description || "—"}</p>
              <p><strong>Google Form URL:</strong><br />
                <a href={viewExam.google_form_url} target="_blank" rel="noopener noreferrer" className="text-break">
                  {viewExam.google_form_url}
                </a>
              </p>
              <p><strong>Status:</strong>{' '}
                <span className={`badge ${viewExam.status === "published" ? "bg-success" : "bg-secondary"}`}>
                  {viewExam.status}
                </span>
              </p>
              <p className="mb-0 small text-muted">
                Created: {formatDate(viewExam.createdAt)}<br />
                Updated: {formatDate(viewExam.updatedAt)}
              </p>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" onClick={() => setShowView(false)}>Close</Button>
        </Modal.Footer>
      </Modal>

      <style>{`.spin { animation: spin 1s linear infinite; } @keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}