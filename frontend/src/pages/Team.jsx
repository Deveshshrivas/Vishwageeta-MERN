import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { Container, Form, Row, Col, Table, Badge, Pagination } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { fetchTeamItems } from '../features/team/team.slice';
import { fetchGeoRegions } from '../features/events/events.slice';
import { getPageRange } from '../utils/pagination';
import './Team.scss';

const LIMIT = 20;

const designationColors = {
  'State Coordinator': 'warning',
  'Regional Head': 'danger',
  'Centre Coordinator': 'success',
};

function Team() {
  const { t } = useTranslation('team');
  const dispatch = useDispatch();
  const { items, total, status } = useSelector((s) => s.team);
  const { geoRegions } = useSelector((s) => s.events);

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get('page')) || 1);
  const search = searchParams.get('search') || '';
  const regionSlug = searchParams.get('region') || '';
  const stateSlug = searchParams.get('state') || '';

  const loading = status === 'loading';
  const totalPages = Math.ceil(total / LIMIT);

  const selectedRegion = useMemo(
    () => geoRegions.find((r) => r.slug === regionSlug),
    [geoRegions, regionSlug]
  );
  const stateOptions = selectedRegion?.states || [];
  const selectedState = useMemo(
    () => stateOptions.find((s) => s.slug === stateSlug),
    [stateOptions, stateSlug]
  );

  const setParams = (updates) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(updates).forEach(([k, v]) => {
        if (v === '' || v === null || v === undefined) next.delete(k);
        else next.set(k, String(v));
      });
      return next;
    });
  };

  useEffect(() => { if (geoRegions.length === 0) dispatch(fetchGeoRegions()); }, [dispatch, geoRegions.length]);

  useEffect(() => {
    dispatch(fetchTeamItems({ page, limit: LIMIT, search, state_id: selectedState?.id || undefined }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [dispatch, page, search, selectedState?.id]);

  const goTo = (p) => { if (p < 1 || p > totalPages) return; setParams({ page: p }); };

  return (
    <>
      <div className="page-hero">
        <Container>
          <h1 className="page-hero__title">{t('heroTitle')}</h1>
          <p className="page-hero__subtitle">{t('heroSubtitle')}</p>
        </Container>
      </div>

      <section style={{ padding: '50px 0', backgroundColor: '#FFF8F0' }}>
        <Container>
          <div className="team-filters">
            <Row className="g-3 align-items-end">
              <Col md={4}>
                <Form.Label className="filter-label">{t('filters.searchLabel')}</Form.Label>
                <Form.Control
                  type="text"
                  placeholder={t('filters.searchPlaceholder')}
                  value={search}
                  onChange={(e) => setParams({ search: e.target.value, page: 1 })}
                  className="filter-input"
                />
              </Col>
              <Col md={3}>
                <Form.Label className="filter-label">Region</Form.Label>
                <Form.Select
                  value={regionSlug}
                  onChange={(e) => setParams({ region: e.target.value, state: null, page: 1 })}
                  className="filter-input"
                >
                  <option value="">{t('filters.allRegions')}</option>
                  {geoRegions.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}
                </Form.Select>
              </Col>
              <Col md={3}>
                <Form.Label className="filter-label">{t('filters.stateLabel')}</Form.Label>
                <Form.Select
                  value={stateSlug}
                  onChange={(e) => setParams({ state: e.target.value, page: 1 })}
                  disabled={!regionSlug}
                  className="filter-input"
                >
                  <option value="">{t('filters.allStates')}</option>
                  {stateOptions.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
                </Form.Select>
              </Col>
              <Col md={2} className="text-end">
                <span className="result-count">{t('filters.found', { count: total })}</span>
              </Col>
            </Row>
          </div>

          <div className="team-table-wrapper">
            <Table responsive bordered hover className="team-table">
              <thead>
                <tr>
                  <th>{t('table.sl')}</th>
                  <th>{t('table.state')}</th>
                  <th>{t('table.centre')}</th>
                  <th>{t('table.contactPerson')}</th>
                  <th>{t('table.designation')}</th>
                  <th>{t('table.mobile')}</th>
                  <th>{t('table.address')}</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="text-center py-4 text-muted">{t('table.loading')}</td></tr>
                ) : items.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-4 text-muted">{t('table.noRecords')}</td></tr>
                ) : items.map((member, idx) => (
                  <tr key={member.id}>
                    <td className="sl-col">{(page - 1) * LIMIT + idx + 1}</td>
                    <td><span className="state-tag">{member.geoState?.name || '—'}</span></td>
                    <td className="fw-500">{member.centre}</td>
                    <td className="fw-600">{member.contactPerson}</td>
                    <td>
                      <Badge bg={designationColors[member.designation] || 'secondary'} className="desig-badge">
                        {member.designation}
                      </Badge>
                    </td>
                    <td><a href={`tel:${member.mobile}`} className="mobile-link">{member.mobile}</a></td>
                    <td className="address-col">{member.address}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>

          {totalPages > 1 && (
            <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2">
              <span className="page-info">
                {t('pagination.showing', { from: (page - 1) * LIMIT + 1, to: Math.min(page * LIMIT, total), total })}
              </span>
              <Pagination className="mb-0 team-pagination">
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
        </Container>
      </section>
    </>
  );
}

export default Team;
