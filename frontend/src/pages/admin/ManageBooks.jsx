import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Modal, Button, Form, Row, Col, Table, Badge, Pagination, InputGroup } from "react-bootstrap";
import { FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiSearch, FiX, FiEye, FiEyeOff, FiBookOpen } from "react-icons/fi";
import { toast } from "react-toastify";
import { getFileUrl } from "../../utils/api";
import { getPageRange } from "../../utils/pagination";
import { fetchBooks, createBook, updateBook, toggleBook, deleteBook } from "../../features/books/books.slice";

const PAGE_SIZE_OPTIONS = [10, 20, 50];
const EMPTY = { title: "", author: "", category: "", description: "", sortOrder: 0, isFree: "false", status: "draft", slug: "" };

export default function ManageBooks() {
  const dispatch = useDispatch();
  const { items, total, status, saving } = useSelector((s) => s.books);

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get("page")) || 1);
  const limit = parseInt(searchParams.get("limit")) || 10;
  const search = searchParams.get("search") || "";

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const loading = status === "loading";
  const totalPages = Math.ceil(total / limit);

  const { register: regSearch, handleSubmit: handleSearch, reset: resetSearch, watch: watchSearch } =
    useForm({ defaultValues: { search } });
  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } =
    useForm({ defaultValues: EMPTY });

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

  const loadData = () => dispatch(fetchBooks({ page, limit, search, admin: true }));

  useEffect(() => { loadData(); }, [page, limit, search]); // eslint-disable-line

  const onSearchSubmit = ({ search: q }) => setParams({ search: q.trim(), page: 1 });
  const clearSearch = () => { resetSearch({ search: "" }); setParams({ search: null, page: 1 }); };
  const goTo = (p) => { if (p >= 1 && p <= totalPages) setParams({ page: p }); };

  const openAdd = () => {
    setEditing(null); setPdfFile(null); setCoverFile(null); setPreview(null);
    reset(EMPTY); setShowModal(true);
  };

  const openEdit = (b) => {
    setEditing(b); setPdfFile(null); setCoverFile(null);
    setPreview(b.coverImage ? getFileUrl(b.coverImage) : null);
    reset({ title: b.title, author: b.author, category: b.category, description: b.description || "", sortOrder: b.sortOrder || 0, isFree: String(b.isFree), status: b.status, slug: b.slug });
    setShowModal(true);
  };

  const onSubmit = async (data) => {
    if (!editing && !pdfFile) { toast.error("PDF file is required"); return; }
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => fd.append(k, v));
    if (pdfFile) fd.append("pdf", pdfFile);
    if (coverFile) fd.append("cover", coverFile);

    const result = editing
      ? await dispatch(updateBook({ slug: editing.slug, formData: fd }))
      : await dispatch(createBook(fd));

    if (result.meta.requestStatus === "fulfilled") {
      toast.success(editing ? "Updated" : "Book added");
      setShowModal(false);
      loadData();
    } else {
      toast.error(result.payload || "Save failed");
    }
  };

  const handleToggle = async (b) => {
    const result = await dispatch(toggleBook(b.slug));
    if (result.meta.requestStatus === "fulfilled") {
      toast.success(`Book is now ${result.payload.status}`);
      loadData();
    } else {
      toast.error(result.payload || "Toggle failed");
    }
  };

  const handleDelete = async (b) => {
    if (!window.confirm(`Delete "${b.title}"?`)) return;
    const result = await dispatch(deleteBook(b.slug));
    if (result.meta.requestStatus === "fulfilled") {
      toast.success("Deleted");
      const maxPage = Math.max(1, Math.ceil((total - 1) / limit));
      setParams({ page: Math.min(page, maxPage) });
    } else {
      toast.error(result.payload || "Delete failed");
    }
  };

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

  const searchValue = watchSearch("search");

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Books</h1>
          <p className="admin-page-subtitle">Manage flipbook PDFs</p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary btn-sm" onClick={loadData} title="Refresh">
            <FiRefreshCw size={14} className={loading ? "spin" : ""} />
          </button>
          <Button className="btn-admin-primary d-flex align-items-center gap-2" onClick={openAdd}>
            <FiPlus /> Add Book
          </Button>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h6 className="mb-0">{total} books</h6>
          <div className="d-flex align-items-center gap-2">
            <div className="d-flex align-items-center gap-1">
              <Form.Label className="mb-0 text-muted small">Show</Form.Label>
              <Form.Select size="sm" className="w-auto" value={limit} onChange={(e) => setParams({ limit: e.target.value, page: 1 })}>
                {PAGE_SIZE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </Form.Select>
            </div>
            <Form className="d-flex align-items-center gap-1" onSubmit={handleSearch(onSearchSubmit)}>
              <div className="admin-search">
                <FiSearch className="admin-search-icon" />
                <Form.Control size="sm" placeholder="Search title, author…" {...regSearch("search")} />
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
            <div className="admin-empty"><FiBookOpen size={28} className="mb-2" /><div>No books found</div></div>
          ) : (
            <>
              <Table className="admin-table" responsive hover>
                <thead>
                  <tr>
                    <th className="col-1">#</th>
                    <th className="col-1">Cover</th>
                    <th>Book Details</th>
                    <th className="col-2">Category</th>
                    <th className="col-1">Access</th>
                    <th className="col-1">Status</th>
                    <th className="col-2">Added</th>
                    <th className="col-1">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((b, i) => (
                    <tr key={b.id}>
                      <td className="text-muted align-middle">{(page - 1) * limit + i + 1}</td>
                      <td className="align-middle">
                        {b.coverImage ? (
                          <img src={getFileUrl(b.coverImage)} alt={b.title}
                            style={{ width: 36, height: 50, objectFit: "cover", borderRadius: 4 }} />
                        ) : (
                          <div style={{ width: 36, height: 50, background: "#f0f0f0", borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <FiBookOpen size={14} color="#aaa" />
                          </div>
                        )}
                      </td>
                      <td className="align-middle">
                        <div className="fw-semibold" style={{ fontSize: "0.88rem" }}>{b.title}</div>
                        <div className="text-muted" style={{ fontSize: "0.78rem" }}>by {b.author}</div>
                        {b.description && (
                          <div className="text-muted" style={{ fontSize: "0.73rem", maxWidth: 260, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {b.description}
                          </div>
                        )}
                        <div className="text-muted" style={{ fontSize: "0.7rem", marginTop: 2 }}>/{b.slug}</div>
                      </td>
                      <td className="align-middle"><Badge bg="secondary" style={{ fontSize: "0.72rem" }}>{b.category}</Badge></td>
                      <td className="align-middle">
                        <Badge bg={b.isFree ? "success" : "warning"} text={b.isFree ? undefined : "dark"} style={{ fontSize: "0.72rem" }}>
                          {b.isFree ? "Free" : "Members"}
                        </Badge>
                      </td>
                      <td className="align-middle">
                        <Badge bg={b.status === "published" ? "success" : "secondary"} style={{ fontSize: "0.72rem" }}>{b.status}</Badge>
                      </td>
                      <td className="text-muted small align-middle">{formatDate(b.createdAt)}</td>
                      <td className="align-middle">
                        <div className="d-flex gap-1">
                          <Button size="sm" variant="outline-warning" className="py-1 px-2" onClick={() => openEdit(b)} title="Edit">
                            <FiEdit2 size={13} />
                          </Button>
                          <Button size="sm" variant={b.status === "published" ? "outline-secondary" : "outline-success"} className="py-1 px-2"
                            onClick={() => handleToggle(b)} title={b.status === "published" ? "Unpublish" : "Publish"}>
                            {b.status === "published" ? <FiEyeOff size={13} /> : <FiEye size={13} />}
                          </Button>
                          <Button size="sm" variant="outline-danger" className="py-1 px-2" onClick={() => handleDelete(b)} title="Delete">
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
                      p === null
                        ? <Pagination.Ellipsis key={`e-${i}`} disabled />
                        : <Pagination.Item key={p} active={p === page} onClick={() => goTo(p)}>{p}</Pagination.Item>
                    )}
                    <Pagination.Next disabled={page === totalPages} onClick={() => goTo(page + 1)} />
                  </Pagination>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Add / Edit Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered className="admin-modal">
        <Modal.Header closeButton>
          <Modal.Title>{editing ? "Edit Book" : "Add Book"}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Modal.Body>
            <Row className="g-3">
              <Col md={8}>
                <Form.Group>
                  <Form.Label>Title <span className="text-danger">*</span></Form.Label>
                  <Form.Control isInvalid={!!errors.title} placeholder="Enter book title"
                    {...register("title", { required: "Title is required" })} />
                  <Form.Control.Feedback type="invalid">{errors.title?.message}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Author <span className="text-danger">*</span></Form.Label>
                  <Form.Control isInvalid={!!errors.author} placeholder="Enter author name"
                    {...register("author", { required: "Author is required" })} />
                  <Form.Control.Feedback type="invalid">{errors.author?.message}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Category <span className="text-danger">*</span></Form.Label>
                  <Form.Control isInvalid={!!errors.category} placeholder="Enter category"
                    {...register("category", { required: "Category is required" })} />
                  <Form.Control.Feedback type="invalid">{errors.category?.message}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label>Access</Form.Label>
                  <Form.Select {...register("isFree")}>
                    <option value="false">Members Only</option>
                    <option value="true">Free for All</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label>Status</Form.Label>
                  <Form.Select {...register("status")}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={9}>
                <Form.Group>
                  <Form.Label>
                    Slug
                    <span className="text-muted ms-1" style={{ fontSize: "0.75rem" }}>
                      {editing ? "(editable)" : "(auto-generated from title)"}
                    </span>
                  </Form.Label>
                  <Form.Control
                    placeholder="auto-generated from title"
                    isInvalid={!!errors.slug}
                    {...register("slug", {
                      pattern: { value: /^[a-z0-9]+(?:-[a-z0-9]+)*$/, message: "Only lowercase letters, numbers and hyphens" },
                    })}
                  />
                  <Form.Control.Feedback type="invalid">{errors.slug?.message}</Form.Control.Feedback>
                  <Form.Text className="text-muted">URL: /books/<strong>{watch("slug") || "auto"}</strong></Form.Text>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label>Sort Order</Form.Label>
                  <Form.Control type="number" placeholder="0" {...register("sortOrder")} />
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group>
                  <Form.Label>Description</Form.Label>
                  <Form.Control as="textarea" rows={2} placeholder="Enter description" {...register("description")} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>PDF File {!editing && <span className="text-danger">*</span>}</Form.Label>
                  <Form.Control type="file" accept=".pdf,application/pdf"
                    onChange={(e) => setPdfFile(e.target.files[0] || null)} />
                  {editing && <Form.Text className="text-muted">Leave empty to keep existing PDF</Form.Text>}
                  <Form.Text className="text-muted d-block">Max 50MB. Served as secure PDF.</Form.Text>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Cover Image</Form.Label>
                  <Form.Control type="file" accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files[0];
                      setCoverFile(f || null);
                      if (f) setPreview(URL.createObjectURL(f));
                    }} />
                  {editing && !coverFile && <Form.Text className="text-muted">Leave empty to keep existing</Form.Text>}
                </Form.Group>
                {preview && (
                  <img src={preview} alt="cover preview" className="mt-2 rounded border"
                    style={{ height: 80, objectFit: "cover" }} />
                )}
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" className="btn-admin-primary" disabled={isSubmitting || saving}>
              {isSubmitting || saving ? "Saving…" : editing ? "Update" : "Add Book"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <style>{`.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </>
  );
}
