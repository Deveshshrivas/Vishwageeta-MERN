import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { Button, Modal, Form, Table, Pagination } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiX } from "react-icons/fi";
import { toast } from "react-toastify";
import { getFileUrl } from "../../utils/api";
import { getPageRange } from "../../utils/pagination";
import {
  fetchGalleryItems,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
} from "../../features/gallery/gallery.slice";

const PAGE_SIZE_OPTIONS = [10, 20, 50];

export default function ManageGallery() {
  const dispatch = useDispatch();
  const { items, total, status, saving } = useSelector((s) => s.gallery);

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get("page")) || 1);
  const limit = parseInt(searchParams.get("limit")) || 10;
  const search = searchParams.get("search") || "";

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imgPreview, setImgPreview] = useState(null);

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

  const loadData = () => {
    dispatch(fetchGalleryItems({ page, limit, search }));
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
    if (!editing && !imageFile) {
      toast.error("Please select an image");
      return;
    }
    const action = editing
      ? dispatch(updateGalleryItem({ id: editing.id, title: data.title, imageFile }))
      : dispatch(createGalleryItem({ title: data.title, imageFile }));

    const result = await action;
    if (result.meta.requestStatus === "fulfilled") {
      toast.success(editing ? "Image updated" : "Image uploaded");
      setShowModal(false);
      resetForm();
      loadData();
    } else {
      toast.error(result.payload || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this image?")) return;
    const result = await dispatch(deleteGalleryItem(id));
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

  const openEdit = (img) => {
    setEditing(img);
    reset({ title: img.title });
    setImageFile(null);
    setImgPreview(getFileUrl(img.imageUrl));
    setShowModal(true);
  };

  const openCreate = () => {
    setEditing(null);
    reset({ title: "" });
    setImageFile(null);
    setImgPreview(null);
    setShowModal(true);
  };

  const resetForm = () => {
    setEditing(null);
    setImageFile(null);
    setImgPreview(null);
  };

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

  const searchValue = watch("search");

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Gallery</h1>
          <p className="admin-page-subtitle">{total} images uploaded</p>
        </div>
        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={() => loadData()}
            title="Refresh"
          >
            <FiRefreshCw size={14} className={loading ? "spin" : ""} />
          </button>
          <Button className="btn-admin-primary d-flex align-items-center gap-2" onClick={openCreate}>
            <FiPlus /> Upload Image
          </Button>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h6 className="mb-0">All Images</h6>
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
                    <th className="col-1">Image</th>
                    <th>Title</th>
                    <th className="col-2">Uploaded On</th>
                    <th className="col-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((img, i) => (
                    <tr key={img.id}>
                      <td className="text-muted align-middle">{(page - 1) * limit + i + 1}</td>
                      <td className="align-middle">
                        <img
                          src={getFileUrl(img.imageUrl)}
                          alt={img.title}
                          className="rounded object-fit-cover border"
                          width={64}
                          height={44}
                          style={{ cursor: "pointer" }}
                          onClick={() => window.open(getFileUrl(img.imageUrl), "_blank")}
                          title="Click to open full image"
                        />
                      </td>
                      <td className="fw-semibold align-middle">{img.title}</td>
                      <td className="text-muted small align-middle">{formatDate(img.createdAt)}</td>
                      <td className="align-middle">
                        <div className="d-flex gap-1">
                          <Button size="sm" variant="outline-warning" className="py-1 px-2" onClick={() => openEdit(img)} title="Edit">
                            <FiEdit2 size={13} />
                          </Button>
                          <Button size="sm" variant="outline-danger" className="py-1 px-2" onClick={() => handleDelete(img.id)} title="Delete">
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
          <Modal.Title>{editing ? "Edit Image" : "Upload Image"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Form.Group className="mb-3">
              <Form.Label>Title <span className="text-danger">*</span></Form.Label>
              <Form.Control
                isInvalid={!!errors.title}
                placeholder="Image title"
                {...register("title", { required: "Title is required" })}
              />
              <Form.Control.Feedback type="invalid">{errors.title?.message}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Image File {!editing && <span className="text-danger">*</span>}</Form.Label>
              <Form.Control
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files[0];
                  setImageFile(f);
                  if (f) setImgPreview(URL.createObjectURL(f));
                }}
              />
              {editing && <Form.Text className="text-muted">Leave empty to keep current image</Form.Text>}
            </Form.Group>

            {imgPreview && (
              <div className="mb-3">
                <img src={imgPreview} alt="preview" className="w-100 rounded border object-fit-cover" style={{ maxHeight: 200 }} />
              </div>
            )}

            <div className="d-flex gap-2">
              <Button type="submit" className="btn-admin-primary" disabled={saving}>
                {saving ? "Saving…" : editing ? "Update" : "Upload"}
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
