import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import PageHeader from '@/components/ui/PageHeader';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import usePageLock from '@/components/utils/usePageLock';
import { Flag, Search, Eye, Reply, CheckCircle, Clock, XCircle, Trash2, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

const KATEGORI_OPTS = ['Fasilitas', 'Akademik', 'Sosial', 'Keamanan', 'Lainnya'];
const STATUS_OPTS = ['Pending', 'Ditinjau', 'Selesai', 'Ditolak'];

const STATUS_STYLE = {
  'Pending': { variant: 'secondary', icon: Clock, color: 'text-gray-600', bg: 'bg-gray-100' },
  'Ditinjau': { variant: 'default', icon: Eye, color: 'text-blue-600', bg: 'bg-blue-100' },
  'Selesai': { variant: 'default', icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100' },
  'Ditolak': { variant: 'destructive', icon: XCircle, color: 'text-red-600', bg: 'bg-red-100' },
};

export default function Pengaduan() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterKategori, setFilterKategori] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selected, setSelected] = useState(null);
  const [tanggapanForm, setTanggapanForm] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { canEdit, canDelete } = usePageLock('pengaduan');

  const { data: pengaduanList = [], isLoading } = useQuery({
    queryKey: ['pengaduanList'],
    queryFn: () => base44.entities.Pengaduan.list('-created_date', 200),
  });

  // Realtime subscription — daftar pengaduan otomatis update tanpa refresh
  useEffect(() => {
    const unsubscribe = base44.entities.Pengaduan.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ['pengaduanList'] });
    });
    return () => { if (unsubscribe) unsubscribe(); };
  }, [queryClient]);

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Pengaduan.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pengaduanList'] });
      toast.success('Pengaduan berhasil diperbarui');
      setSelected(null);
      setTanggapanForm('');
    },
    onError: () => toast.error('Gagal memperbarui pengaduan'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Pengaduan.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pengaduanList'] });
      toast.success('Pengaduan berhasil dihapus');
      setSelected(null);
    },
    onError: () => toast.error('Gagal menghapus pengaduan'),
  });

  const handleDelete = (p) => setDeleteTarget(p);

  const confirmDelete = () => {
    if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
    setDeleteTarget(null);
  };

  const filtered = pengaduanList.filter(p => {
    const matchSearch = !search ||
      p.judul?.toLowerCase().includes(search.toLowerCase()) ||
      p.isi?.toLowerCase().includes(search.toLowerCase()) ||
      p.siswa_nama?.toLowerCase().includes(search.toLowerCase());
    const matchKategori = filterKategori === 'all' || p.kategori === filterKategori;
    const matchStatus = filterStatus === 'all' || p.status === filterStatus;
    return matchSearch && matchKategori && matchStatus;
  });

  const handleOpenDetail = (p) => {
    setSelected(p);
    setTanggapanForm(p.tanggapan || '');
  };

  const handleSubmitTanggapan = (newStatus) => {
    if (!selected) return;
    updateMutation.mutate({
      id: selected.id,
      data: {
        status: newStatus,
        tanggapan: tanggapanForm,
        tanggal_tanggapan: new Date().toISOString().split('T')[0],
      },
    });
  };

  const handleStatusQuick = (p, status) => {
    updateMutation.mutate({
      id: p.id,
      data: { status, tanggal_tanggapan: status !== 'Pending' ? new Date().toISOString().split('T')[0] : p.tanggal_tanggapan },
    });
  };

  const stats = {
    total: pengaduanList.length,
    pending: pengaduanList.filter(p => p.status === 'Pending').length,
    ditinjau: pengaduanList.filter(p => p.status === 'Ditinjau').length,
    selesai: pengaduanList.filter(p => p.status === 'Selesai').length,
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Pengaduan Siswa" description="Kelola pengaduan dari siswa" />

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center"><Flag className="w-5 h-5 text-gray-600" /></div>
            <div><p className="text-2xl font-bold text-gray-800">{stats.total}</p><p className="text-xs text-gray-500">Total</p></div>
          </div>
        </div>
        <div className="bg-white rounded-xl border p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center"><Clock className="w-5 h-5 text-gray-600" /></div>
            <div><p className="text-2xl font-bold text-gray-800">{stats.pending}</p><p className="text-xs text-gray-500">Pending</p></div>
          </div>
        </div>
        <div className="bg-white rounded-xl border p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center"><Eye className="w-5 h-5 text-blue-600" /></div>
            <div><p className="text-2xl font-bold text-gray-800">{stats.ditinjau}</p><p className="text-xs text-gray-500">Ditinjau</p></div>
          </div>
        </div>
        <div className="bg-white rounded-xl border p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div>
            <div><p className="text-2xl font-bold text-gray-800">{stats.selesai}</p><p className="text-xs text-gray-500">Selesai</p></div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border p-4 shadow-sm space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari judul, isi, nama siswa..." className="pl-9" />
          </div>
          <Select value={filterKategori} onValueChange={setFilterKategori}>
            <SelectTrigger><SelectValue placeholder="Semua Kategori" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Kategori</SelectItem>
              {KATEGORI_OPTS.map(k => <SelectItem key={k} value={k}>{k}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger><SelectValue placeholder="Semua Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              {STATUS_OPTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="text-center py-12 text-gray-400">Memuat data...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Flag className="w-12 h-12 mx-auto mb-2 opacity-30" />
            <p>Belum ada pengaduan</p>
          </div>
        ) : (
          filtered.map(p => {
            const st = STATUS_STYLE[p.status] || STATUS_STYLE['Pending'];
            const StIcon = st.icon;
            return (
              <div key={p.id} className="bg-white rounded-xl border p-4 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <Badge variant="outline" className="text-xs">{p.kategori}</Badge>
                      <Badge variant={st.variant} className={`text-xs ${st.color} border-0 ${st.bg}`}>
                        <StIcon className="w-3 h-3 mr-1" />{p.status}
                      </Badge>
                      {p.anonim && <Badge variant="outline" className="text-xs text-purple-600 border-purple-200">Anonim</Badge>}
                    </div>
                    <h3 className="font-semibold text-gray-800 truncate">{p.judul}</h3>
                    <p className="text-sm text-gray-500 line-clamp-2 mt-0.5">{p.isi}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                      <span>{p.anonim ? 'Anonim' : p.siswa_nama || '-'}</span>
                      {p.kelas_nama && <span>• {p.kelas_nama}</span>}
                      {p.tanggal && <span>• {format(new Date(p.tanggal), 'dd MMM yyyy')}</span>}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 flex-shrink-0">
                    <Button size="sm" variant="outline" onClick={() => handleOpenDetail(p)}>
                      <Eye className="w-3.5 h-3.5 mr-1" />Detail
                    </Button>
                    <Select value={p.status} onValueChange={v => handleStatusQuick(p, v)} disabled={!canEdit}>
                      <SelectTrigger className="h-7 text-xs w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTS.map(s => <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(p)} disabled={deleteMutation.isPending || !canDelete}>
                      <Trash2 className="w-3.5 h-3.5 mr-1" />Hapus
                    </Button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Detail & Tanggapan Dialog */}
      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Detail Pengaduan</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline">{selected.kategori}</Badge>
                <Badge variant={STATUS_STYLE[selected.status]?.variant || 'secondary'} className={`${STATUS_STYLE[selected.status]?.color} border-0 ${STATUS_STYLE[selected.status]?.bg}`}>
                  {selected.status}
                </Badge>
                {selected.anonim && <Badge variant="outline" className="text-purple-600 border-purple-200">Anonim</Badge>}
              </div>
              <div>
                <Label className="text-xs text-gray-500">Judul</Label>
                <p className="font-semibold text-gray-800">{selected.judul}</p>
              </div>
              <div>
                <Label className="text-xs text-gray-500">Isi Pengaduan</Label>
                <p className="text-sm text-gray-700 whitespace-pre-wrap bg-gray-50 rounded-lg p-3 border">{selected.isi}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <Label className="text-xs text-gray-500">Pelapor</Label>
                  <p className="text-gray-700">{selected.anonim ? 'Anonim' : selected.siswa_nama || '-'}</p>
                </div>
                <div>
                  <Label className="text-xs text-gray-500">Kelas</Label>
                  <p className="text-gray-700">{selected.kelas_nama || '-'}</p>
                </div>
                <div>
                  <Label className="text-xs text-gray-500">Tanggal</Label>
                  <p className="text-gray-700">{selected.tanggal ? format(new Date(selected.tanggal), 'dd MMM yyyy') : '-'}</p>
                </div>
                <div>
                  <Label className="text-xs text-gray-500">Tanggapan Sebelumnya</Label>
                  <p className="text-gray-700">{selected.tanggal_tanggapan ? format(new Date(selected.tanggal_tanggapan), 'dd MMM yyyy') : '-'}</p>
                </div>
              </div>
              <div>
                <Label className="text-xs text-gray-500">Tanggapan / Respon</Label>
                <Textarea
                  value={tanggapanForm}
                  onChange={e => setTanggapanForm(e.target.value)}
                  placeholder="Tulis tanggapan untuk pengaduan ini..."
                  rows={4}
                  disabled={!canEdit}
                />
              </div>
            </div>
          )}
          <DialogFooter className="gap-2 flex-wrap">
            <Button variant="outline" onClick={() => setSelected(null)}>Tutup</Button>
            <Button variant="destructive" onClick={() => handleSubmitTanggapan('Ditolak')} disabled={updateMutation.isPending || !canEdit}>
              <XCircle className="w-4 h-4 mr-1" />Tolak
            </Button>
            <Button variant="secondary" onClick={() => handleSubmitTanggapan('Ditinjau')} disabled={updateMutation.isPending || !canEdit}>
              <Eye className="w-4 h-4 mr-1" />Tinjau
            </Button>
            <Button onClick={() => handleSubmitTanggapan('Selesai')} disabled={updateMutation.isPending || !canEdit} className="bg-green-600 hover:bg-green-700">
              <CheckCircle className="w-4 h-4 mr-1" />Selesai
            </Button>
            <Button variant="destructive" onClick={() => handleDelete(selected)} disabled={deleteMutation.isPending || !canDelete}>
              <Trash2 className="w-4 h-4 mr-1" />Hapus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Hapus Pengaduan"
        description={deleteTarget ? `Hapus pengaduan "${deleteTarget.judul}"? Tindakan ini tidak dapat dibatalkan.` : ''}
      />
    </div>
  );
}