import React, { useMemo, useContext, useState, useRef, useEffect, useCallback } from "react";
import ButtonPrimary from "./misc/ButtonPrimary";
import ButtonSecondary from "./misc/ButtonSecondary";
import { motion } from "framer-motion";
import { Link as LinkScroll } from "react-scroll";
import { Link as LinkRouter } from "react-router-dom";
import getScrollAnimation from "../utils/getScrollAnimation";
import ScrollAnimationWrapper from "./Layout/ScrollAnimationWrapper";
import { BackgroundContext } from "./Layout/BackgroundContext";
import { SphereBackground, HERO_SPHERES } from "../../../components/design-things/SphereBackground";

const Hero = ({
  listUser = [
    {
      name: "Pelayanan Mahasiswa",
      kegiatan: "Kebutuhan Mata Kuliah",
      icon: "/assets/Icon/heroicons_sm-user.svg",
    },
    {
      name: "Penyediaan Laboratorium",
      kegiatan: "Komputer dan Bahasa",
      icon: "/assets/Icon/gridicons_location.svg",
    },
    {
      name: "Akses Jaringan",
      kegiatan: "Kegiatan Akademik",
      icon: "/assets/Icon/gridicons_location.svg",
    }
  ],
}) => {
  const scrollAnimation = useMemo(() => getScrollAnimation(), []);
  const { hero: isTransparent } = useContext(BackgroundContext);

  // Carousel state for mobile
  const [activeSlide, setActiveSlide] = useState(0);
  const carouselRef = useRef(null);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const goToSlide = useCallback((index) => {
    setActiveSlide(index);
    if (carouselRef.current) {
      const slideWidth = carouselRef.current.offsetWidth;
      carouselRef.current.scrollTo({
        left: slideWidth * index,
        behavior: "smooth",
      });
    }
  }, []);

  // Handle scroll-based slide detection
  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    const handleScroll = () => {
      const slideWidth = carousel.offsetWidth;
      const newIndex = Math.round(carousel.scrollLeft / slideWidth);
      setActiveSlide(newIndex);
    };
    carousel.addEventListener("scroll", handleScroll, { passive: true });
    return () => carousel.removeEventListener("scroll", handleScroll);
  }, []);

  // Touch handlers for swipe
  const handleTouchStart = (e) => {
    touchStartX.current = e.changedTouches[0].screenX;
  };
  const handleTouchEnd = (e) => {
    touchEndX.current = e.changedTouches[0].screenX;
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0 && activeSlide < listUser.length - 1) {
        goToSlide(activeSlide + 1);
      } else if (diff < 0 && activeSlide > 0) {
        goToSlide(activeSlide - 1);
      }
    }
  };

  return (
    <div className={`relative w-full ${isTransparent ? "bg-transparent" : "bg-white-500"} py-12`} id="beranda">
      <div
        className="relative z-10 max-w-screen-xl lg:mt-24 px-8 xl:px-16 mx-auto"
        id="home"
      >
        <ScrollAnimationWrapper>
          <motion.div
            className="grid grid-flow-row sm:grid-flow-col grid-rows-2 md:grid-rows-1 sm:grid-cols-2 gap-8 py-6 sm:py-16"
            variants={scrollAnimation}>
            <div className="flex flex-col justify-center items-center sm:items-start row-start-2 sm:row-start-1">
              <h1 className="text-3xl lg:text-4xl xl:text-5xl font-medium text-black-600 leading-normal text-center sm:text-left">
                <strong>UPT Laboratorium</strong> Komputer dan Bahasa
              </h1>
              <p className="text-black-500 mt-4 mb-6 text-center sm:text-left">
                Mendukung Pelayanan Mahasiswa dan Fasilitas Laboratorium
                untuk Kegiatan Kampus yang Lebih Baik.
              </p>
              <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
                <LinkScroll
                  to="pengenalan"
                  spy={true}
                  smooth={true}
                  duration={1000}
                  className="cursor-pointer"
                >
                  <ButtonPrimary>Kenali Kami</ButtonPrimary>
                </LinkScroll>
                <LinkRouter to="/pendaftaran" className="cursor-pointer">
                  <ButtonSecondary>Daftar Sekarang</ButtonSecondary>
                </LinkRouter>
              </div>
            </div>
            <div className="flex w-full">
              <motion.div className="h-full w-full" variants={scrollAnimation}>
                <img
                  src="/assets/logo/Logo UPT.png"
                  alt="UPT Logo"
                  className="h-[300px] w-auto object-contain"
                />
              </motion.div>
            </div>
          </motion.div>
        </ScrollAnimationWrapper>

        {/* Info Cards - Carousel on mobile, grid on desktop */}
        <div className="relative w-full flex">
          {/* Desktop: grid layout (unchanged) */}
          <ScrollAnimationWrapper
            className="hidden sm:grid rounded-lg w-full grid-flow-row grid-cols-3 py-9 divide-x-2 divide-gray-100 bg-white-500 z-10">
            {listUser.map((listUsers, index) => (
              <motion.div
                className="flex items-center justify-center py-6 w-auto mx-0"
                key={index}
                custom={{ duration: 2 + index }}
                variants={scrollAnimation}
              >
                <div className="flex mx-auto w-auto">
                  <div className="flex items-center justify-center bg-orange-100 w-12 h-12 mr-6 rounded-full">
                    <img src={listUsers.icon} className="h-6 w-6" alt="" />
                  </div>
                  <div className="flex flex-col">
                    <p className="text-xl text-black-600 font-bold">
                      {listUsers.kegiatan}
                    </p>
                    <p className="text-lg text-black-500">{listUsers.name}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </ScrollAnimationWrapper>

          {/* Mobile: Carousel */}
          <div className="sm:hidden w-full rounded-lg bg-white-500 z-10 py-6">
            <div
              ref={carouselRef}
              className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide"
              style={{
                scrollbarWidth: "none",
                msOverflowStyle: "none",
                WebkitOverflowScrolling: "touch",
              }}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {listUser.map((listUsers, index) => (
                <div
                  className="flex-shrink-0 w-full snap-center flex items-center justify-center py-4 px-4"
                  key={index}
                >
                  <div className="flex items-center">
                    <div className="flex items-center justify-center bg-orange-100 w-14 h-14 mr-5 rounded-full flex-shrink-0">
                      <img src={listUsers.icon} className="h-7 w-7" alt="" />
                    </div>
                    <div className="flex flex-col">
                      <p className="text-lg text-black-600 font-bold leading-snug">
                        {listUsers.kegiatan}
                      </p>
                      <p className="text-base text-black-500">{listUsers.name}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {/* Carousel dots indicator */}
            <div className="flex justify-center mt-4 gap-2">
              {listUser.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`rounded-full transition-all duration-300 ${
                    activeSlide === index
                      ? "w-6 h-2.5 bg-orange-500"
                      : "w-2.5 h-2.5 bg-gray-300 hover:bg-gray-400"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>

          <div
            className="absolute bg-black-600 opacity-5 w-11/12 rounded-lg h-64 sm:h-48 top-0 mt-8 mx-auto left-0 right-0 pointer-events-none"
            style={{ filter: "blur(114px)" }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
