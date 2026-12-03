import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef, useCallback } from "react";
import logo from '../../../assets/Logo UPT/Logo UPT.png';
import { FEATURE_CARDS } from './landingData';
import api from '../../../lib/api';
import { HERO_SPHERES, PAGE_SPHERES, SphereBackground } from '../../../components/design-things/SphereBackground';
import PopupPoster from '../../UPT/components/PopupPoster';
import Footer from '../../UPT/components/Footer';

// ─── Fisher-Yates shuffle helper ───────────────────────────────────────────
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getImageUrl(item) {
  if (!item?.image) return '';
  return item.image.includes('http') ? item.image : item.image;
}

// ─── Variabel tumpukan foto (sesuaikan di sini) ─────────────
const STACK_CONFIG = {
  count: 10,           // maksimal jumlah lembaran yang ditumpuk
  degRange: [0, 15],   // rentang rotasi [paling depan, paling belakang]. 0 = lurus.
};

// ─── GaleriSection ──────────────────────────────────────────────────────────
// Di halaman: 4 thumbnail saja.
// Klik salah satu → popup blur dengan:
//   • 1 viewer gambar besar di tengah
//   • 5 preview kecil di bawah: [img1][img2][img3][img4][🎞 extra slideshow]
// Klik slot ke-5 → viewer beralih ke mode slideshow Instagram (acak, tanpa ulang)
function GaleriSection({ galeriData }) {
  const mainImages = galeriData.slice(0, 4);   // 4 gambar utama
  const extraImages = galeriData.slice(4);      // gambar-gambar tambahan

  // null = popup tutup; number 0-3 = index gambar utama yg aktif; 'slide' = mode slideshow
  const [activeMode, setActiveMode] = useState(null);
  const [outgoingCards, setOutgoingCards] = useState([]); // untuk animasi lembaran yang dibuang

  // ── Slideshow state (Fisher-Yates shuffle queue) ──
  const queueRef = useRef([]);
  const [slideIdx, setSlideIdx] = useState(0);   // index ke dalam extras[]
  const [queuePos, setQueuePos] = useState(0);
  const [animDir, setAnimDir] = useState(null);

  const initSlide = useCallback(() => {
    const q = shuffleArray(extraImages.map((_, i) => i));
    queueRef.current = q;
    setSlideIdx(q[0] ?? 0);
    setQueuePos(0);
  }, [extraImages]);

  const slideAdvance = useCallback((dir = 'right') => {
    setAnimDir(dir);
    
    // Masukkan gambar paling depan saat ini ke state animasi "terlempar" (swipe out)
    const currentFrontIdx = queueRef.current[queuePos];
    if (currentFrontIdx !== undefined) {
      const newOutCard = { id: Date.now() + Math.random(), item: extraImages[currentFrontIdx] };
      setOutgoingCards(out => [...out, newOutCard]);
      setTimeout(() => {
        setOutgoingCards(out => out.filter(c => c.id !== newOutCard.id));
      }, 400); // durasi animasi
    }

    setQueuePos(prev => {
      const next = prev + 1;
      if (next >= queueRef.current.length) {
        // Re-shuffle, pastikan item pertama ≠ item terakhir
        const last = queueRef.current[queueRef.current.length - 1];
        let newQ = shuffleArray(extraImages.map((_, i) => i));
        let tries = 0;
        while (newQ[0] === last && newQ.length > 1 && tries < 10) {
          newQ = shuffleArray(extraImages.map((_, i) => i));
          tries++;
        }
        queueRef.current = newQ;
        setSlideIdx(newQ[0]);
        return 0;
      }
      setSlideIdx(queueRef.current[next]);
      return next;
    });
  }, [extraImages, queuePos]);

  const slideBack = useCallback(() => {
    setAnimDir('left');
    setQueuePos(prev => {
      if (prev <= 0) return prev;
      const prevPos = prev - 1;
      setSlideIdx(queueRef.current[prevPos]);
      return prevPos;
    });
  }, []);

  // Clear animDir after animation fires
  useEffect(() => {
    if (!animDir) return;
    const t = setTimeout(() => setAnimDir(null), 350);
    return () => clearTimeout(t);
  }, [animDir, slideIdx]);

  // Keyboard support
  useEffect(() => {
    if (activeMode === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveMode(null);
      if (activeMode === 'slide') {
        if (e.key === 'ArrowRight') slideAdvance('right');
        if (e.key === 'ArrowLeft') slideBack();
      } else {
        if (e.key === 'ArrowRight')
          setActiveMode(prev => typeof prev === 'number' ? (prev + 1) % mainImages.length : prev);
        if (e.key === 'ArrowLeft')
          setActiveMode(prev => typeof prev === 'number' ? (prev - 1 + mainImages.length) % mainImages.length : prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeMode, mainImages.length, slideAdvance, slideBack]);

  const isOpen = activeMode !== null;
  const isSlide = activeMode === 'slide';
  const activeMainItem = typeof activeMode === 'number' ? mainImages[activeMode] : null;
  const activeSlideItem = isSlide ? extraImages[slideIdx] : null;
  const focusedItem = isSlide ? activeSlideItem : activeMainItem;

  return (
    <>
      {/* ── Tampilan Halaman: 4 Thumbnail ── */}
      <section id="galeri" className="relative py-12 sm:py-16 lg:py-20">
        <div className="absolute inset-0 bg-grid-pattern bg-[length:32px_32px] opacity-40" style={{ zIndex: 1 }} />
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-ink dark:text-white-500 sm:text-4xl mb-3">Galeri</h2>
            <p className="text-slate-600 dark:text-slate-300">Beberapa dokumentasi pilihan 📸</p>
          </div>

          <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
            {mainImages.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => {
                  initSlide();
                  setActiveMode('slide');
                }}
                className="group rounded-3xl shadow-sm overflow-hidden relative focus:outline-none focus:ring-2 focus:ring-blue-500"
                style={{
                  aspectRatio: '1',
                  backgroundImage: item.image.includes('http') ? `url(${item.image})` : item.image,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors duration-200 flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 drop-shadow"
                    fill="none" viewBox="0 0 24 24" stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Popup Utama ── */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center p-4 gap-4"
          onClick={() => setActiveMode(null)}
        >
          {/* Backdrop blur */}
          <div className="absolute inset-0 bg-black/75 backdrop-blur-xl" />

          {/* Tombol tutup */}
          <button
            onClick={() => setActiveMode(null)}
            className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center backdrop-blur-sm transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* ── Viewer Gambar Besar ── */}
          <div
            className="relative z-10 w-full max-w-2xl animate-galeri-pop"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Frame gambar */}
            {!isSlide ? (
              /* ── Mode normal: satu gambar penuh ── */
              <div className="relative rounded-2xl overflow-hidden bg-black shadow-2xl" style={{ aspectRatio: '4/3' }}>
                {focusedItem && (
                  <>
                    <img
                      key={`main-${activeMode}`}
                      src={getImageUrl(focusedItem)}
                      alt={focusedItem.title || 'Galeri'}
                      className="w-full h-full object-cover animate-galeri-pop"
                    />
                    {focusedItem.title && (
                      <div className="absolute bottom-0 left-0 right-0 px-4 py-3 bg-gradient-to-t from-black/70 to-transparent">
                        <p className="text-white text-sm font-semibold">{focusedItem.title}</p>
                      </div>
                    )}
                  </>
                )}
              </div>
            ) : (
              /* ── Mode slideshow: tumpukan lembaran foto dinamis ── */
              <div
                className="relative w-full flex items-center justify-center"
                style={{ aspectRatio: '4/3' }}
              >
                {/* 1. Render tumpukan foto (dari belakang ke depan ditumpuk pakai z-index) */}
                {Array.from({ length: Math.min(STACK_CONFIG.count, extraImages.length) })
                  .map((_, i) => {
                    const idx = (queuePos + i) % extraImages.length;
                    const item = extraImages[queueRef.current[idx]];
                    if (!item) return null;

                    const isFront = i === 0;
                    
                    // Interpolasi rotasi: i=0 -> degRange[0], i=max -> degRange[1]
                    const maxI = Math.max(1, Math.min(STACK_CONFIG.count, extraImages.length) - 1);
                    const rotation = STACK_CONFIG.degRange[0] + ((STACK_CONFIG.degRange[1] - STACK_CONFIG.degRange[0]) * (i / maxI));
                    
                    // Efek kedalaman (semakin ke belakang semakin mengecil dan bergeser)
                    const scale = 1 - (i * 0.025);
                    const translateY = i * -6;
                    const translateX = i * (i % 2 === 0 ? 4 : -4);
                    
                    return (
                      <div
                        key={item.id} // key stabil = animasi CSS berjalan otomatis saat index maju!
                        className={`absolute rounded-2xl overflow-hidden border-4 shadow-xl ${
                          isFront ? 'border-white shadow-2xl' : 'border-white/80'
                        }`}
                        style={{
                          width: '95%',
                          aspectRatio: '4/3',
                          transform: `translate(${translateX}px, ${translateY}px) scale(${scale}) rotate(${rotation}deg)`,
                          zIndex: STACK_CONFIG.count - i,
                          backgroundImage: item.image.includes('http') ? `url(${item.image})` : item.image,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          transition: 'all 0.4s cubic-bezier(0.25, 1, 0.5, 1)',
                        }}
                      >
                        {isFront && item.title && (
                          <div className="absolute bottom-0 left-0 right-0 px-4 py-3 bg-gradient-to-t from-black/70 to-transparent">
                            <p className="text-white text-sm font-semibold">{item.title}</p>
                          </div>
                        )}

                        {isFront && (
                          <div className="absolute top-0 left-0 right-0 h-1 bg-white/20 rounded-t-2xl">
                            <div
                              className="h-full bg-white/75 transition-all duration-300 rounded-tl-2xl"
                              style={{ width: `${((queuePos % extraImages.length) + 1) / extraImages.length * 100}%` }}
                            />
                          </div>
                        )}

                        {isFront && (
                          <div
                            className="absolute inset-0 cursor-pointer"
                            onClick={(e) => { e.stopPropagation(); slideAdvance('right'); }}
                          />
                        )}
                      </div>
                    );
                  })
                }

                {/* 2. Render foto yang sedang "dibuang" (animasi swipe out ke kiri bawah) */}
                {outgoingCards.map((card) => (
                  <div
                    key={`out-${card.id}`}
                    className="absolute rounded-2xl overflow-hidden border-4 border-white shadow-2xl animate-throw-bottom-left pointer-events-none"
                    style={{
                      width: '95%',
                      aspectRatio: '4/3',
                      zIndex: STACK_CONFIG.count + 1, // Pastikan di paling depan
                      backgroundImage: card.item.image.includes('http') ? `url(${card.item.image})` : card.item.image,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  />
                ))}

                {/* Tombol prev/next mengambang di kiri & kanan */}
                <button
                  onClick={(e) => { e.stopPropagation(); slideBack(); }}
                  className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1 z-10 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-sm transition-colors shadow-lg"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); slideAdvance('right'); }}
                  className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1 z-10 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-sm transition-colors shadow-lg"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            )}

            {/* ── 5 Preview Kecil di Bawah ── */}
            <div className="mt-3 flex items-center justify-center gap-2">
              {/* Preview 1 & 2 (gambar utama) */}
              {mainImages.slice(0, 2).map((item, idx) => (
                <button
                  key={item.id}
                  onClick={(e) => { e.stopPropagation(); setActiveMode(idx); }}
                  className={`flex-shrink-0 w-14 h-14 rounded-xl overflow-hidden transition-all duration-200 ${!isSlide && activeMode === idx
                    ? 'ring-2 ring-white scale-110 shadow-lg'
                    : 'opacity-60 hover:opacity-90 hover:scale-105'
                    }`}
                >
                  <img src={getImageUrl(item)} alt="" className="w-full h-full object-cover" />
                </button>
              ))}

              {/* Preview ke-3 (tengah): tumpukan lembaran foto ala Instagram Instant */}
              {extraImages.length > 0 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isSlide) initSlide();
                    setActiveMode('slide');
                  }}
                  className={`flex-shrink-0 relative transition-all duration-200 ${isSlide
                    ? 'scale-110'
                    : 'opacity-70 hover:opacity-100 hover:scale-105'
                    }`}
                  style={{ width: '56px', height: '56px' }}
                >
                  {/* Tumpukan mini (max 3 gambar) otomatis menggunakan rumus rotasi STACK_CONFIG */}
                  {Array.from({ length: Math.min(3, extraImages.length) }).map((_, i) => {
                    const item = extraImages[i];
                    const isFront = i === 0;
                    
                    const maxI = Math.max(1, Math.min(3, extraImages.length) - 1);
                    const rotation = STACK_CONFIG.degRange[0] + ((STACK_CONFIG.degRange[1] - STACK_CONFIG.degRange[0]) * (i / maxI));
                    const translateX = i * (i % 2 === 0 ? 1 : -1);
                    const translateY = i * -1;
                    
                    return (
                      <div
                        key={`thumb-${item.id}`}
                        className={`absolute inset-0 rounded-xl overflow-hidden shadow-md border-2 ${
                          isFront ? 'border-white shadow-lg' : 'border-white/80'
                        }`}
                        style={{
                          transform: `translate(${translateX}px, ${translateY}px) scale(${1 - i * 0.05}) rotate(${rotation}deg)`,
                          zIndex: 3 - i,
                          backgroundImage: item.image.includes('http') ? `url(${item.image})` : item.image,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }}
                      >
                        {isFront && (
                          <div className="absolute inset-0 bg-black/45 flex flex-col items-center justify-center">
                            <span className="text-white text-[10px] font-black leading-none">+{extraImages.length}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {/* Ring aktif */}
                  {isSlide && (
                    <div className="absolute -inset-1 rounded-2xl ring-2 ring-purple-400 pointer-events-none" style={{ zIndex: 4 }} />
                  )}
                </button>
              )}

              {/* Preview 4 & 5 (gambar utama sisanya) */}
              {mainImages.slice(2, 4).map((item, localIdx) => {
                const actualIdx = localIdx + 2;
                return (
                  <button
                    key={item.id}
                    onClick={(e) => { e.stopPropagation(); setActiveMode(actualIdx); }}
                    className={`flex-shrink-0 w-14 h-14 rounded-xl overflow-hidden transition-all duration-200 ${!isSlide && activeMode === actualIdx
                      ? 'ring-2 ring-white scale-110 shadow-lg'
                      : 'opacity-60 hover:opacity-90 hover:scale-105'
                      }`}
                  >
                    <img src={getImageUrl(item)} alt="" className="w-full h-full object-cover" />
                  </button>
                );
              })}
            </div>

            {/* Label mode slideshow */}
            {isSlide && (
              <p className="text-center text-white/50 text-xs mt-2">
                Klik gambar atau tombol ← → untuk lanjut · Acak tanpa ulang
              </p>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes galeriPop {
          from { opacity: 0; transform: scale(0.93) translateY(10px); }
          to   { opacity: 1; transform: scale(1)   translateY(0);     }
        }
        .animate-galeri-pop { animation: galeriPop 0.28s cubic-bezier(.22,1,.36,1) both; }

        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(36px); }
          to   { opacity: 1; transform: translateX(0);    }
        }
        .animate-slide-in-right { animation: slideInRight 0.28s ease both; }

        @keyframes slideInLeft {
          from { opacity: 0; transform: translateX(-36px); }
          to   { opacity: 1; transform: translateX(0);     }
        }
        .animate-slide-in-left { animation: slideInLeft 0.28s ease both; }

        @keyframes throwBottomLeft {
          0% { transform: translate(0, 0) scale(1) rotate(0deg); opacity: 1; }
          100% { transform: translate(-150px, 150px) scale(0.6) rotate(-20deg); opacity: 0; }
        }
        .animate-throw-bottom-left { animation: throwBottomLeft 0.4s cubic-bezier(0.25, 1, 0.5, 1) forwards; }
      `}</style>
    </>
  );
}

function useHasScrolled(threshold = 45) {
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > threshold) {
        setHasScrolled(true);
        window.removeEventListener("scroll", onScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return hasScrolled;
}

export default function LandingPage() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const role = localStorage.getItem("role");

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize(); // initial check
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const hasScrolled = useHasScrolled(50);

  const [timelineData, setTimelineData] = useState([]);
  const [kegiatanData, setKegiatanData] = useState([]);
  const [galeriData, setGaleriData] = useState([]);
  const [selectedTimelineId, setSelectedTimelineId] = useState(null);

  // State for Kegiatan Popup Modal
  const [selectedKegiatan, setSelectedKegiatan] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    Promise.all([
      api.get("/public/timelines"),
      api.get("/public/activities"),
      api.get("/public/galleries")
    ]).then(([tlRes, acRes, glRes]) => {
      const tls = tlRes.data?.data || [];
      setTimelineData(tls);
      setKegiatanData(acRes.data?.data || []);
      setGaleriData(glRes.data?.data || []);

      if (tls.length > 0) {
        const defaultId = tls.find(item => item.status === "active")?.id || tls[0].id;
        setSelectedTimelineId(defaultId);
      }
    }).catch(console.error);
  }, []);

  return (
    <>
      <div className="relative">
        <SphereBackground configs={PAGE_SPHERES} style={{ zIndex: 0 }} />

        <div className="relative" style={{ zIndex: 1 }}>

          {/* Hero */}
          <section
            id="beranda"
            className="relative min-h-screen flex items-start overflow-hidden border-b border-white/20"
          >
            <div className="absolute inset-0 bg-grid-pattern bg-[length:32px_32px] opacity-40" style={{ zIndex: 1 }} />
            <SphereBackground configs={HERO_SPHERES} style={{ zIndex: 0 }} />

            <div className="relative mx-auto max-w-7xl px-3 pt-4 sm:pt-6 lg:pt-4 pb-4 w-full sm:px-6 lg:px-8" style={{ zIndex: 2 }}>
              <div className="grid w-full lg:grid-cols-2 items-center">
                <div className="text-center lg:text-left">
                  <span className="inline-flex rounded-full bg-accentSoft px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-accent mb-4">
                    UPT Komputer
                  </span>

                  <h1 className="text-3xl font-black leading-tight text-ink dark:text-white-500 sm:text-5xl lg:text-6xl mb-4">
                    {!user
                      ? "Selamat Datang di UPT Komputer!"
                      : role === "admin"
                        ? `Selamat Datang, Admin ${user.nama}!`
                        : `Selamat Datang, ${user.nama}!`}
                  </h1>

                  <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg leading-7 mb-6">
                    {!user
                      ? "Daftar sekarang untuk mendapatkan informasi terbaru seputar layanan dan kegiatan UPT Komputer!"
                      : role === "admin"
                        ? "Lihat kegiatan terbaru dan kelola informasi dengan mudah."
                        : "Dapatkan pemberitahuan terbaru tentang layanan dan kegiatan UPT Komputer."}
                  </p>

                  <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap justify-center lg:justify-start">
                    {!role ? (
                      <>
                        <button onClick={() => navigate("/pendaftaran/register")} className="button-primary">
                          Ayo Daftar
                        </button>
                        <Link to="/" className="button-secondary">Tentang Kami</Link>
                      </>
                    ) : role === "admin" ? (
                      <>
                        <button onClick={() => navigate("/pendaftaran/admin")} className="button-primary">
                          Dashboard
                        </button>
                        <Link to="/pendaftaran/admin/applicants" className="button-secondary">Lihat Pendaftar</Link>
                      </>
                    ) : (
                      <>
                        <button onClick={() => navigate("/pendaftaran/dashboard")} className="button-primary">
                          Lihat Pemberitahuan
                        </button>
                        <Link to="/pendaftaran/change-password" className="button-secondary">Ganti Password</Link>
                      </>
                    )}
                  </div>
                </div>

                <div className="hidden lg:flex justify-center">
                  <div
                    className="flex flex-col items-center justify-center text-white"
                    style={{
                      width: "100%",
                      maxWidth: "450px",
                      aspectRatio: "1",
                    }}
                  ><img src={logo} alt="" />
                  </div>
                </div>
                {/* Information Bar or Quick Access */}
                {hasScrolled && (
                  <div
                    style={{ animation: "slideUp 1s ease forwards" }}
                    className="lg:col-span-2 mt-8 md:mt-12">
                    <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
                      {FEATURE_CARDS[!role ? "public" : role === "admin" ? "admin" : "user"].map((card, idx) => (
                        <div key={idx} className="rounded-3xl shadow-lg p-6 text-ink dark:text-white-500 flex flex-col items-center justify-center min-h-[200px] border border-blue-200 dark:border-blue-900/50 bg-gradient-to-br from-blue-50/90 to-blue-100/90 dark:from-slate-800/90 dark:to-slate-900/90 backdrop-blur-md">
                          <div style={{ fontSize: "3rem" }} className="mb-3">{card.icon}</div>
                          <h4 className="font-bold text-lg text-center mb-2">{card.title}</h4>
                          <p className="text-sm text-center text-slate-600 dark:text-slate-300">{card.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Timeline Pendaftaran - FIXED VERSION */}
          <section id="timeline" className="relative py-12 sm:py-16 lg:py-20">
            <div className="absolute inset-0 bg-grid-pattern bg-[length:32px_32px] opacity-40" style={{ zIndex: 1 }} />
            <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 relative z-10">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-black text-ink dark:text-white-500 sm:text-4xl mb-3">Timeline Pendaftaran</h2>
                <p className="text-slate-600 dark:text-slate-300">Klik pada timeline untuk melihat detail</p>
              </div>

              {/* DESKTOP LAYOUT */}
              <div className="hidden md:grid md:grid-cols-6 gap-8">
                <div className="relative hidden md:block order-1"></div>

                {/* LEFT SIDE - TIMELINE FLOW */}
                <div className="relative order-2 col-span-1 md:col-span-1">
                  <div className="space-y-4 md:space-y-6">
                    {timelineData.map((item, idx) => {
                      const isSelected = selectedTimelineId === item.id;
                      const isCurrentActive = item.status === "active";

                      const lastActiveIdx = timelineData.reduce((acc, t, i) => t.status === "active" ? i : acc, -1);
                      const isPostActive = idx < lastActiveIdx;
                      const isPostActiveLine = idx <= lastActiveIdx - 1;

                      return (
                        <div key={item.id} className="relative flex items-center cursor-pointer transition-all hover:scale-105" onClick={() => setSelectedTimelineId(item.id)}>
                          {/* VERTICAL LINE */}
                          {idx < timelineData.length - 1 && (
                            <div className={`absolute left-4 md:left-6 top-10 md:top-12 w-1 h-16 transition-colors ${isPostActiveLine ? "bg-blue-600" : "bg-slate-300"
                              }`} />
                          )}

                          {/* CIRCLE */}
                          <div className={`relative z-10 flex-shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-white font-bold text-base md:text-lg shadow-lg transition-all ${isCurrentActive
                            ? "bg-gradient-to-br from-yellow-500 to-yellow-600"
                            : isPostActive
                              ? "bg-gradient-to-br from-blue-600 to-blue-700"
                              : "bg-slate-400"
                            } ${isSelected ? "ring-4 ring-blue-500 scale-110" : ""
                            }`}>
                            {item.icon}
                          </div>

                          {/* TITLE */}
                          <div className={`ml-2 md:ml-4 transition-colors ${isSelected
                            ? "text-blue-900 dark:text-blue-400 font-bold"
                            : isCurrentActive
                              ? "text-yellow-600 dark:text-yellow-500 font-bold"
                              : isPostActive
                                ? "text-blue-600 dark:text-blue-400 font-semibold"
                                : "text-slate-500 dark:text-slate-400"
                            }`}>
                            <h4 className="text-sm md:text-base">{item.title}</h4>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="relative hidden md:block order-3"></div>

                {/* RIGHT SIDE - DESCRIPTION CARD (Desktop) */}
                <div className="relative order-4 col-span-1 md:col-span-2">
                  {timelineData.map((item) => {
                    const isSelected = selectedTimelineId === item.id;
                    return (
                      isSelected && (
                        <div
                          key={item.id}
                          className={`rounded-3xl p-6 shadow-lg border-2 transition-all animate-fade-in ${item.status === "active"
                            ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20"
                            : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50"
                            }`}
                        >
                          {/* ICON */}
                          <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full text-2xl mb-3 ${item.status === "active"
                            ? "bg-blue-100 dark:bg-blue-900/50"
                            : "bg-slate-200 dark:bg-slate-700"
                            }`}>
                            {item.icon}
                          </div>

                          {/* DATE */}
                          <p className={`text-sm font-semibold mb-2 ${item.status === "active" ? "text-blue-600 dark:text-blue-400" : "text-slate-500 dark:text-slate-400"
                            }`}>
                            {item.date}
                          </p>

                          {/* TITLE */}
                          <h4 className={`font-bold text-lg mb-2 ${item.status === "active" ? "text-ink dark:text-white-500" : "text-slate-600 dark:text-slate-300"
                            }`}>
                            {item.title}
                          </h4>

                          {/* DESCRIPTION */}
                          <p className={`text-sm leading-6 mb-4 ${item.status === "active" ? "text-slate-600 dark:text-slate-300" : "text-slate-500 dark:text-slate-400"
                            }`}>
                            {item.description}
                          </p>

                          {/* STATUS BADGE */}
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${item.status === "active"
                            ? "bg-blue-600 text-white"
                            : "bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                            }`}>
                            {item.status === "active" ? "Aktif" : item.status === "post-active" ? "Berakhir" : "Nanti"}
                          </span>
                        </div>
                      )
                    );
                  })}
                </div>
              </div>

              {/* MOBILE LAYOUT - Vertical Stack */}
              <div className="md:hidden space-y-6">
                {/* TIMELINE - Full Width */}
                <div className="space-y-3">
                  {timelineData.map((item, idx) => {
                    const isSelected = selectedTimelineId === item.id;
                    const isCurrentActive = item.status === "active";

                    const lastActiveIdx = timelineData.reduce((acc, t, i) => t.status === "active" ? i : acc, -1);
                    const isPostActive = idx < lastActiveIdx;
                    const isPostActiveLine = idx <= lastActiveIdx - 1;

                    return (
                      <div
                        key={item.id}
                        className="relative flex items-center cursor-pointer transition-all active:scale-95"
                        onClick={() => setSelectedTimelineId(item.id)}
                      >
                        {/* VERTICAL LINE */}
                        {idx < timelineData.length - 1 && (
                          <div
                            className={`absolute left-5 top-10 w-1 h-12 transition-colors ${isPostActiveLine ? "bg-blue-600" : "bg-slate-300"
                              }`}
                          />
                        )}

                        {/* CIRCLE */}
                        <div
                          className={`relative z-10 flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-base shadow-lg transition-all ${isCurrentActive
                            ? "bg-gradient-to-br from-yellow-500 to-yellow-600"
                            : isPostActive
                              ? "bg-gradient-to-br from-blue-600 to-blue-700"
                              : "bg-slate-400"
                            } ${isSelected ? "ring-4 ring-blue-500 scale-110" : ""}`}
                        >
                          {item.icon}
                        </div>

                        {/* TITLE AND DATE */}
                        <div className="ml-4 flex-1">
                          <h4
                            className={`text-sm font-semibold transition-colors ${isSelected
                              ? "text-blue-900 dark:text-blue-400"
                              : isCurrentActive
                                ? "text-yellow-600 dark:text-yellow-500"
                                : isPostActive
                                  ? "text-blue-600 dark:text-blue-400"
                                  : "text-slate-500 dark:text-slate-400"
                              }`}
                          >
                            {item.title}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {item.date_string}
                          </p>
                        </div>

                        {/* INDICATOR */}
                        {isSelected && (
                          <div className="ml-2 w-2 h-2 bg-blue-600 rounded-full" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* DESCRIPTION CARD - Full Width Below Timeline */}
                <div>
                  {timelineData.map((item) => {
                    const isSelected = selectedTimelineId === item.id;
                    return (
                      isSelected && (
                        <div
                          key={item.id}
                          className={`rounded-2xl p-5 shadow-lg border-2 transition-all animate-fade-in ${item.status === "active"
                            ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20"
                            : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50"
                            }`}
                        >
                          {/* ICON */}
                          <div
                            className={`inline-flex items-center justify-center w-10 h-10 rounded-full text-xl mb-3 ${item.status === "active"
                              ? "bg-blue-100 dark:bg-blue-900/50"
                              : "bg-slate-200 dark:bg-slate-700"
                              }`}
                          >
                            {item.icon}
                          </div>

                          {/* TITLE */}
                          <h4
                            className={`font-bold text-base mb-2 ${item.status === "active"
                              ? "text-ink dark:text-white-500"
                              : "text-slate-600 dark:text-slate-300"
                              }`}
                          >
                            {item.title}
                          </h4>

                          {/* DATE */}
                          <p
                            className={`text-xs font-semibold mb-3 ${item.status === "active"
                              ? "text-blue-600 dark:text-blue-400"
                              : "text-slate-500 dark:text-slate-400"
                              }`}
                          >
                            {item.date_string}
                          </p>

                          {/* DESCRIPTION */}
                          <p
                            className={`text-sm leading-5 mb-4 ${item.status === "active"
                              ? "text-slate-600 dark:text-slate-300"
                              : "text-slate-500 dark:text-slate-400"
                              }`}
                          >
                            {item.description}
                          </p>

                          {/* STATUS BADGE */}
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${item.status === "active"
                              ? "bg-blue-600 text-white"
                              : "bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                              }`}
                          >
                            {item.status === "active" ? "Aktif" : item.status === "post-active" ? "Berakhir" : "Nanti"}
                          </span>
                        </div>
                      )
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Dokumentasi */}
          <section id="kegiatan" className="relative py-12 sm:py-16 lg:py-20 bg-slate-50 dark:bg-black-600/50">
            <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-black text-ink dark:text-white-500 sm:text-4xl mb-3">Kegiatan</h2>
                <p className="text-slate-600 dark:text-slate-300">Dokumentasi aktivitas dan kegiatan terbaru ✨</p>
              </div>
              <div className="grid gap-6 md:grid-cols-3">
                {kegiatanData.map((kegiatan) => (
                  <div key={kegiatan.id} className="panel rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition bg-white dark:bg-slate-800">
                    <div style={{ height: 220, background: kegiatan.image, backgroundImage: kegiatan.image.includes('http') ? `url(${kegiatan.image})` : kegiatan.image, backgroundSize: 'cover', backgroundPosition: 'center' }} />
                    <div className="p-6">
                      <h5 className="font-bold text-ink dark:text-white-500 mb-2">{kegiatan.title}</h5>
                      <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">{kegiatan.description}</p>
                      <button
                        onClick={() => {
                          setSelectedKegiatan(kegiatan);
                          setCurrentImageIndex(0);
                        }}
                        className="button-secondary text-sm">
                        {kegiatan.button_text || "Detail"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Popup Modal Kegiatan */}
              {selectedKegiatan && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm transition-opacity">
                  <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row shadow-2xl relative animate-fade-in">

                    {/* Close Button */}
                    <button
                      onClick={() => setSelectedKegiatan(null)}
                      className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center rounded-full bg-black/20 hover:bg-black/40 text-white transition-colors"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>

                    {/* Wadah Foto (Slider) */}
                    <div className="w-full md:w-1/2 relative bg-slate-100 dark:bg-black-600 flex items-center justify-center overflow-hidden">
                      <div
                        className="w-full aspect-square transition-all duration-500"
                        style={{
                          backgroundImage: `url(${selectedKegiatan.images ? selectedKegiatan.images[currentImageIndex] : selectedKegiatan.image})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center'
                        }}
                      />

                      {/* Navigasi Slider (hanya tampil jika ada array images & > 1) */}
                      {selectedKegiatan.images && selectedKegiatan.images.length > 1 && (
                        <>
                          <button
                            onClick={() => setCurrentImageIndex(prev => prev === 0 ? selectedKegiatan.images.length - 1 : prev - 1)}
                            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-white/50 hover:bg-white text-ink shadow-md transition-colors"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                          </button>
                          <button
                            onClick={() => setCurrentImageIndex(prev => prev === selectedKegiatan.images.length - 1 ? 0 : prev + 1)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-white/50 hover:bg-white text-ink shadow-md transition-colors"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </button>

                          {/* Dot Indicators */}
                          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                            {selectedKegiatan.images.map((_, idx) => (
                              <button
                                key={idx}
                                onClick={() => setCurrentImageIndex(idx)}
                                className={`w-2.5 h-2.5 rounded-full transition-all ${currentImageIndex === idx ? "bg-white scale-125" : "bg-white/50 hover:bg-white/75"}`}
                              />
                            ))}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Wadah Deskripsi */}
                    <div className="w-full md:w-1/2 p-8 md:p-10 flex flex-col max-h-[50vh] md:max-h-full overflow-y-auto">
                      <h3 className="text-2xl md:text-3xl font-black text-ink dark:text-white-500 mb-4 leading-tight">
                        {selectedKegiatan.title}
                      </h3>
                      <div className="w-16 h-1.5 bg-orange-500 rounded-full mb-6"></div>

                      <div className="text-slate-600 dark:text-slate-300 text-sm md:text-base leading-relaxed space-y-4">
                        <p>{selectedKegiatan.description}</p>
                        {selectedKegiatan.full_description && (
                          <p>{selectedKegiatan.full_description}</p>
                        )}
                      </div>

                      {/* Informasi tambahan jika ada */}
                      {selectedKegiatan.date && (
                        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
                          <p className="text-sm text-slate-500 font-semibold uppercase tracking-wider">Tanggal Kegiatan</p>
                          <p className="text-ink dark:text-white mt-1">{selectedKegiatan.date}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Galeri */}
          <GaleriSection galeriData={galeriData} />

          {/* Footer */}
          <Footer />
        </div>

        <style>{`
          html { scroll-behavior: smooth; }
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          .animate-fade-in {
            animation: fadeIn 0.3s ease-in-out;
          }
          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(32px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}</style>
      </div>
    </>
  );
}
