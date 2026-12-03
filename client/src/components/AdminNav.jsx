import { NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";

export default function AdminNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${isActive ? "bg-primary text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
    }`;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/pendaftaran");
  };

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="fixed bottom-6 right-6 z-40 md:hidden inline-flex items-center justify-center rounded-full bg-primary text-white p-3 shadow-lg"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 overflow-y-auto transition-transform md:translate-x-0 flex flex-col ${isMobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="p-6 flex flex-col items-center gap-3 border-b border-slate-200 dark:border-slate-800">
          <Link to="/" className="block transition-transform hover:scale-105">
            <img
              src="/assets/logo/Logo UPT.png"
              alt="UPT Logo"
              className="h-14 w-auto"
            />
          </Link>
          <h2 className="text-lg font-black text-ink dark:text-sand">Admin Menu</h2>
        </div>

        <nav className="space-y-2 px-4 py-4">
          <NavLink to="/pendaftaran/admin" end className={navLinkClass}>
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
            </svg>
            <span>Dashboard</span>
          </NavLink>

          <NavLink to="/pendaftaran/admin/applicants" className={navLinkClass}>
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
            </svg>
            <span>Daftar Pendaftar</span>
          </NavLink>


          <NavLink to="/pendaftaran/admin/content" className={navLinkClass}>
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
            </svg>
            <span>Manajemen Konten</span>
          </NavLink>

          <NavLink to="/pendaftaran/change-password" className={navLinkClass}>
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                clipRule="evenodd"
              />
            </svg>
            <span>Ganti Password</span>
          </NavLink>
        </nav>

        <div className="border-t border-slate-200 dark:border-slate-800 p-4 mt-4 space-y-2">
          <Link
            to="/pendaftaran"
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
            </svg>
            <span>Beranda Pendaftaran</span>
          </Link>
          <button
            onClick={handleLogout}
            className="button-secondary w-full justify-center text-sm"
          >
            Logout
          </button>
          <p className="mt-4 text-center text-xs leading-5 text-slate-400">
            © 2026 UPT Lab Komputer Iwima
            <br />
            Dibuat dan Dipelihara oleh{" "}
            <a
              href="https://www.instagram.com/so_ardy/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-primary hover:underline"
            >
              Ardiansyah{" "}
            </a>
            dan{" "}
            <a
              href="https://www.instagram.com/arf.fakh_/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-primary hover:underline"
            >
              Arif F.
            </a>
          </p>
        </div>
      </aside>

      {/* Overlay untuk mobile */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
    </>
  );
}
