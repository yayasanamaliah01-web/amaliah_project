import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import SafeImage from './SafeImage';
import { useAppContext, DEFAULT_SITE_CONTENT } from '../context/AppContext';
import {
  fadeScaleItem,
  fadeUpItem,
  staggerContainer,
  VIEWPORT_CONFIG,
} from '../utils/landingMotion';

const textContainer = staggerContainer(0.09, 0.04);
const textItem = fadeUpItem(14, 0.55);
const imageVariant = fadeScaleItem(0.65);

export default function DistributionMap({
  setActivePage,
}: {
  setActivePage?: (page: string) => void;
}) {
  const { siteContent } = useAppContext();
  const impactSlides = siteContent.impactSlides?.length
    ? siteContent.impactSlides
    : DEFAULT_SITE_CONTENT.impactSlides;

  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    setSlideIndex((prev) => (prev >= impactSlides.length ? 0 : prev));
  }, [impactSlides.length]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % impactSlides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [impactSlides.length]);

  const currentSlide = impactSlides[slideIndex] || impactSlides[0];

  const scrollToReports = () => {
    document.getElementById('laporan')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="bg-slate-50 py-14 sm:py-20 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          {/* Clean Staggered Editorial Text */}
          <motion.div
            variants={textContainer}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_CONFIG}
            className="lg:col-span-6 space-y-4 sm:space-y-5"
          >
            <motion.span
              variants={textItem}
              className="inline-block text-xs font-semibold uppercase tracking-wider text-emerald-700"
            >
              Jejak Kebaikanmu
            </motion.span>

            <motion.h2
              variants={textItem}
              className="font-['Poppins',sans-serif] text-xl sm:text-2xl lg:text-3xl font-semibold text-slate-800 leading-tight tracking-tight"
            >
              Lihat Bagaimana Donasimu Mengubah Hidup Mereka
            </motion.h2>

            <motion.p
              variants={textItem}
              className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-lg"
            >
              Setiap amanah yang Anda titipkan disalurkan langsung untuk pendidikan santri tahfidz
              yatim dhuafa, santunan kebutuhan pokok, dan pemberdayaan ekonomi umat.
            </motion.p>

            <motion.div variants={textItem} className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={scrollToReports}
                className="inline-flex items-center px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>Lihat Laporan Penyaluran</span>
              </button>
              {setActivePage && (
                <button
                  type="button"
                  onClick={() => setActivePage('programs')}
                  className="inline-flex items-center px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100/70 border border-slate-200 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>Jelajahi Program</span>
                </button>
              )}
            </motion.div>
          </motion.div>

          {/* Right: Pure Photo Auto-Slider with Clean Architectural Subtract Cutouts */}
          <motion.div
            variants={imageVariant}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_CONFIG}
            className="lg:col-span-6 flex flex-col"
          >
            <div className="relative aspect-[16/10] rounded-3xl overflow-hidden bg-slate-200">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide.src}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45 }}
                  className="w-full h-full"
                >
                  <SafeImage
                    src={currentSlide.src}
                    alt={currentSlide.alt}
                    className="w-full h-full object-cover object-center"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Top-Right Architectural Subtract Notch (Pure Photo) */}
              <div
                aria-hidden="true"
                className="absolute top-0 right-0 w-16 h-12 sm:w-20 sm:h-14 bg-slate-50 rounded-bl-3xl pointer-events-none z-10"
              >
                {/* Left concave curve along top edge */}
                <svg
                  className="w-6 h-6 absolute top-0 -left-6"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path d="M0 0 L24 0 L24 24 A24 24 0 0 0 0 0 Z" fill="#f8fafc" />
                </svg>
                {/* Bottom concave curve along right edge */}
                <svg
                  className="w-6 h-6 absolute -bottom-6 right-0"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path d="M0 0 L24 0 L24 24 A24 24 0 0 0 0 0 Z" fill="#f8fafc" />
                </svg>
              </div>

              {/* Bottom-Left Architectural Subtract Notch (Pure Photo) */}
              <div
                aria-hidden="true"
                className="absolute bottom-0 left-0 w-20 h-10 sm:w-24 sm:h-12 bg-slate-50 rounded-tr-3xl pointer-events-none z-10"
              >
                {/* Top concave curve along left edge */}
                <svg
                  className="w-6 h-6 absolute -top-6 left-0"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path d="M0 0 A24 24 0 0 0 24 24 L0 24 Z" fill="#f8fafc" />
                </svg>
                {/* Right concave curve along bottom edge */}
                <svg
                  className="w-6 h-6 absolute bottom-0 -right-6"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path d="M0 0 A24 24 0 0 0 24 24 L0 24 Z" fill="#f8fafc" />
                </svg>
              </div>
            </div>

            {/* Subtle Slide Indicator Dots Outside Image Container */}
            <div className="mt-3 flex items-center justify-end gap-1.5 pr-1">
              {impactSlides.map((slide, idx) => (
                <button
                  key={`${slide.src}-${idx}`}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`Slide ${idx + 1}`}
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
