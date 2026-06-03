import {
  FiGrid, FiUser, FiClock,
} from "react-icons/fi";
import { MdCardMembership } from "react-icons/md";

const sidebarConfig = [
  {
    id: "overview",
    label: "Overview",
    icon: <FiGrid size={15} />,
    items: [
      { label: "Dashboard", path: "/portal/dashboard", icon: <FiGrid size={14} /> },
      { label: "My Profile", path: "/portal/profile", icon: <FiUser size={14} /> },
    ],
  },
  {
    id: "membership",
    label: "Membership",
    icon: <MdCardMembership size={15} />,
    items: [
      { label: "My Plan", path: "/portal/membership", icon: <MdCardMembership size={14} /> },
      { label: "Payment History", path: "/portal/membership/history", icon: <FiClock size={14} /> },
    ],
  },
];

export default sidebarConfig;
