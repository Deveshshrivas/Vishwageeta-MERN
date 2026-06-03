import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { Container, Table, Badge, Pagination, Form, InputGroup, Spinner, Modal } from "react-bootstrap";
import { FiSearch, FiX, FiBookOpen, FiExternalLink, FiUnlock, FiLock } from "react-icons/fi";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { getFileUrl } from "../utils/api";
import { getPageRange } from "../utils/pagination";
import { fetchBooks } from "../features/books/books.slice";
import "./Books.scss";

export default function Books() {
  const { t } = useTranslation("books");
  const dispatch = useDispatch();
  const { items, total, status } = useSelector((s) => s.books);

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get("page")) || 1);
  const limit = parseInt(searchParams.get("limit")) || 20;
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";

  const loading = status === "loading";
  const totalPages = Math.ceil(total / limit);

  const [coverModal, setCoverModal] = useState(null); // { src, title }

  const { register: regSearch, handleSubmit: handleSearch, reset: resetSearch, watch } =
    useForm({ defaultValues: { search } });

  const setParams = (updates) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(updates).forEach(([k, v]) => {
        if (!v) next.delete(k); else next.set(k, String(v));
      });
      return next;
    });
  };

  useEffect(() => {
    dispatch(fetchBooks({ page, limit, search, category }));
  }, [page, limit, search, category, dispatch]);

  const onSearch = ({ search: q }) => setParams({ search: q.trim(), page: 1 });
  const clearSearch = () => { resetSearch({ search: "" }); setParams({ search: null, page: 1 }); };
  const goTo = (p) => { if (p >= 1 && p <= totalPages) { setParams({ page: p }); window.scrollTo(0, 0); } };

  // Unique categories from loaded items for filter
  const categories = [...new Set(items.map((b) => b.category).filter(Boolean))];

  const searchValue = watch("search");

  return (
    <>
      {/* Hero */}
      <div className="bk-hero">
        <div className="bk-hero-overlay" />
        <Container className="bk-hero-content">
          <h1 className="bk-hero-title">{t("heroTitle")}</h1>
          <p className="bk-hero-subtitle">{t("heroSubtitle")}</p>
        </Container>
      </div>

      <section className="books-section">
        <Container>
          {/* Filters */}
          <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between mb-4">
            <div className="d-flex gap-2 flex-wrap align-items-center">
              <Form onSubmit={handleSearch(onSearch)} className="d-flex gap-1">
                <InputGroup style={{ width: 260 }}>
                  <InputGroup.Text><FiSearch size={14} /></InputGroup.Text>
                  <Form.Control size="sm" placeholder={t("filters.searchPlaceholder")} {...regSearch("search")} />
                </InputGroup>
                {searchValue && (
                  <button type="button" className="btn btn-sm btn-outline-secondary" onClick={clearSearch}>
                    <FiX size={13} />
                  </button>
                )}
              </Form>

              <Form.Select size="sm" style={{ width: 180 }} value={category}
                onChange={(e) => setParams({ category: e.target.value, page: 1 })}>
                <option value="">{t("filters.allCategories")}</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </Form.Select>

              
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="text-center py-5"><Spinner animation="border" variant="warning" /></div>
          ) : items.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <FiBookOpen size={48} className="mb-3 d-block mx-auto" />
              <p>{t("noBooks")}</p>
            </div>
          ) : (
            <>
              <div className="bk-table-wrap">
                <Table hover responsive className="bk-table mb-0">
                  <thead>
                    <tr>
                      <th style={{ width: 40 }}>#</th>
                      <th style={{ width: 56 }}>Cover</th>
                      <th>Book Details</th>
                      <th style={{ width: 120 }}>Category</th>
                      <th style={{ width: 150 }}>Access</th>
                      <th style={{ width: 100 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((book, i) => (
                      <tr key={book.id}>
                        <td className="text-muted align-middle">{(page - 1) * limit + i + 1}</td>
                        <td className="align-middle">
                          {book.coverImage ? (
                            <img src={getFileUrl(book.coverImage)} alt={book.title}
                              className="bk-table-cover bk-table-cover--clickable"
                              onClick={() => setCoverModal({ src: getFileUrl(book.coverImage), title: book.title })}
                              title="Click to view cover"
                            />
                          ) : (
                            <div className="bk-table-cover-placeholder">
                              <FiBookOpen size={16} />
                            </div>
                          )}
                        </td>
                        <td className="align-middle">
                          <div className="bk-table-title">{book.title}</div>
                          <div className="bk-table-author">by {book.author}</div>
                          {book.description && (
                            <div className="bk-table-desc">{book.description}</div>
                          )}
                        </td>
                        <td className="align-middle">
                          <Badge className="bk-cat-badge">{book.category}</Badge>
                        </td>
                        <td className="align-middle">
                          {book.isFree ? (
                            <span className="bk-access bk-access--free"><FiUnlock size={11} /> Free</span>
                          ) : (
                            <span className="bk-access bk-access--members"><FiLock size={11} /> Members Only</span>
                          )}
                        </td>
                        <td className="align-middle">
                          <a
                            href={`/books/${book.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bk-read-btn"
                          >
                            <FiExternalLink size={13} /> Read
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>

              {totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2">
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
        </Container>
      </section>

      {/* Cover preview modal */}
      <Modal show={!!coverModal} onHide={() => setCoverModal(null)} centered size="sm">
        <Modal.Header closeButton>
          <Modal.Title style={{ fontSize: "0.95rem" }}>{coverModal?.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-0 text-center">
          {coverModal && (
            <img src={coverModal.src} alt={coverModal.title}
              style={{ width: "100%", maxHeight: "80vh", objectFit: "contain" }} />
          )}
        </Modal.Body>
      </Modal>
    </>
  );
}
