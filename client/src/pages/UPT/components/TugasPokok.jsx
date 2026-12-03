import React, { useMemo } from "react";
import { motion } from "framer-motion";
import getScrollAnimation from "../utils/getScrollAnimation";
import ScrollAnimationWrapper from "./Layout/ScrollAnimationWrapper";

const DUTIES = [
  {
    id: 1,
    icon: "🖥️",
    title: "Pengelolaan Lab Komputer",
    desc: "Mengoperasikan, merawat, dan mengembangkan sarana laboratorium komputer untuk mendukung kegiatan akademik.",
    color: "from-orange-400 to-orange-600",
    bg: "bg-orange-50 border-orange-200",
    text: "text-orange-600",
  },
  {
    id: 2,
    icon: "🌐",
    title: "Pengelolaan Jaringan & Server",
    desc: "Mengelola infrastruktur jaringan kampus, server, dan layanan internet agar tetap stabil dan aman.",
    color: "from-blue-400 to-blue-600",
    bg: "bg-blue-50 border-blue-200",
    text: "text-blue-600",
  },
  {
    id: 3,
    icon: "📚",
    title: "Lab Bahasa & Pelatihan",
    desc: "Menyelenggarakan program pelatihan bahasa asing dan sertifikasi kompetensi bagi mahasiswa.",
    color: "from-emerald-400 to-emerald-600",
    bg: "bg-emerald-50 border-emerald-200",
    text: "text-emerald-600",
  },
  {
    id: 4,
    icon: "🔧",
    title: "Pemeliharaan Perangkat",
    desc: "Melakukan perawatan berkala dan perbaikan hardware/software seluruh fasilitas UPT.",
    color: "from-purple-400 to-purple-600",
    bg: "bg-purple-50 border-purple-200",
    text: "text-purple-600",
  },
  {
    id: 5,
    icon: "📋",
    title: "Administrasi & Layanan",
    desc: "Mengelola administrasi peminjaman ruang, absensi, dan pelaporan operasional UPT.",
    color: "from-pink-400 to-pink-600",
    bg: "bg-pink-50 border-pink-200",
    text: "text-pink-600",
  },
  {
    id: 6,
    icon: "🔒",
    title: "Keamanan Data & Sistem",
    desc: "Menjamin keamanan data akademik, backup rutin, dan perlindungan sistem dari ancaman siber.",
    color: "from-yellow-400 to-yellow-600",
    bg: "bg-yellow-50 border-yellow-200",
    text: "text-yellow-700",
  },
];

/* decorative floating blob */
const Blob = ({ className }) => (
  <div
    className={`absolute rounded-full opacity-20 blur-3xl pointer-events-none ${className}`}
  />
);

const TugasPokok = () => {
  const scrollAnimation = useMemo(() => getScrollAnimation(), []);

  return (
    <section className="relative w-full py-20 overflow-hidden" id="tugas">
      {/* decorative blobs */}
      <Blob className="w-80 h-80 bg-orange-300 -top-20 -left-20" />
      <Blob className="w-60 h-60 bg-blue-300 bottom-10 right-0" />

      <div className="max-w-screen-xl px-6 sm:px-8 lg:px-16 mx-auto relative z-10">
        {/* heading */}
        <ScrollAnimationWrapper className="flex flex-col items-center text-center mb-14">
          <motion.span
            variants={scrollAnimation}
            className="text-orange-500 text-sm font-semibold tracking-widest uppercase mb-2"
          >
            Fungsi & Peran
          </motion.span>
          <motion.h2
            variants={scrollAnimation}
            className="text-3xl sm:text-4xl font-bold text-black-600 leading-snug"
          >
            Tugas Pokok UPT
          </motion.h2>
          <motion.p
            variants={scrollAnimation}
            className="mt-3 text-black-500 max-w-xl"
          >
            Setiap unit memiliki peran strategis dalam mendukung proses belajar mengajar dan
            pengelolaan infrastruktur teknologi kampus.
          </motion.p>
        </ScrollAnimationWrapper>

        {/* bubble grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {DUTIES.map((duty, i) => (
            <ScrollAnimationWrapper
              key={duty.id}
              viewport={{ once: true, amount: 0.15 }}
            >
              <motion.div
                variants={scrollAnimation}
                custom={{ duration: 1 + i * 0.15 }}
                whileHover={{ y: -6, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 250, damping: 20 }}
                className={`relative border ${duty.bg} rounded-3xl p-6 shadow-md hover:shadow-xl transition-shadow cursor-default flex flex-col gap-4`}
              >
                {/* gradient top bar */}
                <div
                  className={`absolute top-0 left-6 right-6 h-1 rounded-full bg-gradient-to-r ${duty.color} opacity-70`}
                />

                {/* icon bubble */}
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-md bg-gradient-to-br ${duty.color} text-white`}
                >
                  {duty.icon}
                </div>

                <div>
                  <h4 className={`font-bold text-base ${duty.text} mb-1`}>
                    {duty.title}
                  </h4>
                  <p className="text-sm text-black-500 leading-relaxed">{duty.desc}</p>
                </div>
              </motion.div>
            </ScrollAnimationWrapper>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TugasPokok;
