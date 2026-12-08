import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, CheckCircle, Printer, RefreshCw, Search, BookOpen, Clock, AlertTriangle, RotateCcw } from 'lucide-react';
import BorrowingTopChart from '@/components/library/BorrowingTopChart';
import { toast } from 'sonner';
import { format, differenceInDays, addDays } from 'date-fns';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';

const DENDA_PER_HARI = 1000; // Rp 1.000 per hari

const initialFormState = {
  anggota_id: '',
  buku_id: '',
  tanggal_pinjam: format(new Date(), 'yyyy-MM-dd'),
  tanggal_harus_kembali: format(addDays(new Date(), 7), 'yyyy-MM-dd'),
  status: 'Dipinjam'
};

export default function Borrowings() {
  const { canCreate, canEdit, canDelete } = usePageLock('borrowings');
  const { loadingState, isProcessing, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [returnDialogOpen, setReturnDialogOpen] = useState(false);
  const [renewDialogOpen, setRenewDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedBorrowing, setSelectedBorrowing] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [returnDate, setReturnDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [manualDenda, setManualDenda] = useState(0);
  const [renewDays, setRenewDays] = useState(7);
  const [memberSearch, setMemberSearch] = useState('');
  const [bookSearch, setBookSearch] = useState('');
  const [showMemberDropdown, setShowMemberDropdown] = useState(false);
  const [showBookDropdown, setShowBookDropdown] = useState(false);

  const queryClient = useQueryClient();

  const { data: borrowings = [], isLoading } = useQuery({
    queryKey: ['borrowings'],
    queryFn: () => base44.entities.Borrowing.list('-created_date')
  });

  const { data: members = [] } = useQuery({
    queryKey: ['libraryMembers'],
    queryFn: () => base44.entities.LibraryMember.list()
  });

  const { data: books = [] } = useQuery({
    queryKey: ['books'],
    queryFn: () => base44.entities.Book.list()
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list()
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    }
  });

  const getMemberName = (memberId) => {
    const member = members.find(m => m.id === memberId);
    if (!member) return '-';
    if (member.tipe_anggota === 'Siswa') {
      const student = students.find(s => s.id === member.siswa_id);
      return student?.nama || '-';
    } else {
      const teacher = teachers.find(t => t.id === member.guru_id);
      return teacher?.nama || '-';
    }
  };

  const getBookTitle = (bookId) => books.find(b => b.id === bookId)?.judul || '-';

  const computeStatus = (b) => {
    if (b.status === 'Dikembalikan') return 'Dikembalikan';
    const today = new Date();
    const dueDate = new Date(b.tanggal_harus_kembali);
    if (today > dueDate) return 'Terlambat';
    return 'Dipinjam';
  };

  const computedBorrowings = borrowings.map(b => ({ ...b, status: computeStatus(b) }));

  const filteredBorrowings = computedBorrowings.filter(b => {
    if (filterStatus !== 'all' && b.status !== filterStatus) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const memberName = getMemberName(b.anggota_id).toLowerCase();
      const bookTitle = getBookTitle(b.buku_id).toLowerCase();
      if (!memberName.includes(q) && !bookTitle.includes(q)) return false;
    }
    return true;
  });

  // Stats
  const stats = {
    total: computedBorrowings.length,
    dipinjam: computedBorrowings.filter(b => b.status === 'Dipinjam').length,
    terlambat: computedBorrowings.filter(b => b.status === 'Terlambat').length,
    dikembalikan: computedBorrowings.filter(b => b.status === 'Dikembalikan').length,
    totalDenda: computedBorrowings.reduce((acc, b) => acc + (b.denda || 0), 0),
  };

  // Mutations
  const createMutation = useMutation({
    mutationFn: async (data) => {
      const book = books.find(b => b.id === data.buku_id);
      if (!book || book.jumlah_tersedia <= 0) throw new Error('Buku tidak tersedia');
      await base44.entities.Book.update(book.id, { ...book, jumlah_tersedia: book.jumlah_tersedia - 1 });
      return base44.entities.Borrowing.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['borrowings'] });
      queryClient.invalidateQueries({ queryKey: ['books'] });
      toast.success('Peminjaman berhasil dicatat');
      handleClose();
    },
    onError: (error) => toast.error(error.message || 'Gagal mencatat peminjaman')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Borrowing.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['borrowings'] });
      toast.success('Data peminjaman berhasil diperbarui');
      handleClose();
    }
  });

  const returnMutation = useMutation({
    mutationFn: async ({ id, returnDate, denda }) => {
      const borrowing = borrowings.find(b => b.id === id);
      const book = books.find(b => b.id === borrowing.buku_id);
      await base44.entities.Book.update(book.id, { ...book, jumlah_tersedia: (book.jumlah_tersedia || 0) + 1 });
      return base44.entities.Borrowing.update(id, {
        ...borrowing,
        tanggal_kembali: returnDate,
        status: 'Dikembalikan',
        denda: denda
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['borrowings'] });
      queryClient.invalidateQueries({ queryKey: ['books'] });
      toast.success('Pengembalian berhasil dicatat');
      setReturnDialogOpen(false);
    },
    onError: () => toast.error('Gagal mencatat pengembalian')
  });

  const renewMutation = useMutation({
    mutationFn: async ({ id, newDueDate }) => {
      const borrowing = borrowings.find(b => b.id === id);
      return base44.entities.Borrowing.update(id, {
        ...borrowing,
        tanggal_harus_kembali: newDueDate,
        status: 'Dipinjam'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['borrowings'] });
      toast.success('Peminjaman berhasil diperpanjang');
      setRenewDialogOpen(false);
    },
    onError: () => toast.error('Gagal memperpanjang peminjaman')
  });

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
    setMemberSearch('');
    setBookSearch('');
    setShowMemberDropdown(false);
    setShowBookDropdown(false);
  };

  const handleEdit = (borrowing) => {
    setFormData({
      anggota_id: borrowing.anggota_id,
      buku_id: borrowing.buku_id,
      tanggal_pinjam: borrowing.tanggal_pinjam,
      tanggal_harus_kembali: borrowing.tanggal_harus_kembali,
      status: borrowing.status,
      tanggal_kembali: borrowing.tanggal_kembali || '',
      denda: borrowing.denda || 0
    });
    setEditingId(borrowing.id);
    setIsOpen(true);
  };

  const handleReturn = (borrowing) => {
    setSelectedBorrowing(borrowing);
    const today = format(new Date(), 'yyyy-MM-dd');
    setReturnDate(today);
    const dueDate = new Date(borrowing.tanggal_harus_kembali);
    const rDate = new Date(today);
    const daysLate = differenceInDays(rDate, dueDate);
    setManualDenda(daysLate > 0 ? daysLate * DENDA_PER_HARI : 0);
    setReturnDialogOpen(true);
  };

  const handleRenew = (borrowing) => {
    setSelectedBorrowing(borrowing);
    setRenewDays(7);
    setRenewDialogOpen(true);
  };

  const handleReturnDateChange = (date) => {
    setReturnDate(date);
    if (selectedBorrowing) {
      const dueDate = new Date(selectedBorrowing.tanggal_harus_kembali);
      const rDate = new Date(date);
      const daysLate = differenceInDays(rDate, dueDate);
      setManualDenda(daysLate > 0 ? daysLate * DENDA_PER_HARI : 0);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      updateMutation.mutate({ id: editingId, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handlePrintPDF = () => {
    const headers = ['No', 'Anggota', 'Buku', 'Tgl Pinjam', 'Harus Kembali', 'Tgl Kembali', 'Status', 'Denda'];
    const rows = filteredBorrowings.map((b, idx) => [
      idx + 1,
      getMemberName(b.anggota_id),
      getBookTitle(b.buku_id),
      format(new Date(b.tanggal_pinjam), 'dd/MM/yyyy'),
      format(new Date(b.tanggal_harus_kembali), 'dd/MM/yyyy'),
      b.tanggal_kembali ? format(new Date(b.tanggal_kembali), 'dd/MM/yyyy') : '-',
      b.status,
      `Rp ${(b.denda || 0).toLocaleString('id-ID')}`
    ]);
    exportTableToPDF('Data Peminjaman Buku', headers, rows, '', '', schoolProfile);
  };

  const columns = [
    {
      header: 'Anggota', render: (row) => {
        const member = members.find(m => m.id === row.anggota_id);
        return (
          <div>
            <p className="font-semibold text-sm">{getMemberName(row.anggota_id)}</p>
            <p className="text-xs text-gray-500">{member?.nomor_anggota}</p>
          </div>
        );
      }
    },
    { header: 'Buku', render: (row) => <span className="text-sm">{getBookTitle(row.buku_id)}</span> },
    { header: 'Tgl Pinjam', render: (row) => <span className="text-sm">{format(new Date(row.tanggal_pinjam), 'dd/MM/yyyy')}</span> },
    {
      header: 'Harus Kembali', render: (row) => {
        const isLate = row.status === 'Terlambat';
        const today = new Date();
        const dueDate = new Date(row.tanggal_harus_kembali);
        const daysLate = differenceInDays(today, dueDate);
        return (
          <div>
            <p className={`text-sm font-medium ${isLate ? 'text-red-600' : ''}`}>{format(dueDate, 'dd/MM/yyyy')}</p>
            {isLate && <p className="text-xs text-red-500">Terlambat {daysLate} hari</p>}
          </div>
        );
      }
    },
    { header: 'Tgl Kembali', render: (row) => <span className="text-sm">{row.tanggal_kembali ? format(new Date(row.tanggal_kembali), 'dd/MM/yyyy') : '-'}</span> },
    {
      header: 'Status', render: (row) => (
        <Badge className={
          row.status === 'Dipinjam' ? 'bg-blue-600' :
          row.status === 'Dikembalikan' ? 'bg-green-600' :
          'bg-red-600'
        }>
          {row.status}
        </Badge>
      )
    },
    {
      header: 'Denda', render: (row) => (
        <span className={`text-sm font-semibold ${row.denda > 0 ? 'text-red-600' : 'text-gray-400'}`}>
          {row.denda > 0 ? `Rp ${row.denda.toLocaleString('id-ID')}` : '-'}
        </span>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <PageHeader
          title="📖 Peminjaman Buku"
          description="Kelola peminjaman, perpanjangan, dan pengembalian buku"
          actions={
            <>
              <Button onClick={handlePrintPDF} variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-50">
                <Printer className="w-4 h-4 mr-2" /> Cetak PDF
              </Button>
              {canCreate && (
                <Button onClick={() => setIsOpen(true)} className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-md">
                  <Plus className="w-4 h-4 mr-2" /> Catat Peminjaman
                </Button>
              )}
            </>
          }
        />

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total</p>
                <p className="text-xl font-bold text-gray-800">{stats.total}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Dipinjam</p>
                <p className="text-xl font-bold text-indigo-700">{stats.dipinjam}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Terlambat</p>
                <p className="text-xl font-bold text-red-600">{stats.terlambat}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Dikembalikan</p>
                <p className="text-xl font-bold text-green-600">{stats.dikembalikan}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 col-span-2 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <span className="text-orange-600 font-bold text-xs">Rp</span>
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Denda</p>
                <p className="text-base font-bold text-orange-600">Rp {stats.totalDenda.toLocaleString('id-ID')}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Top Borrowers */}
        <BorrowingTopChart
          borrowings={computedBorrowings}
          members={members}
          students={students}
          classes={classes}
        />

        {/* Filter & Search */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Cari nama anggota atau judul buku..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9 bg-white shadow-sm"
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-52 bg-white shadow-sm border-2">
              <SelectValue placeholder="Filter Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="Dipinjam">Dipinjam</SelectItem>
              <SelectItem value="Terlambat">Terlambat</SelectItem>
              <SelectItem value="Dikembalikan">Dikembalikan</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <DataTable
          columns={columns}
          data={filteredBorrowings}
          isLoading={isLoading}
          onEdit={canEdit ? handleEdit : undefined}
          onDelete={canDelete ? (row) => { setSelectedBorrowing(row); setDeleteDialogOpen(true); } : undefined}
          actions={(row) =>
            canEdit && row.status !== 'Dikembalikan' && (
              <div className="flex gap-1">
                <Button
                  variant="ghost" size="sm"
                  onClick={() => handleRenew(row)}
                  className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                >
                  <RefreshCw className="h-4 w-4 mr-1" /> Perpanjang
                </Button>
                <Button
                  variant="ghost" size="sm"
                  onClick={() => handleReturn(row)}
                  className="text-green-600 hover:text-green-700 hover:bg-green-50"
                >
                  <CheckCircle className="h-4 w-4 mr-1" /> Kembalikan
                </Button>
              </div>
            )
          }
          emptyMessage="Belum ada data peminjaman"
        />

        {/* Dialog Catat/Edit Peminjaman */}
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                {editingId ? '✏️ Edit Peminjaman' : '➕ Catat Peminjaman Baru'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Pencarian Anggota */}
              <div>
                <Label>Anggota *</Label>
                {editingId ? (
                  <Input value={getMemberName(formData.anggota_id)} disabled className="mt-1" />
                ) : (
                  <div className="relative mt-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        placeholder="Ketik nama atau nomor anggota..."
                        className="pl-9"
                        value={formData.anggota_id
                          ? (() => { const m = members.find(m => m.id === formData.anggota_id); return m ? `${m.nomor_anggota} - ${getMemberName(m.id)}` : memberSearch; })()
                          : memberSearch}
                        onChange={e => {
                          setMemberSearch(e.target.value);
                          setFormData({ ...formData, anggota_id: '' });
                          setShowMemberDropdown(true);
                        }}
                        onFocus={() => setShowMemberDropdown(true)}
                        onBlur={() => setTimeout(() => setShowMemberDropdown(false), 150)}
                      />
                    </div>
                    {showMemberDropdown && (
                      <div className="absolute z-50 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
                        {members.filter(m => m.status === 'Aktif' && (
                          getMemberName(m.id).toLowerCase().includes(memberSearch.toLowerCase()) ||
                          (m.nomor_anggota || '').toLowerCase().includes(memberSearch.toLowerCase())
                        )).slice(0, 20).map(member => (
                          <div
                            key={member.id}
                            className="px-3 py-2 hover:bg-blue-50 cursor-pointer text-sm border-b last:border-0"
                            onMouseDown={() => {
                              setFormData({ ...formData, anggota_id: member.id });
                              setMemberSearch('');
                              setShowMemberDropdown(false);
                            }}
                          >
                            <span className="font-semibold text-blue-700">{member.nomor_anggota}</span>
                            <span className="text-gray-700 ml-2">{getMemberName(member.id)}</span>
                          </div>
                        ))}
                        {members.filter(m => m.status === 'Aktif' && (
                          getMemberName(m.id).toLowerCase().includes(memberSearch.toLowerCase()) ||
                          (m.nomor_anggota || '').toLowerCase().includes(memberSearch.toLowerCase())
                        )).length === 0 && (
                          <div className="px-3 py-3 text-gray-400 text-sm text-center">Anggota tidak ditemukan</div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
              {/* Pencarian Buku */}
              <div>
                <Label>Buku *</Label>
                {editingId ? (
                  <Input value={getBookTitle(formData.buku_id)} disabled className="mt-1" />
                ) : (
                  <div className="relative mt-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        placeholder="Ketik judul atau pengarang buku..."
                        className="pl-9"
                        value={formData.buku_id
                          ? (() => { const b = books.find(b => b.id === formData.buku_id); return b ? b.judul : bookSearch; })()
                          : bookSearch}
                        onChange={e => {
                          setBookSearch(e.target.value);
                          setFormData({ ...formData, buku_id: '' });
                          setShowBookDropdown(true);
                        }}
                        onFocus={() => setShowBookDropdown(true)}
                        onBlur={() => setTimeout(() => setShowBookDropdown(false), 150)}
                      />
                    </div>
                    {showBookDropdown && (
                      <div className="absolute z-50 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
                        {books.filter(b => b.jumlah_tersedia > 0 && (
                          b.judul.toLowerCase().includes(bookSearch.toLowerCase()) ||
                          (b.pengarang || '').toLowerCase().includes(bookSearch.toLowerCase())
                        )).slice(0, 20).map(book => (
                          <div
                            key={book.id}
                            className="px-3 py-2 hover:bg-blue-50 cursor-pointer text-sm border-b last:border-0"
                            onMouseDown={() => {
                              setFormData({ ...formData, buku_id: book.id });
                              setBookSearch('');
                              setShowBookDropdown(false);
                            }}
                          >
                            <p className="font-semibold text-gray-800">{book.judul}</p>
                            <p className="text-xs text-gray-500">{book.pengarang} · <span className="text-green-600 font-medium">Tersedia: {book.jumlah_tersedia}</span></p>
                          </div>
                        ))}
                        {books.filter(b => b.jumlah_tersedia > 0 && (
                          b.judul.toLowerCase().includes(bookSearch.toLowerCase()) ||
                          (b.pengarang || '').toLowerCase().includes(bookSearch.toLowerCase())
                        )).length === 0 && (
                          <div className="px-3 py-3 text-gray-400 text-sm text-center">Buku tidak ditemukan / stok habis</div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Tanggal Pinjam *</Label>
                  <Input type="date" value={formData.tanggal_pinjam} onChange={(e) => setFormData({ ...formData, tanggal_pinjam: e.target.value })} required />
                </div>
                <div>
                  <Label>Harus Kembali *</Label>
                  <Input type="date" value={formData.tanggal_harus_kembali} onChange={(e) => setFormData({ ...formData, tanggal_harus_kembali: e.target.value })} required />
                </div>
              </div>
              {editingId && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Tanggal Kembali</Label>
                    <Input type="date" value={formData.tanggal_kembali || ''} onChange={(e) => setFormData({ ...formData, tanggal_kembali: e.target.value })} />
                  </div>
                  <div>
                    <Label>Denda (Rp)</Label>
                    <Input type="number" value={formData.denda || 0} onChange={(e) => setFormData({ ...formData, denda: Number(e.target.value) })} />
                  </div>
                </div>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={handleClose}>Batal</Button>
                <Button type="submit" className="bg-gradient-to-r from-blue-600 to-blue-700" disabled={createMutation.isPending || updateMutation.isPending}>
                  {editingId ? '💾 Simpan' : '➕ Catat Peminjaman'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Dialog Pengembalian */}
        <Dialog open={returnDialogOpen} onOpenChange={setReturnDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-green-700 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" /> Proses Pengembalian Buku
              </DialogTitle>
            </DialogHeader>
            {selectedBorrowing && (
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4 space-y-1 text-sm">
                  <p><span className="text-gray-500">Anggota:</span> <strong>{getMemberName(selectedBorrowing.anggota_id)}</strong></p>
                  <p><span className="text-gray-500">Buku:</span> <strong>{getBookTitle(selectedBorrowing.buku_id)}</strong></p>
                  <p><span className="text-gray-500">Tgl Pinjam:</span> {format(new Date(selectedBorrowing.tanggal_pinjam), 'dd/MM/yyyy')}</p>
                  <p><span className="text-gray-500">Harus Kembali:</span> {format(new Date(selectedBorrowing.tanggal_harus_kembali), 'dd/MM/yyyy')}</p>
                </div>

                <div>
                  <Label>Tanggal Pengembalian *</Label>
                  <Input type="date" value={returnDate} onChange={(e) => handleReturnDateChange(e.target.value)} className="mt-1" />
                </div>

                {/* Perhitungan Denda */}
                {(() => {
                  const dueDate = new Date(selectedBorrowing.tanggal_harus_kembali);
                  const rDate = new Date(returnDate);
                  const daysLate = differenceInDays(rDate, dueDate);
                  return daysLate > 0 ? (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 space-y-2">
                      <p className="text-red-700 font-semibold text-sm flex items-center gap-1">
                        <AlertTriangle className="w-4 h-4" /> Terlambat {daysLate} hari
                      </p>
                      <p className="text-xs text-red-600">Tarif denda: Rp {DENDA_PER_HARI.toLocaleString('id-ID')}/hari</p>
                    </div>
                  ) : (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                      <p className="text-green-700 text-sm">✅ Tepat waktu, tidak ada denda</p>
                    </div>
                  );
                })()}

                <div>
                  <Label>Denda (Rp) — dapat diubah manual</Label>
                  <Input
                    type="number"
                    value={manualDenda}
                    onChange={(e) => setManualDenda(Number(e.target.value))}
                    className="mt-1"
                    min={0}
                  />
                </div>

                {manualDenda > 0 && (
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-center">
                    <p className="text-orange-700 font-bold text-lg">Total Denda: Rp {manualDenda.toLocaleString('id-ID')}</p>
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-2">
                  <Button variant="outline" onClick={() => setReturnDialogOpen(false)}>Batal</Button>
                  <Button
                    onClick={() => returnMutation.mutate({ id: selectedBorrowing.id, returnDate, denda: manualDenda })}
                    className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                    disabled={returnMutation.isPending}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    {returnMutation.isPending ? 'Memproses...' : 'Konfirmasi Pengembalian'}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Dialog Perpanjangan */}
        <Dialog open={renewDialogOpen} onOpenChange={setRenewDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-blue-700 flex items-center gap-2">
                <RefreshCw className="w-5 h-5" /> Perpanjang Peminjaman
              </DialogTitle>
            </DialogHeader>
            {selectedBorrowing && (
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4 space-y-1 text-sm">
                  <p><span className="text-gray-500">Anggota:</span> <strong>{getMemberName(selectedBorrowing.anggota_id)}</strong></p>
                  <p><span className="text-gray-500">Buku:</span> <strong>{getBookTitle(selectedBorrowing.buku_id)}</strong></p>
                  <p><span className="text-gray-500">Batas saat ini:</span> <strong>{format(new Date(selectedBorrowing.tanggal_harus_kembali), 'dd/MM/yyyy')}</strong></p>
                </div>

                <div>
                  <Label>Perpanjang selama (hari) *</Label>
                  <div className="flex gap-2 mt-1">
                    {[7, 14, 30].map(d => (
                      <Button
                        key={d}
                        type="button"
                        variant={renewDays === d ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setRenewDays(d)}
                        className={renewDays === d ? 'bg-blue-600' : ''}
                      >
                        {d} hari
                      </Button>
                    ))}
                    <Input
                      type="number"
                      value={renewDays}
                      onChange={e => setRenewDays(Number(e.target.value))}
                      className="w-24"
                      min={1}
                    />
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
                  <p className="text-blue-700">
                    Batas baru: <strong>
                      {format(addDays(new Date(selectedBorrowing.tanggal_harus_kembali), renewDays), 'dd MMMM yyyy')}
                    </strong>
                  </p>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <Button variant="outline" onClick={() => setRenewDialogOpen(false)}>Batal</Button>
                  <Button
                    onClick={() => renewMutation.mutate({
                      id: selectedBorrowing.id,
                      newDueDate: format(addDays(new Date(selectedBorrowing.tanggal_harus_kembali), renewDays), 'yyyy-MM-dd')
                    })}
                    className="bg-gradient-to-r from-blue-600 to-blue-700"
                    disabled={renewMutation.isPending}
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    {renewMutation.isPending ? 'Memproses...' : 'Konfirmasi Perpanjangan'}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Dialog Hapus */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>🗑️ Hapus Data Peminjaman?</AlertDialogTitle>
              <AlertDialogDescription>
                {selectedBorrowing && (
                  <div className="space-y-2 mt-2">
                    <p>Anggota: <strong>{getMemberName(selectedBorrowing.anggota_id)}</strong></p>
                    <p>Buku: <strong>{getBookTitle(selectedBorrowing.buku_id)}</strong></p>
                    {selectedBorrowing.status === 'Dipinjam' && (
                      <p className="text-amber-600 font-semibold">⚠️ Stok buku akan dikembalikan otomatis.</p>
                    )}
                  </div>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction
                onClick={async () => {
                  setDeleteDialogOpen(false);
                  await deleteWithProgress(selectedBorrowing?.id, async (id) => {
                    const borrowing = borrowings.find(b => b.id === id);
                    if (borrowing.status !== 'Dikembalikan') {
                      const book = books.find(b => b.id === borrowing.buku_id);
                      if (book) await base44.entities.Book.update(book.id, { ...book, jumlah_tersedia: (book.jumlah_tersedia || 0) + 1 });
                    }
                    return base44.entities.Borrowing.delete(id);
                  }, {
                    title: 'Menghapus Data',
                    successMessage: 'Data peminjaman berhasil dihapus',
                    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['borrowings', 'books'] })
                  });
                }}
                className="bg-gradient-to-r from-red-600 to-red-700"
              >
                Hapus
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <LoadingOverlay {...loadingState} />
      </div>
    </div>
  );
}