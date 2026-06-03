import { Container, Row, Col, Form, Pagination, Table } from "react-bootstrap";
import { FaOm, FaGlobe, FaFilePdf, FaDownload, FaSearch } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchWorkPlanItems } from "../features/workPlans/workPlans.slice";
import { getPageRange } from "../utils/pagination";
import "./About.scss";

function FileIcon() {
  return <FaFilePdf style={{ color: "#e53935" }} />;
}

function About() {
  const { t } = useTranslation('about');
  const dispatch = useDispatch();
  const { items: workPlans } = useSelector((s) => s.workPlans);

  const [wpSearch, setWpSearch] = useState('');
  const [wpPage, setWpPage] = useState(1);
  const WP_PAGE_SIZE = 5;

  const filteredPlans = useMemo(() => {
    const q = wpSearch.toLowerCase();
    return q
      ? workPlans.filter(p => p.title.toLowerCase().includes(q) || p.year.includes(q))
      : workPlans;
  }, [workPlans, wpSearch]);

  const wpTotalPages = Math.ceil(filteredPlans.length / WP_PAGE_SIZE);
  const paginatedPlans = filteredPlans.slice((wpPage - 1) * WP_PAGE_SIZE, wpPage * WP_PAGE_SIZE);

  const handleWpSearch = (v) => { setWpSearch(v); setWpPage(1); };

  const objectives = Array.from({ length: 16 }, (_, i) => t(`objectives.items.${i}`));

  useEffect(() => {
    dispatch(fetchWorkPlanItems({ limit: 200 }));
  }, [dispatch]);

  const orgLevels = [
    t('organisation.levels.central'),
    t('organisation.levels.province'),
    t('organisation.levels.district'),
    t('organisation.levels.tehsil'),
    t('organisation.levels.town'),
    t('organisation.levels.village'),
  ];

  return (
    <>
      <div className="page-hero">
        <Container>
          <h1 className="page-hero__title">{t('heroTitle')}</h1>
          <p className="page-hero__subtitle">{t('heroSubtitle')}</p>
        </Container>
      </div>

      <div>
        {/* Intro */}
        <section className="about-section about-intro-section">
          <Container>
            <div className="about-shloka">
              "कर्मन्येवाधिकारस्ते मा फलेशु कदचना"
            </div>
            <Row className="align-items-center g-5">
              <Col lg={12}>
                <div className="about-section-label">{t('intro.label')}</div>
                <h2 className="about-section-title">{t('intro.title')}</h2>
                <p className="about-body-text">{t('intro.para1')}</p>
                <p className="about-body-text">{t('intro.para2')}</p>
              </Col>
            </Row>
          </Container>
        </section>

        {/* Founding */}
        <section className="about-section about-founding-section">
          <Container>
            <div className="about-section-label">{t('founding.label')}</div>
            <h2 className="about-section-title">{t('founding.title')}</h2>
            <div className="about-founding-card">
              <p className="about-body-text">{t('founding.para1')}</p>
              <div className="about-highlight-box">
                <span className="highlight-icon"><FaOm /></span>
                <div>{t('founding.highlight')}</div>
              </div>
              <p className="about-body-text mt-3">{t('founding.para2')}</p>
            </div>
          </Container>
        </section>

        {/* Organisation */}
        <section className="about-section">
          <Container>
            <div className="about-section-label">{t('organisation.label')}</div>
            <h2 className="about-section-title">{t('organisation.title')}</h2>
            <p className="about-body-text">{t('organisation.para1')}</p>
            <div className="about-org-levels">
              {orgLevels.map((level) => (
                <div key={level} className="org-level-chip">
                  <FaGlobe size={12} /> {level}
                </div>
              ))}
            </div>
            <p className="about-body-text mt-3">{t('organisation.para2')}</p>
          </Container>
        </section>

        {/* Objectives */}
        <section className="about-section about-objectives-section">
          <Container>
            <div className="about-section-label">{t('objectives.label')}</div>
            <h2 className="about-section-title">{t('objectives.title')}</h2>
            <ol className="about-objectives-list">
              {objectives.map((text, i) => (
                <li key={i} className="about-objectives-list__item">{text}</li>
              ))}
            </ol>
          </Container>
        </section>

        {/* Work Plan */}
        <section className="about-section about-workplan-section">
          <Container>
            <div className="about-section-label">{t('workPlan.label')}</div>
            <h2 className="about-section-title">{t('workPlan.title')}</h2>
            <p className="about-body-text">{t('workPlan.description')}</p>
            {workPlans.length === 0 ? (
              <p className="text-muted" style={{ fontSize: "0.9rem" }}>{t('workPlan.noPlans')}</p>
            ) : (
              <>
                {/* Search */}
                <div className="workplan-search-wrap d-flex align-items-center gap-2" style={{ maxWidth: 320 }}>
                  <FaSearch className="workplan-search-icon" />
                  <Form.Control
                    size="sm"
                    placeholder="Search by title or year…"
                    value={wpSearch}
                    onChange={(e) => handleWpSearch(e.target.value)}
                    className="workplan-search-input"
                  />
                </div>

                {filteredPlans.length === 0 ? (
                  <p className="text-muted" style={{ fontSize: "0.9rem" }}>No plans match your search.</p>
                ) : (
                  <>
                    <div className="workplan-table-wrap">
                      <Table responsive bordered hover className="workplan-table">
                        <thead>
                          <tr>
                            <th style={{ width: 48 }}>#</th>
                            <th>Year</th>
                            <th>Title</th>
                            <th>Description</th>
                            <th style={{ width: 60 }} className="text-center">File</th>
                            <th style={{ width: 120 }}>Download</th>
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedPlans.map((plan, i) => (
                            <tr key={plan.id}>
                              <td className="workplan-table__num text-muted">{(wpPage - 1) * WP_PAGE_SIZE + i + 1}</td>
                              <td><span className="workplan-table__year">{plan.year}</span></td>
                              <td className="workplan-table__title">{plan.title}</td>
                              <td className="workplan-table__desc">{plan.description || '—'}</td>
                              <td className="text-center align-middle fs-5"><FileIcon /></td>
                              <td className="align-middle">
                                {plan.filePath ? (
                                  <a href={`/api/work-plans/${plan.id}/download`} className="workplan-table__btn" title="Download">
                                    <FaDownload size={12} /> Download
                                  </a>
                                ) : (
                                  <span className="workplan-table__na">—</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>

                    {wpTotalPages > 1 && (
                      <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2">
                        <small className="text-muted">
                          Showing {(wpPage - 1) * WP_PAGE_SIZE + 1}–{Math.min(wpPage * WP_PAGE_SIZE, filteredPlans.length)} of {filteredPlans.length}
                        </small>
                        <Pagination className="mb-0">
                          <Pagination.Prev disabled={wpPage === 1} onClick={() => setWpPage(p => p - 1)} />
                          {getPageRange(wpPage, wpTotalPages).map((p, i) =>
                            p === null
                              ? <Pagination.Ellipsis key={`e-${i}`} disabled />
                              : <Pagination.Item key={p} active={p === wpPage} onClick={() => setWpPage(p)}>{p}</Pagination.Item>
                          )}
                          <Pagination.Next disabled={wpPage === wpTotalPages} onClick={() => setWpPage(p => p + 1)} />
                        </Pagination>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </Container>
        </section>

        {/* Training section removed */}
      </div>
    </>
  );
}

export default About;
