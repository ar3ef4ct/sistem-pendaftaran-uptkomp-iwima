import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import getScrollAnimation from "../utils/getScrollAnimation";
import ScrollAnimationWrapper from "./Layout/ScrollAnimationWrapper";
import { IoClose, IoChevronBack, IoChevronForward, IoExpand } from "react-icons/io5";

/* ─────────────────────────── data ─────────────────────────── */
const CATEGORIES = ["Semua", "Laboratorium", "Kegiatan", "Fasilitas", "Pelatihan"];

const GALLERY_ITEMS = [
  {
    id: 1,
    src: "/assets/gallery/lab-1.jpg",
    fallback: "https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=600&q=80",
    title: "Lab Komputer A",
    category: "Laboratorium",
    span: "col-span-2 row-span-2",
  },
  {
    id: 2,
    src: "/assets/gallery/kegiatan-1.jpg",
    fallback: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=600&q=80",
    title: "Seminar Teknologi",
    category: "Kegiatan",
    span: "",
  },
  {
    id: 3,
    src: "/assets/gallery/fasilitas-1.jpg",
    fallback: "https://images.unsplash.com/photo-1562564055-71e051d33c19?w=600&q=80",
    title: "Ruang Server",
    category: "Fasilitas",
    span: "",
  },
  {
    id: 4,
    src: "/assets/gallery/pelatihan-1.jpg",
    fallback: "https://images.unsplash.com/photo-1543269865-cbf427effbad?w=600&q=80",
    title: "Pelatihan Bahasa Inggris",
    category: "Pelatihan",
    span: "",
  },
  {
    id: 5,
    src: "/assets/gallery/lab-2.jpg",
    fallback: "https://images.unsplash.com/photo-1588702547919-26089e690ecc?w=600&q=80",
    title: "Lab Bahasa",
    category: "Laboratorium",
    span: "",
  },
  {
    id: 6,
    src: "/assets/gallery/kegiatan-2.jpg",
    fallback: "https://images.unsplash.com/photo-1511578314322-379afb476865?w=600&q=80",
    title: "Workshop IoT",
    category: "Kegiatan",
    span: "col-span-2",
  },
  {
    id: 7,
    src: "/assets/gallery/fasilitas-2.jpg",
    fallback: "https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=600&q=80",
    title: "Perangkat Jaringan",
    category: "Fasilitas",
    span: "",
  },
  {
    id: 8,
    src: "/assets/gallery/pelatihan-2.jpg",
    fallback: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&q=80",
    title: "Sertifikasi TOEFL",
    category: "Pelatihan",
    span: "",
  },
  {
    id: 9,
    src: "/assets/gallery/lab-3.jpg",
    fallback: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&q=80",
    title: "Lab Komputer B",
    category: "Laboratorium",
    span: "",
  },
];

