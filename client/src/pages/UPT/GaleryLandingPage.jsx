import React from "react";
import Footer from "./components/Footer";
import StrukturOrganisasi from "./components/StrukturOrganisasi";
import TugasPokok from "./components/TugasPokok";
import GaleriSection from "./components/GaleriSection";
import { SphereBackground, PAGE_SPHERES } from "../../components/design-things/SphereBackground";
import { BackgroundContext } from "./components/Layout/BackgroundContext";

const GaleryLandingPage = () => {
  const pageContext = {
    hero: false,
    feature: true,
    pricing: false,
  };

  return (
    <BackgroundContext.Provider value={pageContext}>
      <div style={{ position: "relative" }}>
        <SphereBackground configs={PAGE_SPHERES} style={{ zIndex: 0 }} />
        <div style={{ position: "relative", zIndex: 1 }}>

          {/* ── Hero Banner ── */}
          <div className="w-full bg-gradient-to-br from-orange-50 via-white to-blue-50 pt-28 pb-16 text-center px-6">
            <span className="inline-block text-orange-500 text-sm font-semibold tracking-widest uppercase mb-3">
              UPT Laboratorium Komputer &amp; Bahasa
            </span>
            <h1 className="text-4xl sm:text-5xl font-bold text-black-600 leading-tight">
              Profil &amp; Galeri
            </h1>
            <p className="mt-4 text-black-500 max-w-lg mx-auto">
              Kenali lebih dalam struktur organisasi, tugas pokok, dan dokumentasi kegiatan
              Unit Pelayanan Teknis kampus kami.
            </p>
            <div className="flex justify-center gap-3 mt-8">
              <a
                href="#struktur"
                className="px-6 py-2.5 rounded-full bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600 transition shadow-md"
              >
                Struktur Org
              </a>
              <a
                href="#galeri"
                className="px-6 py-2.5 rounded-full border border-orange-500 text-orange-500 text-sm font-semibold hover:bg-orange-50 transition"
              >
                Lihat Galeri
              </a>
            </div>
          </div>

          {/* divider */}
          <div className="w-full h-px bg-gradient-to-r from-transparent via-orange-200 to-transparent" />

          {/* ── Sections ── */}
          <StrukturOrganisasi />

          <div className="w-full h-px bg-gradient-to-r from-transparent via-orange-200 to-transparent" />

          <TugasPokok />

          <div className="w-full h-px bg-gradient-to-r from-transparent via-orange-200 to-transparent" />

          <GaleriSection />

          <Footer />
        </div>
      </div>
    </BackgroundContext.Provider>
  );
};

export default GaleryLandingPage;
