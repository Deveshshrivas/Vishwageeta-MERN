import { lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import ProtectedRoute from '../components/ProtectedRoute';
import AdminLayout from '../layouts/AdminLayout';
import UserPortalLayout from '../layouts/UserPortalLayout';

// -------------- Public Pages --------------------
const Home = lazy(() => import('../pages/Home/index'));
const About = lazy(() => import('../pages/About'));
const Team = lazy(() => import('../pages/Team'));
const Events = lazy(() => import('../pages/Events'));
const Gallery = lazy(() => import('../pages/Gallery'));
const Videos = lazy(() => import('../pages/Videos'));
const Contact = lazy(() => import('../pages/Contact'));
const Donate = lazy(() => import('../pages/Donate'));
const Books = lazy(() => import('../pages/Books'));
const FlipbookReader = lazy(() => import('../pages/FlipbookReader'));
const News = lazy(() => import('../pages/News'));
const NewsDetail = lazy(() => import('../pages/NewsDetail'));
const GitaClasses = lazy(() => import('../pages/GitaClasses'));
const ExecutiveCommittee = lazy(() => import('../pages/ExecutiveCommittee'));
const StatePage = lazy(() => import('../pages/StatePage/index'));
const Membership = lazy(() => import('../pages/Membership'));
const Login = lazy(() => import('../pages/auth/Login'));
const ResetPassword = lazy(() => import('../pages/auth/ResetPassword'));
const PrivacyPolicy = lazy(() => import('../pages/PrivacyPolicy'));
const TermsConditions = lazy(() => import('../pages/TermsConditions'));
const AkshayNidhi = lazy(() => import('../pages/AkshayNidhi'));
const Exams = lazy(() => import('../pages/Exams'));
const NotFound = lazy(() => import('../pages/NotFound'));

//  ------------ Admin Auth Pages ---------------------
const AdminLogin = lazy(() => import('../pages/auth/AdminLogin'));
const AdminForgotPassword = lazy(() =>
  import('../pages/auth/AdminForgotPassword')
);

//  Admin Pages (Protected)
const AdminDashboard = lazy(() => import('../pages/admin/Dashboard'));
const AdminProfile = lazy(() => import('../pages/admin/AdminProfile'));
const ManageHomePage = lazy(() => import('../pages/admin/ManageHomePage'));
const ManageEvents = lazy(() => import('../pages/admin/ManageEvents'));
const ManageGallery = lazy(() => import('../pages/admin/ManageGallery'));
const ManageTeam = lazy(() => import('../pages/admin/ManageTeam'));
const ManageVideos = lazy(() => import('../pages/admin/ManageVideos'));
const ManageNews = lazy(() => import('../pages/admin/ManageNews'));
const ManageGitaClasses = lazy(() =>
  import('../pages/admin/ManageGitaClasses')
);
const ManageBooks = lazy(() => import('../pages/admin/ManageBooks'));
const ManageExecutive = lazy(() => import('../pages/admin/ManageExecutive'));
const ManagePlans = lazy(() => import('../pages/admin/ManagePlans'));
const ManageMembers = lazy(() => import('../pages/admin/ManageMembers'));
const ManageDonations = lazy(() => import('../pages/admin/ManageDonations'));
const ManageUsers = lazy(() => import('../pages/admin/ManageUsers'));
const ManageSiteSettings = lazy(() =>
  import('../pages/admin/ManageSiteSettings')
);

//  -------------------- PhonePe Callback Pages ------------------
const DonateCallback = lazy(() => import('../pages/DonateCallback'));
const AkshayNidhiCallback = lazy(() => import('../pages/AkshayNidhiCallback'));
const MembershipCallback = lazy(() =>
  import('../pages/user/MembershipCallback')
);

const ManageWorkPlans = lazy(() => import('../pages/admin/ManageWorkPlans'));
const ManageAkshayNidhi = lazy(() =>
  import('../pages/admin/ManageAkshayNidhi')
);
const ManageExams = lazy(() => import('../pages/admin/ManageExams'));

//  ------------------- User Portal Pages ----------------------------
const PortalDashboard = lazy(() => import('../pages/user/PortalDashboard'));
const PortalProfile = lazy(() => import('../pages/user/PortalProfile'));
const PortalMembership = lazy(() => import('../pages/user/PortalMembership'));
const PortalPaymentHistory = lazy(() =>
  import('../pages/user/PortalPaymentHistory')
);
const PortalMemberCard = lazy(() => import('../pages/user/PortalMemberCard'));
const PortalBooks = lazy(() => import('../pages/user/PortalBooks'));

//  --------------------- AppRoutes --------------------------

export default function AppRoutes() {
  return (
    <Routes>
      {/* -- Public routes (Navbar + Footer) -- */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/team" element={<Team />} />
        <Route path="/events" element={<Events />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/videos" element={<Videos />} />
        <Route path="/gita-classes" element={<GitaClasses />} />
        <Route path="/books" element={<Books />} />
        <Route path="/news" element={<News />} />
        <Route path="/news/:id" element={<NewsDetail />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/donate" element={<Donate />} />
        <Route path="/statepage" element={<StatePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/membership" element={<Membership />} />
        <Route path="/executive-committee" element={<ExecutiveCommittee />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsConditions />} />
        <Route path="/exams" element={<Exams />} />
        <Route path="/akshay-nidhi" element={<AkshayNidhi />} />
        {/* Admin auth -- rendered inside public layout */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin/forgot-password"
          element={<AdminForgotPassword />}
        />
        {/* PhonePe callback routes */}
        <Route path="/donate/callback" element={<DonateCallback />} />
        <Route
          path="/akshay-nidhi/callback"
          element={<AkshayNidhiCallback />}
        />
        <Route
          path="/portal/membership/callback"
          element={<MembershipCallback />}
        />
      </Route>

      {/* -- User portal (protected, role = user) -- */}
      <Route element={<ProtectedRoute role="user" />}>
        <Route element={<UserPortalLayout />}>
          <Route path="/portal/dashboard" element={<PortalDashboard />} />
          <Route path="/portal/profile" element={<PortalProfile />} />
          <Route path="/portal/membership" element={<PortalMembership />} />
          <Route
            path="/portal/membership/history"
            element={<PortalPaymentHistory />}
          />
          <Route
            path="/portal/membership/card"
            element={<PortalMemberCard />}
          />
          <Route path="/portal/books" element={<PortalBooks />} />
        </Route>
      </Route>

      {/* -- Book reader (fullscreen, no layout) -- */}
      <Route path="/books/:id" element={<FlipbookReader />} />

      {/* -- Admin routes (protected, role = admin) -- */}
      <Route element={<ProtectedRoute role="admin" />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/profile" element={<AdminProfile />} />
          <Route path="/admin/home" element={<ManageHomePage />} />
          <Route path="/admin/events" element={<ManageEvents />} />
          <Route path="/admin/gallery" element={<ManageGallery />} />
          <Route path="/admin/team" element={<ManageTeam />} />
          <Route path="/admin/videos" element={<ManageVideos />} />
          <Route path="/admin/news" element={<ManageNews />} />
          <Route path="/admin/gita-classes" element={<ManageGitaClasses />} />
          <Route path="/admin/books" element={<ManageBooks />} />
          <Route path="/admin/executive" element={<ManageExecutive />} />
          <Route path="/admin/plans" element={<ManagePlans />} />
          <Route path="/admin/members" element={<ManageMembers />} />
          <Route path="/admin/donations" element={<ManageDonations />} />
          <Route path="/admin/users" element={<ManageUsers />} />
          <Route path="/admin/site-settings" element={<ManageSiteSettings />} />
          <Route path="/admin/work-plans" element={<ManageWorkPlans />} />
          <Route path="/admin/akshay-nidhi" element={<ManageAkshayNidhi />} />
          <Route path="/admin/exams" element={<ManageExams />} />
        </Route>
      </Route>

      {/* -- 404 -- */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