/* ─────────────────────────── Lightbox ─────────────────────────── */
function Lightbox({ items, index, onClose, onPrev, onNext }) {
  const item = items[index];
  return (
    <motion.div
      key="lightbox"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.88, opacity: 0 }}
        transition={{ duration: 0.22 }}
        className="relative max-w-3xl w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={item.src}
          alt={item.title}
          onError={(e) => { e.currentTarget.src = item.fallback; }}
          className="w-full max-h-[75vh] object-cover rounded-2xl shadow-2xl"
        />
        {/* title */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent rounded-b-2xl p-5">
          <p className="text-white font-semibold text-lg">{item.title}</p>
          <p className="text-orange-300 text-sm">{item.category}</p>
        </div>
        {/* close */}
        <button
          onClick={onClose}
          className="absolute -top-4 -right-4 bg-white rounded-full w-9 h-9 flex items-center justify-center shadow-lg hover:bg-red-50 transition"
        >
          <IoClose className="w-5 h-5 text-gray-600" />
        </button>
        {/* prev */}
        <button
          onClick={onPrev}
          className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 rounded-full w-10 h-10 flex items-center justify-center shadow-lg hover:bg-orange-100 transition"
        >
          <IoChevronBack className="w-5 h-5 text-gray-700" />
        </button>
        {/* next */}
        <button
          onClick={onNext}
          className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 rounded-full w-10 h-10 flex items-center justify-center shadow-lg hover:bg-orange-100 transition"
        >
          <IoChevronForward className="w-5 h-5 text-gray-700" />
        </button>
        {/* counter */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-black/50 text-white text-xs px-3 py-1 rounded-full backdrop-blur-sm">
          {index + 1} / {items.length}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ─────────────────────────── GalleryCard ─────────────────────────── */
function GalleryCard({ item, onClick }) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      className={`relative group overflow-hidden rounded-2xl shadow-md cursor-pointer ${item.span}`}
      onClick={onClick}
    >
      <img
        src={item.src}
        alt={item.title}
        onError={(e) => { e.currentTarget.src = item.fallback; }}
        className="w-full h-full object-cover min-h-[180px] transition-transform duration-500 group-hover:scale-110"
      />
      {/* overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
        <p className="text-white font-semibold text-sm">{item.title}</p>
        <p className="text-orange-300 text-xs">{item.category}</p>
      </div>
      {/* expand icon */}
      <div className="absolute top-3 right-3 bg-white/80 backdrop-blur-sm rounded-full w-8 h-8 flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow">
        <IoExpand className="w-4 h-4 text-gray-700" />
      </div>
    </motion.div>
  );
}

/* ─────────────────────────── main component ─────────────────────────── */
const GaleriSection = () => {
  const scrollAnimation = useMemo(() => getScrollAnimation(), []);
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const filtered =
    activeCategory === "Semua"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((i) => i.category === activeCategory);

  const openLightbox = (idx) => setLightboxIndex(idx);
  const closeLightbox = () => setLightboxIndex(null);
  const goPrev = () =>
    setLightboxIndex((i) => (i - 1 + filtered.length) % filtered.length);
  const goNext = () =>
    setLightboxIndex((i) => (i + 1) % filtered.length);

  return (
    <section className="w-full py-20" id="galeri">
      <div className="max-w-screen-xl px-6 sm:px-8 lg:px-16 mx-auto">
        {/* heading */}
        <ScrollAnimationWrapper className="flex flex-col items-center text-center mb-10">
          <motion.span
            variants={scrollAnimation}
            className="text-orange-500 text-sm font-semibold tracking-widest uppercase mb-2"
          >
            Dokumentasi
          </motion.span>
          <motion.h2
            variants={scrollAnimation}
            className="text-3xl sm:text-4xl font-bold text-black-600 leading-snug"
          >
            Galeri UPT
          </motion.h2>
          <motion.p
            variants={scrollAnimation}
            className="mt-3 text-black-500 max-w-xl"
          >
            Dokumentasi kegiatan, fasilitas, dan program-program unggulan UPT Laboratorium Komputer dan Bahasa.
          </motion.p>
        </ScrollAnimationWrapper>

        {/* filter tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${
                activeCategory === cat
                  ? "bg-orange-500 text-white border-orange-500 shadow-md"
                  : "bg-white text-black-500 border-gray-200 hover:border-orange-400 hover:text-orange-500"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* masonry-like grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 auto-rows-[200px] gap-4"
          >
            {filtered.map((item, idx) => (
              <GalleryCard
                key={item.id}
                item={item}
                onClick={() => openLightbox(idx)}
              />
            ))}
          </motion.div>
        </AnimatePresence>

        {filtered.length === 0 && (
          <p className="text-center text-black-500 py-12">Belum ada foto di kategori ini.</p>
        )}
      </div>

      {/* lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <Lightbox
            key="lb"
            items={filtered}
            index={lightboxIndex}
            onClose={closeLightbox}
            onPrev={goPrev}
            onNext={goNext}
          />
        )}
      </AnimatePresence>
    </section>
  );
};

export default GaleriSection;
