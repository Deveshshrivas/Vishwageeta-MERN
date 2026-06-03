import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Navbar as BSNavbar, Nav, Container } from 'react-bootstrap';
import { useState, useEffect, useRef, useCallback } from 'react';
import { FaChevronDown, FaChevronRight } from 'react-icons/fa';
import { MdPhone, MdEmail } from 'react-icons/md';
import { FiUser, FiShield, FiLogIn, FiLogOut, FiMenu, FiX } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useAuth } from '../hooks/useAuth';
import LanguageSelector from './LanguageSelector';
import SocialLinks from './SocialLinks';
import { GEO_DATA } from '../constants/geoData';
import { SITE_DEFAULTS } from '../constants/siteDefaults';
import './Navbar.scss';

// Detects if the device is touch-only (no fine pointer)
const isTouchDevice = () => window.matchMedia('(hover: none)').matches;

// Generic controlled dropdown — hover on desktop, click on mobile
function NavDropdownMenu({ label, children, id, matchPaths = [], btnClass = "" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const closeTimer = useRef(null);
  const { pathname } = useLocation();
  const isParentActive = matchPaths.some(p => pathname.startsWith(p));

  const openMenu = () => { clearTimeout(closeTimer.current); setOpen(true); };
  const scheduleClose = () => { closeTimer.current = setTimeout(() => setOpen(false), 120); };

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const hoverProps = isTouchDevice()
    ? {}
    : { onMouseEnter: openMenu, onMouseLeave: scheduleClose };

  const handleTriggerClick = () => setOpen(prev => !prev);

  return (
    <div
      className="nav-dropdown-wrapper"
      ref={ref}
      {...hoverProps}
    >
      <button
        className={`${btnClass || "dropdown-trigger"}${open ? ' open' : ''}${isParentActive ? ' active' : ''}`}
        onClick={handleTriggerClick}
        aria-expanded={open}
        aria-haspopup="true"
        id={id}
      >
        {label}
        <FaChevronDown size={11} className="chevron" />
      </button>
      <div className={`dropdown-menu-custom${open ? ' open' : ''}`} role="menu">
        {children}
      </div>
    </div>
  );
}

// Regions menu — driven by GEO_DATA constant, no API calls
function RegionsMenu() {
  const { t } = useTranslation('navbar');
  const [open, setOpen] = useState(false);
  const [openRegion, setOpenRegion] = useState(null);
  const ref = useRef(null);
  const closeTimer = useRef(null);

  const openMenu = () => { clearTimeout(closeTimer.current); setOpen(true); };
  const scheduleClose = () => { closeTimer.current = setTimeout(() => { setOpen(false); setOpenRegion(null); }, 120); };

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) { setOpen(false); setOpenRegion(null); }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const touch = isTouchDevice();
  const hoverProps = touch ? {} : { onMouseEnter: openMenu, onMouseLeave: scheduleClose };
  const handleRegionHover = useCallback((slug) => { if (!touch) setOpenRegion(slug); }, [touch]);
  const handleRegionLeave = useCallback(() => { if (!touch) setOpenRegion(null); }, [touch]);
  const handleRegionClick = useCallback((slug) => { setOpenRegion(prev => (prev === slug ? null : slug)); }, []);

  return (
    <div className="nav-dropdown-wrapper regions-menu" ref={ref} {...hoverProps}>
      <button className={`dropdown-trigger${open ? ' open' : ''}`} onClick={() => setOpen(prev => !prev)} aria-expanded={open} aria-haspopup="true">
        {t('regions')}
        <FaChevronDown size={11} className="chevron" />
      </button>
      <div className={`regions-dropdown${open ? ' open' : ''}`}>
        {GEO_DATA.map(region => (
          <div key={region.slug} className="region-item"
            onMouseEnter={() => handleRegionHover(region.slug)}
            onMouseLeave={handleRegionLeave}
          >
            <div
              className={`region-header${openRegion === region.slug ? ' open' : ''}`}
              onClick={() => handleRegionClick(region.slug)}
              role="button" tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && handleRegionClick(region.slug)}
            >
              {t(`regionNames.${region.slug}`, { defaultValue: region.name })}
              <FaChevronRight size={10} className="chevron-region" />
            </div>
            <div className={`states-submenu${openRegion === region.slug ? ' open' : ''}`}>
              {region.states.map(state => (
                <Link
                  key={state.slug}
                  to={`/statepage?region=${region.slug}&state=${state.slug}`}
                  onClick={() => { setOpen(false); setOpenRegion(null); }}
                >
                  {t(`stateNames.${state.slug}`, { defaultValue: state.name })}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Navbar() {
  const { t } = useTranslation('navbar');
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [navExpanded, setNavExpanded] = useState(false);
  const settings = useSelector((s) => s.siteSettings.data);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isUser = user?.role === 'user';
  const isAdmin = user?.role === 'admin';

  return (
    <>
      {/* ── Top Bar ── */}
      <div className="topbar">
        <Container>
          <div className="topbar-inner">
            <div className="topbar-contact">
              {(settings?.contactPhone || SITE_DEFAULTS.contactPhone) && (
                <a href={`tel:${settings?.contactPhone || SITE_DEFAULTS.contactPhone}`}><MdPhone size={15} /> {settings?.contactPhone || SITE_DEFAULTS.contactPhone}</a>
              )}
              {(settings?.contactEmail || SITE_DEFAULTS.contactEmail) && (
                <a href={`mailto:${settings?.contactEmail || SITE_DEFAULTS.contactEmail}`}><MdEmail size={15} /> {settings?.contactEmail || SITE_DEFAULTS.contactEmail}</a>
              )}
            </div>

            <div className="topbar-right">
              <div className="social-icons">
                <SocialLinks size={12} />
              </div>

              <div className="topbar-divider" />
              <LanguageSelector />
              <div className="topbar-divider" />

              {isUser ? (
                <>
                  <Link to="/portal/dashboard" className="auth-link">
                    <FiUser size={14} /> {user.name?.split(' ')[0] || t('myPanel')}
                  </Link>
                  <button className="logout-btn" onClick={handleLogout}>
                    <FiLogOut size={13} /> Logout
                  </button>
                </>
              ) : isAdmin ? (
                <>
                  <Link to="/admin" className="auth-link admin-link">
                    <FiShield size={14} /> Admin
                  </Link>
                  <button className="logout-btn" onClick={handleLogout}>
                    <FiLogOut size={13} /> Logout
                  </button>
                </>
              ) : (
                <Link to="/login" className="login-btn">
                  <FiLogIn size={13} /> {t('login')}
                </Link>
              )}
            </div>
          </div>
        </Container>
      </div>

      {/* ── Main Navbar ── */}
      <BSNavbar
        expand="lg"
        sticky="top"
        className="main-navbar"
        expanded={navExpanded}
        onToggle={setNavExpanded}
      >
        <Container>
          <BSNavbar.Brand as={Link} to="/">
            <img src="/images/wb_logo1.png" alt="Vishwa Geeta logo" />
          </BSNavbar.Brand>

          <BSNavbar.Toggle aria-controls="main-nav" className="custom-toggler">
            {navExpanded ? <FiX size={24} /> : <FiMenu size={24} />}
          </BSNavbar.Toggle>

          <BSNavbar.Collapse id="main-nav">
            <Nav className="mx-auto align-items-lg-center">

              <NavLink to="/" end className={({ isActive }) => `nav-link-item${isActive ? ' active' : ''}`} onClick={() => setNavExpanded(false)}>
                {t('home')}
              </NavLink>

              <NavDropdownMenu label={t('about')} id="about-dropdown" matchPaths={['/about', '/team', '/executive-committee']}>
                <NavLink to="/about" className={({ isActive }) => `dropdown-item-custom${isActive ? ' active' : ''}`} onClick={() => setNavExpanded(false)}>{t('aboutUs')}</NavLink>
                <NavLink to="/team" className={({ isActive }) => `dropdown-item-custom${isActive ? ' active' : ''}`} onClick={() => setNavExpanded(false)}>{t('ourTeam')}</NavLink>
                <NavLink to="/executive-committee" className={({ isActive }) => `dropdown-item-custom${isActive ? ' active' : ''}`} onClick={() => setNavExpanded(false)}>{t('executiveCommittee')}</NavLink>
              </NavDropdownMenu>

              <RegionsMenu />

              <NavDropdownMenu label={t('geetaEducation')} id="geeta-edu-dropdown" matchPaths={['/gita-classes', '/exams']}>
                <NavLink to="/gita-classes" className={({ isActive }) => `dropdown-item-custom${isActive ? ' active' : ''}`} onClick={() => setNavExpanded(false)}>{t('geetaClasses')}</NavLink>
                <div className="dropdown-divider-custom" />
                <NavLink to="/exams" className={({ isActive }) => `dropdown-item-custom${isActive ? ' active' : ''}`} onClick={() => setNavExpanded(false)}>Exams</NavLink>
              </NavDropdownMenu>

              <NavLink to="/books" className={({ isActive }) => `nav-link-item${isActive ? ' active' : ''}`} onClick={() => setNavExpanded(false)}>
                {t('books')}
              </NavLink>
              <NavLink to="/membership" className={({ isActive }) => `nav-link-item${isActive ? ' active' : ''}`} onClick={() => setNavExpanded(false)}>
                {t('membership')}
              </NavLink>

              <NavDropdownMenu label={t('media')} id="media-dropdown" matchPaths={['/gallery', '/videos', '/events', '/news']}>
                <NavLink to="/gallery" className={({ isActive }) => `dropdown-item-custom${isActive ? ' active' : ''}`} onClick={() => setNavExpanded(false)}>{t('gallery')}</NavLink>
                <NavLink to="/videos" className={({ isActive }) => `dropdown-item-custom${isActive ? ' active' : ''}`} onClick={() => setNavExpanded(false)}>{t('videos')}</NavLink>
                <NavLink to="/events" className={({ isActive }) => `dropdown-item-custom${isActive ? ' active' : ''}`} onClick={() => setNavExpanded(false)}>{t('events')}</NavLink>
                <NavLink to="/news" className={({ isActive }) => `dropdown-item-custom${isActive ? ' active' : ''}`} onClick={() => setNavExpanded(false)}>{t('news')}</NavLink>
              </NavDropdownMenu>
            </Nav>

            <div className="d-flex align-items-center gap-2 ms-lg-2">
              <NavLink to="/donate" className={({ isActive }) => `donate-btn${isActive ? ' active' : ''}`} onClick={() => setNavExpanded(false)}>
                {t('donateNow')}
              </NavLink>
            </div>
          </BSNavbar.Collapse>
        </Container>
      </BSNavbar>
    </>
  );
}

export default Navbar;
