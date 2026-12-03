import React, { useState } from 'react';
import { Heart, Wallet, HeartHandshake, Sprout, Gift, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  fadeScaleItem,
  fadeUpItem,
  staggerContainer,
  VIEWPORT_CONFIG,
} from '../utils/landingMotion';

const headerContainer = staggerContainer(0.08, 0.03);
const pillsContainer = staggerContainer(0.06, 0.12);
const itemFadeUp = fadeUpItem(12, 0.5);
const cardReveal = fadeScaleItem(0.55);

export default function CategoryGrid({ setActivePage }: { setActivePage: (page: string) => void }) {
  const [activeTab, setActiveTab] = useState('infak');

  const categories = [
    { 
      id: 'infak', 
      icon: Heart, 
      label: 'Infak Santri', 
      actionPage: 'infak',
      description: 'Salurkan infak untuk pemenuhan pangan harian santri, operasional dakwah, serta kafalah para asatidz.',
      purpose: 'Beras & dapur santri, operasional pondok, santunan santri yatim, dan bisyarah para guru ngaji.',
      proofStat: '1.250+ Santri Dhuafa Terbantu',
      proofImage: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80'
    },
    { 
      id: 'zakat', 
      icon: Wallet, 
      label: 'Zakat', 
      actionPage: 'zakat',
      description: 'Tunaikan kewajiban Zakat Maal, Penghasilan, dan Fitrah Anda melalui amil resmi Pesantren Amaliah.',
      purpose: 'Disalurkan khusus kepada 8 Asnaf mustahik dan santri fisabilillah sesuai syariat Islam.',
      proofStat: 'Rp 12,4 Miliar Zakat Tersalurkan',
      proofImage: 'https://images.unsplash.com/photo-1564121211835-e88c852648ab?auto=format&fit=crop&w=800&q=80'
    },
    { 
      id: 'sedekah', 
      icon: HeartHandshake, 
      label: 'Sedekah Subuh', 
      actionPage: 'sedekah',
      description: 'Amalan harian pembuka rezeki dan penolak bala melalui sedekah subuh, nasi berkah santri, dan air bersih.',
      purpose: 'Sedekah subuh didoakan langsung oleh santri penghafal Al-Qur’an dan dibagikan dalam aksi sosial harian.',
      proofStat: '5.400+ Doa Sedekah Subuh Terhimpun',
      proofImage: 'https://images.unsplash.com/photo-1593113565214-80afcb4dd16c?auto=format&fit=crop&w=800&q=80'
    },
    { 
      id: 'wakaf', 
      icon: Sprout, 
      label: 'Wakaf', 
      actionPage: 'wakaf',
      description: 'Investasi amal jariyah abadi untuk perluasan asrama santri, sarana masjid, dan ruang tahfidz.',
      purpose: 'Pembangunan asrama santri, sumur bor air bersih, dan fasilitas pendidikan pesantren.',
      proofStat: '6 Gedung Asrama & Fasilitas Terbangun',
      proofImage: 'https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&w=800&q=80'
    },
    { 
      id: 'qurban', 
      icon: Gift, 
      label: 'Qurban', 
      actionPage: 'qurban',
      description: 'Ibadah qurban berkah untuk hidangan bergizi santri tahfidz dan masyarakat dhuafa sekitar pesantren.',
      purpose: 'Penyembelihan syar’i dan distribusi daging qurban untuk ribuan santri dan warga sekitar.',
      proofStat: '850+ Hewan Qurban Terdistribusi',
      proofImage: 'https://images.unsplash.com/photo-1628189686445-568853b0e3dd?auto=format&fit=crop&w=800&q=80'
    },
  ];

  const activeCategory = categories.find(c => c.id === activeTab) || categories[0];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.05 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 8 },
    visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } }
  };

  return (
    <section id="pilihan-berbagi" className="scroll-mt-16 bg-white py-10 sm:py-14 lg:min-h-[calc(100dvh-4.5rem)] flex items-center border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Compact Staggered Section Header */}
        <motion.div
          variants={headerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
          className="text-center mb-6 sm:mb-8 max-w-2xl mx-auto"
        >
          <motion.h2
            variants={itemFadeUp}
            className="font-['Poppins',sans-serif] text-xl sm:text-2xl lg:text-3xl font-semibold text-slate-800 tracking-tight leading-tight"
          >
            Pilihan Berbagi
          </motion.h2>
          <motion.p
            variants={itemFadeUp}
            className="text-slate-600 mt-1.5 text-xs sm:text-sm leading-relaxed"
          >
            Pilih jalan kebaikanmu. Setiap kategori memiliki tujuan dan dampak nyata yang telah terbukti bagi para santri dan mustahik.
          </motion.p>
        </motion.div>

        {/* Clean Staggered Compact Pill Tabs */}
        <motion.div
          variants={pillsContainer}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
          className="flex items-center justify-start sm:justify-center gap-2 max-w-3xl mx-auto mb-6 sm:mb-8 overflow-x-auto scrollbar-hide pb-1"
        >
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeTab === cat.id;
            return (
              <motion.button
                key={cat.id}
                variants={itemFadeUp}
                type="button"
                onClick={() => setActiveTab(cat.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-slate-800'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-emerald-600'}`} />
                <span>{cat.label}</span>
              </motion.button>
            );
          })}
        </motion.div>

        {/* Clean Tab Content Card */}
        <motion.div
          variants={cardReveal}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
          className="max-w-5xl mx-auto"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="bg-slate-50/50 rounded-2xl p-5 sm:p-7 border border-slate-200/90 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center"
            >
              {/* Left Column: Details & Action */}
              <div className="w-full lg:col-span-7 order-2 lg:order-1 space-y-4">
                <div className="space-y-1.5">
                  <span className="inline-block text-xs font-semibold uppercase tracking-wider text-emerald-700">
                    Program {activeCategory.label}
                  </span>
                  <h3 className="text-base sm:text-lg font-semibold text-slate-800 leading-snug">
                    {activeCategory.description}
                  </h3>
                </div>

                <div className="space-y-2.5 pt-1">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="text-xs sm:text-sm text-slate-600 leading-snug">
                      <span className="font-semibold text-slate-800">Tujuan: </span>
                      {activeCategory.purpose}
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="text-xs sm:text-sm text-slate-600 leading-snug">
                      <span className="font-semibold text-slate-800">Dampak Terverifikasi: </span>
                      {activeCategory.proofStat}
                    </div>
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setActivePage(activeCategory.actionPage)}
                    className="w-full sm:w-auto bg-emerald-600 text-white font-semibold text-xs sm:text-sm px-6 py-3 rounded-xl hover:bg-emerald-700 active:scale-[0.99] transition-all inline-flex items-center justify-center gap-2 group cursor-pointer"
                  >
                    <span>Mulai {activeCategory.label} Sekarang</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>

              {/* Right Column: Clean Photo Frame */}
              <div className="w-full lg:col-span-5 order-1 lg:order-2">
                <div className="aspect-[16/10] lg:aspect-[4/3] rounded-xl overflow-hidden border border-slate-200/90 bg-white">
                  <img
                    src={activeCategory.proofImage}
                    alt={`Penyaluran ${activeCategory.label}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
