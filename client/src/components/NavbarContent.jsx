import React, { useState, useCallback, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export const PROFILE_LINKS = [
  { name: "Beranda", icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>, href: "/#beranda" },
  { name: "Tentang", icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>, href: "/#pengenalan" },
  { name: "Pengumuman", icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>, href: "/#pengumuman" },
  { name: "Layanan", icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>, href: "/#pricing" },
  { name: "Pendaftaran", icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>, href: "/pendaftaran" },
];

export const PENDAFTARAN_LINKS = [
  { name: "Beranda", icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>, href: "/pendaftaran#beranda" },
  { name: "Timeline", icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>, href: "/pendaftaran#timeline" },
  { name: "Kegiatan", icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>, href: "/pendaftaran#kegiatan" },
];

// ----- Dark Mode Toggle -----
const DarkModeToggle = ({ darkMode, toggleDarkMode }) => (
  <button onClick={toggleDarkMode} className="dark-mode-toggle mx-2 sm:mx-3" aria-label={`Switch to ${darkMode ? "light" : "dark"} mode`}>
    <span className="toggle-thumb">
      {darkMode ? (
        <svg className="toggle-icon" viewBox="0 0 24 24"><path fill="currentColor" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" /></svg>
      ) : (
        <svg className="toggle-icon" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 00-1.061 1.06l1.59 1.591z" /></svg>
      )}
    </span>
  </button>
);

// ----- Account Dropdown (shared between desktop & mobile) -----
const AccountDropdown = ({ token, user, role, handleLogout, align = "right", direction = "down" }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const initial = user?.nama ? user.nama.charAt(0).toUpperCase() : "?";

  const dropdownItems = token ? [
    {
      label: role === "admin" ? "Dashboard Admin" : "Dashboard",
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      ),
      href: role === "admin" ? "/pendaftaran/admin" : "/pendaftaran/dashboard",
    },
    {
      label: "Ganti Password",
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
        </svg>
      ),
      href: "/pendaftaran/change-password",
    },
  ] : [];

  return (
    <div ref={ref} className="relative">
      {/* Trigger button */}
      <button
        id="account-menu-btn"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="true"
        aria-expanded={open}
        className="flex items-center gap-1.5 focus:outline-none group"
      >
        <span
          className={`flex items-center justify-center w-9 h-9 rounded-full text-sm font-bold transition-all ring-2 ${token
              ? "bg-blue-600 text-white ring-blue-300 group-hover:ring-blue-500"
              : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 ring-slate-300 dark:ring-slate-600 group-hover:ring-blue-400"
            }`}
        >
          {token ? initial : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          )}
        </span>
        <svg
          className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown panel */}
      {open && (
        <div
          className={`absolute ${align === "right" ? "right-0" : "left-0"
            } ${direction === "up" ? "bottom-full mb-2" : "top-full mt-2"
            } w-52 rounded-2xl bg-white dark:bg-slate-800 shadow-xl border border-slate-100 dark:border-slate-700 z-50 overflow-hidden
            animate-dropdown`}
          role="menu"
        >
          {token ? (
            <>
              {/* User info header */}
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700">
                <p className="text-xs text-slate-500 dark:text-slate-400">Masuk sebagai</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">{user?.nama || "Pengguna"}</p>
                <p className="text-xs text-blue-500 capitalize">{role}</p>
              </div>

              {/* Menu items */}
              {dropdownItems.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-600 transition-colors"
                  role="menuitem"
                >
                  {item.icon}
                  {item.label}
                </Link>
              ))}

              {/* Divider + Logout */}
              <div className="border-t border-slate-100 dark:border-slate-700">
                <button
                  onClick={() => { setOpen(false); handleLogout(); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  role="menuitem"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link
                to="/pendaftaran/login"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-600 transition-colors"
                role="menuitem"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
                Login
              </Link>
              <Link
                to="/pendaftaran/register"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-600 transition-colors"
                role="menuitem"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                Register
              </Link>
              <div className="border-t border-slate-100 dark:border-slate-700">
                <Link
                  to="/pendaftaran/adminlogin"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                  role="menuitem"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  Admin Login
                </Link>
              </div>
            </>
          )}
        </div>
      )}

      <style>{`
        @keyframes dropdown-in {
          from { opacity: 0; transform: translateY(-6px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)   scale(1); }
        }
        .animate-dropdown {
          animation: dropdown-in 0.15s ease forwards;
        }
      `}</style>
    </div>
  );
};

