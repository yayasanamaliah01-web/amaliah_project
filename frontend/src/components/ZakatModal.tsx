import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle2, Info, RotateCcw } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

type ZakatType = 'penghasilan' | 'maal' | 'fitrah';

function formatRupiahInput(value: number): string {
  if (!value || isNaN(value)) return '';
  return value.toLocaleString('id-ID');
}

function parseRupiahInput(str: string): number {
  const clean = str.replace(/\D/g, '');
  return clean ? parseInt(clean, 10) : 0;
}

export default function ZakatModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { campaigns, userRole } = useAppContext();
  const isLoggedIn = userRole !== 'guest';

  const [activeTab, setActiveTab] = useState<ZakatType>('penghasilan');
  const [tabDirection, setTabDirection] = useState<number>(1);
  const tabOrder: ZakatType[] = ['penghasilan', 'maal', 'fitrah'];

  const handleSelectTab = (nextTab: ZakatType) => {
    const prevIdx = tabOrder.indexOf(activeTab);
    const nextIdx = tabOrder.indexOf(nextTab);
    if (prevIdx !== nextIdx) {
      setTabDirection(nextIdx > prevIdx ? 1 : -1);
      setActiveTab(nextTab);
    }
  };

  // Standar Nisab Emas 85g (Rp 1.350.000/gr)
  const goldPricePerGram = 1350000;
  const annualNisab = 85 * goldPricePerGram;
  const monthlyNisab = Math.round(annualNisab / 12);

  // 1. Zakat Penghasilan
  const [gajiPokok, setGajiPokok] = useState<number>(0);
  const [tunjangan, setTunjangan] = useState<number>(0);
  const [pengeluaranPokok, setPengeluaranPokok] = useState<number>(0);

  const totalPendapatan = gajiPokok + tunjangan;
  const pendapatanBersih = Math.max(0, totalPendapatan - pengeluaranPokok);
  const isPenghasilanWajib = pendapatanBersih >= monthlyNisab;
  const zakatPenghasilan = isPenghasilanWajib ? Math.round(pendapatanBersih * 0.025) : 0;

  // 2. Zakat Maal
  const [tabungan, setTabungan] = useState<number>(0);
  const [emasInvestasi, setEmasInvestasi] = useState<number>(0);
  const [utangJatuhTempo, setUtangJatuhTempo] = useState<number>(0);

  const hartaBersihMaal = Math.max(0, tabungan + emasInvestasi - utangJatuhTempo);
  const isMaalWajib = hartaBersihMaal >= annualNisab;
  const zakatMaal = isMaalWajib ? Math.round(hartaBersihMaal * 0.025) : 0;

  // 3. Zakat Fitrah
  const [jumlahJiwa, setJumlahJiwa] = useState<number>(1);
  const [tarifFitrah, setTarifFitrah] = useState<number>(45000);
  const totalZakatFitrah = jumlahJiwa * tarifFitrah;

  const zakatCampaign = useMemo(() => {
    return campaigns.find((c) => c.category?.toLowerCase().includes('zakat')) || campaigns[0];
  }, [campaigns]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const activeNominal =
    activeTab === 'penghasilan'
      ? zakatPenghasilan
      : activeTab === 'maal'
      ? zakatMaal
      : totalZakatFitrah;

  const isWajib =
    activeTab === 'penghasilan'
      ? isPenghasilanWajib
      : activeTab === 'maal'
      ? isMaalWajib
      : jumlahJiwa > 0;

  const handleReset = () => {
    if (activeTab === 'penghasilan') {
      setGajiPokok(0);
      setTunjangan(0);
      setPengeluaranPokok(0);
    } else if (activeTab === 'maal') {
      setTabungan(0);
      setEmasInvestasi(0);
      setUtangJatuhTempo(0);
    } else {
      setJumlahJiwa(1);
      setTarifFitrah(45000);
    }
  };

  const handleBayarZakat = () => {
    let nominal = 50000;
    let labelKategori = 'Zakat Penghasilan';

    if (activeTab === 'penghasilan') {
      labelKategori = 'Zakat Penghasilan';
      nominal = zakatPenghasilan > 0 ? zakatPenghasilan : 50000;
    } else if (activeTab === 'maal') {
      labelKategori = 'Zakat Maal (Harta)';
      nominal = zakatMaal > 0 ? zakatMaal : 100000;
    } else {
      labelKategori = `Zakat Fitrah (${jumlahJiwa} Jiwa)`;
      nominal = totalZakatFitrah > 0 ? totalZakatFitrah : 45000;
    }

    const checkoutState = {
      campaignId: zakatCampaign?.id || 1,
      amount: nominal,
      programTitle: `Zakat LAZNAS Amaliah - ${labelKategori}`,
      zakatCategory: labelKategori,
      doa: `Niat menunaikan ${labelKategori} melalui LAZNAS Amaliah fardhan lillaahi ta'ala`,
    };

    onClose();

    if (!isLoggedIn) {
      navigate('/login', {
        state: {
          redirect: '/pembayaran',
          checkoutState,
          message: 'Silakan masuk ke akun Anda terlebih dahulu sebelum melanjutkan pembayaran zakat.',
        },
      });
      return;
    }

    navigate('/pembayaran', { state: checkoutState });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="zakat-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/55 backdrop-blur-sm touch-none"
          />

          {/* Modal Card: Smooth Bottom Sheet on Mobile, Centered Card on Desktop */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'tween', duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200/90 max-h-[86dvh] sm:max-h-[90vh] flex flex-col overflow-hidden will-change-transform"
          >
            {/* Clean Minimalist Modal Header */}
            <div className="px-5 py-4 sm:px-6 border-b border-slate-200/80 flex items-center justify-between gap-3 shrink-0 bg-white">
              <h2
                id="zakat-modal-title"
                className="text-base font-semibold text-slate-800"
              >
                Kalkulator Zakat
              </h2>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup kalkulator zakat"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-4 sm:p-5 overflow-y-auto scrollbar-hide space-y-3.5 flex-1">
              {/* Tab Switcher */}
              <div className="grid grid-cols-3 p-1 rounded-xl bg-slate-100 border border-slate-200/80">
                {(
                  [
                    { id: 'penghasilan', label: 'Penghasilan' },
                    { id: 'maal', label: 'Zakat Maal' },
                    { id: 'fitrah', label: 'Zakat Fitrah' },
                  ] as const
                ).map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectTab(tab.id)}
                      className={`relative py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        isActive ? 'text-white' : 'text-slate-600 hover:text-slate-800'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="zakatModalTabPill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 bg-emerald-600 rounded-lg"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tab Inputs (Fixed Height + Smooth Horizontal Slide) */}
              <div className="min-h-[252px] overflow-x-hidden">
                <AnimatePresence mode="wait" custom={tabDirection}>
                  <motion.div
                    key={activeTab}
                    custom={tabDirection}
                    variants={{
                      enter: (dir: number) => ({ opacity: 0, x: dir * 24 }),
                      center: { opacity: 1, x: 0 },
                      exit: (dir: number) => ({ opacity: 0, x: -dir * 24 }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-3.5"
                  >
                    {activeTab === 'penghasilan' && (
                      <>
                        <RupiahField
                          label="Penghasilan Bulanan (Gaji)"
                          value={gajiPokok}
                          onChange={setGajiPokok}
                        />
                        <RupiahField
                          label="Bonus / Tunjangan Lainnya"
                          value={tunjangan}
                          onChange={setTunjangan}
                        />
                        <RupiahField
                          label="Pengeluaran Pokok / Utang Bulanan"
                          value={pengeluaranPokok}
                          onChange={setPengeluaranPokok}
                        />
                        <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                          <span>Nisab bulanan (85g emas / 12):</span>
                          <span className="font-semibold text-slate-700">
                            Rp {monthlyNisab.toLocaleString('id-ID')}
                          </span>
                        </div>
                      </>
                    )}

                    {activeTab === 'maal' && (
                      <>
                        <RupiahField
                          label="Tabungan / Giro / Deposito"
                          value={tabungan}
                          onChange={setTabungan}
                        />
                        <RupiahField
                          label="Emas, Perak & Investasi Lancar"
                          value={emasInvestasi}
                          onChange={setEmasInvestasi}
                        />
                        <RupiahField
                          label="Utang Jatuh Tempo"
                          value={utangJatuhTempo}
                          onChange={setUtangJatuhTempo}
                        />
                        <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                          <span>Nisab tahunan (85g emas):</span>
                          <span className="font-semibold text-slate-700">
                            Rp {annualNisab.toLocaleString('id-ID')}
                          </span>
                        </div>
                      </>
                    )}

                    {activeTab === 'fitrah' && (
                      <>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1.5">
                            Jumlah Jiwa (Orang)
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={50}
                            value={jumlahJiwa}
                            onChange={(e) => setJumlahJiwa(Math.max(1, parseInt(e.target.value, 10) || 1))}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-emerald-600"
                          />
                        </div>
                        <RupiahField
                          label="Tarif Zakat Fitrah per Jiwa (2,5 kg beras)"
                          value={tarifFitrah}
                          onChange={setTarifFitrah}
                        />
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Result Summary Card */}
              <div className="rounded-2xl p-3.5 bg-emerald-50/60 border border-emerald-200/80 flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                    {isWajib ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <Info className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    )}
                    <span>{isWajib ? 'Wajib Menunaikan Zakat' : 'Belum Mencapai Nisab'}</span>
                  </div>
                  <div className="text-xl font-bold text-slate-800 tracking-tight">
                    Rp {activeNominal.toLocaleString('id-ID')}
                  </div>
                </div>
                <span className="text-[11px] font-medium text-slate-500 text-right">
                  {activeTab === 'fitrah' ? `${jumlahJiwa} Jiwa` : 'Tarif 2,5%'}
                </span>
              </div>
            </div>

            {/* Sticky Footer Actions */}
            <div className="px-4 py-3 sm:px-5 sm:py-3.5 border-t border-slate-200/80 bg-slate-50/60 flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={handleBayarZakat}
                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <span>{isWajib ? 'Tunaikan Zakat Sekarang' : 'Salurkan Infak Sekarang'}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function RupiahField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (val: number) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-700 mb-1.5">{label}</label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
          Rp
        </span>
        <input
          type="text"
          inputMode="numeric"
          value={formatRupiahInput(value)}
          onChange={(e) => onChange(parseRupiahInput(e.target.value))}
          placeholder="0"
          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-emerald-600 bg-white"
        />
      </div>
    </div>
  );
}
