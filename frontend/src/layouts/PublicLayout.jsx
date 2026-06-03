import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import useScrollToTop from "../hooks/useScrollToTop";
import { Helmet } from "react-helmet-async";

export default function PublicLayout() {
  useScrollToTop();
  return (
    <>
      <Helmet>
          <title>VishwaGeeta</title>
      </Helmet>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  );
}
