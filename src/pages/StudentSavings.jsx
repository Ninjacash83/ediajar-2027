import React, { useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { Plus, TrendingUp, TrendingDown, Wallet, Search, BookOpen } from 'lucide-react';
import { toast } from 'react-hot-toast';
import SavingsBookTemplate, { printSavingsBook } from '@/components/savings/SavingsBookTemplate';
import usePageLock from '@/components/utils/usePageLock';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import usePKBMClassFilter from '@/hooks/usePKBMClassFilter';
import PKBMFilters from '@/components/pkbm/PKBMFilters';

export default function StudentSavings() {
  const { canCreate, canEdit, canDelete } = usePageLock('student_savings');
  const { studentWord, classWord } = useSchoolTerminology();
  const { filterWilayah, setFilterWilayah, filterPaket, setFilterPaket, filterClasses } = usePKBMClassFilter();
  const queryClient = useQueryClient();
  const templateRef = useRef();
  const [showForm, setShowForm] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showPrint, setShowPrint] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [formFilterKelas, setFormFilterKelas] = useState('');

  const [formData, setFormData] = useState({
    siswa_id: '',
    tanggal: new Date().toISOString().split('T')[0],
    jenis_transaksi: 'Setor',
    nominal: 0,
    keterangan: '',
    petugas: 'Admin'
  });

  const { data: savings = [], isLoading } = useQuery({
    queryKey: ['studentSavings'],
    queryFn: () => base44.entities.StudentSavings.list('-tanggal')
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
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

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.StudentSavings.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentSavings'] });
      toast.success('Transaksi berhasil ditambahkan');
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.StudentSavings.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentSavings'] });
      toast.success('Transaksi berhasil dihapus');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const studentSavingsHistory = savings.filter(s => s.siswa_id === formData.siswa_id);
    const lastSaldo = studentSavingsHistory.length > 0 
      ? studentSavingsHistory[0].saldo 
      : 0;

    const newSaldo = formData.jenis_transaksi === 'Setor'
      ? lastSaldo + parseFloat(formData.nominal)
      : lastSaldo - parseFloat(formData.nominal);

    if (newSaldo < 0) {
      toast.error('Saldo tidak mencukupi');
      return;
    }

    createMutation.mutate({
      ...formData,
      saldo: newSaldo
    });
  };

  const handleDelete = (id) => {
    const actualId = typeof id === 'object' && id.id ? id.id : id;
    setDeleteId(actualId);
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (deleteId) {
      deleteMutation.mutate(deleteId);
      setShowDeleteDialog(false);
      setDeleteId(null);
    }
  };

  const resetForm = () => {
    setFormData({
      siswa_id: '',
      tanggal: new Date().toISOString().split('T')[0],
      jenis_transaksi: 'Setor',
      nominal: 0,
      keterangan: '',
      petugas: 'Admin'
    });
    setShowForm(false);
  };

  const getStudentBalance = (studentId) => {
    const studentSavings = savings.filter(s => s.siswa_id === studentId);
    return studentSavings.length > 0 ? studentSavings[0].saldo : 0;
  };

  const pkbmFilterActive = filterPaket !== '' || filterWilayah !== 'all';
  const pkbmClassIds = new Set(filterClasses(classes).map(c => c.id));
  const pkbmAllowedStudentIds = pkbmFilterActive ? new Set(students.filter(s => pkbmClassIds.has(s.kelas_id)).map(s => s.id)) : null;

  // Siswa yang lolos filter kelas
  const kelasFilteredStudentIds = filterKelas
    ? students.filter(s => s.kelas_id === filterKelas).map(s => s.id)
    : null;

  const filteredSavings = savings.filter(s => {
    if (pkbmAllowedStudentIds && !pkbmAllowedStudentIds.has(s.siswa_id)) return false;
    if (kelasFilteredStudentIds && !kelasFilteredStudentIds.includes(s.siswa_id)) return false;
    if (selectedStudent && s.siswa_id !== selectedStudent) return false;
    return true;
  });

  // Statistik dinamis mengikuti filter kelas & siswa
  const uniqueStudents = [...new Set(filteredSavings.map(s => s.siswa_id))];
  const totalSavings = uniqueStudents.reduce((sum, id) => {
    const last = filteredSavings.find(r => r.siswa_id === id);
    return sum + (last?.saldo || 0);
  }, 0);
  const totalDeposits = filteredSavings.filter(s => s.jenis_transaksi === 'Setor')
    .reduce((sum, s) => sum + s.nominal, 0);
  const totalWithdrawals = filteredSavings.filter(s => s.jenis_transaksi === 'Tarik')
    .reduce((sum, s) => sum + s.nominal, 0);

  const filteredStudents = students.filter(s =>
    !s.tanggal_keluar && !s.alasan_keluar &&
    (!formFilterKelas || s.kelas_id === formFilterKelas) &&
    (s.nama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.nis?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const columns = [
    { 
      key: 'siswa_id',
      label: `Nama ${studentWord}`,
      render: (row) => {
        const student = students.find(s => s.id === row.siswa_id);
        return student?.nama || '-';
      }
    },
    { key: 'tanggal', label: 'Tanggal' },
    { 
      key: 'jenis_transaksi',
      label: 'Jenis',
      render: (row) => (
        <span className={`px-2 py-1 rounded text-xs ${
          row.jenis_transaksi === 'Setor' 
            ? 'bg-green-100 text-green-700' 
            : 'bg-red-100 text-red-700'
        }`}>
          {row.jenis_transaksi === 'Setor' ? '↑ Setor' : '↓ Tarik'}
        </span>
      )
    },
    { 
      key: 'nominal',
      label: 'Nominal',
      render: (row) => `Rp ${row.nominal?.toLocaleString('id-ID') || 0}`
    },
    { 
      key: 'saldo',
      label: 'Saldo',
      render: (row) => `Rp ${row.saldo?.toLocaleString('id-ID') || 0}`
    },
    { key: 'keterangan', label: 'Keterangan' }
  ];

  return (
    <div>
      <PageHeader
        title={`Tabungan ${studentWord}`}
        description={`Kelola tabungan ${studentWord.toLowerCase()}`}
        actions={
          <div className="flex gap-3">
            <Button onClick={() => setShowPrint(true)} variant="outline" className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Cetak Buku Tabungan
            </Button>
            {canCreate && (
              <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Transaksi Baru
              </Button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Wallet className="w-4 h-4" />
              Total Saldo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-blue-600">
              Rp {totalSavings.toLocaleString('id-ID')}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Total Setoran
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">
              Rp {totalDeposits.toLocaleString('id-ID')}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingDown className="w-4 h-4" />
              Total Penarikan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-600">
              Rp {totalWithdrawals.toLocaleString('id-ID')}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              Jumlah Penabung
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-purple-600">
              {uniqueStudents.length} {studentWord}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Filter</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 flex-wrap">
            <PKBMFilters
              filterWilayah={filterWilayah} setFilterWilayah={setFilterWilayah}
              filterPaket={filterPaket} setFilterPaket={setFilterPaket}
            />
            <div className="flex-1 min-w-[160px]">
              <Label>Filter {classWord}</Label>
              <Select value={filterKelas || 'all'} onValueChange={v => { setFilterKelas(v === 'all' ? '' : v); setSelectedStudent(''); }}>
                <SelectTrigger>
                  <SelectValue placeholder={`Semua ${classWord}`} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua {classWord}</SelectItem>
                  {filterClasses(classes).map(cls => (
                    <SelectItem key={cls.id} value={cls.id}>{cls.nama_kelas}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <Label>Filter {studentWord}</Label>
              <Select value={selectedStudent || 'all'} onValueChange={v => setSelectedStudent(v === 'all' ? '' : v)}>
                <SelectTrigger>
                  <SelectValue placeholder={`Semua ${studentWord}`} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua {studentWord}</SelectItem>
                  {(filterKelas ? students.filter(s => s.kelas_id === filterKelas) : students)
                    .filter(s => !s.tanggal_keluar && !s.alasan_keluar)
                    .filter(s => !pkbmAllowedStudentIds || pkbmAllowedStudentIds.has(s.id))
                    .map(student => {
                    const balance = getStudentBalance(student.id);
                    return (
                      <SelectItem key={student.id} value={student.id}>
                        {student.nama} - Saldo: Rp {balance.toLocaleString('id-ID')}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <DataTable
        columns={columns}
        data={filteredSavings}
        isLoading={isLoading}
        onDelete={canDelete ? handleDelete : undefined}
      />

      {/* Modal Cetak Buku Tabungan */}
      <Dialog open={showPrint} onOpenChange={setShowPrint}>
        <DialogContent className="max-w-2xl max-h-96 overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Cetak Buku Tabungan</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Pilih {studentWord}</Label>
              <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                <SelectTrigger>
                  <SelectValue placeholder={`Pilih ${studentWord.toLowerCase()} untuk cetak buku tabungan`} />
                </SelectTrigger>
                <SelectContent>
                  {students.filter(s => !s.tanggal_keluar && !s.alasan_keluar).map(student => {
                    const balance = getStudentBalance(student.id);
                    return (
                      <SelectItem key={student.id} value={student.id}>
                        {student.nama} ({student.nis}) - Saldo: Rp {balance.toLocaleString('id-ID')}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            {selectedStudent && (
              <div className="border rounded-lg p-4 bg-gray-50 max-h-64 overflow-y-auto">
                <SavingsBookTemplate
                  ref={templateRef}
                  student={students.find(s => s.id === selectedStudent)}
                  class={classes.find(c => c.id === students.find(s => s.id === selectedStudent)?.kelas_id)?.nama_kelas}
                  savingsData={savings.filter(s => s.siswa_id === selectedStudent)}
                  schoolName={schoolProfile?.nama_sekolah || 'SMP ADZ DZAKIRIN'}
                  academicYear={schoolProfile?.tahun_ajaran}
                />
              </div>
            )}
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowPrint(false)}>
                Tutup
              </Button>
              <Button
                className="bg-blue-600 hover:bg-blue-700"
                onClick={() => {
                  const student = students.find(s => s.id === selectedStudent);
                  const kelas = classes.find(c => c.id === student?.kelas_id);
                  const studentTransactions = savings.filter(s => s.siswa_id === selectedStudent);
                  const schoolName = schoolProfile?.nama_sekolah || 'SMP ADZ DZAKIRIN';
                  const academicYear = schoolProfile?.tahun_ajaran;
                  printSavingsBook(student, kelas?.nama_kelas, studentTransactions, schoolName, academicYear);
                  toast.success('Buku tabungan berhasil dicetak');
                  setShowPrint(false);
                }}
                disabled={!selectedStudent}
              >
                <BookOpen className="w-4 h-4 mr-2" />
                Download PDF
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showForm} onOpenChange={(open) => !open && resetForm()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Transaksi Tabungan</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Filter {classWord}</Label>
              <Select value={formFilterKelas || 'all'} onValueChange={(v) => { setFormFilterKelas(v === 'all' ? '' : v); setFormData({...formData, siswa_id: ''}); }}>
                <SelectTrigger>
                  <SelectValue placeholder={`Semua ${classWord}`} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua {classWord}</SelectItem>
                  {classes.map(cls => (
                    <SelectItem key={cls.id} value={cls.id}>{cls.nama_kelas}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Cari {studentWord}</Label>
              <Input
                placeholder="Nama atau NIS..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div>
              <Label>{studentWord}</Label>
              <Select value={formData.siswa_id} onValueChange={(val) => setFormData({...formData, siswa_id: val})}>
                <SelectTrigger>
                  <SelectValue placeholder={`Pilih ${studentWord.toLowerCase()}`} />
                </SelectTrigger>
                <SelectContent>
                  {filteredStudents.map(student => {
                    const kelas = classes.find(c => c.id === student.kelas_id);
                    const balance = getStudentBalance(student.id);
                    return (
                      <SelectItem key={student.id} value={student.id}>
                        {student.nama} ({student.nis}) - {kelas?.nama_kelas} - Saldo: Rp {balance.toLocaleString('id-ID')}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Tanggal</Label>
              <Input
                type="date"
                value={formData.tanggal}
                onChange={(e) => setFormData({...formData, tanggal: e.target.value})}
                required
              />
            </div>

            <div>
              <Label>Jenis Transaksi</Label>
              <Select value={formData.jenis_transaksi} onValueChange={(val) => setFormData({...formData, jenis_transaksi: val})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Setor">Setor</SelectItem>
                  <SelectItem value="Tarik">Tarik</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Nominal</Label>
              <Input
                type="number"
                value={formData.nominal}
                onChange={(e) => setFormData({...formData, nominal: parseFloat(e.target.value)})}
                required
              />
            </div>

            <div>
              <Label>Keterangan</Label>
              <Input
                value={formData.keterangan}
                onChange={(e) => setFormData({...formData, keterangan: e.target.value})}
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={resetForm}>
                Batal
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                Simpan
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={confirmDelete}
        title="Hapus Transaksi"
        description="Apakah Anda yakin ingin menghapus transaksi ini? Tindakan ini tidak dapat dibatalkan."
      />
    </div>
  );
}