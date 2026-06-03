import { useSearchParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Container, Spinner } from 'react-bootstrap';
import {
    FaChevronRight, FaBookOpen, FaSchool,
    FaGlobe, FaHandHoldingHeart, FaOm,
} from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { fetchGeoRegions } from '../../features/events/events.slice';
import { fetchTeamApi } from '../../features/team/team.service';
import { fetchEventsApi } from '../../features/events/events.service';
import { getRegionBySlug, getStateBySlug } from '../../constants/geoData';
import ContactsTable from './ContactsTable';
import StateEvents from './StateEvents';
import '../Team.scss';
import '../Events.scss';
import './StatePage.scss';

export default function StatePage() {
    const [searchParams] = useSearchParams();
    const regionSlug = searchParams.get('region') || '';
    const stateSlug = searchParams.get('state') || '';
    const { t: tn } = useTranslation('navbar');
    const { t } = useTranslation('statePage');
    const dispatch = useDispatch();
    const { geoRegions } = useSelector((s) => s.events);

    const regionData = getRegionBySlug(regionSlug);
    const stateData = getStateBySlug(regionSlug, stateSlug);

    const stateName = stateData ? tn(`stateNames.${stateSlug}`, { defaultValue: stateData.name }) : stateSlug;
    const regionName = regionData ? tn(`regionNames.${regionSlug}`, { defaultValue: regionData.name }) : regionSlug;

    const [contacts, setContacts] = useState([]);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (geoRegions.length === 0) dispatch(fetchGeoRegions());
    }, [dispatch, geoRegions.length]);

    useEffect(() => {
        if (!stateData) return;

        const geoRegion = geoRegions.find(r => r.slug === regionSlug);
        const geoState = geoRegion?.states?.find(s => s.slug === stateSlug);

        setLoading(true);
        Promise.all([
            geoState?.id
                ? fetchTeamApi({ state_id: geoState.id, limit: 100 })
                : Promise.resolve({ items: [] }),
            geoState?.id
                ? fetchEventsApi({ state_id: geoState.id, limit: 100 })
                : Promise.resolve({ items: [] }),
        ]).then(([tRes, eRes]) => {
            setContacts(tRes.items || []);
            setEvents(eRes.items || []);
        }).catch(() => { }).finally(() => setLoading(false));
    }, [stateSlug, regionSlug, geoRegions]);

    if (!stateData) {
        return (
            <Container className="sp-not-found">
                <h3>{t('notFound')}</h3>
                <Link to="/">{t('backHome')}</Link>
            </Container>
        );
    }

    return (
        <>
            <div className="page-hero">
                <Container>
                    <h1 className="page-hero__title">{stateName}</h1>
                    <p className="page-hero__subtitle">{regionName} · {t('subtitle')}</p>
                </Container>
            </div>

            <div className="sp-breadcrumb">
                <Container>
                    <div className="sp-breadcrumb__inner">
                        <Link to="/" className="sp-breadcrumb__link">{t('breadcrumbHome')}</Link>
                        <FaChevronRight size={9} className="sp-breadcrumb__sep" />
                        <span className="sp-breadcrumb__link">{regionName}</span>
                        <FaChevronRight size={9} className="sp-breadcrumb__sep" />
                        <span className="sp-breadcrumb__current">{stateName}</span>
                    </div>
                </Container>
            </div>

            <section className="sp-hero-section">
                <div className="sp-map-wrap">
                    <iframe
                        title="State Map"
                        src={`https://maps.google.com/maps?q=${encodeURIComponent(stateData.name + ', India')}&z=6&output=embed`}
                        width="100%" height="100%" className="sp-map-iframe"
                        allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                    />
                </div>
                <div className="sp-info-panel">
                    <span className="sp-info-panel__badge"><FaOm /> विश्वगीताप्रतिष्ठानम्</span>
                    <h2 className="sp-info-panel__title">{t('infoTitle')}</h2>
                    <p className="sp-info-panel__desc">{t('infoDesc')}</p>
                    <div className="sp-info-panel__chips">
                        {[
                            { icon: <FaBookOpen />, key: 'gitaEducation' },
                            { icon: <FaSchool />, key: 'stateCentres' },
                            { icon: <FaGlobe />, key: 'onlineClasses' },
                        ].map(item => (
                            <div key={item.key} className="sp-info-chip">
                                <span className="sp-info-chip__icon">{item.icon}</span>
                                {t(`chips.${item.key}`)}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="sp-content">
                <Container>
                    {loading ? (
                        <div className="text-center py-5"><Spinner animation="border" className="sp-spinner" /></div>
                    ) : (
                        <>
                            <ContactsTable contacts={contacts} />
                            <StateEvents events={events} stateName={stateName} />
                        </>
                    )}
                </Container>
            </section>
        </>
    );
}
