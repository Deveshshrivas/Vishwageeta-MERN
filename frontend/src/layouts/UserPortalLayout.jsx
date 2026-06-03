import { Link, useNavigate, useLocation, Outlet } from "react-router-dom";
import { useState, useEffect } from "react";
import { FiMenu, FiLogOut, FiGlobe, FiChevronRight } from "react-icons/fi";
import sidebarConfig from "../pages/user/sidebarConfig.jsx";
import { useAuth } from "../hooks/useAuth";
import "./UserPortalLayout.scss";

const BACKEND = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

// ── Section with collapsible sub-items 
function SidebarSection({
  section,
  location,
  onNav,
  openSections,
  toggleSection,
}) {
  const isOpen = openSections.includes(section.id);
  const hasActive = section.items.some((i) => location.pathname === i.path);
  return (
    <div className="cp-section">
      <button
        className={`cp-section-header ${hasActive ? "has-active" : ""}`}
        onClick={() => toggleSection(section.id)}
        aria-expanded={isOpen}
      >
        <span className="cp-section-icon">{section.icon}</span>
        <span className="cp-section-label">{section.label}</span>
        <span className={`cp-chevron ${isOpen ? "open" : ""}`}>
          <FiChevronRight size={12} />
        </span>
      </button>
      {isOpen && (
        <div className="cp-section-items">
          {section.items.map((item) =>
            item.disabled ? (
              <span
                key={item.path}
                className="cp-nav-link disabled"
                title="Coming soon"
              >
                {item.icon && <span className="cp-item-icon">{item.icon}</span>}
                {item.label}
                {item.badge && <span className="cp-badge">{item.badge}</span>}
              </span>
            ) : (
              <Link
                key={item.path}
                to={item.path}
                className={`cp-nav-link ${location.pathname === item.path ? "active" : ""}`}
                onClick={onNav}
              >
                {item.icon && <span className="cp-item-icon">{item.icon}</span>}
                {item.label}
                {item.badge && <span className="cp-badge">{item.badge}</span>}
              </Link>
            ),
          )}
        </div>
      )}
    </div>
  );
}

// ── Main layout ────────────────────────
export default function UserPortalLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading, serverDown, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState(null);

  const activeSection = sidebarConfig.find((s) =>
    s.items.some((i) => location.pathname === i.path),
  );
  const [openSections, setOpenSections] = useState(
    activeSection ? [activeSection.id] : [sidebarConfig[0]?.id],
  );

  useEffect(() => {
    if (!loading && !serverDown && (!user || user.role !== "user")) {
      navigate("/login", { replace: true });
    }
    // Also redirect if server is down and we have no confirmed session
    if (!loading && serverDown && !user) {
      navigate("/login", { replace: true });
    }
  }, [loading, serverDown, user]);

  // Load profile photo whenever user changes or profile is updated
  useEffect(() => {
    const loadPhoto = () => {
      if (user?.role === "user") {
        import("../utils/api").then(({ default: API }) => {
          API.get("/membership/profile")
            .then(r => { if (r.data.profile?.photo) setProfilePhoto(`${BACKEND}/uploads/${r.data.profile.photo}?t=${Date.now()}`); else setProfilePhoto(null); })
            .catch(() => { });
        });
      }
    };
    loadPhoto();
    window.addEventListener("profile-updated", loadPhoto);
    return () => window.removeEventListener("profile-updated", loadPhoto);
  }, [user]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const toggleSection = (id) => {
    setOpenSections((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  };

  const initials = (user?.name || "C").charAt(0).toUpperCase();
  const activeItem = sidebarConfig
    .flatMap((s) => s.items)
    .find((i) => i.path === location.pathname);

  // Show nothing while auth resolves, or if server is down but user was confirmed
  if (loading || (serverDown && user?.role === "user")) return null;

  return (
    <div className="cp-shell">
      <aside className={`cp-sidebar ${menuOpen ? "open" : ""}`}>
        <div className="cp-brand">
          <div>
            <div className="cp-brand-name">User Portal</div>
            <div className="cp-brand-sub">Vishwa Geeta</div>
          </div>
        </div>
        <div className="cp-avatar-wrap">
          {profilePhoto
            ? <img src={profilePhoto} alt={user?.name} className="cp-avatar-photo" />
            : <div className="cp-avatar-initials">{initials}</div>
          }
          <div className="cp-avatar-name">{user?.name || "User"}</div>
          <div className="cp-avatar-email">{user?.email}</div>
        </div>
        <nav className="cp-nav">
          {sidebarConfig.map((section) => (
            <SidebarSection
              key={section.id}
              section={section}
              location={location}
              onNav={() => setMenuOpen(false)}
              openSections={openSections}
              toggleSection={toggleSection}
            />
          ))}
        </nav>
        <div className="cp-sidebar-footer">
          <Link to="/" className="cp-nav-link footer-link">
            <FiGlobe size={14} style={{ marginRight: 6 }} />
            Main Site
          </Link>
          <button className="cp-nav-link cp-logout" onClick={handleLogout}>
            <FiLogOut size={14} style={{ marginRight: 6 }} />
            Logout
          </button>
        </div>
      </aside>

      {menuOpen && (
        <div className="cp-overlay" onClick={() => setMenuOpen(false)} />
      )}

      <div className="cp-main">
        <header className="cp-topbar">
          <button
            className="cp-hamburger"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Menu"
          >
            <FiMenu size={20} />
          </button>
          <span className="cp-topbar-title">
            {activeItem ? (
              <>
                {activeItem.icon && (
                  <span style={{ marginRight: 6, verticalAlign: "middle" }}>
                    {activeItem.icon}
                  </span>
                )}
                {activeItem.label}
              </>
            ) : (
              "Client Portal"
            )}
          </span>
          <div className="cp-topbar-right">
            <span className="cp-topbar-user">{user?.name?.split(" ")[0]}</span>
            <button className="cp-logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>
        <div className="cp-content"><Outlet /></div>
      </div>
    </div>
  );
}
