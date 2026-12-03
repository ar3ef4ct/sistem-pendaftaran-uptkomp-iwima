import React, { useState, useEffect } from "react";
import Hero from "./components/Hero";
import Tentang from "./components/Tentang";
import Pengumuman from "./components/Pengumuman";
import Pelayanan from "./components/Pelayanan";
import Footer from "./components/Footer";
import { SphereBackground, HERO_SPHERES, PAGE_SPHERES } from "../../components/design-things/SphereBackground";
import { BackgroundContext } from "./components/Layout/BackgroundContext";
import PopupPoster from "./components/PopupPoster";

const ProfileLandingPage = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize(); // initial check
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const mergedAppliedSection = {
    hero: true,
    feature: true,
    pelayanan: false,
  };

  return (
    <BackgroundContext.Provider value={mergedAppliedSection}>
      <div style={{ position: "relative" }}>
        {/* Global PAGE_SPHERES is optional now, but we can leave it for other parts of the page */}
        <SphereBackground configs={PAGE_SPHERES} style={{ zIndex: 0 }} />
        
        <div style={{ position: "relative", zIndex: 1 }}>
          <PopupPoster />
          
          {/* Gabungan Hero & Tentang agar SphereBackground-nya menyatu tanpa batas/border */}
          <div className="relative w-full overflow-hidden">
            <SphereBackground configs={HERO_SPHERES} style={{ zIndex: 0 }} />
            <div className="relative z-10">
              <Hero />
              <Tentang />
            </div>
          </div>

          <Pengumuman />
          <Pelayanan />
          <Footer />
        </div>
      </div>
    </BackgroundContext.Provider>
  );
};

export default ProfileLandingPage;