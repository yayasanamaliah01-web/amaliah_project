import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  ArrowDownLeft,
  ArrowRight,
  PlusCircle,
} from 'lucide-react';
import { api, ApiBankMutation } from '../../services/api';
import { useAppContext } from '../../context/AppContext';

export default function AdminSubRekening() {
  const navigate = useNavigate();
  const { campaigns, mutations: ctxMutations } = useAppContext();
  const [mutations, setMutations] = useState<ApiBankMutation[]>([]);
  const [programPage, setProgramPage] = useState(1);
  const programPageSize = 5;

  useEffect(() => {
    api.transparency
      .getMutations()
      .then((res) => {
        if (res && res.length > 0) {
          setMutations(res);
        } else if (ctxMutations && ctxMutations.length > 0) {
          setMutations(ctxMutations);
        }
      })
      .catch(() => {
        if (ctxMutations && ctxMutations.length > 0) {
          setMutations(ctxMutations);
        }
      });
  }, [ctxMutations]);

  const displayedPrograms = campaigns.slice(
    (programPage - 1) * programPageSize,
    programPage * programPageSize
  );
  const displayedMutations = mutations.slice(0, 6);

  return (
    <div className="min-h-full space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold text-slate-700 tracking-tight">
          Sub-Rekening Program & Mutasi Bank
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Realisasi saldo per pos program donasi serta live feed mutasi rekening yayasan.
        </p>
      </div>

      {/* Program & Buku Kas Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Sub-Rekening Program & Buku Kas</h3>
            <p className="text-xs text-slate-400 font-normal">
              Status realisasi dan sisa saldo siap disalurkan untuk masing-masing tema program donasi.
            </p>
          </div>
          <button
            onClick={() => navigate('/admin/program')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-full text-xs font-semibold transition-colors cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Kelola Program</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 uppercase tracking-wide text-slate-500 font-semibold text-[11px]">
                <th className="p-3.5">Kode & Program</th>
                <th className="p-3.5">Kategori</th>
                <th className="p-3.5 text-right">Target</th>
                <th className="p-3.5 text-right">Saldo Terkumpul</th>
                <th className="p-3.5">Realisasi Target</th>
                <th className="p-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayedPrograms.map((prog) => {
                const subRekCode = `SUB-REK-${String(prog.id).padStart(4, '0')}`;
                const progress =
                  prog.progressPercentage ||
                  (prog.targetAmount
                    ? Math.min(100, Math.round((prog.collectedAmount / prog.targetAmount) * 100))
                    : 0);
                return (
                  <tr
                    key={prog.id}
                    className="hover:bg-slate-50/70 transition-colors cursor-pointer"
                    onClick={() => navigate('/admin/program')}
                  >
                    <td className="p-3.5">
                      <div className="font-semibold text-slate-800 hover:text-emerald-700 transition-colors">
                        {prog.title}
                      </div>
                      <div className="text-[10px] font-mono text-emerald-700 mt-0.5">{subRekCode}</div>
                    </td>
                    <td className="p-3.5">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-slate-100 text-slate-700">
                        {prog.category}
                      </span>
                    </td>
                    <td className="p-3.5 text-right font-normal text-slate-500">
                      Rp {prog.targetAmount?.toLocaleString('id-ID')}
                    </td>
                    <td className="p-3.5 text-right font-bold text-emerald-700">
                      Rp {prog.collectedAmount?.toLocaleString('id-ID')}
                    </td>
                    <td className="p-3.5 w-40">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-600 rounded-full"
                            style={{ width: `${Math.min(100, progress)}%` }}
                          ></div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-600">{progress}%</span>
                      </div>
                    </td>
                    <td className="p-3.5 text-center">
                      <span className="text-emerald-700 hover:text-emerald-800 text-[11px] font-semibold inline-flex items-center justify-center gap-0.5">
                        Detail <ArrowRight className="w-3 h-3" />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {campaigns.length > programPageSize && (
          <div className="px-4 py-3 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500 bg-slate-50/40">
            <span>
              Menampilkan {(programPage - 1) * programPageSize + 1}–
              {Math.min(programPage * programPageSize, campaigns.length)} dari {campaigns.length} program
            </span>
            <div className="flex gap-1.5">
              <button
                disabled={programPage === 1}
                onClick={() => setProgramPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 border border-slate-200 bg-white rounded-full text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Sebelumnya
              </button>
              <button
                disabled={programPage * programPageSize >= campaigns.length}
                onClick={() => setProgramPage((p) => p + 1)}
                className="px-3 py-1 border border-slate-200 bg-white rounded-full text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Selanjutnya
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Live Feed Mutasi Rekening Bank Terkini */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              Live Feed Mutasi Rekening Bank (BI-SNAP Terhubung)
            </h3>
          </div>
          <button
            onClick={() => navigate('/admin/kas')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
          >
            <span>Buka Riwayat Kas & Bank</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {displayedMutations.map((mut) => (
            <div
              key={mut.id}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs hover:border-slate-300 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    mut.type === 'CREDIT' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {mut.type === 'CREDIT' ? (
                    <ArrowDownLeft className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-slate-800 truncate">{mut.description}</div>
                  <div className="text-[10px] font-mono text-slate-400 mt-0.5 truncate">
                    Ref: {mut.reference || mut.transactionId}
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0 ml-3">
                <div
                  className={`font-bold text-xs ${
                    mut.type === 'CREDIT' ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {mut.type === 'CREDIT' ? '+' : '-'} Rp {mut.amount?.toLocaleString('id-ID')}
                </div>
                <div className="text-[10px] text-slate-400 font-medium">{mut.category || 'BANK_SNAP'}</div>
              </div>
            </div>
          ))}

          {displayedMutations.length === 0 && (
            <div className="col-span-2 text-center py-8 text-slate-400 text-xs">
              Belum ada mutasi tercatat pada buku kas.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
