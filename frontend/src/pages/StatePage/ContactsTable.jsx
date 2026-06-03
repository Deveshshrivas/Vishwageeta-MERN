import { useState, useMemo } from 'react';
import { Badge, Table, Form, Pagination } from 'react-bootstrap';
import { FaUsers, FaSearch } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { getPageRange } from '../../utils/pagination';
import { designationColors } from './statePageUtils';

const PAGE_SIZE = 10;

function SectionHeading({ icon, text }) {
    return (
        <div className="sp-section-heading">
            <span className="sp-section-heading__icon">{icon}</span>
            <h5 className="sp-section-heading__text">{text}</h5>
        </div>
    );
}

function EmptyState({ icon, text }) {
    return (
        <div className="sp-empty">
            <span className="sp-empty__icon">{icon}</span>
            <p className="sp-empty__text">{text}</p>
        </div>
    );
}

export default function ContactsTable({ contacts }) {
    const { t } = useTranslation('statePage');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);

    const filtered = useMemo(() => {
        const q = search.toLowerCase();
        return q
            ? contacts.filter(m =>
                m.contactPerson.toLowerCase().includes(q) ||
                m.centre.toLowerCase().includes(q) ||
                (m.mobile || '').includes(q)
            )
            : contacts;
    }, [contacts, search]);

    const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
    const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const handleSearch = (v) => { setSearch(v); setPage(1); };
    const goTo = (p) => { if (p < 1 || p > totalPages) return; setPage(p); };

    return (
        <div className="sp-block">
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
                <SectionHeading icon={<FaUsers />} text={t('teamContacts')} />
                {contacts.length > 0 && (
                    <div className="search-box" style={{ maxWidth: 260 }}>
                        <FaSearch className="search-icon" />
                        <Form.Control
                            size="sm"
                            placeholder="Search contacts…"
                            value={search}
                            onChange={(e) => handleSearch(e.target.value)}
                        />
                    </div>
                )}
            </div>

            {filtered.length === 0 ? (
                <EmptyState icon={<FaUsers />} text={search ? 'No contacts match your search.' : t('noContacts')} />
            ) : (
                <>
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
                                {paginated.map((member, idx) => (
                                    <tr key={member.id || idx}>
                                        <td className="sl-col">{(page - 1) * PAGE_SIZE + idx + 1}</td>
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
                            <small className="text-muted">
                                Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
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
    );
}
