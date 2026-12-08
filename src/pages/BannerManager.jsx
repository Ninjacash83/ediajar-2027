import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import { BANNER_TEMPLATES } from '@/lib/BannerTemplates';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Trash2, Monitor, Plus, Upload, CheckCircle, Circle } from 'lucide-react';
import { toast } from 'sonner';
import UploadSizeHint from '@/components/ui/UploadSizeHint';
import { validateImageFile } from '@/lib/uploadGuidelines';

export default function BannerManager() {
  const qc = useQueryClient();
  const { isViewOnly } = usePageLock('banner_manager');
  const [showForm, setShowForm] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(BANNER_TEMPLATES[0].id);
  const [judul, setJudul] = useState('');
  const [textMap, setTextMap] = useState({});
  const [uploadingBg, setUploadingBg] = useState(false);
  const [customBgUrl, setCustomBgUrl] = useState('');

  const { data: banners = [] } = useQuery({
    queryKey: ['banners'],
    queryFn: () => base44.entities.Banner.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: async (data) => base44.entities.Banner.create(data),
    onSuccess: () => { qc.invalidateQueries(['banners']); setShowForm(false); resetForm(); toast.success('Banner berhasil dibuat!'); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Banner.delete(id),
    onSuccess: () => qc.invalidateQueries(['banners']),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, aktif }) => base44.entities.Banner.update(id, { aktif }),
    onSuccess: () => qc.invalidateQueries(['banners']),
  });

  const resetForm = () => {
    setJudul(''); setTextMap({}); setSelectedTemplate(BANNER_TEMPLATES[0].id); setCustomBgUrl('');
  };

  const tmpl = BANNER_TEMPLATES.find(t => t.id === selectedTemplate);

  const handleTemplateChange = (id) => {
    setSelectedTemplate(id);
    setCustomBgUrl('');
    setTextMap({});
  };

  const handleUploadBg = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const error = validateImageFile(file, 'banner');
    if (error) { toast.error(error); e.target.value = ''; return; }
    setUploadingBg(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setCustomBgUrl(file_url);
    setUploadingBg(false);
  };

  const handleSave = () => {
    if (!judul.trim()) { toast.error('Judul banner wajib diisi'); return; }
    const tmplData = BANNER_TEMPLATES.find(t => t.id === selectedTemplate);
    const text_elements = (tmplData?.textElements || []).map(el => ({
      id: el.id,
      content: el.id in textMap ? textMap[el.id] : el.defaultContent,
    }));
    const gambar_url = selectedTemplate === 'custom_bg' ? customBgUrl : '';
    const payload = {
      judul,
      template_id: selectedTemplate,
      text_elements_json: JSON.stringify(text_elements),
      gambar_url,
      aktif: false,
    };
    createMutation.mutate(payload);
  };

  const navigate = useNavigate();

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Manajemen Banner</h1>
          <p className="text-gray-500 text-sm mt-1">Buat dan kelola banner layar penuh untuk presentasi</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/FullscreenBanner')}>
            <Monitor className="w-4 h-4 mr-2" /> Layar Penuh
          </Button>
          {!isViewOnly && (
            <Button onClick={() => setShowForm(!showForm)}>
              <Plus className="w-4 h-4 mr-2" /> Banner Baru
            </Button>
          )}
        </div>
      </div>

      {/* Form Create */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow p-6 mb-6 border">
          <h2 className="text-lg font-semibold mb-4">Buat Banner Baru</h2>

          {/* Judul */}
          <div className="mb-4">
            <label className="text-sm font-medium text-gray-700 block mb-1">Nama Banner</label>
            <Input value={judul} onChange={e => setJudul(e.target.value)} placeholder="Contoh: Upacara Senin 7 April" />
          </div>

          {/* Pilih Template */}
          <div className="mb-4">
            <label className="text-sm font-medium text-gray-700 block mb-2">Pilih Template</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {BANNER_TEMPLATES.map(t => (
                <button
                  key={t.id}
                  onClick={() => handleTemplateChange(t.id)}
                  className={`rounded-xl border-2 p-3 text-left transition-all ${selectedTemplate === t.id ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-blue-300'}`}
                >
                  <div className="h-14 rounded-lg mb-2 overflow-hidden" style={{ background: t.background }}></div>
                  <p className="text-xs font-semibold text-gray-700">{t.name}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Upload BG for custom */}
          {selectedTemplate === 'custom_bg' && (
            <div className="mb-4">
              <label className="text-sm font-medium text-gray-700 block mb-1">Upload Background Foto</label>
              <label className="flex items-center gap-2 cursor-pointer w-fit">
                <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg border hover:bg-gray-200 text-sm font-medium">
                  <Upload className="w-4 h-4" />
                  {uploadingBg ? 'Uploading...' : customBgUrl ? 'Ganti Foto' : 'Pilih Foto'}
                </div>
                <input type="file" accept="image/*" className="hidden" onChange={handleUploadBg} disabled={uploadingBg} />
              </label>
              <UploadSizeHint guide="banner" className="mt-1.5" />
              {customBgUrl && <img src={customBgUrl} className="mt-2 h-24 rounded-lg object-cover" alt="preview" />}
            </div>
          )}

          {/* Edit Text */}
          <div className="mb-4">
            <label className="text-sm font-medium text-gray-700 block mb-2">Edit Teks</label>
            <div className="space-y-3">
              {tmpl?.textElements.map(el => (
                <div key={el.id}>
                  <label className="text-xs text-gray-500 mb-1 block">{el.label}</label>
                  <Input
                    value={textMap[el.id] !== undefined ? textMap[el.id] : ''}
                    onChange={e => setTextMap(prev => ({ ...prev, [el.id]: e.target.value }))}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => { setShowForm(false); resetForm(); }}>Batal</Button>
            <Button onClick={handleSave} disabled={createMutation.isPending}>Simpan Banner</Button>
          </div>
        </div>
      )}

      {/* Banner List */}
      <div className="grid gap-4">
        {banners.map(banner => {
          const tmpl = BANNER_TEMPLATES.find(t => t.id === banner.template_id);
          return (
            <div key={banner.id} className="bg-white rounded-2xl shadow border flex items-center gap-4 p-4">
              <div className="w-24 h-16 rounded-xl overflow-hidden flex-shrink-0" style={{ background: tmpl?.background || '#1a1a2e' }}>
                {banner.gambar_url && <img src={banner.gambar_url} className="w-full h-full object-cover" alt="" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-800 truncate">{banner.judul}</p>
                <p className="text-sm text-gray-400">{tmpl?.name || banner.template_id}</p>
              </div>
              <Badge className={banner.aktif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}>
                {banner.aktif ? 'Aktif' : 'Tidak Aktif'}
              </Badge>
              <button onClick={() => toggleMutation.mutate({ id: banner.id, aktif: !banner.aktif })} title={banner.aktif ? 'Nonaktifkan' : 'Aktifkan'}>
                {banner.aktif ? <CheckCircle className="w-6 h-6 text-green-500" /> : <Circle className="w-6 h-6 text-gray-400 hover:text-blue-500" />}
              </button>
              <button onClick={() => deleteMutation.mutate(banner.id)} className="text-red-400 hover:text-red-600">
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          );
        })}
        {banners.length === 0 && !showForm && (
          <div className="text-center py-16 text-gray-400">
            <Monitor className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Belum ada banner. Klik "Banner Baru" untuk memulai.</p>
          </div>
        )}
      </div>
    </div>
  );
}