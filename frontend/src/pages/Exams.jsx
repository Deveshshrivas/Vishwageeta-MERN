import { useState, useEffect } from "react";
import { Container, Table, Badge, Pagination, Form, InputGroup, Spinner } from "react-bootstrap";
import { Helmet } from "react-helmet-async";
import { FiSearch, FiX, FiExternalLink, FiBookOpen } from "react-icons/fi";
import { useForm } from "react-hook-form";
import { useSearchParams } from "react-router-dom";
import { getPageRange } from "../utils/pagination";
import API from "../utils/api";
import "./Exams.scss";

const PAGE_SIZE = 20;

export default function Exams() {
  const [exams, setExams] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get("page")) || 1);
  const search = searchParams.get("search") || "";
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const { register: regSearch, handleSubmit: handleSearch, reset: resetSearch, watch } =
    useForm({ defaultValues: { search } });

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: PAGE_SIZE });
    if (search.trim()) params.set("search", search.trim());
    API.get(`/google-form-exams?${params}`)
      .then((res) => {
        setExams(res.data.exams);
        setTotal(res.data.total || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, search]);

  const setParams = (updates) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(updates).forEach(([k, v]) => {
        if (!v) next.delete(k);
        else next.set(k, String(v));
      });
      return next;
    });
  };

  const onSearch = ({ search: q }) => {
    setParams({ search: q.trim() || null, page: 1 });
  };

  const clearSearch = () => {
    resetSearch({ search: "" });
    setParams({ search: null, page: 1 });
  };

  const goTo = (p) => {
    if (p < 1 || p > totalPages) return;
    setParams({ page: p });
    window.scrollTo(0, 0);
  };

  const searchValue = watch("search");

  return (
    <>
      <Helmet>
        <title>Exams | VishwaGeeta</title>
      </Helmet>

      {/* Hero */}
      <div className="exams-hero">
        <div className="exams-hero-overlay" />
        <Container className="exams-hero-content">
          <h1 className="exams-hero-title">Exams</h1>
          <p className="exams-hero-subtitle">
            Browse our available exams. Click "Apply" to open the Google Form in a new tab.
          </p>
        </Container>
      </div>

      <section className="exams-section">
        <Container>
          {/* Filters */}
          <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between mb-4">
            <div className="d-flex gap-2 flex-wrap align-items-center">
              <Form onSubmit={handleSearch(onSearch)} className="d-flex gap-1">
                <InputGroup style={{ width: 260 }}>
                  <InputGroup.Text><FiSearch size={14} /></InputGroup.Text>
                  <Form.Control size="sm" placeholder="Search by title..." {...regSearch("search")} />
                </InputGroup>
                {searchValue && (
                  <button type="button" className="btn btn-sm btn-outline-secondary" onClick={clearSearch}>
                    <FiX size={13} />
                  </button>
                )}
              </Form>
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="text-center py-5"><Spinner animation="border" variant="warning" /></div>
          ) : exams.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <FiBookOpen size={48} className="mb-3 d-block mx-auto" />
              <p>No exams available at the moment.</p>
            </div>
          ) : (
            <div className="exams-table-wrap">
              <Table hover responsive className="exams-table mb-0">
                <thead>
                  <tr>
                    <th style={{ width: 40 }}>#</th>
                    <th>Title</th>
                    <th>Description</th>
                    <th style={{ width: 120 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {exams.map((exam, i) => (
                    <tr key={exam.id}>
                      <td className="text-muted align-middle">{(page - 1) * PAGE_SIZE + i + 1}</td>
                      <td className="fw-semibold align-middle">{exam.title}</td>
                      <td className="align-middle text-muted">
                        {exam.description || "No description provided."}
                      </td>
                      <td className="align-middle">
                        <a
                          href={exam.google_form_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="exams-start-btn"
                        >
                          <FiExternalLink size={13} /> Apply
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              {totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2 px-3 pb-3">
                  <small className="text-muted">
                    Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}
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
            </div>
          )}
        </Container>
      </section>
    </>
  );
}