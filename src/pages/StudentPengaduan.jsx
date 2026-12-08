import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Flag, Plus, ArrowLeft, Clock, Eye, CheckCircle, XCircle, Send, Reply } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

const STORAGE_KEY = 'app_identity';
const KATEGORI_OPTS = ['Fasilitas', 'Akademik', 'Sosial', 'Keamanan', 'Lainnya'];

const STATUS_STYLE = {
  'Pending': { icon: Clock, color: 'text-gray-600', bg: 'bg-gray-100', label: 'Menunggu' },
  'Ditinjau': { icon: Eye, color: 'text-blue-600', bg: 'bg-blue-100', label: 'Sedang Ditinjau' },
  'Selesai': { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100', label: 'Selesai' },
  'Ditolak': { icon: XCircle, color: 'text-red-600', bg: 'bg-red-100', label: 'Ditolak' },
};

export default function StudentPengaduan() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [identity, setIdentity] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ judul: '', isi: '', kategori: 'Lainnya', anonim: false });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const id = saved ? JSON.parse(saved) : null;
      if (!id || id.type !== 'Siswa') {
        navigate('/FakeLogin', { replace: true });
        return;
      }
      setIdentity(id);
    } catch {
      navigate('/FakeLogin', { replace: true });
    }
  }, [navigate]);

  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });

  const studentData = students.find(s => s.id === identity?.id);
  const kelasData = classes.find(c => c.id === studentData?.kelas_id);

  const { data: myPengaduan = [], isLoading } = useQuery({
    queryKey: ['myPengaduan', identity?.id],
    queryFn: () => base44.entities.Pengaduan.filter({ siswa_id: identity?.id }, '-created_date', 100),
    enabled: !!identity?.id,
  });

  // Realtime subscription — pengaduan siswa otomatis update tanpa refresh
  useEffect(() => {
    if (!identity?.id) return;
    const unsubscribe = base44.entities.Pengaduan.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ['myPengaduan', identity.id] });
    });
    return () => { if (unsubscribe) unsubscribe(); };
  }, [queryClient, identity?.id]);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Pengaduan.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myPengaduan'] });
      toast.success('Pengaduan berhasil dikirim');
      setShowForm(false);
      setForm({ judul: '', isi: '', kategori: 'Lainnya', anonim: false });
    },
    onError: () => toast.error('Gagal mengirim pengaduan'),
  });

  const handleSubmit = () => {
    if (!form.judul.trim() || !form.isi.trim()) {
      toast.error('Judul dan isi pengaduan wajib diisi');
      return;
    }
    createMutation.mutate({
      judul: form.judul.trim(),
      isi: form.isi.trim(),
      kategori: form.kategori,
      status: 'Pending',
      siswa_id: identity?.id || '',
      siswa_nama: identity?.name || '',
      kelas_id: studentData?.kelas_id || '',
      kelas_nama: kelasData?.nama_kelas || '',
      tanggal: new Date().toISOString().split('T')[0],
      anonim: form.anonim,
    });
  };

  if (!identity) return null;

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-br from-orange-400 to-red-500 text-white px-4 py-4 flex items-center gap-3 shadow-lg">
        <button onClick={() => navigate('/StudentDashboard')} className="w-9 h-9 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="font-bold text-lg flex items-center gap-2"><Flag className="w-5 h-5" />Pengaduan</h1>
          <p className="text-white/70 text-xs">Sampaikan keluh atau saran Anda</p>
        </div>
      </div>

      <div className="p-4 space-y-4 max-w-2xl mx-auto">
        {/* Form Toggle */}
        {!showForm ? (
          <Button onClick={() => setShowForm(true)} className="w-full bg-orange-500 hover:bg-orange-600 text-white rounded-xl h-12">
            <Plus className="w-5 h-5 mr-2" />Buat Pengaduan Baru
          </Button>
        ) : (
          <div className="bg-white rounded-2xl border shadow-sm p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-gray-800">Pengaduan Baru</h2>
              <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>Batal</Button>
            </div>
            <div>
              <Label className="text-xs text-gray-500">Kategori</Label>
              <Select value={form.kategori} onValueChange={v => setForm(f => ({ ...f, kategori: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {KATEGORI_OPTS.map(k => <SelectItem key={k} value={k}>{k}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-gray-500">Judul</Label>
              <Input value={form.judul} onChange={e => setForm(f => ({ ...f, judul: e.target.value }))} placeholder="Ringkasan pengaduan..." />
            </div>
            <div>
              <Label className="text-xs text-gray-500">Isi Pengaduan</Label>
              <Textarea value={form.isi} onChange={e => setForm(f => ({ ...f, isi: e.target.value }))} placeholder="Jelaskan pengaduan Anda secara detail..." rows={5} />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.anonim} onChange={e => setForm(f => ({ ...f, anonim: e.target.checked }))} className="rounded" />
              <span className="text-sm text-gray-600">Kirim secara anonim (nama disembunyikan dari admin)</span>
            </label>
            <Button onClick={handleSubmit} disabled={createMutation.isPending} className="w-full bg-orange-500 hover:bg-orange-600">
              <Send className="w-4 h-4 mr-2" />{createMutation.isPending ? 'Mengirim...' : 'Kirim Pengaduan'}
            </Button>
          </div>
        )}

        {/* My Pengaduan List */}
        <div>
          <h2 className="text-sm font-bold text-gray-700 mb-3">Riwayat Pengaduan Saya</h2>
          {isLoading ? (
            <div className="text-center py-8 text-gray-400">Memuat...</div>
          ) : myPengaduan.length === 0 ? (
            <div className="bg-white rounded-2xl border p-8 text-center">
              <Flag className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p className="text-gray-400 text-sm">Belum ada pengaduan</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myPengaduan.map(p => {
                const st = STATUS_STYLE[p.status] || STATUS_STYLE['Pending'];
                const StIcon = st.icon;
                return (
                  <div key={p.id} className="bg-white rounded-2xl border p-4 shadow-sm">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <Badge variant="outline" className="text-xs">{p.kategori}</Badge>
                      <Badge className={`text-xs border-0 ${st.bg} ${st.color}`}>
                        <StIcon className="w-3 h-3 mr-1" />{st.label}
                      </Badge>
                    </div>
                    <h3 className="font-semibold text-gray-800">{p.judul}</h3>
                    <p className="text-sm text-gray-500 mt-1 whitespace-pre-wrap">{p.isi}</p>
                    <p className="text-xs text-gray-400 mt-2">{p.tanggal ? format(new Date(p.tanggal), 'dd MMM yyyy') : ''}</p>
                    {p.tanggapan && (
                      <div className="mt-3 bg-blue-50 rounded-lg p-3 border border-blue-100">
                        <p className="text-xs font-semibold text-blue-700 mb-1 flex items-center gap-1">
                          <Reply className="w-3 h-3" />Tanggapan Sekolah
                        </p>
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">{p.tanggapan}</p>
                        {p.tanggal_tanggapan && <p className="text-xs text-gray-400 mt-1">{format(new Date(p.tanggal_tanggapan), 'dd MMM yyyy')}</p>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}