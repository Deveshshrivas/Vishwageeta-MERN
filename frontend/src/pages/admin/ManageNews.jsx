import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Row, Col, Table, Button, Modal, Form, Badge, Spinner, Pagination } from "react-bootstrap";
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiRefreshCw, FiEye, FiEyeOff, FiX } from "react-icons/fi";
import { toast } from "react-toastify";
import { getFileUrl } from "../../utils/api";
import { getPageRange } from "../../utils/pagination";
import {
  fetchNewsItems,
  createNewsItem,
  updateNewsItem,
  deleteNewsItem,
} from "../../features/news/news.slice";

const PAGE_SIZE_OPTIONS = [10, 20, 50];

export default function ManageNews() {
  const dispatch = useDispatch();
  const { items, total, status, saving } = useSelector((s) => s.news);

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get("page")) || 1);
  const limit = parseInt(searchParams.get("limit")) || 10;
  const search = searchParams.get("search") || "";

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const loading = status === "loading";
  const totalPages = Math.ceil(total / limit);

  // Search form
  const { register: regSearch, handleSubmit: handleSearch, reset: resetSearch, watch } =
    useForm({ defaultValues: { search } });

  // Add/Edit form
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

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

  const loadData = () => dispatch(fetchNewsItems({ page, limit, search }));

  useEffect(() => { loadData(); }, [page, limit, search]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSearchSubmit = ({ search: q }) => setParams({ search: q.trim(), page: 1 });

  const clearSearch = () => {
    resetSearch({ search: "" });
    setParams({ search: null, page: 1 });
  };

  const handleLimitChange = (e) => setParams({ limit: e.target.value, page: 1 });

  const goTo = (p) => {
    if (p < 1 || p > totalPages) return;
    setParams({ page: p });
  };

  const openCreate = () => {
    setEditing(null);
    reset({ title: "", content: "", excerpt: "", author: "Admin", category: "General", tags: "", published: "false" });
    setImageFile(null);
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    reset({
      title: item.title, content: item.content, excerpt: item.excerpt || "",
      author: item.author, category: item.category || "General",
      tags: item.tags || "", published: String(item.published),
    });
    setImageFile(null);
    setShowModal(true);
  };

  const onSubmit = async (data) => {
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => fd.append(k, v));
    if (imageFile) fd.append("image", imageFile);

    const action = editing
      ? dispatch(updateNewsItem({ id: editing.id, formData: fd }))
      : dispatch(createNewsItem(fd));

    const result = await action;
    if (result.meta.requestStatus === "fulfilled") {
      toast.success(editing ? "News updated" : "News created");
      setShowModal(false);
      loadData();
    } else {
      toast.error(result.payload || "Save failed");
    }
  };

  const handleToggle = async (item) => {
    const fd = new FormData();
    fd.append("published", !item.published);
    const result = await dispatch(updateNewsItem({ id: item.id, formData: fd }));
    if (result.meta.requestStatus === "fulfilled") {
      toast.success(`News ${!item.published ? "published" : "unpublished"}`);
      loadData();
    } else {
      toast.error("Toggle failed");
    }
  };

  const handleDelete = async () => {
    const result = await dispatch(deleteNewsItem(deleteId));
    if (result.meta.requestStatus === "fulfilled") {
      toast.success("News deleted");
      setDeleteId(null);
      const newTotal = total - 1;
      const maxPage = Math.max(1, Math.ceil(newTotal / limit));
      setParams({ page: Math.min(page, maxPage) });
    } else {
      toast.error(result.payload || "Delete failed");
    }
  };

  const searchValue = watch("search");

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">News</h1>
          <p className="admin-page-subtitle">{total} articles</p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary btn-sm" onClick={() => loadData()} title="Refresh">
            <FiRefreshCw size={14} className={loading ? "spin" : ""} />
          </button>
          <Button className="btn-admin-primary d-flex align-items-center gap-2" onClick={openCreate}>
            <FiPlus /> Add News
          </Button>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h6 className="mb-0">All Articles</h6>
          <div className="d-flex align-items-center gap-2">
            <div className="d-flex align-items-center gap-1">
              <Form.Label className="mb-0 text-muted small">Show</Form.Label>
              <Form.Select size="sm" className="w-auto" value={limit} onChange={handleLimitChange} aria-label="Page size">
                {PAGE_SIZE_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Form.Select>
            </div>

            <Form className="d-flex align-items-center gap-1" onSubmit={handleSearch(onSearchSubmit)}>
              <div className="admin-search">
                <FiSearch className="admin-search-icon" />
                <Form.Control size="sm" placeholder="Search news…" {...regSearch("search")} />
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
            <div className="text-center py-4"><Spinner animation="border" variant="warning" /></div>
          ) : items.length === 0 ? (
            <div className="admin-empty d-flex flex-column align-items-center justify-content-center"><FiSearch size={28} />No data found</div>
          ) : (
            <>
              <Table className="admin-table" responsive hover>
                <thead>
                  <tr>
                    <th className="col-1">Image</th>
                    <th>Title</th>
                    <th className="col-2">Author</th>
                    <th className="col-2">Category</th>
                    <th className="col-1">Status</th>
                    <th className="col-2">Date</th>
                    <th className="col-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="align-middle">
                        {item.image ? (
                          <img src={getFileUrl(item.image)} alt={item.title} className="rounded object-fit-cover border" width={60} height={40} />
                        ) : (
                          <div className="d-flex align-items-center justify-content-center rounded bg-light border" style={{ width: 60, height: 40 }}>📰</div>
                        )}
                      </td>
                      <td className="align-middle">
                        <div className="fw-semibold" style={{ maxWidth: 220 }}>{item.title}</div>
                        {item.excerpt && (
                          <div className="text-muted small text-truncate" style={{ maxWidth: 220 }}>{item.excerpt}</div>
                        )}
                      </td>
                      <td className="align-middle">{item.author}</td>
                      <td className="align-middle">
                        <Badge bg="info" text="dark">{item.category}</Badge>
                      </td>
                      <td className="align-middle">
                        <Badge bg={item.published ? "success" : "secondary"}>
                          {item.published ? "Published" : "Draft"}
                        </Badge>
                      </td>
                      <td className="text-muted small align-middle">
                        {new Date(item.createdAt).toLocaleDateString("en-GB")}
                      </td>
                      <td className="align-middle">
                        <div className="d-flex gap-1">
                          <Button size="sm" variant="outline-secondary" className="py-1 px-2" onClick={() => openEdit(item)} title="Edit">
                            <FiEdit2 size={13} />
                          </Button>
                          <Button size="sm" variant={item.published ? "outline-warning" : "outline-success"} className="py-1 px-2" onClick={() => handleToggle(item)} title={item.published ? "Unpublish" : "Publish"}>
                            {item.published ? <FiEyeOff size={13} /> : <FiEye size={13} />}
                          </Button>
                          <Button size="sm" variant="outline-danger" className="py-1 px-2" onClick={() => setDeleteId(item.id)} title="Delete">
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

      {/* Create / Edit Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered className="admin-modal">
        <Modal.Header closeButton>
          <Modal.Title>{editing ? "Edit News" : "Add News"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Row className="g-3">
              <Col md={8}>
                <Form.Group>
                  <Form.Label>Title <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    isInvalid={!!errors.title}
                    placeholder="News headline"
                    {...register("title", { required: "Title is required" })}
                  />
                  <Form.Control.Feedback type="invalid">{errors.title?.message}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Category</Form.Label>
                  <Form.Control placeholder="e.g. Events, Updates" {...register("category")} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Author <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    isInvalid={!!errors.author}
                    {...register("author", { required: "Author is required" })}
                  />
                  <Form.Control.Feedback type="invalid">{errors.author?.message}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Status</Form.Label>
                  <Form.Select {...register("published")}>
                    <option value="false">Draft</option>
                    <option value="true">Published</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group>
                  <Form.Label>Excerpt</Form.Label>
                  <Form.Control as="textarea" rows={2} placeholder="Brief summary shown on listing page" {...register("excerpt")} />
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group>
                  <Form.Label>Content <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={8}
                    isInvalid={!!errors.content}
                    placeholder="Full news content..."
                    {...register("content", { required: "Content is required" })}
                  />
                  <Form.Control.Feedback type="invalid">{errors.content?.message}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Tags (comma separated)</Form.Label>
                  <Form.Control placeholder="e.g. gita, event, spiritual" {...register("tags")} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Featured Image</Form.Label>
                  <Form.Control type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0] || null)} />
                  {editing?.image && !imageFile && (
                    <div className="mt-2">
                      <img src={getFileUrl(editing.image)} alt="current" className="rounded border" style={{ height: 50 }} />
                      <Form.Text className="text-muted d-block">Leave blank to keep current</Form.Text>
                    </div>
                  )}
                </Form.Group>
              </Col>
            </Row>

            <div className="d-flex gap-2 mt-3">
              <Button type="submit" className="btn-admin-primary" disabled={saving}>
                {saving ? <><Spinner size="sm" className="me-1" />Saving…</> : editing ? "Update" : "Create"}
              </Button>
              <Button variant="light" onClick={() => setShowModal(false)}>Cancel</Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Delete Confirm */}
      <Modal show={!!deleteId} onHide={() => setDeleteId(null)} centered size="sm">
        <Modal.Header closeButton>
          <Modal.Title>Delete News</Modal.Title>
        </Modal.Header>
        <Modal.Body>Are you sure you want to delete this news article?</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete}>Delete</Button>
        </Modal.Footer>
      </Modal>

      <style>{`.spin { animation: spin 1s linear infinite; } @keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}
