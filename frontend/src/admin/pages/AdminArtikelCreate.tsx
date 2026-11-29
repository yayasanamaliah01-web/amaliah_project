import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Upload, Loader2, CheckCircle2, Image as ImageIcon, ArrowLeft } from 'lucide-react';
import { Article } from '../../types';
import { articlesData as defaultArticles } from '../../data';
import { api } from '../../services/api';

const STORAGE_KEY = 'amaliah_articles';

const CATEGORIES = [
  'Fiqih & Fatwa Zakat',
  'Kisah Santri & Pesantren',
  'Infaq & Sedekah',
  'Transparansi & Program',
];

const CATEGORY_COLORS: Record<string, string> = {
  'Fiqih & Fatwa Zakat': 'bg-emerald-100 text-emerald-800',
  'Kisah Santri & Pesantren': 'bg-blue-100 text-blue-800',
  'Infaq & Sedekah': 'bg-amber-100 text-amber-800',
  'Transparansi & Program': 'bg-purple-100 text-purple-800',
};

export default function AdminArtikelCreate() {
  const navigate = useNavigate();
  const [isUploading, setIsUploading] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    category: 'Fiqih & Fatwa Zakat',
    author: 'Tim Redaksi Amaliah',
    readTime: '4 menit baca',
    imgUrl: 'https://images.unsplash.com/photo-1584281722573-f931d683a375?auto=format&fit=crop&q=80&w=800',
    summary: '',
    content: '',
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setIsUploading(true);
      const res = await api.storage.upload(file, 'articles');
      if (res?.url) {
        setFormData((prev) => ({ ...prev, imgUrl: res.url }));
      }
    } catch {
      alert('Gagal mengunggah gambar. Anda tetap dapat memasukkan URL gambar secara manual.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.summary.trim() || !formData.content.trim()) {
      alert('Judul, ringkasan, dan isi artikel wajib diisi.');
      return;
    }

    let existing: Article[] = defaultArticles;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) existing = JSON.parse(raw);
    } catch {}

    const newArticle: Article = {
      id: `art-${Date.now()}`,
      slug: formData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, ''),
      title: formData.title.trim(),
      category: formData.category,
      author: formData.author.trim() || 'Tim Redaksi Amaliah',
      date: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      readTime: formData.readTime.trim() || '4 menit baca',
      imgUrl: formData.imgUrl.trim(),
      summary: formData.summary.trim(),
      content: formData.content.trim(),
      categoryColor: CATEGORY_COLORS[formData.category] || 'bg-emerald-100 text-emerald-800',
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify([newArticle, ...existing]));
    setSavedNotice(true);
    setTimeout(() => navigate('/admin/artikel'), 900);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-700 tracking-tight">
            Tambah Artikel Baru
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Tulis dan publikasikan artikel edukasi ZISWAF atau berita kegiatan Pesantren Amaliah.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/admin/artikel')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-slate-200/90 text-xs font-semibold text-slate-600 hover:border-slate-300 cursor-pointer self-start"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Daftar Artikel</span>
        </button>
      </div>

      {savedNotice && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>Artikel baru berhasil diterbitkan! Mengalihkan ke daftar artikel...</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Main Article Content */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Judul Artikel</label>
            <input
              type="text"
              required
              placeholder="Contoh: Panduan Lengkap Menghitung Zakat Penghasilan..."
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-600 bg-slate-50/50 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Ringkasan Singkat</label>
            <textarea
              rows={2}
              required
              placeholder="Ringkasan 1–2 kalimat yang tampil pada kartu artikel..."
              value={formData.summary}
              onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
              className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-600 bg-slate-50/50 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Isi Konten Artikel</label>
            <textarea
              rows={9}
              required
              placeholder="Tulis isi artikel secara lengkap di sini..."
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-600 bg-slate-50/50 focus:bg-white leading-relaxed"
            />
          </div>
        </div>

        {/* Right: Metadata & Thumbnail */}
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Pengaturan Publikasi
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Kategori</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-600 bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Penulis</label>
              <input
                type="text"
                value={formData.author}
                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-600 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Estimasi Baca</label>
              <input
                type="text"
                value={formData.readTime}
                onChange={(e) => setFormData({ ...formData, readTime: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-600 bg-white"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Gambar Sampul
              </h3>
              <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer">
                {isUploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>{isUploading ? 'Mengunggah...' : 'Upload S3'}</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            </div>

            {formData.imgUrl ? (
              <img
                src={formData.imgUrl}
                alt="Preview sampul"
                className="w-full h-36 object-cover rounded-xl border border-slate-200"
              />
            ) : (
              <div className="w-full h-36 rounded-xl border border-dashed border-slate-200 flex items-center justify-center text-slate-400 text-xs">
                <ImageIcon className="w-5 h-5 mr-1.5" /> Belum ada gambar
              </div>
            )}

            <input
              type="text"
              placeholder="Atau tempel URL gambar..."
              value={formData.imgUrl}
              onChange={(e) => setFormData({ ...formData, imgUrl: e.target.value })}
              className="w-full px-3 py-2 text-[11px] border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-600"
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Terbitkan Artikel</span>
          </button>
        </div>
      </form>
    </div>
  );
}
