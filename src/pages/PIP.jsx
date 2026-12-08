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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Printer, Download, Upload } from 'lucide-react';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';

const initialFormState = {
  siswa_id: '',
  tahun: String(new Date().getFullYear()),
  tahap: '',
  no_rekening: '',
  nominal: '',
  status: 'Pencairan',
  tanggal_pencairan: '',
  keterangan: ''
};

const STATUS_COLORS = {
  'Pencairan': 'bg-green-100 text-green-700',
  'Aktivasi': 'bg-blue-100 text-blue-700'
};

export default function PIP() {
  const { canCreate, canEdit, canDelete } = usePageLock('pip');
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedPIP, setSelectedPIP] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterTahap, setFilterTahap] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [importing, setImporting] = useState(false);

  const queryClient = useQueryClient();

  const { data: pipRecipients = [], isLoading } = useQuery({
    queryKey: ['pipRecipients'],
    queryFn: () => base44.entities.PIPRecipient.list()
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfiles'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0];
    }
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const handleCreateOrUpdate = async (data, isEdit, id) => {
    if (isEdit) {
      await updateWithProgress(id, data, (id, data) => base44.entities.PIPRecipient.update(id, data), {
        title: 'Memperbarui Data PIP',
        successMessage: 'Data PIP berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['pipRecipients'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.PIPRecipient.create(data), {
        title: 'Menambah Data PIP',
        successMessage: 'Data PIP berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['pipRecipients'] }); handleClose(); }
      });
    }
  };

  const handleDeletePIP = async (id) => {
    setDeleteDialogOpen(false);
    try {
      await deleteWithProgress(id, (id) => base44.entities.PIPRecipient.delete(id), {
        title: 'Menghapus Data PIP',
        successMessage: 'Data PIP berhasil dihapus',
        errorMessage: 'Gagal menghapus data PIP.',
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pipRecipients'] })
      });
    } catch (error) {
      console.error('Error deleting PIP:', error);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
  };

  const handleEdit = (pip) => {
    setFormData(pip);
    setEditingId(pip.id);
    setIsOpen(true);
  };

  const handleDelete = (pip) => {
    setSelectedPIP(pip);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleCreateOrUpdate(formData, !!editingId, editingId);
  };

  const getStudentName = (siswaId) => {
    const student = students.find(s => s.id === siswaId);
    return student?.nama || '-';
  };

  const getClassName = (siswaId) => {
    const student = students.find(s => s.id === siswaId);
    if (!student) return '-';
    const kelas = classes.find(c => c.id === student.kelas_id);
    return kelas?.nama_kelas || '-';
  };

  const tahapOptions = [...new Set(pipRecipients.map(p => p.tahap).filter(Boolean))].sort();

  const filteredPIP = pipRecipients.filter(p => {
    if (filterStatus && p.status !== filterStatus) return false;
    if (filterTahap && p.tahap !== filterTahap) return false;
    if (filterKelas) {
      const student = students.find(s => s.id === p.siswa_id);
      if (!student || student.kelas_id !== filterKelas) return false;
    }
    return true;
  });

  const totalNominal = filteredPIP.reduce((sum, p) => sum + (p.nominal || 0), 0);

  const downloadTemplate = () => {
    const ws = XLSX.utils.aoa_to_sheet([
      ['nama_siswa', 'kelas', 'tahun', 'tahap', 'no_rekening', 'nominal', 'status', 'tanggal_pencairan', 'keterangan'],
      ['Contoh Nama', '7A', '2025', 'Tahap 1', '1234567890', '750000', 'Pencairan', '2025-06-01', 'Keterangan opsional'],
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template PIP');
    XLSX.writeFile(wb, 'template_pip.xlsx');
  };

  const handleImportExcel = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImporting(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const wb = XLSX.read(evt.target.result, { type: 'binary' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
        let imported = 0;
        for (const row of rows) {
          const student = students.find(s => s.nama?.toLowerCase().trim() === String(row.nama_siswa || '').toLowerCase().trim());
          if (!student) continue;
          await base44.entities.PIPRecipient.create({
            siswa_id: student.id,
            tahun: String(row.tahun || ''),
            tahap: String(row.tahap || ''),
            no_rekening: String(row.no_rekening || ''),
            nominal: Number(row.nominal) || 0,
            status: row.status || 'Pencairan',
            tanggal_pencairan: row.tanggal_pencairan || '',
            keterangan: String(row.keterangan || ''),
          });
          imported++;
        }
        queryClient.invalidateQueries({ queryKey: ['pipRecipients'] });
        toast.success(`${imported} data PIP berhasil diimpor`);
      } finally {
        setImporting(false);
        e.target.value = '';
      }
    };
    reader.readAsBinaryString(file);
  };

  const printToPDF = () => {
    const headers = ['No', 'Nama Siswa', 'Kelas', 'Tahun', 'Tahap', 'No. Rekening', 'Nominal', 'Status', 'Tgl Pencairan', 'Keterangan'];
    const rows = filteredPIP.map((pip, idx) => [
      idx + 1,
      getStudentName(pip.siswa_id),
      getClassName(pip.siswa_id),
      pip.tahun || '-',
      pip.tahap || '-',
      pip.no_rekening || '-',
      `Rp ${(pip.nominal || 0).toLocaleString('id-ID')}`,
      pip.status,
      pip.tanggal_pencairan ? format(new Date(pip.tanggal_pencairan), 'dd MMM yyyy', { locale: id }) : '-',
      pip.keterangan || '-'
    ]);
    
    exportTableToPDF('Laporan Program Indonesia Pintar (PIP)', headers, rows, '', '', schoolProfile);
  };

  const columns = [
    { header: 'Nama Siswa', render: (row) => getStudentName(row.siswa_id) },
    { header: 'Kelas', render: (row) => <Badge variant="outline">{getClassName(row.siswa_id)}</Badge> },
    { header: 'Tahun', accessor: 'tahun' },
    { header: 'Tahap', accessor: 'tahap', render: (row) => row.tahap || '-' },
    { header: 'No. Rekening', accessor: 'no_rekening', render: (row) => row.no_rekening || '-' },
    { 
      header: 'Nominal', 
      render: (row) => row.nominal ? <span className="font-semibold">Rp {Number(row.nominal).toLocaleString('id-ID')}</span> : '-'
    },
    { 
      header: 'Status', 
      render: (row) => <Badge className={STATUS_COLORS[row.status] || 'bg-gray-100 text-gray-700'}>{row.status}</Badge>
    },
    { 
      header: 'Tgl Pencairan', 
      render: (row) => row.tanggal_pencairan ? format(new Date(row.tanggal_pencairan), 'dd MMM yyyy', { locale: id }) : '-'
    },
    { header: 'Keterangan', accessor: 'keterangan', render: (row) => row.keterangan || '-' }
  ];

  return (
    <div>
      <PageHeader 
        title="Program Indonesia Pintar (PIP)" 
        description="Kelola data penerima Program Indonesia Pintar"
        actions={
          <>
            <Button variant="outline" onClick={downloadTemplate}>
              <Download className="w-4 h-4 mr-2" />
              Unduh Template
            </Button>
            {canCreate && (
              <label className={importing ? 'pointer-events-none' : ''}>
                <Button variant="outline" asChild disabled={importing}>
                  <span className="cursor-pointer">
                    {importing ? (
                      <>
                        <svg className="animate-spin w-4 h-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                        </svg>
                        Mengimpor...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Impor Excel
                      </>
                    )}
                  </span>
                </Button>
                <input type="file" accept=".xlsx,.xls" className="hidden" onChange={handleImportExcel} disabled={importing} />
              </label>
            )}
            <Button variant="outline" onClick={printToPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak Laporan
            </Button>
            {canCreate && (
              <Button onClick={() => setIsOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Data PIP
              </Button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Total Penerima</div>
          <div className="text-2xl font-bold text-blue-600">
            {filteredPIP.length} Siswa
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Total Bantuan</div>
          <div className="text-2xl font-bold text-green-600">
            Rp {totalNominal.toLocaleString('id-ID')}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={filterKelas} onValueChange={setFilterKelas}>
            <SelectTrigger className="flex-1 min-w-[120px]">
              <SelectValue placeholder="Filter Kelas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={null}>Semua Kelas</SelectItem>
              {classes.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterTahap} onValueChange={setFilterTahap}>
            <SelectTrigger className="flex-1 min-w-[120px]">
              <SelectValue placeholder="Filter Tahap" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={null}>Semua Tahap</SelectItem>
              {tahapOptions.map(t => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="flex-1 min-w-[120px]">
              <SelectValue placeholder="Filter Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={null}>Semua Status</SelectItem>
              <SelectItem value="Pencairan">Pencairan</SelectItem>
              <SelectItem value="Aktivasi">Aktivasi</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredPIP}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        emptyMessage="Belum ada data penerima PIP"
      />

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Data PIP' : 'Tambah Data PIP'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Filter Kelas</Label>
                <Select value={formData._filterKelas || ''} onValueChange={(v) => setFormData({...formData, _filterKelas: v, siswa_id: ''})}>
                  <SelectTrigger><SelectValue placeholder="Semua Kelas" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={null}>Semua Kelas</SelectItem>
                    {classes.map((cls) => (
                      <SelectItem key={cls.id} value={cls.id}>{cls.nama_kelas}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Nama Siswa *</Label>
                <Select value={formData.siswa_id} onValueChange={(v) => setFormData({...formData, siswa_id: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih Siswa" /></SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {students
                      .filter(s => !s.tanggal_keluar && !s.alasan_keluar)
                      .filter(s => !formData._filterKelas || s.kelas_id === formData._filterKelas)
                      .map((student) => (
                        <SelectItem key={student.id} value={student.id}>
                          {student.nama}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tahun</Label>
                <Input
                  value={formData.tahun}
                  onChange={(e) => setFormData({...formData, tahun: e.target.value})}
                  placeholder="2025"
                />
              </div>
              <div>
                <Label>Tahap</Label>
                <Input
                  value={formData.tahap}
                  onChange={(e) => setFormData({...formData, tahap: e.target.value})}
                  placeholder="Tahap 1"
                />
              </div>
              <div>
                <Label>No. Rekening</Label>
                <Input
                  value={formData.no_rekening}
                  onChange={(e) => setFormData({...formData, no_rekening: e.target.value})}
                  placeholder="Nomor Rekening"
                />
              </div>
              <div>
                <Label>Nominal</Label>
                <Input
                  type="number"
                  value={formData.nominal}
                  onChange={(e) => setFormData({...formData, nominal: parseFloat(e.target.value)})}
                  placeholder="Rp"
                />
              </div>
              <div>
                <Label>Status *</Label>
                <Select value={formData.status} onValueChange={(v) => setFormData({...formData, status: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pencairan">Pencairan</SelectItem>
                    <SelectItem value="Aktivasi">Aktivasi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tanggal Pencairan</Label>
                <Input
                  type="date"
                  value={formData.tanggal_pencairan}
                  onChange={(e) => setFormData({...formData, tanggal_pencairan: e.target.value})}
                />
              </div>
              <div className="col-span-2">
                <Label>Keterangan</Label>
                <Input
                  value={formData.keterangan || ''}
                  onChange={(e) => setFormData({...formData, keterangan: e.target.value})}
                  placeholder="Keterangan tambahan (opsional)"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>Batal</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isProcessing}>
                {editingId ? 'Simpan Perubahan' : 'Tambah'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Data PIP?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda yakin ingin menghapus data PIP ini? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDeletePIP(selectedPIP?.id)}
              className="bg-red-600 hover:bg-red-700"
              disabled={isProcessing}
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <LoadingOverlay {...loadingState} />
    </div>
  );
}