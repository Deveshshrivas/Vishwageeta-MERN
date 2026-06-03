import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Table, Button, Modal, Form, Badge, Pagination } from "react-bootstrap";
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiX } from "react-icons/fi";
import { toast } from "react-toastify";
import { getPageRange } from "../../utils/pagination";
import { fetchTeamItems, createTeamMember, updateTeamMember, deleteTeamMember } from "../../features/team/team.slice";
import { fetchGeoRegions } from "../../features/events/events.slice";

const PAGE_SIZE_OPTIONS = [10, 20, 50];

const DESIGNATIONS = [
  "State Coordinator", "Regional Head", "Centre Coordinator",
  "President", "Secretary", "Treasurer", "Advisor", "Other",
];

const desigColor = {
  "State Coordinator": "warning",
  "Regional Head": "danger",
  "Centre Coordinator": "success",
};

export default function ManageTeam() {
  const dispatch = useDispatch();
  const { items, total, status, saving } = useSelector((s) => s.team);
  const { geoRegions } = useSelector((s) => s.events);

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get("page")) || 1);
  const limit = parseInt(searchParams.get("limit")) || 10;
  const search = searchParams.get("search") || "";

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const skipStateReset = useRef(false);

  const loading = status === "loading";
  const totalPages = Math.ceil(total / limit);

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

  const loadData = () => dispatch(fetchTeamItems({ page, limit, search }));

  useEffect(() => { dispatch(fetchGeoRegions()); }, [dispatch]);
  useEffect(() => { loadData(); }, [page, limit, search]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSearchSubmit = ({ search: q }) => setParams({ search: q.trim(), page: 1 });
  const clearSearch = () => { resetSearch({ search: "" }); setParams({ search: null, page: 1 }); };
  const handleLimitChange = (e) => setParams({ limit: e.target.value, page: 1 });
  const goTo = (p) => { if (p < 1 || p > totalPages) return; setParams({ page: p }); };

  const openCreate = () => {
    setEditing(null);
    reset({ region_id: "", state_id: "", centre: "", contactPerson: "", mobile: "", designation: "State Coordinator", address: "", sortOrder: 0 });
    setShowModal(true);
  };

  const openEdit = (m) => {
    setEditing(m);
    skipStateReset.current = true;
    reset({
      region_id: m.geoState?.region?.id ? String(m.geoState.region.id) : "",
      state_id: m.state_id ? String(m.state_id) : "",
      centre: m.centre, contactPerson: m.contactPerson,
      mobile: m.mobile, designation: m.designation,
      address: m.address || "", sortOrder: m.sortOrder || 0,
    });
    setShowModal(true);
  };

  const onSubmit = async (data) => {
    const { region_id, ...payload } = data; // don't send region_id to backend
    const action = editing
      ? dispatch(updateTeamMember({ id: editing.id, data: payload }))
      : dispatch(createTeamMember(payload));

    const result = await action;
    if (result.meta.requestStatus === "fulfilled") {
      toast.success(editing ? "Member updated" : "Member added");
      setShowModal(false);
      setEditing(null);
      loadData();
    } else {
      toast.error(result.payload || "Save failed");
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    const result = await dispatch(deleteTeamMember(id));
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
          <h1 className="admin-page-title">Our Team</h1>
          <p className="admin-page-subtitle">{total} members registered</p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary btn-sm" onClick={() => loadData()} title="Refresh">
            <FiRefreshCw size={14} className={loading ? "spin" : ""} />
          </button>
          <Button className="btn-admin-primary d-flex align-items-center gap-2" onClick={openCreate}>
            <FiPlus /> Add Member
          </Button>
        </div>
      </div>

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
                <Form.Control size="sm" placeholder="Search by name, centre…" {...regSearch("search")} />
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
                    <th className="col-2">Region</th>
                    <th className="col-2">State</th>
                    <th>Centre</th>
                    <th>Contact Person</th>
                    <th className="col-2">Designation</th>
                    <th className="col-2">Mobile</th>
                    <th className="col-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((m, i) => (
                    <tr key={m.id}>
                      <td className="text-muted align-middle">{(page - 1) * limit + i + 1}</td>
                      <td className="align-middle">
                        {m.geoState?.region ? <Badge bg="warning">{m.geoState.region.name}</Badge> : <span className="text-muted">—</span>}
                      </td>
                      <td className="align-middle">{m.geoState?.name || <span className="text-muted">—</span>}</td>
                      <td className="align-middle">{m.centre}</td>
                      <td className="fw-semibold align-middle">{m.contactPerson}</td>
                      <td className="align-middle">
                        <Badge bg={desigColor[m.designation] || "secondary"}>{m.designation}</Badge>
                      </td>
                      <td className="align-middle">
                        <a href={`tel:${m.mobile}`} className="text-decoration-none">{m.mobile}</a>
                      </td>
                      <td className="align-middle">
                        <div className="d-flex gap-1">
                          <Button size="sm" variant="outline-warning" className="py-1 px-2" onClick={() => openEdit(m)} title="Edit">
                            <FiEdit2 size={13} />
                          </Button>
                          <Button size="sm" variant="outline-danger" className="py-1 px-2" onClick={() => handleDelete(m.id, m.contactPerson)} title="Delete">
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
          <Modal.Title>{editing ? "Edit Team Member" : "Add Team Member"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit(onSubmit)} noValidate>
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

            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Centre <span className="text-danger">*</span></Form.Label>
                  <Form.Control isInvalid={!!errors.centre} placeholder="Centre name"
                    {...register("centre", { required: "Centre is required" })} />
                  <Form.Control.Feedback type="invalid">{errors.centre?.message}</Form.Control.Feedback>
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Contact Person <span className="text-danger">*</span></Form.Label>
                  <Form.Control isInvalid={!!errors.contactPerson} placeholder="Full name"
                    {...register("contactPerson", { required: "Name is required", minLength: { value: 2, message: "Min 2 characters" } })} />
                  <Form.Control.Feedback type="invalid">{errors.contactPerson?.message}</Form.Control.Feedback>
                </Form.Group>
              </div>
            </div>

            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Mobile <span className="text-danger">*</span></Form.Label>
                  <Form.Control type="tel" isInvalid={!!errors.mobile} placeholder="Mobile number"
                    {...register("mobile", { required: "Mobile is required", pattern: { value: /^\d{7,15}$/, message: "7–15 digits" } })} />
                  <Form.Control.Feedback type="invalid">{errors.mobile?.message}</Form.Control.Feedback>
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Designation <span className="text-danger">*</span></Form.Label>
                  <Form.Select isInvalid={!!errors.designation}
                    {...register("designation", { required: "Designation is required" })}>
                    <option value="">— Select —</option>
                    {DESIGNATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.designation?.message}</Form.Control.Feedback>
                </Form.Group>
              </div>
            </div>

            <Form.Group className="mb-3">
              <Form.Label>Address</Form.Label>
              <Form.Control as="textarea" rows={2} placeholder="Optional" {...register("address")} />
            </Form.Group>

            <div className="d-flex gap-2">
              <Button type="submit" className="btn-admin-primary" disabled={saving}>
                {saving ? "Saving…" : editing ? "Update" : "Add Member"}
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
