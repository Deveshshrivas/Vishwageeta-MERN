import { Suspense, useEffect } from "react";
import { BrowserRouter as Router } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ToastContainer } from "react-toastify";
import Loader from "./components/Loader";
import AppRoutes from "./routes/AppRoutes";
import { fetchSiteSettings } from "./features/siteSettings/siteSettings.slice";
import { authChecked, fetchMe } from "./features/auth/auth.slice";

function AppInner() {
  const dispatch = useDispatch();
  useEffect(() => {
    if (localStorage.getItem("authToken")) {
      dispatch(fetchMe());
    } else {
      dispatch(authChecked());
    }
    dispatch(fetchSiteSettings());
  }, [dispatch]);
  return (
    <>
      <Suspense fallback={<Loader fullscreen />}>
        <AppRoutes />
      </Suspense>
      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
}

function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AppInner />
    </Router>
  );
}

export default App;
