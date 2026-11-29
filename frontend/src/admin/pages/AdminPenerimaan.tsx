import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, Plus, Filter, Download, FileText, CheckCircle2, ArrowLeft, Printer, User, Wallet, Save, Clock, XCircle, Eye, RefreshCw } from 'lucide-react';
import { useAdminDetail } from '../components/AdminLayout';
import { api, ApiDonation } from '../../services/api';
import { useAppContext } from '../../context/AppContext';

export default function AdminPenerimaan() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setDetailHeader } = useAdminDetail();
  const { refreshData } = useAppContext();
  const [allApiDonations, setAllApiDonations] = useState<ApiDonation[]>([]);
  const [pendingManualList, setPendingManualList] = useState<ApiDonation[]>([]);
  const [isLoadingDonations, setIsLoadingDonations] = useState(false);
  const [verificationNote, setVerificationNote] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const pathParts = location.pathname.replace(/^\/admin\/penerimaan\/?/, '').split('/').filter(Boolean);
  const isAdding = pathParts[0] === 'baru';
  const verifyTrxId = pathParts[0] === 'verifikasi' ? pathParts[1] : null;
  const detailTrxId = !isAdding && !verifyTrxId && pathParts[0] ? pathParts[0] : null;

  const loadPendingManual = async () => {
    setIsLoadingDonations(true);
    try {
      const list = await api.donations.getAdminList();
      const safeList = list || [];
      setAllApiDonations(safeList);
      setPendingManualList(
        safeList.filter(
          (d) =>
            d.status === 'PENDING_VERIFICATION' ||
            (d.paymentMethod === 'MANUAL_TRANSFER' && d.status !== 'SUCCESS')
        )
      );
    } catch (_) {
    } finally {
      setIsLoadingDonations(false);
    }
  };

  useEffect(() => {
    loadPendingManual();
  }, []);

  const [verifyFallback, setVerifyFallback] = useState<ApiDonation | null>(null);

  useEffect(() => {
    if (verifyTrxId) {
      const found = pendingManualList.find((i) => i.transactionId === verifyTrxId);
      if (!found) {
        api.donations.getById(verifyTrxId).then((res) => setVerifyFallback(res)).catch(() => {});
      }
    } else {
      setVerifyFallback(null);
    }
  }, [verifyTrxId, pendingManualList]);

  const selectedManual = verifyTrxId
    ? pendingManualList.find((i) => i.transactionId === verifyTrxId) || verifyFallback
    : null;

  const handleVerifyManual = async (approved: boolean) => {
    if (!selectedManual) return;
    setIsVerifying(true);
    try {
      await api.donations.verifyManual(selectedManual.transactionId, {
        approved,
        verificationNote: verificationNote.trim() || undefined,
      });
      setVerificationNote('');
      await loadPendingManual();
      if (typeof refreshData === 'function') {
        await refreshData();
      }
      navigate('/admin/penerimaan');
    } catch (err: any) {
      alert(err.message || 'Gagal memproses verifikasi donasi.');
    } finally {
      setIsVerifying(false);
    }
  };

  const [formData, setFormData] = useState({
    date: '',
    donor: '',
    source: 'Transfer Bank',
    amount: '',
    type: 'Infak',
    asnaf: 'Fakir',
    assetType: 'Uang',
    purpose: '',
    isBound: false,
    sedekahType: 'Sedekah Subuh',
  });

  const fallbackTransactions = [
    { id: 'TRX-001', date: '26 Ags 2026', source: 'Transfer Bank', type: 'Zakat', donor: 'Hamba Allah', purpose: 'Zakat Penghasilan', amount: 'Rp 2.500.000', rawAmount: 2500000, status: 'Selesai', isManual: false },
    { id: 'TRX-002', date: '25 Ags 2026', source: 'QRIS', type: 'Infak', donor: 'Budi Santoso', purpose: 'Kafalah Guru Ngaji', amount: 'Rp 500.000', rawAmount: 500000, status: 'Selesai', isManual: false },
    { id: 'TRX-003', date: '25 Ags 2026', source: 'Kotak Amal', type: 'Infak', donor: 'Jamaah Masjid', purpose: 'Operasional Pondok', amount: 'Rp 1.250.000', rawAmount: 1250000, status: 'Selesai', isManual: false },
    { id: 'TRX-004', date: '24 Ags 2026', source: 'Tunai', type: 'Wakaf', donor: 'Siti Aminah', purpose: 'Wakaf Pembebasan Lahan', amount: 'Rp 10.000.000', rawAmount: 10000000, status: 'Selesai', isManual: false },
    { id: 'TRX-005', date: '24 Ags 2026', source: 'QRIS Subuh', type: 'Sedekah', donor: 'Rahmat Hidayat', purpose: 'Sedekah Subuh Berkah', amount: 'Rp 100.000', rawAmount: 100000, status: 'Selesai', isManual: false },
    { id: 'TRX-006', date: '23 Ags 2026', source: 'Transfer Bank', type: 'Sedekah', donor: 'Hamba Allah', purpose: 'Sedekah Beras Santri', amount: 'Rp 350.000', rawAmount: 350000, status: 'Selesai', isManual: false },
  ];

  const liveTransactions = allApiDonations.map((d) => ({
    id: d.transactionId,
    date: d.createdAt ? new Date(d.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-',
    source: d.paymentMethod === 'MANUAL_TRANSFER' ? 'Transfer Manual' : d.paymentMethod || 'QRIS',
    type: 'Infak',
    donor: d.isAnonymous ? 'Hamba Allah' : d.donorName,
    purpose: d.campaignTitle || 'Donasi Program',
    amount: `Rp ${Number(d.amount || 0).toLocaleString('id-ID')}`,
    rawAmount: Number(d.amount || 0),
    status:
      d.status === 'SUCCESS'
        ? 'Selesai'
        : d.status === 'PENDING_VERIFICATION'
        ? 'Menunggu Verifikasi'
        : d.status === 'REJECTED'
        ? 'Ditolak'
        : 'Menunggu Pembayaran',
    isManual: d.paymentMethod === 'MANUAL_TRANSFER' || Boolean(d.proofImageUrl),
  }));

  const transactions = [...liveTransactions, ...fallbackTransactions];

  const selectedTrx = detailTrxId
    ? transactions.find((t) => t.id.toLowerCase() === detailTrxId.toLowerCase()) || null
    : null;

  useEffect(() => {
    if (isAdding) {
      setDetailHeader({
        title: 'Catat Penerimaan Baru',
        subtitle: 'Formulir pencatatan dana masuk yayasan',
        backLabel: 'Kembali ke Penerimaan',
        onBack: () => navigate('/admin/penerimaan'),
      });
    } else if (selectedManual) {
      setDetailHeader({
        title: `Verifikasi Transfer Manual ${selectedManual.transactionId}`,
        subtitle: `${selectedManual.donorName} • Rp ${selectedManual.amount.toLocaleString('id-ID')}`,
        backLabel: 'Kembali ke Penerimaan',
        onBack: () => navigate('/admin/penerimaan'),
      });
    } else if (selectedTrx) {
      setDetailHeader({
        title: `Kuitansi Penerimaan ${selectedTrx.id}`,
        subtitle: `${selectedTrx.donor} • ${selectedTrx.type}`,
        backLabel: 'Kembali ke Penerimaan',
        onBack: () => navigate('/admin/penerimaan'),
      });
    } else {
      setDetailHeader(null);
    }
    return () => setDetailHeader(null);
  }, [isAdding, selectedTrx, selectedManual, navigate, setDetailHeader]);

  const filteredTransactions = transactions.filter((trx) => {
    const matchCat =
      categoryFilter === 'Semua' ||
      trx.type.toLowerCase().includes(categoryFilter.toLowerCase()) ||
      (categoryFilter === 'Infak' && trx.type.toLowerCase().includes('infaq'));
    const matchQuery =
      trx.donor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trx.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trx.purpose.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchQuery;
  });

  if (isAdding) {
    return (
      <div className="min-h-full space-y-4">
        <button
          onClick={() => navigate('/admin/penerimaan')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:border-slate-300 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Penerimaan
        </button>
        <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
          <div className="p-6 border-b border-slate-200 bg-slate-50/50">
            <h2 className="text-xl font-bold text-slate-900">Catat Penerimaan Baru</h2>
            <p className="text-sm text-slate-500 mt-1">Masukkan detail dana yang diterima oleh yayasan.</p>
          </div>
          
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Tanggal Terima</label>
                <input type="date" className="w-full px-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-amaliah-500" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Nama Donatur</label>
                <input type="text" placeholder="Contoh: Hamba Allah" className="w-full px-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-amaliah-500" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Metode Bayar (Sumber)</label>
                <select className="w-full px-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-amaliah-500">
                  <option>Transfer Bank</option>
                  <option>QRIS</option>
                  <option>Kotak Amal</option>
                  <option>Tunai</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Nominal (Rp)</label>
                <input type="number" placeholder="0" className="w-full px-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-amaliah-500" />
              </div>
            </div>

            <div className="border-t border-slate-200 pt-6 mt-6">
              <label className="block text-sm font-bold text-slate-700 mb-4">Peruntukan Dana</label>
              
              <div className="flex gap-3 mb-6">
                {['Infak', 'Zakat', 'Sedekah', 'Wakaf'].map((type) => (
                  <label key={type} className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all ${formData.type === type ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}>
                    <input type="radio" name="danaType" value={type} className="hidden" checked={formData.type === type} onChange={(e) => setFormData({...formData, type: e.target.value})} />
                    <span className="font-bold text-sm">{type}</span>
                  </label>
                ))}
              </div>

              {/* Dynamic Fields based on Type */}
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                {(formData.type === 'Infak' || formData.type === 'Infaq') && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg">
                      <div>
                        <div className="font-bold text-sm text-slate-900">Infak Terikat?</div>
                        <div className="text-xs text-slate-500 mt-0.5">Apakah donatur menentukan tujuan spesifik?</div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={formData.isBound} onChange={(e) => setFormData({...formData, isBound: e.target.checked})} />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                      </label>
                    </div>
                    {formData.isBound && (
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Tujuan Spesifik (Program/Kegiatan)</label>
                        <input type="text" placeholder="Contoh: Kafalah Guru Ngaji, Pangan Santri" className="w-full px-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500" />
                      </div>
                    )}
                  </div>
                )}

                {formData.type === 'Zakat' && (
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Pilih Asnaf (Golongan Penerima)</label>
                    <select className="w-full px-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500">
                      <option>Fakir</option>
                      <option>Miskin</option>
                      <option>Amil</option>
                      <option>Mualaf</option>
                      <option>Riqab</option>
                      <option>Gharimin</option>
                      <option>Fisabilillah</option>
                      <option>Ibnu Sabil</option>
                    </select>
                  </div>
                )}

                {formData.type === 'Sedekah' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Jenis / Program Sedekah</label>
                      <select
                        value={formData.sedekahType}
                        onChange={(e) => setFormData({ ...formData, sedekahType: e.target.value })}
                        className="w-full px-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500 bg-white"
                      >
                        <option>Sedekah Subuh Berkah</option>
                        <option>Sedekah Pangan / Nasi Santri</option>
                        <option>Sedekah Air Bersih & Sumur Bor</option>
                        <option>Sedekah Al-Qur'an & Kitab Santri</option>
                      </select>
                    </div>
                  </div>
                )}
                
                {formData.type === 'Wakaf' && (
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Jenis Aset Wakaf</label>
                    <select className="w-full px-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500">
                      <option>Wakaf Uang</option>
                      <option>Wakaf Tanah</option>
                      <option>Wakaf Bangunan / Masjid</option>
                      <option>Wakaf Kendaraan</option>
                    </select>
                  </div>
                )}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Catatan Tambahan (Opsional)</label>
              <textarea rows={3} className="w-full px-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-amaliah-500"></textarea>
            </div>
          </div>
          
          <div className="p-6 border-t border-slate-200 bg-slate-50 flex justify-end gap-3">
            <button onClick={() => navigate('/admin/penerimaan')} className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
              Batal
            </button>
            <button onClick={() => navigate('/admin/penerimaan')} className="flex items-center gap-2 px-6 py-2 bg-emerald-700 text-white rounded-lg text-sm font-bold hover:bg-emerald-800 transition-colors cursor-pointer">
              <Save className="w-4 h-4" /> Simpan Data
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (selectedTrx) {
    return (
      <div className="min-h-full space-y-4">
        <button
          onClick={() => navigate('/admin/penerimaan')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:border-slate-300 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Penerimaan
        </button>
        <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
          <div className="p-6 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Kuitansi Penerimaan</h2>
              <p className="text-sm text-slate-500 mt-1">No Bukti: {selectedTrx.id}</p>
            </div>
            <div className="flex gap-2">
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
                <Printer className="w-4 h-4" /> Cetak
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-amaliah-600 text-white rounded-lg text-sm font-bold hover:bg-amaliah-700 transition-colors">
                <Download className="w-4 h-4" /> Unduh PDF
              </button>
            </div>
          </div>
          
          <div className="p-8">
            <div className="flex items-center justify-between border-b border-dashed border-slate-200 pb-6 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-amaliah-50 rounded-full flex items-center justify-center text-amaliah-600">
                  <span className="font-bold text-xl">M</span>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Yayasan amaliah Indonesia</h3>
                  <p className="text-xs text-slate-500">Jl. Kebaikan No. 99, Jakarta</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tanggal Terima</div>
                <div className="font-semibold text-slate-900">{selectedTrx.date}</div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center">
                    <User className="w-5 h-5 text-slate-600" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Telah terima dari</div>
                    <div className="font-bold text-slate-900 text-lg">{selectedTrx.donor}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Metode Bayar</div>
                  <div className="inline-flex px-2.5 py-1 bg-white border border-slate-200 rounded text-xs font-semibold text-slate-700">{selectedTrx.source}</div>
                </div>
              </div>

              <div className="bg-amaliah-50 border border-amaliah-100 rounded-xl p-6">
                 <div className="text-[11px] font-bold text-amaliah-500 uppercase tracking-wider mb-2">Sebesar Nominal</div>
                 <div className="text-3xl font-bold text-amaliah-900 tabular-nums">{selectedTrx.amount}</div>
              </div>

              <div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Peruntukan Dana (Tujuan)</div>
                <div className="font-semibold text-slate-900 flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-slate-400"/>
                  {selectedTrx.type} — {selectedTrx.purpose}
                </div>
              </div>
            </div>

            <div className="mt-12 flex justify-between items-end">
              <div>
                <div className="text-xs text-slate-500 italic">"Semoga Allah memberikan pahala atas apa yang engkau berikan..."</div>
              </div>
              <div className="text-center">
                <div className="text-sm font-medium text-slate-500 mb-12">Penerima (Amil)</div>
                <div className="font-bold text-slate-900 border-b border-slate-300 pb-1">Admin Yayasan</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (selectedManual) {
    return (
      <div className="min-h-full space-y-4">
        <button
          onClick={() => navigate('/admin/penerimaan')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:border-slate-300 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Penerimaan
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-semibold text-slate-800">Bukti Transfer Donatur</h2>
                <p className="text-xs text-slate-400 font-mono mt-0.5">{selectedManual.transactionId}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                <Clock className="w-3.5 h-3.5" /> Menunggu Verifikasi
              </span>
            </div>

            {selectedManual.proofImageUrl ? (
              <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-3 flex justify-center">
                <img
                  src={selectedManual.proofImageUrl}
                  alt="Bukti Transfer Manual"
                  className="max-h-[420px] rounded-xl object-contain"
                />
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                Tidak ada lampiran gambar bukti transfer.
              </div>
            )}

            {selectedManual.transferNote && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700">
                <span className="font-semibold text-slate-500 block mb-0.5">Catatan Donatur:</span>
                {selectedManual.transferNote}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-4 h-fit">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Detail & Keputusan Verifikasi
            </h3>
            <div className="space-y-2.5 text-xs border-b border-slate-100 pb-4">
              <div className="flex justify-between">
                <span className="text-slate-500">Donatur</span>
                <span className="font-semibold text-slate-800">{selectedManual.donorName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Program</span>
                <span className="font-medium text-slate-800 text-right max-w-[170px] truncate">
                  {selectedManual.campaignTitle}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Nominal</span>
                <span className="font-bold text-emerald-700 text-sm">
                  Rp {selectedManual.amount.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Catatan Admin (Opsional)
              </label>
              <textarea
                rows={3}
                placeholder="Contoh: Mutasi BSI sesuai, dana masuk..."
                value={verificationNote}
                onChange={(e) => setVerificationNote(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-emerald-600"
              />
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                disabled={isVerifying}
                onClick={() => handleVerifyManual(true)}
                className="w-full py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isVerifying ? 'Memproses...' : 'Setujui & Masuk Buku Kas'}</span>
              </button>
              <button
                type="button"
                disabled={isVerifying}
                onClick={() => handleVerifyManual(false)}
                className="w-full py-2.5 rounded-full bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <XCircle className="w-4 h-4" />
                <span>Tolak Bukti Transfer</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full">
      {/* Antrean Verifikasi Transfer Manual (selalu tampil agar admin mudah cek bukti TF) */}
      <div className="mb-6 bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50/70 border-b border-slate-200/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-600" />
            <span className="text-xs font-semibold text-slate-800">
              Verifikasi Transfer Manual ({pendingManualList.length})
            </span>
          </div>
          <button
            type="button"
            onClick={loadPendingManual}
            disabled={isLoadingDonations}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-semibold text-slate-600 hover:border-slate-300 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${isLoadingDonations ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {pendingManualList.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {pendingManualList.slice(0, 5).map((item) => (
              <div
                key={item.transactionId}
                onClick={() => navigate(`/admin/penerimaan/verifikasi/${item.transactionId}`)}
                className="px-5 py-3 flex items-center justify-between gap-4 hover:bg-slate-50 cursor-pointer transition-colors text-xs"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-slate-800 truncate">
                    {item.donorName} — {item.campaignTitle}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                    {item.transactionId} • {item.status === 'PENDING_VERIFICATION' ? 'Bukti TF Terunggah' : 'Belum Upload Bukti'}
                    {item.transferNote ? ` • ${item.transferNote}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-bold text-emerald-700">
                    Rp {item.amount.toLocaleString('id-ID')}
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold text-[11px]">
                    <Eye className="w-3 h-3" /> Lihat Bukti & Verif
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-5 py-4 text-xs text-slate-400">
            Belum ada donasi transfer manual yang menunggu verifikasi.
          </div>
        )}
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-700 tracking-tight">Penerimaan Dana</h1>
          <p className="text-xs text-slate-400 mt-0.5">Kelola dan catat semua transaksi dana masuk per pilar syariah.</p>
        </div>
        <div className="flex gap-2.5">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-full text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer">
            <Download className="w-3.5 h-3.5" /> Export
          </button>
          <button onClick={() => navigate('/admin/penerimaan/baru')} className="flex items-center gap-2 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-full text-xs font-semibold transition-colors cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Catat Penerimaan
          </button>
        </div>
      </div>

      {/* 4 Pilar Ringkasan Penerimaan */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div
          onClick={() => setCategoryFilter('Infak')}
          className={`p-4 rounded-2xl border transition-colors cursor-pointer ${
            categoryFilter === 'Infak'
              ? 'bg-emerald-50/70 border-emerald-400'
              : 'bg-white border-slate-200/90 hover:border-emerald-300'
          }`}
        >
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">Penerimaan Infak</div>
          <div className="text-lg font-semibold text-slate-700">Rp 1.750.000</div>
          <span className="text-[10px] text-emerald-700 font-medium mt-1 inline-block">2 Transaksi</span>
        </div>

        <div
          onClick={() => setCategoryFilter('Zakat')}
          className={`p-4 rounded-2xl border transition-colors cursor-pointer ${
            categoryFilter === 'Zakat'
              ? 'bg-blue-50/70 border-blue-400'
              : 'bg-white border-slate-200/90 hover:border-blue-300'
          }`}
        >
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">Penerimaan Zakat</div>
          <div className="text-lg font-semibold text-slate-700">Rp 2.500.000</div>
          <span className="text-[10px] text-blue-700 font-medium mt-1 inline-block">1 Transaksi</span>
        </div>

        <div
          onClick={() => setCategoryFilter('Sedekah')}
          className={`p-4 rounded-2xl border transition-colors cursor-pointer ${
            categoryFilter === 'Sedekah'
              ? 'bg-amber-50/70 border-amber-400'
              : 'bg-white border-slate-200/90 hover:border-amber-300'
          }`}
        >
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">Penerimaan Sedekah</div>
          <div className="text-lg font-semibold text-slate-700">Rp 450.000</div>
          <span className="text-[10px] text-amber-700 font-medium mt-1 inline-block">2 Transaksi</span>
        </div>

        <div
          onClick={() => setCategoryFilter('Wakaf')}
          className={`p-4 rounded-2xl border transition-colors cursor-pointer ${
            categoryFilter === 'Wakaf'
              ? 'bg-teal-50/70 border-teal-400'
              : 'bg-white border-slate-200/90 hover:border-teal-300'
          }`}
        >
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">Penerimaan Wakaf</div>
          <div className="text-lg font-semibold text-slate-700">Rp 10.000.000</div>
          <span className="text-[10px] text-teal-700 font-medium mt-1 inline-block">1 Transaksi</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-200/80 flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50/40">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari donatur, no bukti..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-full focus:outline-none focus:border-emerald-600 bg-white"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto w-full sm:w-auto">
            {['Semua', 'Infak', 'Zakat', 'Sedekah', 'Wakaf'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                <th className="p-4">No Bukti</th>
                <th className="p-4">Tanggal</th>
                <th className="p-4">Donatur & Sumber</th>
                <th className="p-4">Pilar & Peruntukan</th>
                <th className="p-4 text-right">Nominal</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((trx) => (
                <tr
                  key={trx.id}
                  className="hover:bg-slate-50/70 transition-colors cursor-pointer"
                  onClick={() =>
                    navigate(
                      trx.isManual
                        ? `/admin/penerimaan/verifikasi/${trx.id}`
                        : `/admin/penerimaan/${trx.id}`
                    )
                  }
                >
                  <td className="p-4 text-xs font-medium text-slate-700 font-mono">{trx.id}</td>
                  <td className="p-4 text-xs text-slate-500">{trx.date}</td>
                  <td className="p-4">
                    <div className="text-xs font-semibold text-slate-700">{trx.donor}</div>
                    <div className="text-[11px] font-normal text-slate-400 mt-0.5">{trx.source}</div>
                  </td>
                  <td className="p-4">
                    <div className="text-xs font-semibold text-slate-700">{trx.type}</div>
                    <div className="text-[11px] font-normal text-slate-400 mt-0.5">{trx.purpose}</div>
                  </td>
                  <td className="p-4 text-xs font-semibold text-slate-700 text-right tabular-nums">{trx.amount}</td>
                  <td className="p-4 text-center">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                        trx.status === 'Selesai'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : trx.status === 'Menunggu Verifikasi'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : trx.status === 'Ditolak'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" /> {trx.status}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(
                          trx.isManual
                            ? `/admin/penerimaan/verifikasi/${trx.id}`
                            : `/admin/penerimaan/${trx.id}`
                        );
                      }}
                      className="p-2 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                      title={trx.isManual ? 'Lihat Bukti & Verifikasi' : 'Lihat Kuitansi'}
                    >
                      {trx.isManual ? <Eye className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-slate-200 flex justify-between items-center text-xs text-slate-500 bg-slate-50/50">
          <span>
            Menampilkan {filteredTransactions.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filteredTransactions.length)} dari {filteredTransactions.length} data
          </span>
          <div className="flex gap-1.5">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Sebelumnya
            </button>
            <button
              disabled={currentPage * pageSize >= filteredTransactions.length}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Selanjutnya
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
