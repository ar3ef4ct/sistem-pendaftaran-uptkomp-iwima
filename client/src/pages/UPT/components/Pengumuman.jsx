import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import api from "../../../lib/api";

const Pengumuman = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsToShow, setItemsToShow] = useState(3);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const containerRef = useRef(null);

  // Data pengumuman dinamis
  const [pengumumanList, setPengumumanList] = useState([]);

  useEffect(() => {
    api.get("/public/announcements")
      .then(res => setPengumumanList(res.data?.data || []))
      .catch(err => console.error(err));
  }, []);

  // Handle responsive
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 640) {
        setItemsToShow(1);
      } else if (width < 1024) {
        setItemsToShow(2);
      } else {
        setItemsToShow(3);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Navigation
  const goToPrevious = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? pengumumanList.length - itemsToShow : prev - 1
    );
  };

  const goToNext = () => {
    setCurrentIndex((prev) =>
      prev >= pengumumanList.length - itemsToShow ? 0 : prev + 1
    );
  };

  // Touch handling untuk mobile swipe
  const handleTouchStart = (e) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = (e) => {
    setTouchEnd(e.changedTouches[0].clientX);
    if (touchStart - e.changedTouches[0].clientX > 50) {
      goToNext();
    } else if (e.changedTouches[0].clientX - touchStart > 50) {
      goToPrevious();
    }
  };

  // Animations
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } },
    exit: { opacity: 0, scale: 0.95, transition: { duration: 0.3 } },
  };

  const visibleItems = pengumumanList.slice(
    currentIndex,
    currentIndex + itemsToShow
  );

  return (
    <section
      className="w-full min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 py-16 md:py-24 overflow-hidden text-slate-900 transition-colors duration-300 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 dark:text-white"
      id="pengumuman"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <motion.div
          className="text-center mb-16 md:mb-20"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
        >
          <motion.h2
            variants={itemVariants}
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 mb-4 leading-tight dark:text-white"
          >
            Pengumuman & Kegiatan Terbaru
          </motion.h2>
          <motion.p
            variants={itemVariants}
            className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed dark:text-gray-400"
          >
            Pantau terus informasi akademik pendaftaran, pelatihan bahasa,
            program kegiatan, dan status operasional laboratorium.
          </motion.p>
        </motion.div>

        {/* Carousel Container */}
        <div
          className="relative w-full"
          ref={containerRef}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Cards Grid */}
          <div className={`grid gap-6 mb-8 w-full ${
            visibleItems.length === 1 
              ? "grid-cols-1 max-w-md mx-auto" 
              : visibleItems.length === 2 
                ? "grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto" 
                : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
          }`}>
            {visibleItems.map((item) => (
              <motion.div
                key={item.id}
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="h-full"
              >
                <div className="group h-full flex flex-col rounded-2xl border border-slate-200/50 bg-white/10 p-6 backdrop-blur-2xl shadow-lg transition-all duration-300 hover:border-orange-500/50 hover:shadow-2xl hover:shadow-orange-500/10 dark:border-slate-700/60 dark:bg-slate-950/40">
                  {/* Tag & Date */}
                  <div className="mb-4 flex flex-col gap-2 border-b border-slate-200/70 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700/30">
                    <span
                      className={`inline-flex w-fit rounded-full border px-3 py-1.5 text-xs font-semibold ${item.tagColor}`}
                    >
                      {item.tag}
                    </span>
                    <span className="whitespace-nowrap text-xs text-slate-500 dark:text-gray-500">
                      {item.dateString}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="mb-6 flex-grow">
                    <h3 className="mb-3 text-lg font-bold text-slate-900 transition-colors group-hover:text-orange-400 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="min-h-[4.5rem] text-sm leading-relaxed text-slate-600 line-clamp-3 dark:text-gray-400">
                      {item.content}
                    </p>
                  </div>

                  {/* Button */}
                  <Link to={item.buttonUrl} className="block w-full" onClick={() => window.scrollTo({ top: 0, left: 0, behavior: "auto" })}>
                    <button className="w-full rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition-all duration-300 transform hover:scale-105 hover:from-orange-600 hover:to-orange-700 active:scale-95">
                      {item.buttonText}
                    </button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Navigation */}
          {pengumumanList.length > itemsToShow && (
            <div className="flex items-center justify-end gap-3 mt-8">
              <button
                onClick={goToPrevious}
                className="flex-center rounded-full border border-slate-300 p-3 text-slate-600 transition-all duration-300 hover:border-orange-500/50 hover:bg-orange-500/10 hover:text-orange-400 dark:border-slate-700 dark:text-gray-400"
                aria-label="Previous slide"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={goToNext}
                className="flex-center rounded-full border border-slate-300 p-3 text-slate-600 transition-all duration-300 hover:border-orange-500/50 hover:bg-orange-500/10 hover:text-orange-400 dark:border-slate-700 dark:text-gray-400"
                aria-label="Next slide"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}

          {/* Dot Indicators */}
          {pengumumanList.length > itemsToShow && (
            <div className="flex items-center justify-center gap-2 mt-8">
              {Array.from({
                length: Math.ceil(
                  pengumumanList.length / itemsToShow
                ),
              }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index * itemsToShow)}
                  className={`h-2 rounded-full transition-all duration-300 ${index === Math.floor(currentIndex / itemsToShow)
                    ? "w-8 bg-orange-500"
                    : "w-2 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700 dark:hover:bg-slate-600"
                    }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Pengumuman;