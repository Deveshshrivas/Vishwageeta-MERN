import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Button, Modal, Form, Row, Col, Table, Pagination, Badge } from "react-bootstrap";
import { FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiSearch, FiX, FiWifi, FiMapPin } from "react-icons/fi";
import { toast } from "react-toastify";
import { getFileUrl } from "../../utils/api";
import { getPageRange } from "../../utils/pagination";
import {
    fetchGitaClasses, createGitaClass, updateGitaClass, deleteGitaClass,
} from "../../features/gitaClasses/gitaClasses.slice";

const PAGE_SIZE_OPTIONS = [10, 20, 50];

const CATEGORIES = [
    "स्वाध्याय शिक्षा वर्ग", "गीता शिक्षा वर्ग", "संस्कृत शिक्षा वर्ग",
    "ज्योतिष शिक्षा वर्ग", "आरोग्य शिक्षा वर्ग", "योगविज्ञान शिक्षा वर्ग",
    "व्याकरण शिक्षा वर्ग", "संगीत शिक्षा वर्ग", "संस्कार शिक्षा वर्ग",
    "गीत संगीत शिक्षा वर्ग", "स्तोत्र गान शिक्षा वर्ग", "प्रबन्धन शिक्षा वर्ग",
];

const MODE_BADGE = {
    online: { bg: "success", label: "Online" },
    offline: { bg: "warning", label: "Offline" },
    both: { bg: "primary", label: "Online + Offline" },
};

const EMPTY = {
    title: "", category: "", mode: "both", medium: "", schedule: "",
    description: "", meetLink: "", location: "", instructor: "",
    isFree: "true", isActive: "true",
};

