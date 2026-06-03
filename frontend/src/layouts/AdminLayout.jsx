import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Navbar, Offcanvas, Dropdown } from 'react-bootstrap';
import {
  FiGrid,
  FiHome,
  FiCalendar,
  FiImage,
  FiUsers,
  FiLogOut,
  FiVideo,
  FiHeart,
  FiBookOpen,
  FiBook,
  FiRadio,
  FiStar,
  FiUserCheck,
  FiCreditCard,
  FiChevronDown,
  FiChevronRight,
  FiSettings,
  FiFileText,
  FiUser,
  FiClipboard,
} from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth';
import './AdminLayout.scss';

const SIDEBAR_WIDTH = 230;

const sidebarSections = [
  {
    id: 'main',
    label: 'Main',
    items: [{ path: '/admin', label: 'Dashboard', icon: <FiGrid /> }],
  },
  {
    id: 'content',
    label: 'Content',
    items: [
      { path: '/admin/home', label: 'Home', icon: <FiHome /> },
      { path: '/admin/events', label: 'Events', icon: <FiCalendar /> },
      { path: '/admin/gallery', label: 'Gallery', icon: <FiImage /> },
      { path: '/admin/videos', label: 'Videos', icon: <FiVideo /> },
      { path: '/admin/news', label: 'News', icon: <FiRadio /> },
      { path: '/admin/team', label: 'Our Team', icon: <FiUsers /> },
      {
        path: '/admin/executive',
        label: 'Executive Committee',
        icon: <FiStar />,
      },
      {
        path: '/admin/gita-classes',
        label: 'Geeta Education',
        icon: <FiBookOpen />,
      },
      { path: '/admin/books', label: 'Books', icon: <FiBook /> },
      { path: '/admin/work-plans', label: 'Work Plans', icon: <FiClipboard /> },
      {
        path: '/admin/site-settings',
        label: 'Site Settings',
        icon: <FiSettings />,
      },
    ],
  },
  {
    id: 'exams',
    label: 'Exams',
    items: [
      { path: '/admin/exams', label: 'All Exams', icon: <FiFileText /> },
    ],
  },
  {
    id: 'membership',
    label: 'Membership',
    items: [
      { path: '/admin/plans', label: 'Plans', icon: <FiCreditCard /> },
      { path: '/admin/members', label: 'Members', icon: <FiStar /> },
    ],
  },
  {
    id: 'finance',
    label: 'Finance',
    items: [
      { path: '/admin/donations', label: 'Donations', icon: <FiHeart /> },
      { path: '/admin/akshay-nidhi', label: 'Akshay Nidhi', icon: <FiHeart /> },
    ],
  },
  {
    id: 'system',
    label: 'System',
    items: [{ path: '/admin/users', label: 'Users', icon: <FiUserCheck /> }],
  },
];

