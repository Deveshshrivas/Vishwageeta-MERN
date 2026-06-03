import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiCalendar, FiImage, FiUsers, FiDollarSign } from "react-icons/fi";
import { fetchAdminStatsApi } from "../../features/auth/auth.service";

const statCards = (stats) => [
  {
    title: "Total Events",
    value: stats.events,
    link: "/admin/events",
    icon: <FiCalendar />,
    bg: "#eff6ff",
    color: "#2563eb",
  },
  {
    title: "Gallery Images",
    value: stats.images,
    link: "/admin/gallery",
    icon: <FiImage />,
    bg: "#f0fdf4",
    color: "#16a34a",
  },
  {
    title: "Team Members",
    value: stats.teamMembers,
    link: "/admin/team",
    icon: <FiUsers />,
    bg: "#fff7ed",
    color: "#ea580c",
  },
  {
    title: "Total Donations",
    value: `₹${stats.totalDonations.toLocaleString()}`,
    link: "/admin",
    icon: <FiDollarSign />,
    bg: "#fdf4ff",
    color: "#9333ea",
  },
];

export default function Dashboard() {
  const [stats, setStats] = useState({
    events: 0,
    images: 0,
    teamMembers: 0,
    totalDonations: 0,
  });

  useEffect(() => {
    fetchAdminStatsApi()
      .then((stats) => setStats(stats))
      .catch(() => {});
  }, []);

  return (
    <>
      {/* Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Dashboard</h1>
          <p className="admin-page-subtitle">
            Welcome back! Here's what's happening.
          </p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="row g-3 mb-4">
        {statCards(stats).map((card, i) => (
          <div className="col-sm-6 col-xl-3" key={i}>
            <Link to={card.link} className="admin-stat-card d-flex">
              <div
                className="admin-stat-icon"
                style={{ background: card.bg, color: card.color }}
              >
                {card.icon}
              </div>
              <div className="admin-stat-info">
                <div className="stat-value">{card.value}</div>
                <div className="stat-label">{card.title}</div>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </>
  );
}
