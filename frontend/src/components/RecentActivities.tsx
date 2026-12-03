import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MapPin,
  ArrowRight,
  FileText,
  X,
  Users,
  Calendar,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { ApiLpj } from '../services/api';
import SafeImage from './SafeImage';
import { fadeUpItem, staggerContainer, VIEWPORT_CONFIG } from '../utils/landingMotion';

const headerContainer = staggerContainer(0.08, 0.03);
const cardsContainer = staggerContainer(0.11, 0.12);
const itemVariant = fadeUpItem(14, 0.55);

export default function RecentActivities({ setActivePage }: { setActivePage: (page: string) => void }) {
  const { lpjReports } = useAppContext();
  const [selectedReport, setSelectedReport] = useState<ApiLpj | null>(null);

  const displayReports = lpjReports.slice(0, 3);
  const gridColsClass =
    displayReports.length === 1
      ? 'grid-cols-1 max-w-2xl'
      : displayReports.length === 2
      ? 'grid-cols-1 lg:grid-cols-2'
      : 'grid-cols-1 lg:grid-cols-3';

  useEffect(() => {
    if (!selectedReport) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedReport(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedReport]);

  const getPhotos = (urls?: string) =>
    urls
      ? urls
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean)
      : [];

  return (
    <>
      <section id="laporan" className="scroll-mt-16 bg-white py-20 sm:py-28 lg:min-h-[calc(100dvh-4rem)] flex items-center border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          {/* Clean Staggered Section Header */}
          <motion.div
            variants={headerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_CONFIG}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8"
          >
            <div className="max-w-xl space-y-1">
              <motion.span
                variants={itemVariant}
                className="inline-block text-xs font-semibold uppercase tracking-wider text-emerald-700"
              >
                Transparansi Penyaluran
              </motion.span>
              <motion.h2
                variants={itemVariant}
                className="font-['Poppins',sans-serif] text-xl sm:text-2xl lg:text-3xl font-semibold text-slate-800 leading-tight tracking-tight"
              >
                Laporan Penyaluran &amp; Aktivitas
              </motion.h2>
              <motion.p
                variants={itemVariant}
                className="text-xs sm:text-sm text-slate-600 leading-relaxed"
              >
                Dokumentasi penyaluran amanah yang tercatat dan dapat ditelusuri oleh para donatur.
              </motion.p>
            </div>

            <motion.button
              variants={itemVariant}
              type="button"
              onClick={() => setActivePage('impact')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-700 hover:text-emerald-800 transition-colors group cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <span>Lihat Semua Laporan</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </motion.div>

          {/* Compact, Clean Minimalist Cards (Horizontal Row on Mobile, Grid on Desktop) */}
          <motion.div
            variants={cardsContainer}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_CONFIG}
            className={`flex overflow-x-auto scrollbar-hide snap-x snap-mandatory gap-3 pb-1 lg:grid ${gridColsClass} lg:gap-5`}
          >
            {displayReports.length > 0 ? (
              displayReports.map((report) => {
                const photos = getPhotos(report.documentationUrls);
                const firstPhoto = photos[0] || '';

                return (
                  <motion.div
                    key={report.id}
                    variants={itemVariant}
                    onClick={() => setSelectedReport(report)}
                    className="w-[240px] sm:w-[260px] lg:w-auto shrink-0 snap-start bg-white rounded-2xl border border-slate-200/90 hover:border-emerald-300 overflow-hidden transition-colors group cursor-pointer flex flex-col lg:flex-row"
                  >
                    <div className="w-full lg:w-44 h-28 lg:h-auto shrink-0 relative overflow-hidden bg-slate-100">
                      <SafeImage
                        src={firstPhoto}
                        alt={report.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    <div className="p-3.5 lg:p-5 flex-1 flex flex-col justify-between gap-2.5 lg:gap-3 min-w-0">
                      <div className="space-y-1 lg:space-y-1.5">
                        <div className="inline-flex items-center gap-1 text-[10px] lg:text-[11px] font-medium text-emerald-700">
                          <FileText className="w-3 h-3 lg:w-3.5 lg:h-3.5 shrink-0" />
                          <span>{report.lpjNumber}</span>
                        </div>
                        <h3 className="font-semibold text-xs sm:text-sm lg:text-base text-slate-800 line-clamp-2 leading-snug group-hover:text-emerald-700 transition-colors">
                          {report.title}
                        </h3>
                        <p className="hidden lg:block text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {report.summary}
                        </p>
                      </div>

                      <div className="pt-2 lg:pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] lg:text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1 min-w-0">
                          <MapPin className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate">{report.location || 'Jakarta Timur'}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 shrink-0">
                          <span>Detail</span>
                          <ArrowRight className="w-3 h-3 lg:w-3.5 lg:h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <div className="col-span-full text-center py-8 text-slate-400 text-sm">
                Memuat data laporan penyaluran...
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Detail Laporan Modal */}
      <AnimatePresence>
        {selectedReport && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lpj-modal-title"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSelectedReport(null)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            />

            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full sm:max-w-xl bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200/90 max-h-[90vh] flex flex-col overflow-hidden"
            >
              {/* Mobile drag handle */}
              <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
                <div className="w-10 h-1 rounded-full bg-slate-200" />
              </div>

              {/* Sticky Modal Header */}
              <div className="px-5 py-3.5 sm:px-6 sm:py-4 border-b border-slate-200/80 flex items-center justify-between gap-3 shrink-0 bg-white">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>{selectedReport.lpjNumber}</span>
                  {selectedReport.status && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/70 text-[11px] font-medium text-emerald-700">
                      {selectedReport.status}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  aria-label="Tutup detail laporan"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
                {/* Main Documentation Image */}
                <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-100">
                  <SafeImage
                    src={getPhotos(selectedReport.documentationUrls)[0] || ''}
                    alt={selectedReport.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Title & Full Summary */}
                <div className="space-y-2">
                  {selectedReport.campaignTitle && (
                    <span className="inline-block text-xs font-semibold text-emerald-700">
                      {selectedReport.campaignTitle}
                    </span>
                  )}
                  <h3
                    id="lpj-modal-title"
                    className="text-lg sm:text-xl font-bold text-slate-800 leading-snug"
                  >
                    {selectedReport.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {selectedReport.summary}
                  </p>
                </div>

                {/* Clean Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="rounded-xl p-3.5 bg-slate-50/70 border border-slate-200/80 flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">Lokasi Penyaluran</div>
                      <div className="text-xs sm:text-sm font-semibold text-slate-800">
                        {selectedReport.location || 'Jakarta Timur'}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl p-3.5 bg-slate-50/70 border border-slate-200/80 flex items-start gap-2.5">
                    <Users className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">Penerima Manfaat</div>
                      <div className="text-xs sm:text-sm font-semibold text-slate-800">
                        {selectedReport.beneficiaryCount
                          ? `${selectedReport.beneficiaryCount.toLocaleString('id-ID')} Penerima`
                          : 'Terverifikasi'}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl p-3.5 bg-slate-50/70 border border-slate-200/80 flex items-start gap-2.5">
                    <UserCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">Disusun Oleh</div>
                      <div className="text-xs sm:text-sm font-semibold text-slate-800">
                        {selectedReport.preparedBy || 'Tim Amil Amaliah'}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl p-3.5 bg-slate-50/70 border border-slate-200/80 flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">Verifikasi</div>
                      <div className="text-xs sm:text-sm font-semibold text-slate-800">
                        {selectedReport.verifiedBy || 'Pengawas Internal'}
                      </div>
                    </div>
                  </div>
                </div>

                {selectedReport.reportDate && (
                  <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Tanggal Laporan: {selectedReport.reportDate}</span>
                  </div>
                )}
              </div>

              {/* Sticky Footer */}
              <div className="px-5 py-3.5 sm:px-6 sm:py-4 border-t border-slate-200/80 bg-slate-50/60 flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedReport(null);
                    setActivePage('impact');
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Lihat Semua Laporan
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