function SidebarContent({
  location,
  openSections,
  toggle,
  onNavClick,
  onLogout,
}) {
  return (
    <div className="admin-sidebar-inner">
      {sidebarSections.map((section) => {
        const isOpen = openSections.includes(section.id);
        const hasActive = section.items.some(
          (i) => location.pathname === i.path
        );
        return (
          <div key={section.id} className="admin-sidebar-section">
            <button
              className={`admin-section-btn${hasActive ? ' has-active' : ''}`}
              onClick={() => toggle(section.id)}
            >
              <span className="admin-section-label">{section.label}</span>
              <span className="admin-section-chevron">
                {isOpen ? (
                  <FiChevronDown size={12} />
                ) : (
                  <FiChevronRight size={12} />
                )}
              </span>
            </button>
            {isOpen && (
              <div className="admin-section-items">
                {section.items.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={onNavClick}
                    className={`sidebar-link${
                      location.pathname === item.path ? ' active' : ''
                    }`}
                  >
                    <span className="sidebar-icon">{item.icon}</span>
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}
      <div
        className="admin-sidebar-section"
        style={{ borderTop: '1px solid #2e3a5c', paddingTop: 8, marginTop: 8 }}
      >
        <Link
          to="/admin/profile"
          onClick={onNavClick}
          className={`sidebar-link${
            location.pathname === '/admin/profile' ? ' active' : ''
          }`}
        >
          <span className="sidebar-icon">
            <FiSettings />
          </span>
          My Profile
        </Link>
        <button
          onClick={onLogout}
          className="sidebar-link w-100 text-start border-0 bg-transparent"
          style={{ cursor: 'pointer' }}
        >
          <span className="sidebar-icon">
            <FiLogOut />
          </span>
          Logout
        </button>
      </div>
    </div>
  );
}

function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const activeSection = sidebarSections.find((s) =>
    s.items.some((i) => location.pathname === i.path)
  );
  const [openSections, setOpenSections] = useState(
    activeSection ? [activeSection.id] : ['main']
  );
  const [show, setShow] = useState(false);

  const toggle = (id) =>
    setOpenSections((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };
  const initials = <FiUser size={16} />;

  const sidebarProps = {
    location,
    openSections,
    toggle,
    onNavClick: () => setShow(false),
    onLogout: handleLogout,
  };

  return (
    <>
      <Helmet>
        <title>Admin Dashboard</title>
      </Helmet>

      {/* Top Navbar */}
      <Navbar bg="white" fixed="top" className="admin-topbar p-0">
        {/* Hamburger — mobile only, controls offcanvas via state */}
        <button
          className="admin-hamburger d-lg-none"
          onClick={() => setShow(true)}
          aria-label="Open sidebar"
        >
          <span />
          <span />
          <span />
        </button>

        {/* Brand — desktop: dark sidebar-width block */}
        <Link to="/" className="admin-topbar-brand d-none d-lg-flex">
          <img
            src="/images/wb_logo1.png"
            alt="VishwaGeeta"
            style={{ height: 36, objectFit: 'contain' }}
          />
        </Link>

        {/* Brand — mobile: just the logo, no dark bg */}
        <Link to="/" className="admin-topbar-brand-mobile d-flex d-lg-none">
          <img
            src="/images/wb_logo1.png"
            alt="VishwaGeeta"
            style={{ height: 32, objectFit: 'contain' }}
          />
        </Link>

        <div className="admin-topbar-right">
          <Link
            to="/"
            target="_blank"
            className="btn btn-sm btn-outline-secondary"
            style={{ fontSize: '0.78rem', borderRadius: 6 }}
          >
            View Site
          </Link>
          <Dropdown align="end">
            <Dropdown.Toggle
              as="div"
              className="admin-avatar"
              title={user?.name || 'Admin'}
            >
              {initials}
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Header>{user?.name || 'Admin'}</Dropdown.Header>
              <Dropdown.Item onClick={() => navigate('/admin/profile')}>
                <FiSettings size={14} className="me-2" /> My Profile
              </Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Item onClick={handleLogout} className="text-danger">
                <FiLogOut size={14} className="me-2" /> Logout
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>
      </Navbar>

      <div className="admin-shell">
        {/* Offcanvas — always rendered, shown/hidden via state */}
        <Offcanvas
          show={show}
          onHide={() => setShow(false)}
          placement="start"
          style={{ width: SIDEBAR_WIDTH, background: '#1c2340' }}
        >
          <Offcanvas.Header
            closeButton
            closeVariant="white"
            style={{ borderBottom: '1px solid #2e3a5c' }}
          >
            <img
              src="/images/wb_logo1.png"
              alt="VishwaGeeta"
              style={{ height: 32, objectFit: 'contain' }}
            />
          </Offcanvas.Header>
          <Offcanvas.Body className="p-0">
            <SidebarContent {...sidebarProps} />
          </Offcanvas.Body>
        </Offcanvas>

        {/* Desktop: fixed sidebar */}
        <aside className="admin-sidebar d-none d-lg-block">
          <SidebarContent {...sidebarProps} />
        </aside>

        {/* Main content */}
        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </>
  );
}

export default AdminLayout;
