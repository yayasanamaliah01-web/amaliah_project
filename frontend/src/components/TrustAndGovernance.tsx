import { motion } from 'motion/react';
import { ShieldCheck, MapPin, Phone, Mail, Landmark, Scale, FileCheck2 } from 'lucide-react';
import {
  fadeScaleItem,
  fadeUpItem,
  staggerContainer,
  VIEWPORT_CONFIG,
} from '../utils/landingMotion';

const LEGAL_MARQUEE_ITEMS = [
  { label: 'Kemenkumham RI', code: 'AHU 001564.AH.01.04 Tahun 2020' },
  { label: 'Dasar Hukum', code: 'UU No. 23 Tahun 2011' },
  { label: 'Regulasi', code: 'PP No. 14 Tahun 2014' },
  { label: 'Standar Amil', code: 'Peraturan BAZNAS No. 1 Tahun 2019' },
  { label: 'Syariah', code: 'Fatwa MUI No. 8 Tahun 2011' },
  { label: 'SK Amil', code: '01/LAZNAS-SK AMIL/X/2026' },
  { label: 'SK Pengurus DPN', code: '040/YPD/SK/FIL/XI/2026' },
];

const LEGAL_PILLARS = [
  {
    icon: Landmark,
    title: 'Badan Hukum Resmi',
    detail: 'Keputusan Kemenkumham RI NOMOR AHU 001564.AH.01.04 Tahun 2020 (Notaris-PPAT Selly Suwignyo, SH., M.Kn.).',
  },
  {
    icon: Scale,
    title: 'Kepatuhan Regulasi & Syariah',
    detail: 'Berpedoman pada UU No. 23/2011, PP No. 14/2014, Peraturan BAZNAS No. 1/2019, dan Fatwa MUI No. 8/2011.',
  },
  {
    icon: FileCheck2,
    title: 'SK Amil & Pengurus DPN',
    detail: 'Ditetapkan melalui SK No. 01/LAZNAS-SK AMIL/X/2026 (31 Okt 2026) & SK No. 040/YPD/SK/FIL/XI/2026 (04 Nov 2026).',
  },
];

const leftContainer = staggerContainer(0.09, 0.04);
const rightContainer = staggerContainer(0.11, 0.16);
const itemVariants = fadeUpItem(14, 0.55);
const panelVariants = fadeScaleItem(0.6);

export default function TrustAndGovernance() {
  return (
    <section id="about" className="scroll-mt-16 bg-white border-b border-slate-200/80 overflow-hidden">
      {/* Subtle Legalitas Marquee Strip */}
      <div className="bg-slate-50/70 border-b border-slate-200/80 py-3 overflow-hidden">
        <motion.div
          className="flex shrink-0 items-center gap-8 pr-8 w-max"
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 40, ease: 'linear', repeat: Infinity }}
        >
          {[...LEGAL_MARQUEE_ITEMS, ...LEGAL_MARQUEE_ITEMS].map((item, idx) => (
            <div
              key={`${item.code}-${idx}`}
              className="flex items-center gap-2 text-xs whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="text-slate-500">{item.label}:</span>
              <span className="text-slate-800 font-medium">{item.code}</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Clean Editorial About Section */}
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24 lg:min-h-[calc(100dvh-5rem)] flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-16 items-center w-full">
          {/* Left: Staggered About Copy & Secretariat */}
          <motion.div
            variants={leftContainer}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_CONFIG}
            className="lg:col-span-6 space-y-3.5 lg:space-y-5"
          >
            <motion.span
              variants={itemVariants}
              className="inline-block text-xs font-semibold uppercase tracking-wider text-emerald-700"
            >
              Tentang Kami
            </motion.span>

            <motion.h2
              variants={itemVariants}
              className="font-['Poppins',sans-serif] text-xl sm:text-2xl lg:text-3xl font-semibold text-slate-800 tracking-tight leading-tight"
            >
              LAZNAS Amaliah di Bawah Naungan Yayasan YPD-ECTC
            </motion.h2>

            <motion.p
              variants={itemVariants}
              className="text-xs sm:text-base text-slate-600 leading-relaxed text-justify lg:text-left"
            >
              Lembaga Amil Zakat Nasional (LAZNAS) Amaliah bernaung di bawah Yayasan Panti Asuhan
              Yatim Piatu Dhuafa — Education and Caring Tahfidz Center (YPD-ECTC) untuk mengelola
              dana zakat, infak, dan sedekah secara amanah, akuntabel, dan berkelanjutan.
            </motion.p>

            {/* Clean Inline Secretariat Info (Desktop) */}
            <motion.div
              variants={itemVariants}
              className="hidden lg:block pt-3 border-t border-slate-200/80 space-y-2.5 text-xs sm:text-sm text-slate-600"
            >
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Jl. Mualim Aminudin Gg. Al-Mukhlisin RT 06 RW 11, Cibubur, Kec. Ciracas,
                  Jakarta Timur
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <span className="inline-flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>0881 7445 664</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>laznas@amaliah.my.id</span>
                </span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right: 3 Clean Legalitas Rows Staggered */}
          <motion.div
            variants={panelVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_CONFIG}
            className="lg:col-span-6 border border-slate-200/80 rounded-2xl bg-white lg:bg-slate-50/40"
          >
            <motion.div
              variants={rightContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_CONFIG}
              className="divide-y divide-slate-100 lg:divide-slate-200/80"
            >
              {LEGAL_PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    variants={itemVariants}
                    className="p-4 sm:p-6 flex items-start gap-3.5 sm:gap-4"
                  >
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-50/70 lg:bg-white border border-emerald-100/80 lg:border-slate-200/90 flex items-center justify-center text-emerald-700 shrink-0">
                      <Icon className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
                    </div>
                    <div className="space-y-1 flex-1">
                      <h3 className="text-sm sm:text-base font-semibold text-slate-800">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
