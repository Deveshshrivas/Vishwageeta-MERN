import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { Button, Modal, Form, Table, Pagination } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiPlay, FiRefreshCw, FiX } from "react-icons/fi";
import { toast } from "react-toastify";
import { getFileUrl } from "../../utils/api";
import { getPageRange } from "../../utils/pagination";
import {
  fetchVideoItems,
  createVideoItem,
  updateVideoItem,
  deleteVideoItem,
} from "../../features/videos/video.slice";

const PAGE_SIZE_OPTIONS = [10, 20, 50];
const PLACEHOLDER_SVG = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='180' viewBox='0 0 320 180'%3E%3Crect width='320' height='180' fill='%231a1a1a'/%3E%3Ccircle cx='160' cy='90' r='28' fill='%23FF6B00'/%3E%3Cpolygon points='152%2C78 152%2C102 176%2C90' fill='white'/%3E%3C/svg%3E`;

function extractYouTubeId(url) {
  if (!url) return null;
  const patterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtube\.com\/live\/([^?&/]+)/,
    /youtu\.be\/([^?&/]+)/,
    /youtube\.com\/shorts\/([^?&/]+)/,
    /youtube\.com\/embed\/([^?&/]+)/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

export default function ManageVideos() {
  const dispatch = useDispatch();
  const { items, total, status, saving } = useSelector((s) => s.videos);

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get("page")) || 1);
  const limit = parseInt(searchParams.get("limit")) || 10;
  const search = searchParams.get("search") || "";

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [thumbFile, setThumbFile] = useState(null);
  const [thumbError, setThumbError] = useState("");

  const loading = status === "loading";
  const totalPages = Math.ceil(total / limit);

  const { register: regSearch, handleSubmit: handleSearch, reset: resetSearch, watch } =
    useForm({ defaultValues: { search } });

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

  const loadData = () => {
    dispatch(fetchVideoItems({ page, limit, search }));
  };

  useEffect(() => {
    loadData();
  }, [page, limit, search]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSearchSubmit = ({ search: q }) => {
    setParams({ search: q.trim(), page: 1 });
  };

  const clearSearch = () => {
    resetSearch({ search: "" });
    setParams({ search: null, page: 1 });
  };

  const handleLimitChange = (e) => {
    setParams({ limit: e.target.value, page: 1 });
  };

  const goTo = (p) => {
    if (p < 1 || p > totalPages) return;
    setParams({ page: p });
  };

  const onSubmit = async (data) => {
    if (!editing && !thumbFile) {
      setThumbError("Thumbnail image is required");
      return;
    }
    setThumbError("");
    const videoId = extractYouTubeId(data.videoUrl);
    if (!videoId) {
      toast.error("Could not extract video ID from the URL.");
      return;
    }
    const action = editing
      ? dispatch(updateVideoItem({ id: editing.id, title: data.title, videoUrl: data.videoUrl, thumbFile }))
      : dispatch(createVideoItem({ title: data.title, videoUrl: data.videoUrl, thumbFile }));

    const result = await action;
    if (result.meta.requestStatus === "fulfilled") {
      toast.success(editing ? "Video updated" : "Video added");
      setShowModal(false);
      resetForm();
      loadData();
    } else {
      toast.error(result.payload || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this video?")) return;
    const result = await dispatch(deleteVideoItem(id));
    if (result.meta.requestStatus === "fulfilled") {
      toast.success("Deleted");
      const newTotal = total - 1;
      const maxPage = Math.max(1, Math.ceil(newTotal / limit));
      const newPage = Math.min(page, maxPage);
      setParams({ page: newPage });
    } else {
      toast.error(result.payload || "Delete failed");
    }
  };

  const openEdit = (v) => {
    setEditing(v);
    reset({ title: v.title, videoUrl: v.videoUrl });
    setThumbFile(null);
    setThumbError("");
    setShowModal(true);
  };

  const openCreate = () => {
    setEditing(null);
    reset({ title: "", videoUrl: "" });
    setThumbFile(null);
    setThumbError("");
    setShowModal(true);
  };

  const resetForm = () => {
    setEditing(null);
    setThumbFile(null);
    setThumbError("");
  };

  const thumbSrc = (v) => (v.thumbnail ? getFileUrl(v.thumbnail) : PLACEHOLDER_SVG);

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

  const truncateUrl = (url) => (url && url.length > 45 ? url.slice(0, 45) + "…" : url);

  const searchValue = watch("search");

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Videos</h1>
          <p className="admin-page-subtitle">{total} videos</p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary btn-sm" onClick={() => loadData()} title="Refresh">
            <FiRefreshCw size={14} className={loading ? "spin" : ""} />
          </button>
          <Button className="btn-admin-primary d-flex align-items-center gap-2" onClick={openCreate}>
            <FiPlus /> Add Video
          </Button>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h6 className="mb-0">All Videos</h6>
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
                    <th className="col-1">Thumbnail</th>
                    <th>Title</th>
                    <th>YouTube URL</th>
                    <th className="col-2">Added</th>
                    <th className="col-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((v, idx) => (
                    <tr key={v.id}>
                      <td className="text-muted align-middle">{(page - 1) * limit + idx + 1}</td>
                      <td className="align-middle">
                        <div className="position-relative" style={{ width: 64, height: 44, cursor: "pointer" }} onClick={() => window.open(v.videoUrl, "_blank")}>
                          <img src={thumbSrc(v)} alt={v.title} className="w-100 h-100 object-fit-cover rounded" style={{ opacity: 0.85 }} />
                          <div className="position-absolute top-50 start-50 translate-middle">
                            <div className="rounded-circle bg-primary d-flex align-items-center justify-content-center" style={{ width: 20, height: 20 }}>
                              <FiPlay color="white" size={9} style={{ marginLeft: 1 }} />
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="fw-semibold align-middle">{v.title}</td>
                      <td className="align-middle">
                        <a href={v.videoUrl} target="_blank" rel="noreferrer" className="text-primary text-decoration-none small">
                          {truncateUrl(v.videoUrl)}
                        </a>
                      </td>
                      <td className="text-muted small align-middle">{formatDate(v.createdAt)}</td>
                      <td className="align-middle">
                        <div className="d-flex gap-1">
                          <Button size="sm" variant="outline-warning" className="py-1 px-2" onClick={() => openEdit(v)} title="Edit">
                            <FiEdit2 size={13} />
                          </Button>
                          <Button size="sm" variant="outline-danger" className="py-1 px-2" onClick={() => handleDelete(v.id)} title="Delete">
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

      <Modal show={showModal} onHide={() => setShowModal(false)} className="admin-modal">
        <Modal.Header closeButton>
          <Modal.Title>{editing ? "Edit Video" : "Add Video"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Form.Group className="mb-3">
              <Form.Label>Title <span className="text-danger">*</span></Form.Label>
              <Form.Control
                isInvalid={!!errors.title}
                placeholder="Video title"
                {...register("title", { required: "Title is required" })}
              />
              <Form.Control.Feedback type="invalid">{errors.title?.message}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>YouTube URL <span className="text-danger">*</span></Form.Label>
              <Form.Control
                isInvalid={!!errors.videoUrl}
                placeholder="https://www.youtube.com/live/abc123 or watch?v=..."
                {...register("videoUrl", { required: "YouTube URL is required" })}
              />
              <Form.Control.Feedback type="invalid">{errors.videoUrl?.message}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Thumbnail Image {!editing && <span className="text-danger">*</span>}</Form.Label>
              <Form.Control
                type="file"
                accept="image/*"
                isInvalid={!!thumbError}
                onChange={(e) => {
                  setThumbFile(e.target.files[0] || null);
                  setThumbError("");
                }}
              />
              {thumbError && <div className="invalid-feedback d-block">{thumbError}</div>}
              {editing && !thumbFile && <Form.Text className="text-muted">Leave empty to keep current</Form.Text>}
            </Form.Group>

            {(thumbFile || (editing && editing.thumbnail && !thumbFile)) && (
              <div className="mb-3">
                <img
                  src={thumbFile ? URL.createObjectURL(thumbFile) : getFileUrl(editing.thumbnail)}
                  alt="preview"
                  className="w-100 rounded border object-fit-cover"
                  style={{ aspectRatio: "16/9" }}
                />
              </div>
            )}

            <div className="d-flex gap-2">
              <Button type="submit" className="btn-admin-primary" disabled={saving}>
                {saving ? "Saving…" : editing ? "Update" : "Add Video"}
              </Button>
              <Button variant="light" onClick={() => setShowModal(false)}>Cancel</Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      <style>{`.spin { animation: spin 1s linear infinite; } @keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}