const NavbarContent = ({ darkMode, toggleDarkMode, links = [], showAuth = false }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const [role, setRole] = useState(localStorage.getItem("role"));
  const [activeHref, setActiveHref] = useState(null);

  useEffect(() => {
    const updateAuth = () => {
      setToken(localStorage.getItem("token"));
      setUser(JSON.parse(localStorage.getItem("user") || "null"));
      setRole(localStorage.getItem("role"));
    };
    updateAuth();
    window.addEventListener("storage", updateAuth);
    return () => window.removeEventListener("storage", updateAuth);
  }, [location]);

  const handleSetActive = useCallback((href) => setActiveHref(href), []);

  const handleLogout = () => {
    localStorage.clear();
    setToken(null);
    setUser(null);
    setRole(null);
    navigate("/pendaftaran", { replace: true });
    window.location.reload();
  };

  /**
   * Parse href into base path and hash.
   * e.g. "/pendaftaran#timeline" → { path: "/pendaftaran", hash: "timeline" }
   *      "/#home"             → { path: "/", hash: "home" }
   *      "/galeri"            → { path: "/galeri", hash: "" }
   */
  const parseHref = (href) => {
    const [path, hash] = href.split("#");
    return { path: path || location.pathname, hash: hash || "" };
  };

  const scrollToElement = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const NAVBAR_HEIGHT = 80;
    const top = el.getBoundingClientRect().top + window.scrollY - NAVBAR_HEIGHT;
    window.scrollTo({ top, behavior: "smooth" });
  };

  const [showMore, setShowMore] = useState(false);
  const moreMenuRef = useRef(null);

  // Close 'More' menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) setShowMore(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const renderNavLink = (link, isMobile = false) => {
    const { name, icon, href } = link;
    const isActive = activeHref === href;

    const linkClasses = isMobile
      ? `w-full h-full flex flex-col items-center justify-center text-[10px] sm:text-xs transition-all ${isActive ? "text-blue-600 font-semibold" : "text-slate-500 hover:text-blue-500 dark:text-slate-400 dark:hover:text-blue-400"}`
      : `px-4 py-2 mx-2 cursor-pointer animation-hover inline-block relative text-black-500 dark:text-slate-200 hover:text-blue-500 ${isActive ? "text-blue-600 font-medium" : ""}`;

    const { path: basePath, hash } = parseHref(href);

    // Same‑page anchor scroll
    if (hash && basePath === location.pathname) {
      return (
        <button
          key={href}
          type="button"
          onClick={(e) => {
            e.preventDefault();
            scrollToElement(hash);
            handleSetActive(href);
            if (isMobile) setShowMore(false);
          }}
          className={`${linkClasses} bg-transparent border-0 p-0 font-inherit outline-none`}
        >
          {isMobile && icon && <span className="mb-1">{icon}</span>}
          {name}
        </button>
      );
    }

    // Different page or plain route – use React Router Link
    return (
      <Link
        key={href}
        to={href}
        className={linkClasses}
        onClick={() => {
          handleSetActive(href);
          if (isMobile) setShowMore(false);
        }}
      >
        {isMobile && icon && <span className="mb-1">{icon}</span>}
        {name}
      </Link>
    );
  };

  const visibleMobileLinks = links.slice(0, 3);
  const dropdownMobileLinks = links.slice(3);

  return (
    <>
      {/* Desktop Navigation */}
      <ul className="hidden lg:flex col-start-4 col-end-8 text-black-500 items-center justify-center">
        {links.map((link) => renderNavLink(link, false))}
      </ul>

      {/* Right side: dark mode + auth (Desktop only) */}
      <div className="hidden lg:flex col-start-9 col-end-13 font-medium justify-end items-center gap-2">
        <DarkModeToggle darkMode={darkMode} toggleDarkMode={toggleDarkMode} />

        {/* Desktop auth */}
        {showAuth ? (
          <div className="flex items-center">
            <AccountDropdown
              token={token}
              user={user}
              role={role}
              handleLogout={handleLogout}
              align="right"
            />
          </div>
        ) : null}
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed lg:hidden bottom-0 left-0 right-0 z-[60] bg-white-500 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] pb-[env(safe-area-inset-bottom)]">
        <div className="relative w-full h-16">
          <ul className="grid grid-cols-4 w-full h-full items-center">
            {visibleMobileLinks.map((link) => (
              <li key={link.href} className="h-full">
                {renderNavLink(link, true)}
              </li>
            ))}

            {/* 'Lainnya' (More) Button */}
            <li className="h-full relative" ref={moreMenuRef}>
              <button
                onClick={() => setShowMore(!showMore)}
                className={`w-full h-full flex flex-col items-center justify-center text-[10px] sm:text-xs transition-all outline-none ${showMore ? "text-blue-600 font-semibold" : "text-slate-500 dark:text-slate-400"}`}
              >
                <span className="mb-1">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </span>
                Lainnya
              </button>

              {/* Mobile 'More' Dropdown Popup */}
              {showMore && (
                <div className="absolute bottom-full right-2 mb-2 w-56 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 p-2 animate-dropdown z-[70]">
                  <ul className="flex flex-col gap-1">
                    {/* Remaining Links */}
                    {dropdownMobileLinks.map((link) => (
                      <li key={link.href}>
                        <div className="block w-full text-left rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700">
                          {/* Use desktop styling for dropdown items so they are rows, not columns */}
                          <div onClick={() => setShowMore(false)}>
                            {renderNavLink({ ...link, icon: null }, false)}
                          </div>
                        </div>
                      </li>
                    ))}

                    {/* Dark Mode Toggle */}
                    <li className="flex items-center justify-between px-4 py-2 mt-2 border-t border-slate-100 dark:border-slate-700">
                      <span className="text-sm text-slate-700 dark:text-slate-200">Tema Gelap</span>
                      <DarkModeToggle darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
                    </li>

                    {/* Account Section */}
                    {showAuth && (
                      <li className="flex flex-col border-t border-slate-100 dark:border-slate-700 mt-1 pt-2">
                        {token ? (
                          <>
                            <div className="px-4 mb-2">
                              <p className="text-xs text-slate-500 dark:text-slate-400">Masuk sebagai</p>
                              <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">{user?.nama || "Pengguna"}</p>
                            </div>
                            <Link to={role === "admin" ? "/pendaftaran/admin" : "/pendaftaran/dashboard"} onClick={() => setShowMore(false)} className="px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg">
                              Dashboard
                            </Link>
                            <Link to="/pendaftaran/change-password" onClick={() => setShowMore(false)} className="px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg">
                              Ganti Password
                            </Link>
                            <button onClick={() => { setShowMore(false); handleLogout(); }} className="px-4 py-2 text-sm text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg mt-1 w-full">
                              Logout
                            </button>
                          </>
                        ) : (
                          <>
                            <Link to="/pendaftaran/login" onClick={() => setShowMore(false)} className="px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg w-full block">Login</Link>
                            <Link to="/pendaftaran/register" onClick={() => setShowMore(false)} className="px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg w-full block">Register</Link>
                          </>
                        )}
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </li>
          </ul>
        </div>
      </nav>
    </>
  );
};

export default NavbarContent;