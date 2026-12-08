import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CheckCircle, XCircle, Clock, BookOpen, User, Calendar, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { format, addDays } from 'date-fns';

export default function BookRequestAdmin() {
  const { canCreate, canEdit } = usePageLock('book_request_admin');
  const queryClient = useQueryClient();
  const [filterStatus, setFilterStatus] = useState('Menunggu');
  const [selectedReq, setSelectedReq] = useState(null);
  const [actionType, setActionType] = useState(null); // 'approve' | 'reject'
  const [adminNote, setAdminNote] = useState('');
  const [dueDate, setDueDate] = useState(format(addDays(new Date(), 7), 'yyyy-MM-dd'));

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['bookRequests'],
    queryFn: () => base44.entities.BookRequest.list('-created_date')
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const { data: books = [] } = useQuery({
    queryKey: ['books'],
    queryFn: () => base44.entities.Book.list()
  });

  const { data: members = [] } = useQuery({
    queryKey: ['libraryMembers'],
    queryFn: () => base44.entities.LibraryMember.list()
  });

  const approveMutation = useMutation({
    mutationFn: async ({ req, dueDate, adminNote }) => {
      // Cari anggota perpustakaan siswa
      let member = members.find(m => m.siswa_id === req.siswa_id && m.tipe_anggota === 'Siswa');

      // Jika belum jadi anggota, buat otomatis
      if (!member) {
        const studentData = students.find(s => s.id === req.siswa_id);
        const nomorUrut = String(members.length + 1).padStart(4, '0');
        member = await base44.entities.LibraryMember.create({
          nomor_anggota: `A${nomorUrut}`,
          tipe_anggota: 'Siswa',
          siswa_id: req.siswa_id,
          tanggal_daftar: format(new Date(), 'yyyy-MM-dd'),
          status: 'Aktif'
        });
      }

      const book = books.find(b => b.id === req.buku_id);
      if (!book || book.jumlah_tersedia <= 0) throw new Error('Buku tidak tersedia');

      // Kurangi stok buku
      await base44.entities.Book.update(book.id, { ...book, jumlah_tersedia: book.jumlah_tersedia - 1 });

      // Buat peminjaman
      const borrowing = await base44.entities.Borrowing.create({
        anggota_id: member.id,
        buku_id: req.buku_id,
        tanggal_pinjam: format(new Date(), 'yyyy-MM-dd'),
        tanggal_harus_kembali: dueDate,
        status: 'Dipinjam',
        denda: 0
      });

      // Update status request
      return base44.entities.BookRequest.update(req.id, {
        ...req,
        status: 'Disetujui',
        catatan_admin: adminNote,
        borrowing_id: borrowing.id
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookRequests', 'borrowings', 'books', 'libraryMembers'] });
      toast.success('Pengajuan disetujui & peminjaman dibuat');
      setSelectedReq(null);
      setActionType(null);
      setAdminNote('');
    },
    onError: (err) => toast.error(err.message || 'Gagal menyetujui pengajuan')
  });

  const rejectMutation = useMutation({
    mutationFn: ({ req, adminNote }) => base44.entities.BookRequest.update(req.id, {
      ...req,
      status: 'Ditolak',
      catatan_admin: adminNote
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookRequests'] });
      toast.success('Pengajuan ditolak');
      setSelectedReq(null);
      setActionType(null);
      setAdminNote('');
    }
  });

  const getStudentName = (id) => students.find(s => s.id === id)?.nama || '-';
  const getBookTitle = (id) => books.find(b => b.id === id)?.judul || '-';
  const getBookAvailability = (id) => books.find(b => b.id === id)?.jumlah_tersedia ?? 0;

  const filtered = requests.filter(r => filterStatus === 'all' ? true : r.status === filterStatus);

  const stats = {
    menunggu: requests.filter(r => r.status === 'Menunggu').length,
    disetujui: requests.filter(r => r.status === 'Disetujui').length,
    ditolak: requests.filter(r => r.status === 'Ditolak').length,
  };

  const statusConfig = {
    'Menunggu': { color: 'bg-yellow-500', icon: Clock },
    'Disetujui': { color: 'bg-green-600', icon: CheckCircle },
    'Ditolak': { color: 'bg-red-600', icon: XCircle },
  };

  const openAction = (req, type) => {
    setSelectedReq(req);
    setActionType(type);
    setAdminNote('');
    setDueDate(format(addDays(new Date(), req.durasi_hari || 7), 'yyyy-MM-dd'));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <PageHeader
          title="📥 Permintaan Peminjaman Buku"
          description="Proses pengajuan peminjaman buku dari siswa"
        />

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Menunggu', val: stats.menunggu, color: 'text-yellow-600', bg: 'bg-yellow-50', icon: Clock },
            { label: 'Disetujui', val: stats.disetujui, color: 'text-green-600', bg: 'bg-green-50', icon: CheckCircle },
            { label: 'Ditolak', val: stats.ditolak, color: 'text-red-600', bg: 'bg-red-50', icon: XCircle },
          ].map(s => (
            <div key={s.label} className={`${s.bg} rounded-xl p-4 flex items-center gap-3`}>
              <s.icon className={`w-6 h-6 ${s.color}`} />
              <div>
                <p className="text-xs text-gray-500">{s.label}</p>
                <p className={`text-2xl font-bold ${s.color}`}>{s.val}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div className="flex gap-2">
          {['Menunggu', 'Disetujui', 'Ditolak', 'all'].map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${filterStatus === s ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
            >
              {s === 'all' ? 'Semua' : s}
            </button>
          ))}
        </div>

        {/* List */}
        {isLoading ? (
          <div className="text-center py-12 text-gray-400">Memuat...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
            <BookOpen className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400">Tidak ada pengajuan dengan status ini</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(req => {
              const cfg = statusConfig[req.status] || statusConfig['Menunggu'];
              const StatusIcon = cfg.icon;
              const avail = getBookAvailability(req.buku_id);
              return (
                <div key={req.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-6 h-6 text-amber-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-bold text-gray-800">{getBookTitle(req.buku_id)}</p>
                        <Badge className={`${cfg.color} text-white text-xs flex items-center gap-1`}>
                          <StatusIcon className="w-3 h-3" /> {req.status}
                        </Badge>
                        {req.status === 'Menunggu' && (
                          <Badge className={avail > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                            {avail > 0 ? `✅ Tersedia (${avail})` : '❌ Tidak tersedia'}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-xs text-gray-500 flex-wrap">
                        <span className="flex items-center gap-1"><User className="w-3 h-3" />{getStudentName(req.siswa_id)}</span>
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{format(new Date(req.tanggal_pengajuan), 'dd/MM/yyyy')}</span>
                        <span className="flex items-center gap-1"><RefreshCw className="w-3 h-3" />{req.durasi_hari || 7} hari</span>
                      </div>
                      {req.catatan_siswa && <p className="text-xs text-gray-500 mt-1 italic">"{req.catatan_siswa}"</p>}
                      {req.catatan_admin && <p className="text-xs text-blue-600 mt-1">📝 Catatan admin: {req.catatan_admin}</p>}
                    </div>
                    {req.status === 'Menunggu' && canEdit && (
                      <div className="flex gap-2 flex-shrink-0">
                        <Button
                          size="sm"
                          onClick={() => openAction(req, 'approve')}
                          className="bg-green-600 hover:bg-green-700 text-white"
                          disabled={avail <= 0}
                        >
                          <CheckCircle className="w-4 h-4 mr-1" /> Setujui
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openAction(req, 'reject')}
                          className="border-red-300 text-red-600 hover:bg-red-50"
                        >
                          <XCircle className="w-4 h-4 mr-1" /> Tolak
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Dialog Konfirmasi Aksi */}
      <Dialog open={!!selectedReq} onOpenChange={() => { setSelectedReq(null); setActionType(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className={`text-lg font-bold flex items-center gap-2 ${actionType === 'approve' ? 'text-green-700' : 'text-red-700'}`}>
              {actionType === 'approve' ? <><CheckCircle className="w-5 h-5" /> Setujui Pengajuan</> : <><XCircle className="w-5 h-5" /> Tolak Pengajuan</>}
            </DialogTitle>
          </DialogHeader>
          {selectedReq && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-3 text-sm space-y-1">
                <p><span className="text-gray-500">Siswa:</span> <strong>{getStudentName(selectedReq.siswa_id)}</strong></p>
                <p><span className="text-gray-500">Buku:</span> <strong>{getBookTitle(selectedReq.buku_id)}</strong></p>
                <p><span className="text-gray-500">Durasi:</span> {selectedReq.durasi_hari || 7} hari</p>
              </div>

              {actionType === 'approve' && (
                <div>
                  <Label>Tanggal Harus Kembali *</Label>
                  <Input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="mt-1" />
                </div>
              )}

              <div>
                <Label>Catatan untuk Siswa (opsional)</Label>
                <Input
                  placeholder={actionType === 'approve' ? 'Misal: Ambil buku di perpustakaan...' : 'Alasan penolakan...'}
                  value={adminNote}
                  onChange={e => setAdminNote(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => { setSelectedReq(null); setActionType(null); }}>Batal</Button>
                <Button
                  onClick={() => {
                    if (actionType === 'approve') {
                      approveMutation.mutate({ req: selectedReq, dueDate, adminNote });
                    } else {
                      rejectMutation.mutate({ req: selectedReq, adminNote });
                    }
                  }}
                  className={actionType === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
                  disabled={approveMutation.isPending || rejectMutation.isPending}
                >
                  {approveMutation.isPending || rejectMutation.isPending ? 'Memproses...' :
                    actionType === 'approve' ? '✅ Konfirmasi Persetujuan' : '❌ Konfirmasi Penolakan'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}