export default function ManageGitaClasses() {
    const dispatch = useDispatch();
    const { items, total, status, saving } = useSelector((s) => s.gitaClasses);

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

    const { register: regSearch, handleSubmit: handleSearch, reset: resetSearch, watch } =
        useForm({ defaultValues: { search } });
    const { register, handleSubmit, reset, watch: wf, formState: { errors } } =
        useForm({ defaultValues: EMPTY });
    const modeVal = wf("mode");

    const setParams = (updates) => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            Object.entries(updates).forEach(([k, v]) => {
                if (v === "" || v == null) next.delete(k); else next.set(k, String(v));
            });
            return next;
        });
    };

    const load = () => dispatch(fetchGitaClasses({ page, limit, search }));
    useEffect(() => { load(); }, [page, limit, search]); // eslint-disable-line

    const onSearchSubmit = ({ search: q }) => setParams({ search: q.trim(), page: 1 });
    const clearSearch = () => { resetSearch({ search: "" }); setParams({ search: null, page: 1 }); };
    const goTo = (p) => { if (p >= 1 && p <= totalPages) setParams({ page: p }); };

    const openCreate = () => {
        setEditing(null); setImgFile(null); setPreview(null); reset(EMPTY); setShowModal(true);
    };

    const openEdit = (item) => {
        setEditing(item); setImgFile(null);
        setPreview(item.image ? getFileUrl(item.image) : null);
        reset({
            title: item.title, category: item.category, mode: item.mode,
            medium: item.medium || "", schedule: item.schedule || "",
            description: item.description || "", meetLink: item.meetLink || "",
            location: item.location || "", instructor: item.instructor || "",
            isFree: String(item.isFree), isActive: String(item.isActive),
        });
        setShowModal(true);
    };

    const onSubmit = async (data) => {
        const fd = new FormData();
        Object.entries(data).forEach(([k, v]) => fd.append(k, v));
        if (imgFile) fd.append("image", imgFile);
        const action = editing
            ? dispatch(updateGitaClass({ id: editing.id, formData: fd }))
            : dispatch(createGitaClass({ formData: fd }));
        const result = await action;
        if (result.meta.requestStatus === "fulfilled") {
            toast.success(editing ? "Class updated" : "Class added");
            setShowModal(false); load();
        } else {
            toast.error(result.payload || "Operation failed");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this class?")) return;
        const result = await dispatch(deleteGitaClass(id));
        if (result.meta.requestStatus === "fulfilled") {
            toast.success("Deleted");
            setParams({ page: Math.min(page, Math.max(1, Math.ceil((total - 1) / limit))) });
        } else {
            toast.error(result.payload || "Delete failed");
        }
    };

    const fmt = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";
    const searchValue = watch("search");

    return (
        <>
            <div className="admin-page-header">
                <div>
                    <h1 className="admin-page-title">Geeta Education</h1>
                    <p className="admin-page-subtitle">{total} classes</p>
                </div>
                <div className="d-flex gap-2">
                    <button className="btn btn-outline-secondary btn-sm" onClick={load} title="Refresh">
                        <FiRefreshCw size={14} className={loading ? "spin" : ""} />
                    </button>
                    <Button className="btn-admin-primary d-flex align-items-center gap-2" onClick={openCreate}>
                        <FiPlus /> Add Class
                    </Button>
                </div>
            </div>

            <div className="admin-card">
                <div className="admin-card-header">
                    <h6 className="mb-0">All Classes</h6>
                    <div className="d-flex align-items-center gap-2">
                        <div className="d-flex align-items-center gap-1">
                            <Form.Label className="mb-0 text-muted small">Show</Form.Label>
                            <Form.Select size="sm" className="w-auto" value={limit}
                                onChange={(e) => setParams({ limit: e.target.value, page: 1 })}>
                                {PAGE_SIZE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                            </Form.Select>
                        </div>
                        <Form className="d-flex align-items-center gap-1" onSubmit={handleSearch(onSearchSubmit)}>
                            <div className="admin-search">
                                <FiSearch className="admin-search-icon" />
                                <Form.Control size="sm" placeholder="Search…" {...regSearch("search")} />
                            </div>
                            <Button type="submit" size="sm" variant="outline-primary"><FiSearch size={13} /></Button>
                            {searchValue && (
                                <Button type="button" size="sm" variant="outline-secondary" onClick={clearSearch}>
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
                                        <th>#</th><th>Image</th><th>Title / Category</th>
                                        <th>Mode</th><th>Schedule</th><th>Instructor</th>
                                        <th>Status</th><th>Added On</th><th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((item, i) => (
                                        <tr key={item.id}>
                                            <td className="text-muted align-middle">{(page - 1) * limit + i + 1}</td>
                                            <td className="align-middle">
                                                {item.image ? (
                                                    <img src={getFileUrl(item.image)} alt={item.title}
                                                        className="rounded object-fit-cover border" width={56} height={40}
                                                        style={{ cursor: "pointer" }}
                                                        onClick={() => window.open(getFileUrl(item.image), "_blank")} />
                                                ) : (
                                                    <div className="d-flex align-items-center justify-content-center rounded border bg-light"
                                                        style={{ width: 56, height: 40, fontSize: "1.2rem" }}>🕉️</div>
                                                )}
                                            </td>
                                            <td className="align-middle">
                                                <div className="fw-semibold">{item.title}</div>
                                                <div className="text-muted small">{item.category}</div>
                                            </td>
                                            <td className="align-middle">
                                                <Badge bg={MODE_BADGE[item.mode].bg} className="d-flex align-items-center gap-1" style={{ width: "fit-content" }}>
                                                    {item.mode === "online" ? <FiWifi size={10} /> : item.mode === "offline" ? <FiMapPin size={10} /> : null}
                                                    {MODE_BADGE[item.mode].label}
                                                </Badge>
                                            </td>
                                            <td className="text-muted small align-middle">{item.schedule || "—"}</td>
                                            <td className="text-muted small align-middle">{item.instructor || "—"}</td>
                                            <td className="align-middle">
                                                <div className="d-flex gap-1 flex-wrap">
                                                    <Badge bg={item.isActive ? "success" : "secondary"} style={{ fontSize: "0.7rem" }}>
                                                        {item.isActive ? "Active" : "Inactive"}
                                                    </Badge>
                                                    {item.isFree && <Badge bg="info" style={{ fontSize: "0.7rem" }}>Free</Badge>}
                                                </div>
                                            </td>
                                            <td className="text-muted small align-middle">{fmt(item.createdAt)}</td>
                                            <td className="align-middle">
                                                <div className="d-flex gap-1">
                                                    <Button size="sm" variant="outline-warning" className="py-1 px-2" onClick={() => openEdit(item)} title="Edit">
                                                        <FiEdit2 size={13} />
                                                    </Button>
                                                    <Button size="sm" variant="outline-danger" className="py-1 px-2" onClick={() => handleDelete(item.id)} title="Delete">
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
                                        {getPageRange(page, totalPages).map((p, idx) =>
                                            p === null
                                                ? <Pagination.Ellipsis key={`e-${idx}`} disabled />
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

            {/* Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered className="admin-modal">
                <Modal.Header closeButton>
                    <Modal.Title>{editing ? "Edit Class" : "Add Class"}</Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <Modal.Body className="p-4">
                        <Row className="g-3">
                            <Col md={8}>
                                <Form.Group>
                                    <Form.Label>Title <span className="text-danger">*</span></Form.Label>
                                    <Form.Control isInvalid={!!errors.title} placeholder="Class title"
                                        {...register("title", { required: "Title is required" })} />
                                    <Form.Control.Feedback type="invalid">{errors.title?.message}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group>
                                    <Form.Label>Mode</Form.Label>
                                    <Form.Select {...register("mode")}>
                                        <option value="online">Online</option>
                                        <option value="offline">Offline</option>
                                        <option value="both">Both</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                            <Col xs={12}>
                                <Form.Group>
                                    <Form.Label>Category <span className="text-danger">*</span></Form.Label>
                                    <Form.Select isInvalid={!!errors.category}
                                        {...register("category", { required: "Category is required" })}>
                                        <option value="">Select category</option>
                                        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">{errors.category?.message}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>Medium (Language)</Form.Label>
                                    <Form.Control {...register("medium")} placeholder="Hindi, Sanskrit, English" />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>Schedule / Timing</Form.Label>
                                    <Form.Control {...register("schedule")} placeholder="Daily 6:00 AM – 7:00 AM" />
                                </Form.Group>
                            </Col>
                            <Col xs={12}>
                                <Form.Group>
                                    <Form.Label>Instructor</Form.Label>
                                    <Form.Control {...register("instructor")} placeholder="Instructor name" />
                                </Form.Group>
                            </Col>
                            {(modeVal === "online" || modeVal === "both") && (
                                <Col xs={12}>
                                    <Form.Group>
                                        <Form.Label>Online Link</Form.Label>
                                        <Form.Control {...register("meetLink")} type="url" placeholder="https://meet.google.com/..." />
                                    </Form.Group>
                                </Col>
                            )}
                            {(modeVal === "offline" || modeVal === "both") && (
                                <Col xs={12}>
                                    <Form.Group>
                                        <Form.Label>Offline Location</Form.Label>
                                        <Form.Control {...register("location")} placeholder="Centre address / city" />
                                    </Form.Group>
                                </Col>
                            )}
                            <Col xs={12}>
                                <Form.Group>
                                    <Form.Label>Description</Form.Label>
                                    <Form.Control as="textarea" rows={3} {...register("description")} placeholder="Class details…" />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>Fee</Form.Label>
                                    <Form.Select {...register("isFree")}>
                                        <option value="true">Free (निःशुल्क)</option>
                                        <option value="false">Paid</option>
                                    </Form.Select>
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
                            <Col xs={12}>
                                <Form.Group>
                                    <Form.Label>Image {!editing && <span className="text-danger">*</span>}</Form.Label>
                                    <Form.Control type="file" accept="image/*"
                                        onChange={(e) => {
                                            const f = e.target.files[0];
                                            setImgFile(f);
                                            if (f) setPreview(URL.createObjectURL(f));
                                        }} />
                                    {editing && <Form.Text className="text-muted">Leave empty to keep current image</Form.Text>}
                                </Form.Group>
                            </Col>
                            {preview && (
                                <Col xs={12}>
                                    <img src={preview} alt="preview" className="w-100 rounded border object-fit-cover" style={{ maxHeight: 180 }} />
                                </Col>
                            )}
                        </Row>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
                        <Button type="submit" className="btn-admin-primary" disabled={saving}>
                            {saving ? "Saving…" : editing ? "Update" : "Add Class"}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            <style>{`.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </>
    );
}
