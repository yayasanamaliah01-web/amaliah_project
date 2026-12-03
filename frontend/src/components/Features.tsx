import { ShieldCheck, FileSearch, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { fadeUpItem, staggerContainer, VIEWPORT_CONFIG } from '../utils/landingMotion';

const headerContainer = staggerContainer(0.08, 0.03);
const gridContainer = staggerContainer(0.11, 0.14);
const itemVariant = fadeUpItem(14, 0.55);

export default function Features() {
  const pillars = [
    {
      id: 'syariah',
      icon: ShieldCheck,
      title: 'Kepatuhan Syariah & DPS',
      description:
        'Penghimpunan dan penyaluran ZIS diawasi Dewan Pengawas Syariah sesuai Fatwa MUI No. 8/2011 dan Peraturan BAZNAS No. 1/2019.',
    },
    {
      id: 'pengawasan',
      icon: FileSearch,
      title: 'Pengawasan Berlapis',
      description:
        'Didampingi Pengawas Internal dan Eksternal untuk memastikan tata kelola lembaga serta pelaporan keuangan tetap akuntabel.',
    },
    {
      id: 'transparan',
      icon: CheckCircle2,
      title: 'Transparansi Sub-Rekening',
      description:
        'Setiap program memiliki sub-rekening terisolasi sehingga progres penyaluran oleh 14 amil resmi dapat dipantau secara jelas.',
    },
  ];

  return (
    <section className="bg-slate-50/50 py-14 sm:py-20 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={headerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
          className="text-center max-w-2xl mx-auto mb-10 sm:mb-14 space-y-2.5"
        >
          <motion.span
            variants={itemVariant}
            className="inline-block text-xs font-semibold uppercase tracking-wider text-emerald-700"
          >
            Pilar Tata Kelola
          </motion.span>
          <motion.h2
            variants={itemVariant}
            className="font-['Poppins',sans-serif] text-xl sm:text-2xl lg:text-3xl font-semibold text-slate-800 leading-tight tracking-tight"
          >
            Dasar Pengelolaan yang Amanah &amp; Berkelanjutan
          </motion.h2>
          <motion.p variants={itemVariant} className="text-sm sm:text-base text-slate-600">
            Menjaga kepercayaan donatur melalui standar syariah, audit berkala, dan pelaporan terbuka.
          </motion.p>
        </motion.div>

        <motion.div
          variants={gridContainer}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
          className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-7"
        >
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.id}
                variants={itemVariant}
                className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 hover:border-emerald-300 transition-colors"
              >
                <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 mb-5">
                  <Icon className="w-5 h-5 stroke-[1.75]" />
                </div>
                <h3 className="text-base font-semibold text-slate-800 mb-2">{pillar.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{pillar.description}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
