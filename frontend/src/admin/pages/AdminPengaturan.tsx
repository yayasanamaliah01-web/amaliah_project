import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Settings,
  Shield,
  History,
  Users,
  ArrowLeft,
  Search,
  RefreshCw,
  Clock,
} from 'lucide-react';
import { api, ApiActivityLog } from '../../services/api';
import { useAdminDetail } from '../components/AdminLayout';

interface StaffAccount {
  id: number;
  name: string;
  email: string;
  role: string;
  phone?: string;
  isActive?: boolean;
  createdAt?: string;
}

export default function AdminPengaturan() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setDetailHeader } = useAdminDetail();

  const subSlug = location.pathname.replace(/^\/admin\/pengaturan\/?/, '').split('/')[0] || '';
  const activeMenu: 'users' | 'activity' | null =
    subSlug === 'pengguna' ? 'users' : subSlug === 'aktivitas' ? 'activity' : null;

  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>([]);
  const [activities, setActivities] = useState<ApiActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [actorFilter, setActorFilter] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  const loadAuditData = async () => {
    setIsLoading(true);
    try {
      const res = await api.admin.getAudit();
      setStaffAccounts(res.staffAccounts || []);
      setActivities(res.activities || []);
    } catch (_) {
      try {
        const fallbackAct = await api.transparency.getActivities();
        setActivities(fallbackAct || []);
      } catch {}
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAuditData();
  }, []);

  useEffect(() => {
    if (activeMenu === 'users') {
      setDetailHeader({
        title: 'Role & Akun Pengurus',
        subtitle: 'Daftar akun admin, bendahara, dan relawan yayasan',
        backLabel: 'Kembali ke Pengaturan',
        onBack: () => navigate('/admin/pengaturan'),
      });
    } else if (activeMenu === 'activity') {
      setDetailHeader({
        title: 'Aktivitas & Riwayat Pengurus',
        subtitle: 'Audit jejak login, verifikasi donasi, dan penyaluran pengurus',
        backLabel: 'Kembali ke Pengaturan',
        onBack: () => navigate('/admin/pengaturan'),
      });
    } else {
      setDetailHeader(null);
    }
    return () => setDetailHeader(null);
  }, [activeMenu, navigate, setDetailHeader]);

  const filteredActivities = useMemo(() => {
    return activities.filter((act) => {
      const matchActor =
        actorFilter === 'Semua' ||
        (act.actorName || '').toLowerCase().includes(actorFilter.toLowerCase());
      const q = searchQuery.toLowerCase();
      const matchQuery =
        !q ||
        (act.title || '').toLowerCase().includes(q) ||
        (act.description || '').toLowerCase().includes(q) ||
        (act.actorName || '').toLowerCase().includes(q) ||
        (act.actionType || '').toLowerCase().includes(q);
      return matchActor && matchQuery;
    });
  }, [activities, actorFilter, searchQuery]);

  if (activeMenu === 'users') {
    return (
      <div className="min-h-full space-y-5">
        <button
          onClick={() => navigate('/admin/pengaturan')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-800 hover:border-slate-300 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Pengaturan
        </button>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-700 tracking-tight">
              Role & Akun Pengurus
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Klik akun pengurus untuk melihat riwayat aktivitas dan login akun tersebut.
            </p>
          </div>
          <button
            onClick={loadAuditData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-600 hover:border-slate-300 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  <th className="p-4">Nama & Email</th>
                  <th className="p-4">Role Akses</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right">Riwayat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {staffAccounts.map((acc) => (
                  <tr
                    key={acc.id}
                    onClick={() => {
                      setActorFilter(acc.name);
                      setCurrentPage(1);
                      navigate('/admin/pengaturan/aktivitas');
                    }}
                    className="hover:bg-slate-50/70 transition-colors cursor-pointer"
                  >
                    <td className="p-4">
                      <div className="font-semibold text-slate-700">{acc.name}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{acc.email}</div>
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200/70">
                        {acc.role}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span className="inline-flex px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200/70 rounded-full text-[11px] font-medium">
                        {acc.isActive !== false ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <span className="text-emerald-700 font-semibold hover:underline">
                        Lihat Aktivitas &rarr;
                      </span>
                    </td>
                  </tr>
                ))}

                {staffAccounts.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-xs text-slate-400">
                      Memuat daftar akun pengurus...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (activeMenu === 'activity') {
    const pagedActivities = filteredActivities.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize
    );

    return (
      <div className="min-h-full space-y-5">
        <button
          onClick={() => navigate('/admin/pengaturan')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-800 hover:border-slate-300 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Pengaturan
        </button>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-700 tracking-tight">
              Aktivitas & Riwayat Pengurus
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Pantau riwayat login, verifikasi transfer, dan tindakan dari setiap akun pengurus.
            </p>
          </div>
          <button
            onClick={loadAuditData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-600 hover:border-slate-300 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh Log</span>
          </button>
        </div>

        {/* Filter Pengurus & Search */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari aktivitas, nama pengurus..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 rounded-full border border-slate-200 text-xs outline-none focus:border-emerald-600 bg-slate-50/50 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto">
            <button
              onClick={() => {
                setActorFilter('Semua');
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
                actorFilter === 'Semua'
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Semua Pengurus
            </button>
            {staffAccounts.map((acc) => (
              <button
                key={acc.id}
                onClick={() => {
                  setActorFilter(acc.name);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
                  actorFilter === acc.name
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {acc.name.split(' (')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Activity Feed List */}
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
          <div className="divide-y divide-slate-100">
            {pagedActivities.map((act) => (
              <div key={act.id} className="p-4 flex items-start justify-between gap-4 text-xs">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-emerald-700 shrink-0 mt-0.5">
                    <History className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-700">{act.title}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600">
                        {act.actionType}
                      </span>
                    </div>
                    <p className="text-slate-500 mt-0.5 leading-relaxed">{act.description}</p>
                    <div className="text-[11px] text-slate-400 mt-1">
                      Oleh: <span className="font-medium text-slate-600">{act.actorName || 'Sistem'}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0 text-[11px] text-slate-400">
                  <div className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>
                      {act.timestamp
                        ? new Date(act.timestamp).toLocaleString('id-ID', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '-'}
                    </span>
                  </div>
                  {act.amount ? (
                    <div className="font-semibold text-emerald-700 mt-1">
                      Rp {Number(act.amount).toLocaleString('id-ID')}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}

            {pagedActivities.length === 0 && (
              <div className="p-8 text-center text-xs text-slate-400">
                Belum ada riwayat aktivitas untuk filter ini.
              </div>
            )}
          </div>

          {filteredActivities.length > pageSize && (
            <div className="px-4 py-3 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500 bg-slate-50/40">
              <span>
                Menampilkan {(currentPage - 1) * pageSize + 1}–
                {Math.min(currentPage * pageSize, filteredActivities.length)} dari{' '}
                {filteredActivities.length} aktivitas
              </span>
              <div className="flex gap-1.5">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1 border border-slate-200 bg-white rounded-full text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Sebelumnya
                </button>
                <button
                  disabled={currentPage * pageSize >= filteredActivities.length}
                  onClick={() => setCurrentPage((p) => p + 1)}
                  className="px-3 py-1 border border-slate-200 bg-white rounded-full text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Selanjutnya
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold text-slate-700 tracking-tight">
          Pengaturan & Audit Pengurus
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Kelola akun pengurus, pantau riwayat login, dan lihat log aktivitas sistem.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => navigate('/admin/pengaturan/aktivitas')}
          className="bg-white p-5 rounded-2xl border border-slate-200/90 cursor-pointer hover:border-emerald-400 transition-colors group"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/60 flex items-center justify-center text-emerald-700 mb-3">
            <History className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-sm text-slate-700 mb-1">Aktivitas & Riwayat Pengurus</h3>
          <p className="text-xs text-slate-400">
            Jejak login, verifikasi donasi, dan tindakan akun pengurus ({activities.length} log).
          </p>
        </div>

        <div
          onClick={() => navigate('/admin/pengaturan/pengguna')}
          className="bg-white p-5 rounded-2xl border border-slate-200/90 cursor-pointer hover:border-emerald-400 transition-colors group"
        >
          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-600 mb-3 group-hover:text-emerald-700">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-sm text-slate-700 mb-1">Role & Akun Pengurus</h3>
          <p className="text-xs text-slate-400">
            Daftar akun admin, bendahara, dan relawan ({staffAccounts.length} akun).
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90">
          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-500 mb-3">
            <Settings className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-sm text-slate-700 mb-1">Master Data</h3>
          <p className="text-xs text-slate-400">Kategori dana, program, asnaf, akun kas.</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90">
          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-500 mb-3">
            <Shield className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-sm text-slate-700 mb-1">Periode Akuntansi</h3>
          <p className="text-xs text-slate-400">Kunci dan tutup buku akhir bulan.</p>
        </div>
      </div>
    </div>
  );
}
