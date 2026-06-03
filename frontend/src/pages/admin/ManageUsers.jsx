import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  Button, Modal, Form, Table, Pagination, Badge, InputGroup,
} from "react-bootstrap";
import {
  FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiSearch, FiX, FiEye, FiEyeOff,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { getPageRange } from "../../utils/pagination";
import {
  fetchUsers, createUser, updateUser, toggleUserStatus, deleteUser,
} from "../../features/users/users.slice";

const PAGE_SIZE_OPTIONS = [10, 20, 50];

export default function ManageUsers() {
  const dispatch = useDispatch();
  const { items, total, status, saving } = useSelector((s) => s.users);

  const [searchParams, setSearchParams] = useSearchParams();
  const page   = Math.max(1, parseInt(searchParams.get("page"))  || 1);
  const limit  = parseInt(searchParams.get("limit")) || 10;
  const search = searchParams.get("search") || "";
  const role   = searchParams.get("role")   || "";

  const [showModal, setShowModal]       = useState(false);
  const [editing, setEditing]           = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showPwd, setShowPwd]           = useState(false);

  const loading    = status === "loading";
  const totalPages = Math.ceil(total / limit);

  // ── Search form ──
  const {
    register: regSearch,
    handleSubmit: handleSearch,
    reset: resetSearch,
    watch,
  } = useForm({ defaultValues: { search } });

  // ── Add / Edit form ────────────────────────────────────────────────────────
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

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

  const loadData = () => dispatch(fetchUsers({ page, limit, search, role }));

  useEffect(() => { loadData(); }, [page, limit, search, role]); // eslint-disable-line

  const onSearchSubmit = ({ search: q }) => setParams({ search: q.trim(), page: 1 });
  const clearSearch = () => { resetSearch({ search: "" }); setParams({ search: null, page: 1 }); };
  const goTo = (p) => { if (p >= 1 && p <= totalPages) setParams({ page: p }); };

  // ── Modal helpers 
  const openCreate = () => {
    setEditing(null);
    reset({ name: "", email: "", phone: "", role: "user", password: "" });
    setShowPwd(false);
    setShowModal(true);
  };

  const openEdit = (u) => {
    setEditing(u);
    reset({ name: u.name, phone: u.phone || "", role: u.role });
    setShowModal(true);
  };

  const onSubmit = async (data) => {
    const payload = { name: data.name, phone: data.phone, role: data.role };

    let action;
    if (editing) {
      action = dispatch(updateUser({ id: editing.id, ...payload }));
    } else {
      // create: include email + password
      action = dispatch(createUser({ ...payload, email: data.email, password: data.password }));
    }

    const res = await action;
    if (res.meta.requestStatus === "fulfilled") {
      toast.success(editing ? "User updated" : "User created");
      setShowModal(false);
    } else {
      toast.error(res.payload || "Operation failed");
    }
  };

  // ── Toggle status 
  const handleToggle = async (u) => {
    const res = await dispatch(toggleUserStatus(u.id));
    if (res.meta.requestStatus === "fulfilled") {
      toast.success(`User ${res.payload.isActive ? "enabled" : "disabled"}`);
    } else {
      toast.error(res.payload || "Failed");
    }
  };

  // ── Delete ───────
  const handleDelete = async () => {
    const res = await dispatch(deleteUser(deleteTarget));
    if (res.meta.requestStatus === "fulfilled") {
      toast.success("User deleted");
      setDeleteTarget(null);
      const maxPage = Math.max(1, Math.ceil((total - 1) / limit));
      if (page > maxPage) setParams({ page: maxPage });
    } else {
      toast.error(res.payload || "Delete failed");
    }
  };

  const searchValue = watch("search");
  const formatDate  = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Users</h1>
          <p className="admin-page-subtitle">{total} users total</p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary btn-sm" onClick={loadData} title="Refresh">
            <FiRefreshCw size={14} className={loading ? "spin" : ""} />
          </button>
          <Button className="btn-admin-primary d-flex align-items-center gap-2" onClick={openCreate}>
            <FiPlus /> Add User
          </Button>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h6 className="mb-0">All Users</h6>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            {/* Role filter */}
            <Form.Select
              size="sm"
              className="w-auto"
              value={role}
              onChange={(e) => setParams({ role: e.target.value, page: 1 })}
              aria-label="Filter by role"
            >
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="user">User</option>
            </Form.Select>

            {/* Page size */}
            <div className="d-flex align-items-center gap-1">
              <Form.Label className="mb-0 text-muted small">Show</Form.Label>
              <Form.Select size="sm" className="w-auto" value={limit}
                onChange={(e) => setParams({ limit: e.target.value, page: 1 })} aria-label="Page size">
                {PAGE_SIZE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </Form.Select>
            </div>

            {/* Search */}
            <Form className="d-flex align-items-center gap-1" onSubmit={handleSearch(onSearchSubmit)}>
              <InputGroup size="sm">
                <InputGroup.Text><FiSearch size={12} /></InputGroup.Text>
                <Form.Control placeholder="Name or email…" {...regSearch("search")} />
              </InputGroup>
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
            <div className="admin-empty d-flex flex-column align-items-center justify-content-center">
              <FiSearch size={28} /> No users found
            </div>
          ) : (
            <>
              <Table className="admin-table" responsive hover>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((u, i) => (
                    <tr key={u.id}>
                      <td className="text-muted align-middle">{(page - 1) * limit + i + 1}</td>
                      <td className="align-middle fw-semibold">
                        {u.name}
                      </td>
                      <td className="align-middle text-muted small">{u.email}</td>
                      <td className="align-middle text-muted small">{u.phone || "—"}</td>
                      <td className="align-middle">
                        <Badge bg={u.role === "admin" ? "danger" : "secondary"}>{u.role}</Badge>
                      </td>
                      <td className="align-middle">
                        <Badge bg={u.isActive ? "success" : "dark"}>
                          {u.isActive ? "Active" : "Disabled"}
                        </Badge>
                      </td>
                      <td className="align-middle text-muted small">{formatDate(u.createdAt)}</td>
                      <td className="align-middle">
                        <div className="d-flex gap-1">
                          <Button size="sm" variant="outline-warning" className="py-1 px-2"
                            onClick={() => openEdit(u)} title="Edit">
                            <FiEdit2 size={13} />
                          </Button>
                          <Button size="sm"
                            variant={u.isActive ? "outline-secondary" : "outline-success"}
                            className="py-1 px-2"
                            onClick={() => handleToggle(u)}
                            title={u.isActive ? "Disable" : "Enable"}>
                            {u.isActive ? "⊘" : "✓"}
                          </Button>
                          <Button size="sm" variant="outline-danger" className="py-1 px-2"
                            onClick={() => setDeleteTarget(u.id)}
                            title="Delete">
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
      <Modal show={showModal} onHide={() => setShowModal(false)} centered className="admin-modal">
        <Modal.Header closeButton>
          <Modal.Title>{editing ? "Edit User" : "Add User"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Form.Group className="mb-3">
              <Form.Label>Full Name <span className="text-danger">*</span></Form.Label>
              <Form.Control
                placeholder="John Doe"
                isInvalid={!!errors.name}
                {...register("name", { required: "Name is required" })}
              />
              <Form.Control.Feedback type="invalid">{errors.name?.message}</Form.Control.Feedback>
            </Form.Group>

            {/* Email — editable on create, read-only on edit */}
            <Form.Group className="mb-3">
              <Form.Label>Email {!editing && <span className="text-danger">*</span>}</Form.Label>
              {editing ? (
                <Form.Control value={editing.email} readOnly className="bg-light" />
              ) : (
                <>
                  <Form.Control
                    type="email"
                    placeholder="user@example.com"
                    isInvalid={!!errors.email}
                    {...register("email", {
                      required: "Email is required",
                      pattern: { value: /^\S+@\S+\.\S+$/, message: "Invalid email" },
                    })}
                  />
                  <Form.Control.Feedback type="invalid">{errors.email?.message}</Form.Control.Feedback>
                </>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Phone</Form.Label>
              <Form.Control
                type="tel"
                placeholder="+91 XXXXX XXXXX"
                isInvalid={!!errors.phone}
                {...register("phone", {
                  pattern: { value: /^[+\d\s\-()]{7,20}$/, message: "Invalid phone number" },
                })}
              />
              <Form.Control.Feedback type="invalid">{errors.phone?.message}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Role</Form.Label>
              <Form.Select {...register("role")}>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </Form.Select>
            </Form.Group>

            {/* Password — only on create */}
            {!editing && (
              <Form.Group className="mb-3">
                <Form.Label>Password <span className="text-danger">*</span></Form.Label>
                <InputGroup>
                  <Form.Control
                    type={showPwd ? "text" : "password"}
                    placeholder="Min. 6 characters"
                    isInvalid={!!errors.password}
                    {...register("password", {
                      required: "Password is required",
                      minLength: { value: 6, message: "Minimum 6 characters" },
                    })}
                  />
                  <Button
                    variant="outline-secondary"
                    type="button"
                    onClick={() => setShowPwd(v => !v)}
                    tabIndex={-1}
                  >
                    {showPwd ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                  </Button>
                  <Form.Control.Feedback type="invalid">{errors.password?.message}</Form.Control.Feedback>
                </InputGroup>
                <Form.Text className="text-muted">
                  Password can only be changed by the user from their own profile.
                </Form.Text>
              </Form.Group>
            )}

            <div className="d-flex gap-2">
              <Button type="submit" className="btn-admin-primary" disabled={saving}>
                {saving ? "Saving…" : editing ? "Update" : "Create"}
              </Button>
              <Button variant="light" onClick={() => setShowModal(false)}>Cancel</Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Delete Confirm */}
      <Modal show={!!deleteTarget} onHide={() => setDeleteTarget(null)} centered size="sm" className="admin-modal">
        <Modal.Header closeButton>
          <Modal.Title>Delete User</Modal.Title>
        </Modal.Header>
        <Modal.Body>Are you sure? This action cannot be undone.</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete} disabled={saving}>
            {saving ? "Deleting…" : "Delete"}
          </Button>
        </Modal.Footer>
      </Modal>

      <style>{`.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </>
  );
}
