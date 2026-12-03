import { Route, Routes, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
// Public pages
import LandingPage from "./pages/pendaftaran/Public/LandingPage";
import RegisterPage from "./pages/pendaftaran/Public/RegisterPage";
import LoginPage from "./pages/pendaftaran/Public/LoginPage";
import AdminLogin from "./pages/pendaftaran/Public/AdminLogin";
// Applicant pages
import DashboardApplicant from "./pages/pendaftaran/Applicant/DashboardApplicant";
import SelectionResultPage from "./pages/pendaftaran/Applicant/SelectionResultPage";
// Admin pages
import AdminDashboard from "./pages/pendaftaran/Admin/AdminDashboard";
import AdminApplicants from "./pages/pendaftaran/Admin/AdminApplicants";
import AdminLandingContent from "./pages/pendaftaran/Admin/AdminLandingContent";
// Utilities pages
import ChangePasswordPage from "./pages/Utilities/ChangePasswordPage";
// Components
import ProtectedRoute from "./components/ProtectedRoute";
import Header from "./components/Header";

import ProfileLandingPage from "./pages/UPT/ProfileLandingPage";
import GaleryLandingPage from "./pages/UPT/GaleryLandingPage";

function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const isAuthenticated = Boolean(token);
  const isAdmin = role === "admin";

  const isProfilePage = location.pathname === "/" || location.pathname === "/organisasi";

  useEffect(() => {
    // Check local storage for theme preference, or fallback to system preference
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const isAdminDashboard = location.pathname.startsWith("/pendaftaran/admin") && !location.pathname.startsWith("/pendaftaran/adminlogin");

  return (
    <div className={`relative min-h-screen ${isProfilePage ? "bg-white-500 dark:bg-black-600 text-black-500 dark:text-white-500" : "bg-sand dark:bg-ink text-ink dark:text-sand transition-colors duration-300"}`}>
      <Header />

      <div className={`relative z-10 pb-20 lg:pb-0 ${isProfilePage || isAdminDashboard ? "" : "lg:pt-16"}`}>
        <Routes>
          <Route path="/" element={<ProfileLandingPage />} />
          <Route path="/organisasi" element={<GaleryLandingPage />} />
          <Route path="/pendaftaran" element={<LandingPage />} />
          <Route path="/pendaftaran/register" element={<RegisterPage />} />
          <Route path="/pendaftaran/login" element={<LoginPage />} />
          <Route path="/pendaftaran/adminlogin" element={<AdminLogin />} />
          <Route path="/pendaftaran/dashboard" element={<ProtectedRoute role="applicant"><DashboardApplicant /></ProtectedRoute>} />
          <Route path="/pendaftaran/hasil-seleksi" element={<ProtectedRoute role="applicant"><SelectionResultPage /></ProtectedRoute>} />
          <Route path="/pendaftaran/change-password" element={<ProtectedRoute><ChangePasswordPage /></ProtectedRoute>} />
          <Route path="/pendaftaran/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/pendaftaran/admin/applicants" element={<ProtectedRoute role="admin"><AdminApplicants /></ProtectedRoute>} />
          <Route path="/pendaftaran/admin/content" element={<ProtectedRoute role="admin"><AdminLandingContent /></ProtectedRoute>} />
        </Routes>
      </div>
    </div>
  );
}

export default AppShell;
