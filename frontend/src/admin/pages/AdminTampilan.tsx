import React, { useState, useEffect } from 'react';
import { Image as ImageIcon, Upload, Plus, Trash2, Save, RotateCcw, CheckCircle2 } from 'lucide-react';
import { api, ApiSiteContent, SiteSlide } from '../../services/api';
import { useAppContext, DEFAULT_SITE_CONTENT } from '../../context/AppContext';
import SafeImage from '../../components/SafeImage';

export default function AdminTampilan() {
  const { siteContent, setSiteContent } = useAppContext();

  const [heroSlides, setHeroSlides] = useState<SiteSlide[]>(siteContent.heroSlides);
  const [impactSlides, setImpactSlides] = useState<SiteSlide[]>(siteContent.impactSlides);
  const [activeTab, setActiveTab] = useState<'hero' | 'impact'>('hero');
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setHeroSlides(siteContent.heroSlides);
    setImpactSlides(siteContent.impactSlides);
  }, [siteContent]);

  const currentSlides = activeTab === 'hero' ? heroSlides : impactSlides;
  const setCurrentSlides = activeTab === 'hero' ? setHeroSlides : setImpactSlides;

  const handleFieldChange = (index: number, field: keyof SiteSlide, value: string) => {
    setCurrentSlides((prev) =>
      prev.map((slide, idx) => (idx === index ? { ...slide, [field]: value } : slide)),
    );
  };

  const handleUploadFile = async (index: number, file?: File) => {
    if (!file) return;
    setUploadingIdx(index);
    setErrorMessage(null);
    try {
      const res = await api.storage.upload(file, 'landing');
      handleFieldChange(index, 'src', res.url);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal mengunggah gambar ke storage.');
    } finally {
      setUploadingIdx(null);
    }
  };

  const handleAddSlide = () => {
    setCurrentSlides((prev) => [
      ...prev,
      {
        src: '',
        alt: activeTab === 'hero' ? 'Kegiatan Santri Amaliah' : 'Penyaluran Amanah Amaliah',
        caption: activeTab === 'hero' ? 'Kegiatan Santri Amaliah' : 'Penyaluran Amanah Amaliah',
      },
    ]);
  };

  const handleRemoveSlide = (index: number) => {
    if (currentSlides.length <= 1) return;
    setCurrentSlides((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleResetDefault = () => {
    if (activeTab === 'hero') {
      setHeroSlides(DEFAULT_SITE_CONTENT.heroSlides);
    } else {
      setImpactSlides(DEFAULT_SITE_CONTENT.impactSlides);
    }
    setStatusMessage('Reset ke foto default (klik Simpan untuk menerapkan ke server).');
  };

  const handleSave = async () => {
    setIsSaving(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const payload: ApiSiteContent = {
        heroSlides: heroSlides.filter((s) => s.src.trim() !== ''),
        impactSlides: impactSlides.filter((s) => s.src.trim() !== ''),
      };
      const updated = await api.admin.updateSiteContent(payload);
      setSiteContent(updated);
      setStatusMessage('Foto section landing page berhasil disimpan.');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal menyimpan perubahan foto section.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Editor Foto Landing Page</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Kelola foto slideshow untuk section Hero dan Jejak Kebaikanmu secara terpisah.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetDefault}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Default</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-medium cursor-pointer transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {statusMessage && (
        <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm">
          {errorMessage}
        </div>
      )}

      {/* Section Tabs */}
      <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/80">
        <button
          type="button"
          onClick={() => setActiveTab('hero')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'hero'
              ? 'bg-white text-emerald-700 shadow-2xs'
              : 'text-slate-600 hover:text-slate-800'
          }`}
        >
          Hero Section ({heroSlides.length} Foto)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('impact')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'impact'
              ? 'bg-white text-emerald-700 shadow-2xs'
              : 'text-slate-600 hover:text-slate-800'
          }`}
        >
          Jejak Kebaikanmu ({impactSlides.length} Foto)
        </button>
      </div>

      {/* Slides Editor List */}
      <div className="space-y-4">
        {currentSlides.map((slide, idx) => (
          <div
            key={`${activeTab}-${idx}`}
            className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 flex flex-col md:flex-row gap-4 sm:gap-5 items-start"
          >
            {/* Thumbnail Preview */}
            <div className="w-full md:w-56 aspect-[16/10] rounded-xl overflow-hidden border border-slate-200/80 bg-slate-100 shrink-0">
              <SafeImage
                src={slide.src}
                alt={slide.alt || `Slide ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Form Fields */}
            <div className="flex-1 w-full space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Slide #{idx + 1}</span>
                </span>

                {currentSlides.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveSlide(idx)}
                    className="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    URL Foto / Path
                  </label>
                  <input
                    type="text"
                    value={slide.src}
                    onChange={(e) => handleFieldChange(idx, 'src', e.target.value)}
                    placeholder="https://... atau /images/..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Keterangan / Caption
                  </label>
                  <input
                    type="text"
                    value={slide.caption || ''}
                    onChange={(e) => {
                      handleFieldChange(idx, 'caption', e.target.value);
                      handleFieldChange(idx, 'alt', e.target.value);
                    }}
                    placeholder="Contoh: Santri Tahfidz Qur'an Amaliah"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="pt-1">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5 text-emerald-600" />
                  <span>
                    {uploadingIdx === idx ? 'Mengunggah...' : 'Upload Foto Baru'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingIdx === idx}
                    className="hidden"
                    onChange={(e) => handleUploadFile(idx, e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={handleAddSlide}
          className="w-full py-3 rounded-2xl border border-dashed border-slate-300 hover:border-emerald-400 bg-slate-50/50 hover:bg-emerald-50/30 text-xs sm:text-sm font-medium text-slate-600 hover:text-emerald-700 inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Foto Slide</span>
        </button>
      </div>
    </div>
  );
}
