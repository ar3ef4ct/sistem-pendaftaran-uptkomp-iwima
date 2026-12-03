import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import NavbarContent, { PROFILE_LINKS, PENDAFTARAN_LINKS } from "./NavbarContent"; // import the predefined link sets

const LOGO_LIGHT = "/assets/logo/Logo UPT.png";
const LOGO_DARK = "/assets/logo/Logo UPT.png";

const Header = () => {
  const [scrollActive, setScrollActive] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const location = useLocation();

  // Determine which links to show based on current path
  const isPendaftaran = location.pathname.startsWith("/pendaftaran");
  const links = (() => {
    if (location.pathname === "/") return PROFILE_LINKS;
    if (isPendaftaran) return PENDAFTARAN_LINKS;
    // You can add more conditions or a default fallback here
    return []; // or a default set, e.g. PROFILE_LINKS
  })();

  useEffect(() => {
    // Sync with html class for tailwind dark mode
    if (document.documentElement.classList.contains("dark")) {
      setDarkMode(true);
    }
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    if (!darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.theme = "dark";
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.theme = "light";
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrollActive(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isAdminDashboard =
    location.pathname.startsWith("/pendaftaran/admin") &&
    !location.pathname.startsWith("/pendaftaran/adminlogin");

  if (isAdminDashboard) {
    return null;
  }

  return (
    <>
      <header className="hidden lg:block fixed top-0 w-full z-30 transition-all">
        <div
          className={`mx-auto relative transition-all duration-300 ${scrollActive
            ? "max-w-screen-lg my-2 mx-4 sm:mx-auto"
            : "max-w-full"
            }`}
        >
          <div
            className={`absolute inset-0 bg-white-500 bg-opacity-90 backdrop-blur-md shadow-2xl pointer-events-none ${scrollActive ? "rounded-2xl" : ""
              }`}
          />

          <nav
            className={`relative grid grid-flow-col py-3 sm:py-4 transition-all duration-300 ${scrollActive ? "px-4 sm:px-6" : "px-6 sm:px-8 lg:px-16"
              }`}
          >
            {/* Logo */}
            <div className="col-start-1 col-end-2 flex items-center">
              <Link to="/" className="flex items-center">
                <div className="relative w-40 h-10 cursor-pointer flex items-center">
                  <img
                    src={darkMode ? LOGO_LIGHT : LOGO_DARK}
                    alt="UPT Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
              </Link>
            </div>

            {/* Pass the correct links array, not the location object */}
            <NavbarContent
              darkMode={darkMode}
              toggleDarkMode={toggleDarkMode}
              isScrolling={scrollActive}
              links={links}
              showAuth={isPendaftaran}
            />
          </nav>
        </div>
      </header>

      {/* Mobile Navbar rendered outside the hidden top header */}
      <div className="lg:hidden">
        <NavbarContent
          darkMode={darkMode}
          toggleDarkMode={toggleDarkMode}
          isScrolling={scrollActive}
          links={links}
          showAuth={isPendaftaran}
        />
      </div>
    </>
  );
};

export default Header;