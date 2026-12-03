import React, { useState, useEffect } from 'react';
import { ShieldCheck, Calculator } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppContext, DEFAULT_SITE_CONTENT } from '../context/AppContext';
import SafeImage from './SafeImage';

export default function Hero({
  openCheckout,
  setActivePage,
}: {
  openCheckout: () => void;
  setActivePage: (page: string) => void;
}) {
  const { siteContent } = useAppContext();
  const heroSlides = siteContent.heroSlides?.length
    ? siteContent.heroSlides
    : DEFAULT_SITE_CONTENT.heroSlides;

  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    setSlideIndex((prev) => (prev >= heroSlides.length ? 0 : prev));
  }, [heroSlides.length]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const currentSlide = heroSlides[slideIndex] || heroSlides[0];
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.04,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return (
    <section
      id="hero"
      className="relative bg-white border-b border-slate-200/80 overflow-hidden flex flex-col justify-start lg:justify-center font-['Poppins',sans-serif]"
    >
      {/* ============================================================== */}
      {/* 1. MOBILE VIEW: COMPACT, PROPORTIONAL & CLEAN                  */}
      {/* ============================================================== */}
      <div className="lg:hidden w-full px-4 pt-5 pb-4 min-h-[calc(100dvh-6.75rem)] flex flex-col justify-start">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-4"
        >
          {/* Clean Title & Short Description */}
          <motion.div variants={itemVariants} className="space-y-1.5">
            <h1 className="text-2xl font-semibold text-slate-700 leading-[1.22] tracking-tight">
              Generasi Qur'ani, <br />
              <span className="text-emerald-700">Amanah Terjaga</span>
            </h1>
            <p className="text-xs text-slate-600 truncate">
              Salurkan ZIS Anda secara amanah dan transparan.
            </p>
          </motion.div>

          {/* Proportional 16:10 Photo with Subtract Cutout + Outside Dots */}
          <motion.div variants={itemVariants} className="py-2">
            <div className="w-full aspect-[16/10] rounded-3xl overflow-hidden relative bg-slate-100">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentSlide.src}
                  src={currentSlide.src}
                  alt={currentSlide.alt}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45 }}
                  className="w-full h-full object-cover object-center"
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 via-transparent to-transparent pointer-events-none" />

              {/* Subtract Cutout Notch at Bottom-Left */}
              <div className="absolute bottom-0 left-0 bg-white pt-2 pr-2.5 rounded-tr-3xl z-10">
                <svg
                  className="w-5 h-5 absolute -top-5 left-0 pointer-events-none"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M0 0 A24 24 0 0 0 24 24 L0 24 Z" fill="#ffffff" />
                </svg>
                <svg
                  className="w-5 h-5 absolute bottom-0 -right-5 pointer-events-none"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M0 0 A24 24 0 0 0 24 24 L0 24 Z" fill="#ffffff" />
                </svg>

                <div className="bg-slate-50/80 rounded-2xl px-3 py-2 border border-slate-200/90 flex items-center gap-2">
                  <div className="w-6 h-6 bg-emerald-50 rounded-lg flex items-center justify-center shrink-0 border border-emerald-100">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <div className="text-[11px] font-semibold text-slate-800 leading-tight">
                    {currentSlide.caption || currentSlide.alt}
                  </div>
                </div>
              </div>
            </div>

            {/* Slide Indicator Dots: Bottom-Right Outside Image Container */}
            <div className="mt-2.5 flex items-center justify-end gap-1.5 pr-1">
              {heroSlides.map((slide, idx) => (
                <button
                  key={`${slide.src}-${idx}`}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`Slide ${idx + 1}: ${slide.caption || slide.alt}`}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === slideIndex
                      ? 'w-5 bg-emerald-600'
                      : 'w-2 bg-slate-300 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>
          </motion.div>

          {/* Bottom Controls: Buttons + Stats Bar */}
          <motion.div variants={itemVariants} className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => setActivePage('programs')}
                className="bg-emerald-600 hover:bg-emerald-600 active:scale-95 text-white font-semibold text-xs py-3 px-3 rounded-xl flex items-center justify-center shadow-sm shadow-emerald-600/20 transition-all cursor-pointer"
              >
                <span>Tunaikan Infaq</span>
              </button>
              <button
                onClick={() => setActivePage('zakat')}
                className="bg-white hover:bg-slate-50 active:scale-95 border border-slate-200 text-slate-700 font-semibold text-xs py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5 text-emerald-600" />
                <span>Kalkulator Zakat</span>
              </button>
            </div>

            <div className="bg-slate-50 rounded-xl border border-slate-200/70 p-2.5 grid grid-cols-3 divide-x divide-slate-200 text-center">
              <div className="px-1">
                <div className="text-xs font-bold text-slate-800">1.250+</div>
                <div className="text-[10px] text-slate-500 font-medium">Santri Dhuafa</div>
              </div>
              <div className="px-1">
                <div className="text-xs font-bold text-slate-800">100%</div>
                <div className="text-[10px] text-slate-500 font-medium">Bebas Biaya</div>
              </div>
              <div className="px-1">
                <div className="text-xs font-bold text-emerald-700">Bank BSI</div>
                <div className="text-[10px] text-slate-500 font-medium">Transparan</div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* ============================================================== */}
      {/* 2. DESKTOP VIEW: CLEAN 2-COLUMN LUXURY HERO LAYOUT              */}
      {/* ============================================================== */}
      <div className="hidden lg:flex max-w-7xl mx-auto px-6 w-full min-h-[calc(100dvh-7.75rem)] py-10 xl:py-12 items-center">
        <div className="grid grid-cols-2 gap-12 items-center w-full">
          
          {/* Left Column Text & Controls */}
          <motion.div
            className="relative z-10 max-w-2xl"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.h1
              variants={itemVariants}
              className="text-4xl xl:text-5xl font-semibold text-slate-700 leading-[1.18] mb-3.5 tracking-tight"
            >
              Generasi Qur'ani, <br />
              <span className="text-emerald-700">Amanah Terjaga</span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-slate-600 text-base mb-6 whitespace-nowrap"
            >
              Salurkan ZIS Anda secara amanah dan transparan.
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="flex items-center gap-3"
            >
              <button
                onClick={() => setActivePage('programs')}
                className="bg-emerald-600 text-white font-semibold text-base px-6 py-3 rounded-xl hover:bg-emerald-600 active:scale-[0.99] transition-all flex items-center justify-center shadow-sm shadow-emerald-600/20 cursor-pointer"
              >
                <span>Tunaikan Infaq Santri</span>
              </button>
              <button
                onClick={() => setActivePage('zakat')}
                className="bg-white border border-slate-200/90 text-slate-700 font-semibold text-base px-5 py-3 rounded-xl hover:bg-slate-100 hover:text-slate-800 active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-xs"
              >
                <Calculator className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Kalkulator Zakat</span>
              </button>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="mt-8 pt-6 border-t border-slate-200/80 grid grid-cols-3 gap-6"
            >
              <div>
                <div className="text-2xl font-bold text-slate-800 leading-tight">1.250+</div>
                <div className="text-xs text-slate-500 font-medium mt-0.5">Santri Dhuafa & Yatim</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-800 leading-tight">100%</div>
                <div className="text-xs text-slate-500 font-medium mt-0.5">Pendidikan & Asrama Gratis</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-emerald-700 leading-tight">Bank BSI</div>
                <div className="text-xs text-slate-500 font-medium mt-0.5">Transparansi Real-Time</div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column Photo Card */}
          <motion.div
            className="relative flex flex-col"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          >
            <div className="relative">
              <div className="w-full aspect-[16/10] max-h-[420px] rounded-3xl overflow-hidden bg-slate-100 relative">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentSlide.src}
                    src={currentSlide.src}
                    alt={currentSlide.alt}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45 }}
                    className="w-full h-full object-cover object-center"
                  />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-slate-800/25 via-transparent to-transparent pointer-events-none" />

                {/* Subtract Cutout Notch at Bottom-Left */}
                <div className="absolute bottom-0 left-0 bg-white pt-3 pr-3 rounded-tr-3xl z-10">
                  {/* Top-left concave corner */}
                  <svg
                    className="w-6 h-6 absolute -top-6 left-0 pointer-events-none"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M0 0 A24 24 0 0 0 24 24 L0 24 Z" fill="#ffffff" />
                  </svg>
                  {/* Bottom-right concave corner */}
                  <svg
                    className="w-6 h-6 absolute bottom-0 -right-6 pointer-events-none"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M0 0 A24 24 0 0 0 24 24 L0 24 Z" fill="#ffffff" />
                  </svg>

                  <div className="bg-slate-50/80 rounded-2xl px-3.5 py-2.5 border border-slate-200/90 flex items-center gap-3">
                    <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center shrink-0 border border-emerald-100">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-slate-800">
                      {currentSlide.caption || currentSlide.alt}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Slide Indicator Dots: Bottom-Right Outside Image Container */}
            <div className="mt-3.5 flex items-center justify-end gap-1.5 pr-1">
              {heroSlides.map((slide, idx) => (
                <button
                  key={`${slide.src}-${idx}`}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`Slide ${idx + 1}: ${slide.caption || slide.alt}`}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === slideIndex
                      ? 'w-6 bg-emerald-600'
                      : 'w-2 bg-slate-300 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
