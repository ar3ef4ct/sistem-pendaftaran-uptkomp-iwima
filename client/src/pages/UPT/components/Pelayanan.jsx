import React, { useMemo, useContext } from "react";
import Testimoni from "./Testimoni";
import ButtonPrimary from "./misc/ButtonPrimary";
import MapsIcon from "../../../assets/HugeGlobal.svg";
import { motion } from "framer-motion";
import getScrollAnimation from "../utils/getScrollAnimation";
import ScrollAnimationWrapper from "./Layout/ScrollAnimationWrapper";
import { BackgroundContext } from "./Layout/BackgroundContext";
import { SphereBackground, PAGE_SPHERES } from "../../../components/design-things/SphereBackground";

const Pelayanan = () => {
  const scrollAnimation = useMemo(() => getScrollAnimation(), []);
  const { pricing: isTransparent } = useContext(BackgroundContext);

  return (
    <div
      className={`relative w-full overflow-hidden ${isTransparent ? "bg-transparent" : "bg-gradient-to-b from-white-300 to-white-500"} py-14`}
      id="pricing"
    >
      {isTransparent && <SphereBackground configs={PAGE_SPHERES} />}
      <div className="relative z-10 max-w-screen-xl px-6 sm:px-8 lg:px-16 mx-auto flex flex-col w-full text-center justify-center">

        {/* ===== SECTION PELAYANAN ===== */}
        <div className="flex flex-col w-full my-16" id="layanan">
          <ScrollAnimationWrapper>
            <motion.h3
              variants={scrollAnimation}
              className="text-2xl sm:text-3xl lg:text-4xl font-medium text-black-600 leading-relaxed w-9/12 sm:w-8/12 lg:w-6/12 mx-auto"
            >
              Layanan Unggulan Kami
            </motion.h3>
            <motion.p
              variants={scrollAnimation}
              className="leading-normal mx-auto my-2 w-10/12 sm:w-7/12 lg:w-6/12 text-black-500"
            >
              UPT Laboratorium menyediakan berbagai fasilitas dan layanan untuk mendukung kegiatan akademik mahasiswa.
            </motion.p>
          </ScrollAnimationWrapper>

          <ScrollAnimationWrapper>
            <motion.div
              variants={scrollAnimation}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-12"
            >
              {/* Kartu 1 – Ruang Lab Bahasa */}
              <div className="flex flex-col items-center text-center bg-slate rounded-2xl shadow-lg border border-gray-100 p-8 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
                <div className="w-20 h-20 flex items-center justify-center rounded-full bg-blue-50 mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.5c4.694 0 8.5-3.806 8.5-8.5S16.694 3.5 12 3.5 3.5 7.306 3.5 12s3.806 8.5 8.5 8.5z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 12h17M12 3.5c-2.5 3-4 5.7-4 8.5s1.5 5.5 4 8.5M12 3.5c2.5 3 4 5.7 4 8.5s-1.5 5.5-4 8.5" />
                  </svg>
                </div>
                <h4 className="text-lg sm:text-xl font-semibold text-black-600 mb-3">
                  Ruang Lab Bahasa
                </h4>
                <p className="text-black-500 leading-relaxed text-sm sm:text-base">
                  Fasilitas laboratorium bahasa modern yang dilengkapi dengan perangkat audio-visual dan perangkat lunak pembelajaran bahasa interaktif untuk mendukung kemampuan komunikasi mahasiswa.
                </p>
              </div>

              {/* Kartu 2 – Ruang Lab Komputer */}
              <div className="flex flex-col items-center text-center bg-slate rounded-2xl shadow-lg border border-gray-100 p-8 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
                <div className="w-20 h-20 flex items-center justify-center rounded-full bg-indigo-50 mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h4 className="text-lg sm:text-xl font-semibold text-black-600 mb-3">
                  Ruang Lab Komputer
                </h4>
                <p className="text-black-500 leading-relaxed text-sm sm:text-base">
                  Laboratorium komputer berkapasitas besar dengan perangkat keras terkini dan koneksi internet berkecepatan tinggi, siap menunjang praktikum dan proyek mahasiswa.
                </p>
              </div>

              {/* Kartu 3 – Pelayanan Kebutuhan Mata Kuliah */}
              <div className="flex flex-col items-center text-center bg-slate rounded-2xl shadow-lg border border-gray-100 p-8 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 sm:col-span-2 lg:col-span-1">
                <div className="w-20 h-20 flex items-center justify-center rounded-full bg-sky-50 mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <h4 className="text-lg sm:text-xl font-semibold text-black-600 mb-3">
                  Pelayanan Kebutuhan Mata Kuliah
                </h4>
                <p className="text-black-500 leading-relaxed text-sm sm:text-base">
                  Bantuan penyediaan dan instalasi software yang dibutuhkan mata kuliah, perbaikan software yang error, serta konsultasi teknis untuk kelancaran kegiatan belajar mengajar.
                </p>
              </div>
            </motion.div>
          </ScrollAnimationWrapper>
        </div>
        {/* ===== END SECTION PELAYANAN ===== */}

        <div className="flex flex-col w-full my-16" id="testimoni">
          {/* <ScrollAnimationWrapper>
            <motion.h3
              variants={scrollAnimation}
              className="text-2xl sm:text-3xl lg:text-4xl font-medium text-black-600 leading-normal w-9/12 sm:w-8/12 lg:w-6/12 mx-auto">
              Dipercaya oleh Ribuan Mahasiswa{" "}
            </motion.h3>
            <motion.p
              variants={scrollAnimation}
              className="leading-normal mx-auto mb-2 mt-4 w-10/12 sm:w-7/12 lg:w-6/12"
            >
              Cerita pengalaman mahasiswa yang terbantu dengan layanan dan fasilitas UPT Laboratorium.
            </motion.p>
          </ScrollAnimationWrapper>
          <ScrollAnimationWrapper className="w-full flex flex-col py-12">
            <motion.div variants={scrollAnimation}>
              <Testimoni />
            </motion.div>
          </ScrollAnimationWrapper> */}
        </div>
      </div>
    </div>
  );
};

export default Pelayanan;
