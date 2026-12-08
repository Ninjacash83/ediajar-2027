import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, BookOpen, Plus, Clock, CheckCircle, XCircle, Search, Trash2, AlertTriangle, CalendarClock } from 'lucide-react';
import { toast } from 'sonner';
import { format, addDays, differenceInDays, isAfter, isBefore, parseISO } from 'date-fns';

const STORAGE_KEY = 'app_identity';

export default function StudentBookRequest() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [identity, setIdentity] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchBook, setSearchBook] = useState('');
  const [formData, setFormData] = useState({
    buku_id: '',
    tanggal_dibutuhkan: format(new Date(), 'yyyy-MM-dd'),
    durasi_hari: 7,
    catatan_siswa: ''
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const id = saved ? JSON.parse(saved) : null;
      if (!id || id.type !== 'Siswa') { navigate('/FakeLogin', { replace: true }); return; }
      setIdentity(id);
    } catch { navigate('/FakeLogin', { replace: true }); }
  }, [navigate]);

  const { data: books = [] } = useQuery({
    queryKey: ['books'],
    queryFn: () => base44.entities.Book.list()
  });

  const { data: myRequests = [], isLoading } = useQuery({
    queryKey: ['myBookRequests', identity?.id],
    queryFn: () => base44.entities.BookRequest.filter({ siswa_id: identity.id }),
    enabled: !!identity?.id
  });

  const { data: myBorrowings = [] } = useQuery({
    queryKey: ['myActiveBorrowings', identity?.id],
    queryFn: async () => {
      // Ambil semua BookRequest yg disetujui milik siswa ini, lalu cek borrowing_id-nya
      const reqs = await base44.entities.BookRequest.filter({ siswa_id: identity.id, status: 'Disetujui' });
      const borrowingIds = reqs.map(r => r.borrowing_id).filter(Boolean);
      if (borrowingIds.length === 0) return [];
      const allBorrowings = await base44.entities.Borrowing.filter({ status: 'Dipinjam' });
      return allBorrowings.filter(b => borrowingIds.includes(b.id));
    },
    enabled: !!identity?.id
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.BookRequest.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myBookRequests'] });
      toast.success('Pengajuan peminjaman berhasil dikirim!');
      setShowForm(false);
      setFormData({ buku_id: '', tanggal_dibutuhkan: format(new Date(), 'yyyy-MM-dd'), durasi_hari: 7, catatan_siswa: '' });
    },
    onError: () => toast.error('Gagal mengajukan peminjaman')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.BookRequest.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myBookRequests'] });
      toast.success('Riwayat pengajuan dihapus');
    },
    onError: () => toast.error('Gagal menghapus')
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.buku_id) { toast.error('Pilih buku terlebih dahulu'); return; }
    createMutation.mutate({
      ...formData,
      siswa_id: identity.id,
      tanggal_pengajuan: format(new Date(), 'yyyy-MM-dd'),
      status: 'Menunggu'
    });
  };

  const filteredBooks = books.filter(b =>
    b.judul?.toLowerCase().includes(searchBook.toLowerCase()) ||
    b.pengarang?.toLowerCase().includes(searchBook.toLowerCase())
  );

  const statusConfig = {
    'Menunggu': { color: 'bg-yellow-500', icon: Clock, label: 'Menunggu' },
    'Disetujui': { color: 'bg-green-600', icon: CheckCircle, label: 'Disetujui' },
    'Ditolak': { color: 'bg-red-600', icon: XCircle, label: 'Ditolak' },
  };

  const getBookTitle = (id) => books.find(b => b.id === id)?.judul || '-';

  const sortedRequests = [...myRequests].sort((a, b) => new Date(b.created_date) - new Date(a.created_date));

  const today = new Date();

  const getBorrowingStatus = (b) => {
    const dueDate = parseISO(b.tanggal_harus_kembali);
    const daysLeft = differenceInDays(dueDate, today);
    if (daysLeft < 0) return { type: 'late', daysLeft: Math.abs(daysLeft) };
    if (daysLeft <= 2) return { type: 'due_soon', daysLeft };
    return { type: 'ok', daysLeft };
  };

  if (!identity) return null;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-4 flex items-center gap-3 flex-shrink-0">
        <button onClick={() => navigate('/StudentDashboard')} className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center">
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <div>
          <h1 className="text-white font-bold text-lg">Pinjam Buku</h1>
          <p className="text-white/70 text-xs">Ajukan permintaan peminjaman buku</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-8">

        {/* Tombol Ajukan */}
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-2xl p-4 flex items-center gap-3 shadow-md"
          >
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Plus className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="font-bold text-sm">Ajukan Pinjam Buku Baru</p>
              <p className="text-white/70 text-xs">Pilih buku dan isi form pengajuan</p>
            </div>
          </button>
        )}

        {/* Form Pengajuan */}
        {showForm && (
          <div className="bg-white rounded-2xl p-4 shadow-md space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-gray-800">📚 Form Pengajuan</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 text-sm hover:text-gray-600">Batal</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <Label className="text-xs text-gray-500 mb-1 block">Cari Buku</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Ketik judul atau pengarang..."
                    value={searchBook}
                    onChange={e => setSearchBook(e.target.value)}
                    className="pl-9 text-sm"
                  />
                </div>
              </div>
              <div>
                <Label className="text-xs text-gray-500 mb-1 block">Pilih Buku *</Label>
                <Select value={formData.buku_id} onValueChange={v => setFormData({ ...formData, buku_id: v })}>
                  <SelectTrigger className="text-sm"><SelectValue placeholder="Pilih buku..." /></SelectTrigger>
                  <SelectContent>
                    {filteredBooks.map(book => (
                      <SelectItem key={book.id} value={book.id}>
                        <div>
                          <p className="font-medium text-sm">{book.judul}</p>
                          <p className="text-xs text-gray-400">{book.pengarang} {book.jumlah_tersedia > 0 ? `• Tersedia: ${book.jumlah_tersedia}` : '• Tidak tersedia'}</p>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-gray-500 mb-1 block">Tanggal Mulai *</Label>
                  <Input type="date" value={formData.tanggal_dibutuhkan} onChange={e => setFormData({ ...formData, tanggal_dibutuhkan: e.target.value })} className="text-sm" />
                </div>
                <div>
                  <Label className="text-xs text-gray-500 mb-1 block">Durasi (hari)</Label>
                  <Select value={String(formData.durasi_hari)} onValueChange={v => setFormData({ ...formData, durasi_hari: Number(v) })}>
                    <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3">3 hari</SelectItem>
                      <SelectItem value="7">7 hari</SelectItem>
                      <SelectItem value="14">14 hari</SelectItem>
                      <SelectItem value="30">30 hari</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label className="text-xs text-gray-500 mb-1 block">Catatan / Keperluan</Label>
                <Input
                  placeholder="Contoh: untuk tugas sejarah..."
                  value={formData.catatan_siswa}
                  onChange={e => setFormData({ ...formData, catatan_siswa: e.target.value })}
                  className="text-sm"
                />
              </div>
              <Button type="submit" className="w-full bg-gradient-to-r from-amber-500 to-orange-500" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Mengirim...' : '📨 Kirim Pengajuan'}
              </Button>
            </form>
          </div>
        )}

        {/* Card Buku Sedang Dipinjam */}
        {myBorrowings.length > 0 && (
          <div>
            <h2 className="font-bold text-gray-700 text-sm mb-3 flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-blue-500" /> Buku Sedang Dipinjam
            </h2>
            <div className="space-y-3">
              {myBorrowings.map(b => {
                const { type, daysLeft } = getBorrowingStatus(b);
                const book = books.find(bk => bk.id === b.buku_id);
                const isLate = type === 'late';
                const isDueSoon = type === 'due_soon';
                return (
                  <div key={b.id} className={`rounded-2xl p-4 shadow-sm border-l-4 ${
                    isLate ? 'bg-red-50 border-red-500' : isDueSoon ? 'bg-yellow-50 border-yellow-400' : 'bg-white border-blue-400'
                  }`}>
                    {/* Notifikasi Banner */}
                    {isLate && (
                      <div className="flex items-center gap-2 bg-red-100 text-red-700 text-xs font-semibold rounded-lg px-3 py-2 mb-3">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                        Terlambat {daysLeft} hari! Segera kembalikan buku ini.
                      </div>
                    )}
                    {isDueSoon && (
                      <div className="flex items-center gap-2 bg-yellow-100 text-yellow-700 text-xs font-semibold rounded-lg px-3 py-2 mb-3">
                        <Clock className="w-4 h-4 flex-shrink-0" />
                        Jatuh tempo {daysLeft === 0 ? 'hari ini' : `dalam ${daysLeft} hari`}! Segera kembalikan.
                      </div>
                    )}
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        isLate ? 'bg-red-100' : isDueSoon ? 'bg-yellow-100' : 'bg-blue-100'
                      }`}>
                        <BookOpen className={`w-5 h-5 ${isLate ? 'text-red-600' : isDueSoon ? 'text-yellow-600' : 'text-blue-600'}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-gray-800 truncate">{book?.judul || '-'}</p>
                        {book?.pengarang && <p className="text-xs text-gray-400">{book.pengarang}</p>}
                        <p className="text-xs text-gray-500 mt-1">
                          Dipinjam: {format(parseISO(b.tanggal_pinjam), 'dd/MM/yyyy')}
                        </p>
                        <p className={`text-xs font-semibold mt-0.5 ${isLate ? 'text-red-600' : isDueSoon ? 'text-yellow-600' : 'text-gray-500'}`}>
                          Harus kembali: {format(parseISO(b.tanggal_harus_kembali), 'dd/MM/yyyy')}
                          {!isLate && ` • ${daysLeft} hari lagi`}
                        </p>
                      </div>
                      <Badge className={`flex-shrink-0 text-white text-xs ${isLate ? 'bg-red-500' : isDueSoon ? 'bg-yellow-500' : 'bg-blue-500'}`}>
                        {isLate ? 'Terlambat' : 'Dipinjam'}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Riwayat Pengajuan */}
        <div>
          <h2 className="font-bold text-gray-700 text-sm mb-3">Riwayat Pengajuan</h2>
          {isLoading ? (
            <div className="text-center py-8 text-gray-400 text-sm">Memuat...</div>
          ) : sortedRequests.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
              <BookOpen className="w-10 h-10 text-gray-200 mx-auto mb-2" />
              <p className="text-gray-400 text-sm">Belum ada pengajuan peminjaman</p>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedRequests.map(req => {
                const cfg = statusConfig[req.status] || statusConfig['Menunggu'];
                const StatusIcon = cfg.icon;
                const book = books.find(b => b.id === req.buku_id);
                return (
                  <div key={req.id} className="bg-white rounded-2xl p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                          <BookOpen className="w-5 h-5 text-amber-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-gray-800 truncate">{getBookTitle(req.buku_id)}</p>
                          {book?.pengarang && <p className="text-xs text-gray-400">{book.pengarang}</p>}
                          <p className="text-xs text-gray-400 mt-0.5">
                            Diajukan: {format(new Date(req.tanggal_pengajuan), 'dd/MM/yyyy')} • {req.durasi_hari} hari
                          </p>
                          {req.catatan_siswa && <p className="text-xs text-gray-500 mt-1 italic">"{req.catatan_siswa}"</p>}
                          {req.catatan_admin && (
                            <div className={`mt-2 text-xs px-2 py-1 rounded-lg ${req.status === 'Ditolak' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                              📝 Admin: {req.catatan_admin}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <Badge className={`${cfg.color} text-white flex items-center gap-1`}>
                          <StatusIcon className="w-3 h-3" />
                          {cfg.label}
                        </Badge>
                        {req.status !== 'Menunggu' && (
                          <button
                            onClick={() => deleteMutation.mutate(req.id)}
                            disabled={deleteMutation.isPending}
                            className="w-7 h-7 bg-red-50 hover:bg-red-100 rounded-lg flex items-center justify-center text-red-400 hover:text-red-600 transition-colors"
                            title="Hapus riwayat"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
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