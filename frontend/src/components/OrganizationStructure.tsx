import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Users } from 'lucide-react';
import { fadeUpItem, staggerContainer, VIEWPORT_CONFIG } from '../utils/landingMotion';

const LEADERSHIP_AND_SUPERVISORY = [
  {
    role: 'Pembina Yayasan (YPD-ECTC)',
    names: ['Prof. KH. Ridwan MY, MH., Ph.D.'],
  },
  {
    role: 'Ketua & Sekretaris LAZNAS',
    names: ['H. Hamim, M.Ag. (Ketua)', 'Hengky Histino Putro (Sekretaris)'],
  },
  {
    role: 'Dewan Pengawas Syariah (DPS)',
    names: ['Hasanudin', 'Bagus Aula'],
  },
  {
    role: 'Pengawas Internal',
    names: ['Harry Madya Hasyim', 'M. Djufri Liga'],
  },
  {
    role: 'Pengawas Eksternal',
    names: ["Amar Ma'ruf", 'Agus Hermanto'],
  },
];

const AMIL_DIVISIONS = [
  {
    division: 'Divisi Fundraising',
    members: ['Sinta Istihani', 'Himatul Aliyah', 'Tuti Halimatus Saadah', 'Ahmad Rifai'],
  },
  {
    division: 'Divisi Pendistribusian',
    members: ['E. Gunawan N Edjo', 'Desty Nurzahra', 'Salisya Hanifah', 'Kaila Nur Aprilia'],
  },
  {
    division: 'Divisi Pemberdayaan',
    members: ['Yesi Fitriani', 'Baharuddin'],
  },
  {
    division: 'Divisi IT & Program',
    members: ['Eka Saputra', 'Hary Kurniawan', 'Arif Nur Ramadhan'],
  },
  {
    division: 'Akunting & Laporan Keuangan',
    members: ['Jeffry R. Kapojos'],
  },
];

const headerContainer = staggerContainer(0.08, 0.03);
const gridContainer = staggerContainer(0.08, 0.06);
const itemVariant = fadeUpItem(14, 0.5);

export default function OrganizationStructure() {
  const [activeTab, setActiveTab] = useState<'pengawas' | 'amil'>('pengawas');

  return (
    <section id="struktur-organisasi" className="scroll-mt-16 bg-white py-14 sm:py-20 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={headerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
          className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8 sm:mb-10"
        >
          <div className="max-w-xl space-y-2">
            <motion.span
              variants={itemVariant}
              className="inline-block text-xs font-semibold uppercase tracking-wider text-emerald-700"
            >
              Struktur Organisasi
            </motion.span>
            <motion.h2
              variants={itemVariant}
              className="font-['Poppins',sans-serif] text-xl sm:text-2xl lg:text-3xl font-semibold text-slate-800 leading-tight tracking-tight"
            >
              Dewan Pengawas &amp; Tim Amil Resmi
            </motion.h2>
            <motion.p variants={itemVariant} className="text-sm text-slate-600">
              Berdasarkan SK No. 01/LAZNAS-SK AMIL/X/2026 &amp; SK No. 040/YPD/SK/FIL/XI/2026.
            </motion.p>
          </div>

          <motion.div
            variants={itemVariant}
            className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/80 self-start md:self-auto shrink-0"
          >
            <button
              type="button"
              onClick={() => setActiveTab('pengawas')}
              className={`relative px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'pengawas' ? 'text-white' : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              {activeTab === 'pengawas' && (
                <motion.span
                  layoutId="orgStructureTabPill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 bg-emerald-600 rounded-lg"
                />
              )}
              <span className="relative z-10">Dewan &amp; Pengawas</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('amil')}
              className={`relative px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'amil' ? 'text-white' : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              {activeTab === 'amil' && (
                <motion.span
                  layoutId="orgStructureTabPill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 bg-emerald-600 rounded-lg"
                />
              )}
              <span className="relative z-10">Tim Amil (14)</span>
            </button>
          </motion.div>
        </motion.div>

        <AnimatePresence mode="wait">
          {activeTab === 'pengawas' ? (
            <motion.div
              key="pengawas"
              variants={gridContainer}
              initial="hidden"
              whileInView="visible"
              exit={{ opacity: 0, y: -8 }}
              viewport={VIEWPORT_CONFIG}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {LEADERSHIP_AND_SUPERVISORY.map((group) => (
                <motion.div
                  key={group.role}
                  variants={itemVariant}
                  className="bg-slate-50/50 rounded-2xl p-5 border border-slate-200/90"
                >
                  <div className="text-sm font-semibold text-slate-800 mb-3">{group.role}</div>
                  <ul className="space-y-2">
                    {group.names.map((name) => (
                      <li
                        key={name}
                        className="flex items-center gap-2 text-xs sm:text-sm text-slate-700"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{name}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="amil"
              variants={gridContainer}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, y: -8 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {AMIL_DIVISIONS.map((div) => (
                <motion.div
                  key={div.division}
                  variants={itemVariant}
                  className="bg-slate-50/50 rounded-2xl p-5 border border-slate-200/90"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Users className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-sm font-semibold text-slate-800">{div.division}</span>
                  </div>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
                    {div.members.map((member) => (
                      <li key={member} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                        <span>{member}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
