import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tag, BookOpen, ArrowRight, PenSquare } from 'lucide-react';
import { Article } from '../../types';
import { articlesData as defaultArticles } from '../../data';

const STORAGE_KEY = 'amaliah_articles';

const CATEGORY_META = [
  {
    name: 'Fiqih & Fatwa Zakat',
    description: 'Panduan hukum zakat mal, penghasilan, fitrah, dan fikih muamalah.',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  },
  {
    name: 'Kisah Santri & Pesantren',
    description: 'Cerita keseharian santri penghafal Al-Qur’an dan aktivitas asrama.',
    badge: 'bg-sky-50 text-sky-700 border-sky-200/70',
  },
  {
    name: 'Infaq & Sedekah',
    description: 'Edukasi keutamaan infak terikat, sedekah subuh, dan amal jariyah.',
    badge: 'bg-amber-50 text-amber-700 border-amber-200/70',
  },
  {
    name: 'Transparansi & Program',
    description: 'Liputan penyaluran bantuan, pembangunan fasilitas, dan laporan.',
    badge: 'bg-purple-50 text-purple-700 border-purple-200/70',
  },
];

export default function AdminArtikelKategori() {
  const navigate = useNavigate();

  const articles = useMemo<Article[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return defaultArticles;
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-700 tracking-tight">
            Kategori & Topik Artikel
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Distribusi konten literasi berdasarkan kategori untuk portal edukasi Amaliah.
          </p>
        </div>
        <button
          onClick={() => navigate('/admin/artikel-baru')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors cursor-pointer self-start"
        >
          <PenSquare className="w-3.5 h-3.5" />
          <span>Tambah Artikel</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CATEGORY_META.map((cat) => {
          const items = articles.filter((a) => a.category === cat.name);
          const latest = items[0];
          return (
            <div
              key={cat.name}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${cat.badge}`}
                  >
                    <Tag className="w-3 h-3" />
                    {cat.name}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {items.length} Artikel
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{cat.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-1.5 text-slate-400 min-w-0">
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {latest ? `Terbaru: ${latest.title}` : 'Belum ada artikel'}
                  </span>
                </div>
                <button
                  onClick={() => navigate('/admin/artikel')}
                  className="inline-flex items-center gap-1 text-emerald-700 font-semibold hover:text-emerald-800 shrink-0 cursor-pointer"
                >
                  <span>Kelola</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
