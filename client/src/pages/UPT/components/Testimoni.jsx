import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

const Testimoni = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsToShow, setItemsToShow] = useState(3);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const containerRef = useRef(null);

  // Data testimonial
  const listTestimoni = [
    {
      name: "Andi Saputra",
      image: "/assets/people-1.png",
      city: "Informatika",
      country: "2023",
      rating: "4.8",
      testimoni:
        "Fasilitas lab sangat membantu dalam mengerjakan tugas akhir. Komputer selalu terawat dan koneksi internet stabil.",
    },
    {
      name: "Siti Rahma",
      image: "/assets/people-2.png",
      city: "Sistem Informasi",
      country: "2024",
      rating: "4.9",
      testimoni:
        "Pelatihan bahasa yang diselenggarakan UPT sangat bermanfaat. Tutornya kompeten dan materi mudah dipahami.",
    },
    {
      name: "Budi Santoso",
      image: "/assets/people-3.png",
      city: "Teknik Komputer",
      country: "2023",
      rating: "4.7",
      testimoni:
        "Respon dari admin sangat cepat ketika ada masalah dengan software di lab. Sangat membantu kelancaran praktikum.",
    },
    {
      name: "Rina Sari",
      image: "/assets/people-1.png",
      city: "Manajemen",
      country: "2025",
      rating: "4.5",
      testimoni:
        "Ruang lab nyaman dan bersih. AC selalu dingin, membuat proses belajar menjadi lebih fokus.",
    },
  ];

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
      prev === 0 ? listTestimoni.length - itemsToShow : prev - 1
    );
  };

  const goToNext = () => {
    setCurrentIndex((prev) =>
      prev >= listTestimoni.length - itemsToShow ? 0 : prev + 1
    );
  };

  // Touch handling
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

  // Render star rating
  const renderStars = (rating) => {
    const stars = [];
    const ratingNum = parseFloat(rating);
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Star
          key={i}
          size={16}
          className={`${i < Math.floor(ratingNum)
            ? "fill-yellow-400 text-yellow-400"
            : "text-gray-600"
            }`}
        />
      );
    }
    return stars;
  };

  const visibleItems = listTestimoni.slice(
    currentIndex,
    currentIndex + itemsToShow
  );

  return (
    <section
      className="w-full min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 py-16 md:py-24 overflow-hidden"
      id="testimonial"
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
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 leading-tight"
          >
            Apa Kata Mereka
          </motion.h2>
          <motion.p
            variants={itemVariants}
            className="text-gray-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed"
          >
            Pengalaman nyata dari mahasiswa dan pengguna UPT Laboratorium
            Komputer. Kepuasan mereka adalah prioritas kami.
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {visibleItems.map((item, idx) => (
              <motion.div
                key={idx}
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="h-full"
              >
                <div className="group h-full flex flex-col bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl border border-slate-700/50 hover:border-orange-500/50 rounded-2xl p-6 transition-all duration-300 hover:shadow-2xl hover:shadow-orange-500/10">
                  {/* Rating Stars */}
                  <div className="flex items-center gap-1 mb-4">
                    {renderStars(item.rating)}
                    <span className="ml-2 text-sm font-semibold text-gray-300">
                      {item.rating}
                    </span>
                  </div>

                  {/* Testimonial Text */}
                  <p className="text-gray-300 italic mb-6 leading-relaxed flex-grow">
                    "{item.testimoni}"
                  </p>

                  {/* Divider */}
                  <div className="border-t border-slate-700/30 mb-6"></div>

                  {/* Profile Section */}
                  <div className="flex items-center gap-4">
                    {/* Profile Image */}
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 p-0.5">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full rounded-full object-cover bg-slate-800"
                        />
                      </div>
                    </div>

                    {/* Profile Info */}
                    <div className="flex-grow min-w-0">
                      <h4 className="text-white font-bold text-sm truncate group-hover:text-orange-400 transition-colors">
                        {item.name}
                      </h4>
                      <p className="text-gray-400 text-xs">
                        {item.city} • {item.country}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Navigation */}
          {listTestimoni.length > itemsToShow && (
            <div className="flex items-center justify-end gap-3 mt-8">
              <button
                onClick={goToPrevious}
                className="p-3 rounded-full border border-slate-700 text-gray-400 hover:text-orange-400 hover:border-orange-500/50 hover:bg-orange-500/10 transition-all duration-300"
                aria-label="Previous testimonial"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={goToNext}
                className="p-3 rounded-full border border-slate-700 text-gray-400 hover:text-orange-400 hover:border-orange-500/50 hover:bg-orange-500/10 transition-all duration-300"
                aria-label="Next testimonial"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}

          {/* Dot Indicators */}
          {listTestimoni.length > itemsToShow && (
            <div className="flex items-center justify-center gap-2 mt-8">
              {Array.from({
                length: Math.ceil(listTestimoni.length / itemsToShow),
              }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index * itemsToShow)}
                  className={`h-2 rounded-full transition-all duration-300 ${index === Math.floor(currentIndex / itemsToShow)
                    ? "w-8 bg-orange-500"
                    : "w-2 bg-slate-700 hover:bg-slate-600"
                    }`}
                  aria-label={`Go to testimonial group ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Testimoni;