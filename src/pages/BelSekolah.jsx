import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Bell, Plus, Trash2, Upload, Play, Pause, Music,
  Clock, Edit2, Save, X, Volume2, VolumeX, CheckCircle
} from 'lucide-react';
import { toast } from 'sonner';

const HARI_LIST = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

function getCurrentHariIndonesia() {
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  return days[new Date().getDay()];
}

function getCurrentTime() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function BellForm({ bell, onSave, onCancel }) {
  const [form, setForm] = useState(bell || {
    nama: '', jam: '', hari: [...HARI_LIST], audio_url: '', nama_audio: '', aktif: true, urutan: 0
  });
  const [uploading, setUploading] = useState(false);

  const handleHariToggle = (hari) => {
    setForm(f => ({
      ...f,
      hari: f.hari?.includes(hari) ? f.hari.filter(h => h !== hari) : [...(f.hari || []), hari]
    }));
  };

  const handleAudioUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm(f => ({ ...f, audio_url: file_url, nama_audio: file.name }));
    setUploading(false);
    toast.success('Audio berhasil diupload');
  };

  return (
    <div className="bg-white rounded-xl border border-blue-200 p-5 shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">Nama Sesi</label>
          <Input placeholder="contoh: Masuk Sekolah" value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))} />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">Jam Bel</label>
          <Input type="time" value={form.jam} onChange={e => setForm(f => ({ ...f, jam: e.target.value }))} />
        </div>
      </div>

      <div className="mt-4">
        <label className="text-sm font-medium text-gray-700 mb-2 block">Hari Aktif</label>
        <div className="flex flex-wrap gap-2">
          {HARI_LIST.map(h => (
            <button
              key={h}
              type="button"
              onClick={() => handleHariToggle(h)}
              className={`px-3 py-1 rounded-full text-sm font-medium border transition-colors ${
                form.hari?.includes(h)
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-500 border-gray-300 hover:border-blue-400'
              }`}
            >
              {h}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <label className="text-sm font-medium text-gray-700 mb-2 block">File Audio Bel</label>
        <div className="flex items-center gap-3">
          <label className="cursor-pointer flex items-center gap-2 px-4 py-2 border border-dashed border-blue-400 rounded-lg hover:bg-blue-50 transition-colors">
            {uploading ? (
              <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Upload className="w-4 h-4 text-blue-500" />
            )}
            <span className="text-sm text-blue-600">{uploading ? 'Mengupload...' : 'Upload Audio'}</span>
            <input type="file" accept="audio/*" className="hidden" onChange={handleAudioUpload} disabled={uploading} />
          </label>
          {form.nama_audio && (
            <span className="text-sm text-green-600 flex items-center gap-1">
              <Music className="w-4 h-4" /> {form.nama_audio}
            </span>
          )}
          {form.audio_url && !form.nama_audio && (
            <span className="text-sm text-green-600 flex items-center gap-1">
              <CheckCircle className="w-4 h-4" /> Audio tersimpan
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <Switch checked={form.aktif} onCheckedChange={v => setForm(f => ({ ...f, aktif: v }))} />
        <span className="text-sm text-gray-600">Bel Aktif</span>
      </div>

      <div className="mt-5 flex gap-2 justify-end">
        <Button variant="outline" onClick={onCancel}><X className="w-4 h-4 mr-1" />Batal</Button>
        <Button onClick={() => onSave(form)} className="bg-blue-600 hover:bg-blue-700">
          <Save className="w-4 h-4 mr-1" />Simpan
        </Button>
      </div>
    </div>
  );
}

export default function BelSekolah() {
  const queryClient = useQueryClient();
  const { canCreate, canEdit, canDelete } = usePageLock('bel_sekolah');
  const [showForm, setShowForm] = useState(false);
  const [editingBell, setEditingBell] = useState(null);
  const [masterVolume, setMasterVolume] = useState(() => {
    const saved = localStorage.getItem('belSekolah_masterVolume');
    return saved === null ? true : saved === 'true';
  });
  const [currentTime, setCurrentTime] = useState(getCurrentTime());
  const [lastRung, setLastRung] = useState(null); // "jam-id" sudah bunyi hari ini
  const [ringing, setRinging] = useState(null);
  const audioRef = useRef(null);
  const audioObjRef = useRef(null);

  const { data: bells = [] } = useQuery({
    queryKey: ['schoolBells'],
    queryFn: () => base44.entities.SchoolBell.list('urutan'),
  });

  // Tick jam setiap detik
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(getCurrentTime());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Auto-ring logic
  useEffect(() => {
    if (!masterVolume) return;
    const hariIni = getCurrentHariIndonesia();
    const now = currentTime;

    for (const bell of bells) {
      if (!bell.aktif) continue;
      if (!bell.hari?.includes(hariIni)) continue;
      if (bell.jam !== now) continue;

      const key = `${bell.id}-${now}`;
      if (lastRung === key) continue;

      // Bunyikan bel!
      setLastRung(key);
      setRinging(bell.nama);
      if (bell.audio_url) {
        if (audioObjRef.current) audioObjRef.current.pause();
        const audio = new Audio(bell.audio_url);
        audioObjRef.current = audio;
        audio.play().catch(() => {});
        audio.onended = () => setRinging(null);
      } else {
        // Bunyi default pakai beep
        playDefaultBeep();
        setTimeout(() => setRinging(null), 2000);
      }
      toast.success(`🔔 Bel ${bell.nama} — ${bell.jam}`, { duration: 5000 });
      break;
    }
  }, [currentTime, bells, masterVolume, lastRung]);

  const playDefaultBeep = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 1.5);
    } catch {}
  };

  const playPreview = (bell) => {
    if (bell.audio_url) {
      if (audioObjRef.current) audioObjRef.current.pause();
      const audio = new Audio(bell.audio_url);
      audioObjRef.current = audio;
      audio.play().catch(() => toast.error('Gagal memutar audio'));
    } else {
      playDefaultBeep();
    }
  };

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.SchoolBell.create(data),
    onSuccess: () => { queryClient.invalidateQueries(['schoolBells']); setShowForm(false); toast.success('Bel berhasil ditambahkan'); }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.SchoolBell.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries(['schoolBells']); setEditingBell(null); toast.success('Bel berhasil diperbarui'); }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.SchoolBell.delete(id),
    onSuccess: () => { queryClient.invalidateQueries(['schoolBells']); toast.success('Bel dihapus'); }
  });

  const handleSave = (form) => {
    if (!form.nama || !form.jam) { toast.error('Nama dan jam wajib diisi'); return; }
    if (editingBell) {
      updateMutation.mutate({ id: editingBell.id, data: form });
    } else {
      createMutation.mutate({ ...form, urutan: bells.length });
    }
  };

  const sortedBells = [...bells].sort((a, b) => (a.jam || '').localeCompare(b.jam || ''));

  return (
    <div className="max-w-4xl mx-auto p-4 lg:p-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Bell className="w-6 h-6 text-blue-600" /> Bel Sekolah
          </h1>
          <p className="text-gray-500 text-sm mt-1">Atur jadwal bel otomatis dan upload audio per sesi.</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Indikator bel berbunyi */}
          {ringing && (
            <div className="flex items-center gap-2 bg-yellow-100 border border-yellow-300 rounded-lg px-3 py-2 animate-pulse">
              <Bell className="w-4 h-4 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-700">🔔 {ringing}</span>
            </div>
          )}
          {/* Master volume toggle */}
          <div className="flex items-center gap-2 bg-white border rounded-lg px-3 py-2">
            {masterVolume ? <Volume2 className="w-4 h-4 text-green-600" /> : <VolumeX className="w-4 h-4 text-red-400" />}
            <Switch checked={masterVolume} onCheckedChange={(v) => { setMasterVolume(v); localStorage.setItem('belSekolah_masterVolume', v); }} />
            <span className="text-sm text-gray-600">{masterVolume ? 'Aktif' : 'Mati'}</span>
          </div>
          {canCreate && (
            <Button onClick={() => { setShowForm(true); setEditingBell(null); }} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-1" /> Tambah Bel
            </Button>
          )}
        </div>
      </div>

      {/* Jam sekarang */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-5 mb-6 text-white flex items-center justify-between">
        <div>
          <p className="text-blue-200 text-sm">Waktu Sekarang</p>
          <p className="text-4xl font-mono font-bold tracking-wider">{currentTime}</p>
          <p className="text-blue-200 text-sm mt-1">{getCurrentHariIndonesia()}, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        <Bell className={`w-12 h-12 ${ringing ? 'text-yellow-300 animate-bounce' : 'text-blue-300'}`} />
      </div>

      {/* Notif: perlu tab aktif agar bel bunyi */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-5 text-sm text-amber-700 flex items-start gap-2">
        <Clock className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <span><strong>Catatan:</strong> Bel otomatis hanya berbunyi selama tab/browser ini terbuka. Pastikan halaman ini tetap aktif agar bel dapat berbunyi tepat waktu.</span>
      </div>

      {/* Form tambah/edit */}
      {showForm && !editingBell && (
        <div className="mb-6">
          <BellForm onSave={handleSave} onCancel={() => setShowForm(false)} />
        </div>
      )}

      {/* Daftar bel */}
      <div className="space-y-3">
        {sortedBells.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Belum ada jadwal bel. Klik "Tambah Bel" untuk memulai.</p>
          </div>
        )}
        {sortedBells.map(bell => (
          <div key={bell.id}>
            {editingBell?.id === bell.id ? (
              <BellForm bell={editingBell} onSave={handleSave} onCancel={() => setEditingBell(null)} />
            ) : (
              <div className={`bg-white rounded-xl border p-4 flex items-center gap-4 shadow-sm transition-all ${bell.aktif ? 'border-gray-200' : 'border-gray-100 opacity-60'}`}>
                {/* Jam */}
                <div className="text-center min-w-[60px]">
                  <p className="text-2xl font-mono font-bold text-blue-700">{bell.jam}</p>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-gray-800">{bell.nama}</span>
                    {!bell.aktif && <Badge variant="outline" className="text-xs text-gray-400">Nonaktif</Badge>}
                    {bell.audio_url ? (
                      <Badge className="text-xs bg-green-100 text-green-700 border-0">
                        <Music className="w-3 h-3 mr-1" /> Custom Audio
                      </Badge>
                    ) : (
                      <Badge className="text-xs bg-gray-100 text-gray-500 border-0">Bel Default</Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {(bell.hari || []).map(h => (
                      <span key={h} className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">{h}</span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => playPreview(bell)}
                  className="p-2 rounded-lg hover:bg-green-50 text-green-600 transition-colors"
                  title="Preview suara"
                >
                  <Play className="w-4 h-4" />
                </button>
                {canEdit && (
                  <button
                    onClick={() => setEditingBell(bell)}
                    className="p-2 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
                {canDelete && (
                  <button
                    onClick={() => deleteMutation.mutate(bell.id)}
                    className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}