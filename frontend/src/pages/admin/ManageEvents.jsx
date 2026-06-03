import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Table, Button, Modal, Form, Badge, Pagination } from "react-bootstrap";
import { FiSearch, FiPlus, FiRefreshCw, FiEdit2, FiTrash2, FiX } from "react-icons/fi";
import { toast } from "react-toastify";
import { getFileUrl } from "../../utils/api";
import { getPageRange } from "../../utils/pagination";
import {
  fetchEventItems,
  createEventItem,
  updateEventItem,
  deleteEventItem,
  fetchGeoRegions,
} from "../../features/events/events.slice";

const PAGE_SIZE_OPTIONS = [10, 20, 50];

export default function ManageEvents() {
  const dispatch = useDispatch();
  const { items, total, listStatus, saving, geoRegions } = useSelector((s) => s.events);

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get("page")) || 1);
  const limit = parseInt(searchParams.get("limit")) || 10;
  const search = searchParams.get("search") || "";

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imgPreview, setImgPreview] = useState(null);

  const loading = listStatus === "loading";
  const totalPages = Math.ceil(total / limit);
  const skipStateReset = useRef(false);

  const { register: regSearch, handleSubmit: handleSearch, reset: resetSearch, watch: watchSearch } =
    useForm({ defaultValues: { search } });
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm();

  const selectedRegionId = watch("region_id");
  const stateOptions = geoRegions.find((r) => String(r.id) === String(selectedRegionId))?.states || [];

  useEffect(() => {
    if (skipStateReset.current) { skipStateReset.current = false; return; }
    setValue("state_id", "");
  }, [selectedRegionId, setValue]);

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

  const loadData = () => dispatch(fetchEventItems({ page, limit, search }));

  useEffect(() => { dispatch(fetchGeoRegions()); }, [dispatch]);
  useEffect(() => { loadData(); }, [page, limit, search]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSearchSubmit = ({ search: q }) => setParams({ search: q.trim(), page: 1 });
  const clearSearch = () => { resetSearch({ search: "" }); setParams({ search: null, page: 1 }); };
  const handleLimitChange = (e) => setParams({ limit: e.target.value, page: 1 });
  const goTo = (p) => { if (p < 1 || p > totalPages) return; setParams({ page: p }); };

  const openCreate = () => {
    setEditing(null);
    reset({ title: "", description: "", date: "", startTime: "", endTime: "", location: "", region_id: "", state_id: "", link: "" });
    setImageFile(null); setImgPreview(null);
    setShowModal(true);
  };

  const openEdit = (ev) => {
    setEditing(ev);
    skipStateReset.current = true;
    reset({
      title: ev.title, description: ev.description,
      date: ev.date?.split("T")[0] || "",
      startTime: ev.startTime || "", endTime: ev.endTime || "",
      location: ev.location,
      region_id: ev.geoState?.region?.id ? String(ev.geoState.region.id) : "",
      state_id: ev.state_id ? String(ev.state_id) : "",
      link: ev.link || "",
    });
    setImageFile(null);
    setImgPreview(ev.image ? getFileUrl(ev.image) : null);
    setShowModal(true);
  };

  const onSubmit = async (data) => {
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      if (k === "region_id") return;
      if (v !== "" && v != null) fd.append(k, v);
    });
    if (imageFile) fd.append("image", imageFile);

    const action = editing
      ? dispatch(updateEventItem({ id: editing.id, formData: fd }))
      : dispatch(createEventItem(fd));

    const result = await action;
    if (result.meta.requestStatus === "fulfilled") {
      toast.success(editing ? "Event updated" : "Event created");
      setShowModal(false);
      setEditing(null); setImageFile(null); setImgPreview(null);
      loadData();
    } else {
      toast.error(result.payload || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this event?")) return;
    const result = await dispatch(deleteEventItem(id));
    if (result.meta.requestStatus === "fulfilled") {
      toast.success("Deleted");
      const maxPage = Math.max(1, Math.ceil((total - 1) / limit));
      setParams({ page: Math.min(page, maxPage) });
    } else {
      toast.error(result.payload || "Delete failed");
    }
  };

  const searchValue = watchSearch("search");

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Events</h1>
          <p className="admin-page-subtitle">{total} total events</p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary btn-sm" onClick={() => loadData()} title="Refresh">
            <FiRefreshCw size={14} className={loading ? "spin" : ""} />
          </button>
          <Button className="btn-admin-primary d-flex align-items-center gap-2" onClick={openCreate}>
            <FiPlus /> Create Event
          </Button>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h6 className="mb-0">All Events</h6>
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
                <Form.Control size="sm" placeholder="Search events…" {...regSearch("search")} />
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
              <Table className="admin-table" responsive>
                <thead>
                  <tr>
                    <th className="col-1">#</th>
                    <th className="col-1">Image</th>
                    <th>Title</th>
                    <th className="col-2">Date</th>
                    <th className="col-2">Location</th>
                    <th className="col-2">Region</th>
                    <th className="col-2">State</th>
                    <th className="col-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((ev, i) => (
                    <tr key={ev.id}>
                      <td className="text-muted align-middle">{(page - 1) * limit + i + 1}</td>
                      <td className="align-middle">
                        {ev.image
                          ? <img src={getFileUrl(ev.image)} alt="" className="rounded object-fit-cover border" width={48} height={36} />
                          : <div className="d-flex align-items-center justify-content-center rounded bg-light border" style={{ width: 48, height: 36 }}>📅</div>}
                      </td>
                      <td className="fw-semibold align-middle">{ev.title}</td>
                      <td className="text-muted small align-middle">{new Date(ev.date).toLocaleDateString("en-GB")}</td>
                      <td className="align-middle">{ev.location}</td>
                      <td className="align-middle">
                        {ev.geoState?.region
                          ? <Badge bg="warning" text="dark">{ev.geoState.region.name}</Badge>
                          : <span className="text-muted">—</span>}
                      </td>
                      <td className="align-middle">{ev.geoState?.name || <span className="text-muted">—</span>}</td>
                      <td className="align-middle">
                        <div className="d-flex gap-1">
                          <Button size="sm" variant="outline-warning" className="py-1 px-2" onClick={() => openEdit(ev)} title="Edit">
                            <FiEdit2 size={13} />
                          </Button>
                          <Button size="sm" variant="outline-danger" className="py-1 px-2" onClick={() => handleDelete(ev.id)} title="Delete">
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

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" className="admin-modal">
        <Modal.Header closeButton>
          <Modal.Title>{editing ? "Edit Event" : "Create Event"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Form.Group className="mb-3">
              <Form.Label>Title <span className="text-danger">*</span></Form.Label>
              <Form.Control isInvalid={!!errors.title} placeholder="Event title"
                {...register("title", { required: "Title is required" })} />
              <Form.Control.Feedback type="invalid">{errors.title?.message}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description <span className="text-danger">*</span></Form.Label>
              <Form.Control as="textarea" rows={3} isInvalid={!!errors.description}
                {...register("description", { required: "Description is required" })} />
              <Form.Control.Feedback type="invalid">{errors.description?.message}</Form.Control.Feedback>
            </Form.Group>

            <div className="row">
              <div className="col-md-4">
                <Form.Group className="mb-3">
                  <Form.Label>Date <span className="text-danger">*</span></Form.Label>
                  <Form.Control type="date" isInvalid={!!errors.date}
                    {...register("date", { required: "Date is required" })} />
                  <Form.Control.Feedback type="invalid">{errors.date?.message}</Form.Control.Feedback>
                </Form.Group>
              </div>
              <div className="col-md-4">
                <Form.Group className="mb-3">
                  <Form.Label>Start Time <span className="text-danger">*</span></Form.Label>
                  <Form.Control type="time" isInvalid={!!errors.startTime}
                    {...register("startTime", { required: "Start time is required" })} />
                  <Form.Control.Feedback type="invalid">{errors.startTime?.message}</Form.Control.Feedback>
                </Form.Group>
              </div>
              <div className="col-md-4">
                <Form.Group className="mb-3">
                  <Form.Label>End Time <span className="text-danger">*</span></Form.Label>
                  <Form.Control type="time" isInvalid={!!errors.endTime}
                    {...register("endTime", { required: "End time is required" })} />
                  <Form.Control.Feedback type="invalid">{errors.endTime?.message}</Form.Control.Feedback>
                </Form.Group>
              </div>
            </div>

            <Form.Group className="mb-3">
              <Form.Label>Location <span className="text-danger">*</span></Form.Label>
              <Form.Control isInvalid={!!errors.location} placeholder="City, Venue"
                {...register("location", { required: "Location is required" })} />
              <Form.Control.Feedback type="invalid">{errors.location?.message}</Form.Control.Feedback>
            </Form.Group>

            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Region <span className="text-danger">*</span></Form.Label>
                  <Form.Select isInvalid={!!errors.region_id}
                    {...register("region_id", { required: "Region is required" })}>
                    <option value="">— Select Region —</option>
                    {geoRegions.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.region_id?.message}</Form.Control.Feedback>
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>State <span className="text-danger">*</span></Form.Label>
                  <Form.Select isInvalid={!!errors.state_id} disabled={!selectedRegionId}
                    {...register("state_id", { required: "State is required" })}>
                    <option value="">{selectedRegionId ? "— Select State —" : "— Select Region first —"}</option>
                    {stateOptions.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.state_id?.message}</Form.Control.Feedback>
                </Form.Group>
              </div>
            </div>

            <Form.Group className="mb-3">
              <Form.Label>Event Link / URL</Form.Label>
              <Form.Control placeholder="https://... or leave blank" {...register("link")} />
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label>Image</Form.Label>
              <Form.Control type="file" accept="image/*" onChange={(e) => {
                const f = e.target.files[0];
                setImageFile(f);
                setImgPreview(f ? URL.createObjectURL(f) : editing?.image ? getFileUrl(editing.image) : null);
              }} />
              {imgPreview && (
                <img src={imgPreview} alt="preview" className="w-100 rounded border object-fit-cover mt-2" style={{ maxHeight: 200 }} />
              )}
            </Form.Group>

            <div className="d-flex gap-2">
              <Button type="submit" className="btn-admin-primary" disabled={saving}>
                {saving ? "Saving…" : editing ? "Update" : "Create"}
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
