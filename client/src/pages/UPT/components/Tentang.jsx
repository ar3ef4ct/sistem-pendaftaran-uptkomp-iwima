import React, { useMemo, useContext } from "react";
import { motion } from "framer-motion";
import getScrollAnimation from "../utils/getScrollAnimation";
import ScrollAnimationWrapper from "./Layout/ScrollAnimationWrapper";
import { BackgroundContext } from "./Layout/BackgroundContext";
import { SphereBackground, PAGE_SPHERES } from "../../../components/design-things/SphereBackground";

const features = [
  "Layanan Bantuan Instalasi Software",
  "Fasilitas Lab Komputer Terkini",
  "Pusat Kegiatan Bahasa Interaktif",
  "Dukungan Kegiatan Akademik Mahasiswa",
]

const Tentang = () => {
  const scrollAnimation = useMemo(() => getScrollAnimation(), []);
  const { feature: isTransparent } = useContext(BackgroundContext);

  return (
    <div className={`relative w-full ${isTransparent ? "bg-transparent" : "bg-white-500"} py-12`}>
      <div
        className="relative z-10 max-w-screen-xl mt-8 mb-6 sm:mt-14 sm:mb-14 px-6 sm:px-8 lg:px-16 mx-auto"
        id="pengenalan"
      >
        <div className="grid grid-flow-row sm:grid-flow-col grid-cols-1 sm:grid-cols-2 gap-8 py-8 my-12">
          <ScrollAnimationWrapper className="hidden sm:flex w-full justify-end">
            <motion.div className="h-full w-full p-4 flex justify" variants={scrollAnimation}>
              <img
                src="/assets/logo/Logo UPT.png"
                alt="UPT Logo"
                className="h-[300px] w-auto object-contain"
              />
            </motion.div>
          </ScrollAnimationWrapper>
          <ScrollAnimationWrapper>

            <motion.div className="flex flex-col items-end justify-center ml-auto w-full" variants={scrollAnimation}>
              <h3 className="text-3xl lg:text-4xl font-medium leading-relaxed text-black-600">
                Tentang UPT Laboratorium Komputer dan Bahasa
              </h3>
              <p className="my-2 text-black-500">
                Berawal dari kebutuhan mahasiswa menghadapi kendala dalam perkuliahan serta
                fasilitas kampus yang memerlukan pengelolaan dan pemeliharaan agar tetap berfungsi.
              </p>
              <p className="my-2 text-black-500">
                Untuk menjawab kebutuhan tersebut, kami hadir sebagai <strong>Unit Pelayanan Teknis</strong> yang berfokus
                pada dukungan akademik dan pengelolaan sarana pendukung pembelajaran.
              </p>
              <p className="my-2 text-black-500">
                Kami berkomitmen memberikan bantuan yang cepat, tepat, dan responsif bagi seluruh civitas akademika.
              </p>
              <ul className="text-black-500 self-start list-inside ml-8">
                {features.map((feature, index) => (
                  <motion.li
                    className="relative circle-check custom-list"
                    custom={{ duration: 2 + index }}
                    variants={scrollAnimation}
                    key={feature}
                    whileHover={{
                      scale: 1.1,
                      transition: {
                        duration: .2
                      }
                    }}>
                    {feature}
                  </motion.li>
                )
                )}
              </ul>
            </motion.div>
          </ScrollAnimationWrapper>
        </div>
      </div>
    </div>
  );
};

export default Tentang;
