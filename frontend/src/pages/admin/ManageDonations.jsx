import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  Table,
  Button,
  Modal,
  Form,
  Badge,
  Row,
  Col,
  Card,
  Tab,
  Nav,
  Pagination,
  InputGroup,
} from "react-bootstrap";
import {
  FiEye,
  FiRefreshCw,
  FiArchive,
  FiRotateCcw,
  FiSearch,
  FiX,
  FiPrinter,
  FiDownload
} from "react-icons/fi";
import { INDIAN_STATES } from "../../constants/indianStates";
import { toast } from "react-toastify";
import { getPageRange } from "../../utils/pagination";
import DonationSlip from "../../components/DonationSlip";
import {
  fetchDonations,
  fetchDonationStats,
  archiveDonation,
  restoreDonation,
} from "../../features/donations/donations.slice";

const PAGE_SIZE_OPTIONS = [10, 20, 50];
const STATUS_BADGE = {
  pending: "warning",
  completed: "success",
  failed: "danger",
};
const fmt = (n) =>
  Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2 });
const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export default function ManageDonations() {
  const dispatch = useDispatch();
  const { items, total, status, stats } = useSelector(
    (s) => s.donations,
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get("page")) || 1);
  const limit = parseInt(searchParams.get("limit")) || 10;
  const search = searchParams.get("search") || "";
  const paymentStatus = searchParams.get("status") || "";
  const showDeleted = searchParams.get("deleted") === "true";

  const [selected, setSelected] = useState(null);
  const [showView, setShowView] = useState(false);
  const [slipData, setSlipData] = useState(null);

  const loading = status === "loading";
  const totalPages = Math.ceil(total / limit);

  const { register: regSearch, handleSubmit: handleSearch, reset: resetSearch, watch } = useForm({ defaultValues: { search } });

  const setParams = (updates) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(updates).forEach(([k, v]) => {
        if (v === "" || v === null || v === undefined || v === false)
          next.delete(k);
        else next.set(k, String(v));
      });
      return next;
    });
  };

  const loadData = () => {
    dispatch(fetchDonations({ page, limit, search, paymentStatus, showDeleted }));
    dispatch(fetchDonationStats());
  };

  useEffect(() => {
    loadData();
  }, [page, limit, search, paymentStatus, showDeleted]); // eslint-disable-line

  const onSearchSubmit = ({ search: q }) =>
    setParams({ search: q.trim(), page: 1 });
  const clearSearch = () => {
    resetSearch({ search: "" });
    setParams({ search: null, page: 1 });
  };
  const goTo = (p) => {
    if (p >= 1 && p <= totalPages) setParams({ page: p });
  };

  const handleArchive = async (d) => {
    if (!window.confirm(`Archive ${d.receiptNumber}?`)) return;
    const res = await dispatch(archiveDonation(d.id));
    if (archiveDonation.fulfilled.match(res)) {
      toast.success("Archived");
      loadData();
    } else toast.error(res.payload || "Failed");
  };

  const handleRestore = async (d) => {
    const res = await dispatch(restoreDonation(d.id));
    if (restoreDonation.fulfilled.match(res)) {
      toast.success("Restored");
      loadData();
    } else toast.error(res.payload || "Failed");
  };

  const searchValue = watch("search");

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Donations</h1>
          <p className="admin-page-subtitle">{total} records</p>
        </div>
        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={loadData}
            title="Refresh"
          >
            <FiRefreshCw size={14} className={loading ? "spin" : ""} />
          </button>
        </div>
      </div>

      <Tab.Container defaultActiveKey="records">
        <div className="admin-card mb-3">
          <Nav variant="tabs" className="px-3 pt-2">
            <Nav.Item>
              <Nav.Link eventKey="records">Records</Nav.Link>
            </Nav.Item>
          </Nav>
        </div>

        <Tab.Content>
          {/* ── Records ── */}
          <Tab.Pane eventKey="records">
            <Row className="g-3 mb-4">
              {[
                { label: "Total Collected", value: `₹${fmt(stats.totalAmount)}`, color: "#27ae60" },
                { label: "Total Records", value: stats.totalCount, color: "#2980b9" },
                { label: "This Month", value: `₹${fmt(stats.monthlyAmount)}`, color: "#007d6f" },
              ].map((s, i) => (
                <Col xs={12} md={4} key={i}>
                  <Card className="border-0 shadow-sm h-100">
                    <Card.Body className="d-flex align-items-center gap-3">
                      <div style={{ width: 8, height: 48, borderRadius: 4, background: s.color, flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: "1.4rem", fontWeight: 700, color: s.color }}>{s.value}</div>
                        <div className="text-muted small">{s.label}</div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>

            <div className="admin-card">
              <div className="admin-card-header">
                <div className="d-flex align-items-center gap-3">
                  <h6 className="mb-0">All Donations</h6>
                  <Form.Check
                    type="switch"
                    label="Archived"
                    checked={showDeleted}
                    onChange={(e) =>
                      setParams({ deleted: e.target.checked || null, page: 1 })
                    }
                  />
                </div>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <Form.Select
                    size="sm"
                    className="w-auto"
                    value={paymentStatus}
                    onChange={(e) =>
                      setParams({ status: e.target.value, page: 1 })
                    }
                  >
                    <option value="">All Status</option>
                    <option value="completed">Completed</option>
                    <option value="pending">Pending</option>
                    <option value="failed">Failed</option>
                  </Form.Select>
                  <div className="d-flex align-items-center gap-1">
                    <Form.Label className="mb-0 text-muted small">
                      Show
                    </Form.Label>
                    <Form.Select
                      size="sm"
                      className="w-auto"
                      value={limit}
                      onChange={(e) =>
                        setParams({ limit: e.target.value, page: 1 })
                      }
                    >
                      {PAGE_SIZE_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </Form.Select>
                  </div>
                  <Form
                    className="d-flex align-items-center gap-1"
                    onSubmit={handleSearch(onSearchSubmit)}
                  >
                    <InputGroup size="sm">
                      <InputGroup.Text>
                        <FiSearch size={12} />
                      </InputGroup.Text>
                      <Form.Control
                        placeholder="Name, email, receipt…"
                        {...regSearch("search")}
                      />
                    </InputGroup>
                    <Button type="submit" size="sm" variant="outline-primary">
                      <FiSearch size={13} />
                    </Button>
                    {searchValue && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline-secondary"
                        onClick={clearSearch}
                      >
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
                  <div className="admin-empty">No donations found</div>
                ) : (
                  <>
                    <Table className="admin-table" responsive hover>
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Receipt</th>
                          <th>Donor</th>
                          <th>Amount</th>
                          <th>Status</th>
                          <th>Date</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((d, i) => {
                          const isDeleted = !!d.deletedAt;
                          return (
                            <tr
                              key={d.id}
                            >
                              <td className="text-muted align-middle">
                                {(page - 1) * limit + i + 1}
                              </td>
                              <td className="align-middle">
                                <code style={{ fontSize: "0.78rem" }}>
                                  {d.receiptNumber}
                                </code>
                                {isDeleted && (
                                  <Badge
                                    bg="danger"
                                    className="ms-1"
                                    style={{ fontSize: "0.65rem" }}
                                  >
                                    archived
                                  </Badge>
                                )}
                              </td>
                              <td className="align-middle">
                                <div className="fw-semibold">{d.donorName}</div>
                                <div className="text-muted small">
                                  {d.email}
                                </div>
                              </td>
                              <td
                                className="align-middle fw-bold"
                                style={{ color: "#007d6f" }}
                              >
                                ₹{fmt(d.amount)}
                              </td>
                              <td className="align-middle">
                                <Badge bg={STATUS_BADGE[d.paymentStatus]}>
                                  {d.paymentStatus}
                                </Badge>
                              </td>
                              <td className="align-middle text-muted small">
                                {fmtDate(d.createdAt)}
                              </td>
                              <td className="align-middle">
                                <div className="d-flex gap-1">
                                  <Button
                                    size="sm"
                                    variant="outline-secondary"
                                    className="py-1 px-2"
                                    onClick={() => {
                                      setSelected(d);
                                      setShowView(true);
                                    }}
                                    title="View"
                                  >
                                    <FiEye size={13} />
                                  </Button>
                                  {!isDeleted && (
                                    <>
                                      <Button
                                        size="sm"
                                        variant="outline-warning"
                                        className="py-1 px-2"
                                        onClick={() => setSlipData(d)}
                                        title="Receipt"
                                      >
                                        <FiDownload size={13} />
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="outline-danger"
                                        className="py-1 px-2"
                                        onClick={() => handleArchive(d)}
                                        title="Archive"
                                      >
                                        <FiArchive size={13} />
                                      </Button>
                                    </>
                                  )}
                                  {isDeleted && (
                                    <Button
                                      size="sm"
                                      variant="outline-success"
                                      className="py-1 px-2"
                                      onClick={() => handleRestore(d)}
                                      title="Restore"
                                    >
                                      <FiRotateCcw size={13} />
                                    </Button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </Table>
                    {totalPages > 1 && (
                      <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2 px-2 pb-2">
                        <small className="text-muted">
                          Showing {(page - 1) * limit + 1}–
                          {Math.min(page * limit, total)} of {total}
                        </small>
                        <Pagination className="mb-0">
                          <Pagination.Prev
                            disabled={page === 1}
                            onClick={() => goTo(page - 1)}
                          />
                          {getPageRange(page, totalPages).map((p, i) =>
                            p === null ? (
                              <Pagination.Ellipsis key={`e-${i}`} disabled />
                            ) : (
                              <Pagination.Item
                                key={p}
                                active={p === page}
                                onClick={() => goTo(p)}
                              >
                                {p}
                              </Pagination.Item>
                            ),
                          )}
                          <Pagination.Next
                            disabled={page === totalPages}
                            onClick={() => goTo(page + 1)}
                          />
                        </Pagination>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </Tab.Pane>
        </Tab.Content>
      </Tab.Container>

      {/* View Modal */}
      <Modal
        show={showView}
        onHide={() => setShowView(false)}
        size="md"
        centered
        className="admin-modal"
      >
        <Modal.Header closeButton>
          <Modal.Title>Donation Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selected && (
            <table
              className="table table-sm table-borderless mb-0"
              style={{ fontSize: "0.88rem" }}
            >
              <tbody>
                {[
                  [
                    "Receipt No.",
                    <code key="r">{selected.receiptNumber}</code>,
                  ],
                  ["Donor", selected.donorName],
                  ["Email", selected.email],
                  ["Mobile", selected.mobile],
                  ["PAN", selected.panNumber || "—"],
                  [
                    "Address",
                    `${selected.address}, ${selected.city}, ${selected.state} - ${selected.pincode}`,
                  ],
                  [
                    "Amount",
                    <strong key="a" style={{ color: "#007d6f" }}>
                      ₹{fmt(selected.amount)}
                    </strong>,
                  ],
                  [
                    "Status",
                    <Badge key="s" bg={STATUS_BADGE[selected.paymentStatus]}>
                      {selected.paymentStatus}
                    </Badge>,
                  ],
                  ["Date", fmtDate(selected.createdAt)],
                ].map(([k, v], i) => (
                  <tr key={i}>
                    <td className="text-muted" style={{ width: "38%" }}>
                      {k}
                    </td>
                    <td className="fw-semibold">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={() => setShowView(false)}
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Slip Modal */}
      <Modal
        show={!!slipData}
        onHide={() => setSlipData(null)}
        size="lg"
        centered
      >
        <Modal.Body className="p-3">
          {slipData && (
            <DonationSlip
              donation={slipData}
            />
          )}
        </Modal.Body>
      </Modal>

      <style>{`.spin{animation:spin .8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </>
  );
}
