import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import { useAcademicYears } from '@/components/utils/useAcademicYears';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Printer, QrCode, ExternalLink, FileText, UserPlus } from 'lucide-react';
import PPDBQRCode from '../components/ppdb/PPDBQRCode';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const initialFormState = {
  nomor_pendaftaran: '',
  tahun_ajaran: '',
  nama_lengkap: '',
  nik: '',
  nisn: '',
  jenis_kelamin: '',
  tempat_lahir: '',
  tanggal_lahir: '',
  agama: '',
  alamat: '',
  no_hp_siswa: '',
  asal_sekolah: '',
  tahun_lulus: '',
  nama_ayah: '',
  pekerjaan_ayah: '',
  nama_ibu: '',
  pekerjaan_ibu: '',
  no_hp_ortu: '',
  email_ortu: '',
  status: 'Pending',
  tanggal_daftar: format(new Date(), 'yyyy-MM-dd'),
  catatan: '',
  paket: ''
};

export default function StudentRegistration() {
  const { canCreate, canEdit, canDelete } = usePageLock('student_registration');
  const { studentWord, classWord } = useSchoolTerminology();
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const { academicYears, activeYear } = useAcademicYears();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedReg, setSelectedReg] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [showQRCode, setShowQRCode] = useState(false);
  const [transferDialogOpen, setTransferDialogOpen] = useState(false);
  const [transferReg, setTransferReg] = useState(null);
  const [transferClassId, setTransferClassId] = useState('');
  const [isTransferring, setIsTransferring] = useState(false);

  const queryClient = useQueryClient();

  const { data: registrations = [], isLoading } = useQuery({
    queryKey: ['studentRegistrations'],
    queryFn: () => base44.entities.StudentRegistration.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfiles'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0];
    }
  });

  const isPKBM = schoolProfile?.jenis_sekolah === 'PKBM';
  const activePackages = (() => {
    try {
      const raw = schoolProfile?.paket_aktif;
      if (!raw) return [];
      return JSON.parse(raw);
    } catch { return []; }
  })();

  const { data: classes = [] } = useQuery({
    queryKey: ['classesForTransfer'],
    queryFn: () => base44.entities.Class.list()
  });

  const handleCreateOrUpdate = async (data, isEdit, id) => {
    if (isEdit) {
      await updateWithProgress(id, data, (id, data) => base44.entities.StudentRegistration.update(id, data), {
        title: 'Memperbarui Pendaftaran',
        successMessage: 'Data berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['studentRegistrations'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.StudentRegistration.create(data), {
        title: 'Menambah Pendaftaran',
        successMessage: 'Pendaftaran berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['studentRegistrations'] }); handleClose(); }
      });
    }
  };

  const handleDeleteRegistration = async (id) => {
    setDeleteDialogOpen(false);
    try {
      await deleteWithProgress(id, (id) => base44.entities.StudentRegistration.delete(id), {
        title: 'Menghapus Pendaftaran',
        successMessage: 'Data berhasil dihapus',
        errorMessage: 'Gagal menghapus data pendaftaran.',
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studentRegistrations'] })
      });
    } catch (error) {
      console.error('Error deleting registration:', error);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
  };

  const handleEdit = (reg) => {
    setFormData(reg);
    setEditingId(reg.id);
    setIsOpen(true);
  };

  const handleDelete = (reg) => {
    setSelectedReg(reg);
    setDeleteDialogOpen(true);
  };

  const handleTransferToStudent = (reg) => {
    setTransferReg(reg);
    setTransferClassId('');
    setTransferDialogOpen(true);
  };

  const doTransfer = async () => {
    if (!transferReg) return;
    if (!transferClassId) {
      toast.error('Pilih kelas tujuan terlebih dahulu');
      return;
    }
    setIsTransferring(true);
    try {
      const studentData = {
        nama: transferReg.nama_lengkap,
        nis: transferReg.nomor_pendaftaran || transferReg.nisn || '-',
        nisn: transferReg.nisn || '',
        jenis_kelamin: transferReg.jenis_kelamin,
        kelas_id: transferClassId,
        tempat_lahir: transferReg.tempat_lahir || '',
        tanggal_lahir: transferReg.tanggal_lahir || '',
        agama: transferReg.agama || '',
        alamat: transferReg.alamat || '',
        no_telepon: transferReg.no_hp_siswa || '',
        nama_ayah: transferReg.nama_ayah || '',
        pekerjaan_ayah: transferReg.pekerjaan_ayah || '',
        nama_ibu: transferReg.nama_ibu || '',
        pekerjaan_ibu: transferReg.pekerjaan_ibu || '',
        nomor_hp_ortu: transferReg.no_hp_ortu || '',
        nama_sd_mi: transferReg.asal_sekolah || '',
        tahun_masuk: transferReg.tahun_ajaran ? transferReg.tahun_ajaran.split('/')[0] : '',
      };
      await base44.entities.Student.create(studentData);
      await base44.entities.StudentRegistration.update(transferReg.id, { status: 'Dipindahkan' });
      toast.success(`${transferReg.nama_lengkap} berhasil dipindahkan ke Data ${studentWord}!`);
      setTransferDialogOpen(false);
      setTransferReg(null);
      setTransferClassId('');
      queryClient.invalidateQueries({ queryKey: ['studentRegistrations'] });
    } catch (error) {
      toast.error('Gagal memindahkan data: ' + (error?.message || 'terjadi kesalahan'));
    } finally {
      setIsTransferring(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleCreateOrUpdate(formData, !!editingId, editingId);
  };

  const statusColors = {
    'Pending': 'bg-yellow-100 text-yellow-700',
    'Diterima': 'bg-green-100 text-green-700',
    'Ditolak': 'bg-red-100 text-red-700'
  };

  const filteredData = registrations.filter(r => filterStatus === 'all' || r.status === filterStatus);

  const handlePrintIdentitas = (reg) => {
    const namaSekolah = schoolProfile?.nama_sekolah || '............................';
    const logoUrl = schoolProfile?.logo_url || '';
    const formatTgl = (tgl) => {
      if (!tgl) return '-';
      try { return format(new Date(tgl), 'dd MMMM yyyy'); } catch { return tgl; }
    };

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <title>Identitas Pendaftar - ${reg.nama_lengkap}</title>
  <style>
    @page { size: A4 portrait; margin: 15mm 20mm; }
    * { box-sizing: border-box; }
    body { font-family: Arial, sans-serif; font-size: 10pt; color: #000; margin: 0; }
    .header { display: flex; align-items: center; gap: 14px; border-bottom: 3px solid #1e40af; padding-bottom: 10px; margin-bottom: 16px; }
    .logo { width: 60px; height: 60px; object-fit: contain; }
    .logo-placeholder { width: 60px; height: 60px; border: 1px solid #999; display: flex; align-items: center; justify-content: center; font-size: 7pt; color: #999; }
    .school-name { font-size: 15pt; font-weight: bold; color: #1e40af; line-height: 1.2; }
    .school-sub { font-size: 9pt; color: #555; }
    .title-bar { background: #1e40af; color: white; text-align: center; font-weight: bold; font-size: 12pt; padding: 6px; margin-bottom: 16px; letter-spacing: 1px; }
    .section-title { background: #dbeafe; color: #1e40af; font-weight: bold; font-size: 9.5pt; padding: 4px 8px; margin: 12px 0 6px; }
    table.data { width: 100%; border-collapse: collapse; }
    table.data td { padding: 4px 6px; font-size: 9.5pt; vertical-align: top; }
    table.data td:first-child { width: 35%; font-weight: 600; color: #374151; }
    table.data td:nth-child(2) { width: 5%; text-align: center; }
    table.data td:last-child { color: #111; }
    table.data tr:nth-child(even) td { background: #f8fafc; }
    .status-badge { display: inline-block; padding: 2px 10px; border-radius: 12px; font-weight: bold; font-size: 9pt; }
    .status-pending { background: #fef3c7; color: #92400e; }
    .status-diterima { background: #d1fae5; color: #065f46; }
    .status-ditolak { background: #fee2e2; color: #991b1b; }
    .footer { margin-top: 30px; display: flex; justify-content: flex-end; }
    .ttd-box { text-align: center; width: 200px; }
    .ttd-box p { margin: 0; font-size: 9pt; }
    .ttd-line { border-bottom: 1px solid #000; margin: 40px 0 4px; }
  </style>
</head>
<body>
  <div class="header">
    ${logoUrl ? `<img src="${logoUrl}" class="logo"/>` : `<div class="logo-placeholder">LOGO</div>`}
    <div>
      <div class="school-name">${namaSekolah}</div>
      <div class="school-sub">Formulir Identitas Pendaftar Siswa Baru</div>
    </div>
  </div>

  <div class="title-bar">FORMULIR IDENTITAS CALON SISWA BARU</div>

  <div class="section-title">A. DATA PRIBADI SISWA</div>
  <table class="data">
    <tr><td>No. Pendaftaran</td><td>:</td><td>${reg.nomor_pendaftaran || '-'}</td></tr>
    <tr><td>Tahun Ajaran</td><td>:</td><td>${reg.tahun_ajaran || '-'}</td></tr>
    <tr><td>Nama Lengkap</td><td>:</td><td><b>${reg.nama_lengkap || '-'}</b></td></tr>
    <tr><td>NIK</td><td>:</td><td>${reg.nik || '-'}</td></tr>
    <tr><td>NISN</td><td>:</td><td>${reg.nisn || '-'}</td></tr>
    <tr><td>Jenis Kelamin</td><td>:</td><td>${reg.jenis_kelamin || '-'}</td></tr>
    <tr><td>Tempat, Tanggal Lahir</td><td>:</td><td>${reg.tempat_lahir ? reg.tempat_lahir + ', ' : ''}${formatTgl(reg.tanggal_lahir)}</td></tr>
    <tr><td>Agama</td><td>:</td><td>${reg.agama || '-'}</td></tr>
    <tr><td>Alamat</td><td>:</td><td>${reg.alamat || '-'}</td></tr>
    <tr><td>No. HP Siswa</td><td>:</td><td>${reg.no_hp_siswa || '-'}</td></tr>
  </table>

  <div class="section-title">B. DATA ASAL SEKOLAH</div>
  <table class="data">
    <tr><td>Asal Sekolah</td><td>:</td><td>${reg.asal_sekolah || '-'}</td></tr>
    <tr><td>Tahun Lulus</td><td>:</td><td>${reg.tahun_lulus || '-'}</td></tr>
  </table>

  <div class="section-title">C. DATA ORANG TUA / WALI</div>
  <table class="data">
    <tr><td>Nama Ayah</td><td>:</td><td>${reg.nama_ayah || '-'}</td></tr>
    <tr><td>Pekerjaan Ayah</td><td>:</td><td>${reg.pekerjaan_ayah || '-'}</td></tr>
    <tr><td>Nama Ibu</td><td>:</td><td>${reg.nama_ibu || '-'}</td></tr>
    <tr><td>Pekerjaan Ibu</td><td>:</td><td>${reg.pekerjaan_ibu || '-'}</td></tr>
    <tr><td>No. HP Orang Tua</td><td>:</td><td>${reg.no_hp_ortu || '-'}</td></tr>
    <tr><td>Email Orang Tua</td><td>:</td><td>${reg.email_ortu || '-'}</td></tr>
  </table>

  <div class="section-title">D. STATUS PENDAFTARAN</div>
  <table class="data">
    <tr><td>Status</td><td>:</td><td><span class="status-badge status-${(reg.status || '').toLowerCase()}">${reg.status || '-'}</span></td></tr>
    <tr><td>Tanggal Daftar</td><td>:</td><td>${formatTgl(reg.tanggal_daftar)}</td></tr>
    ${reg.catatan ? `<tr><td>Catatan</td><td>:</td><td>${reg.catatan}</td></tr>` : ''}
  </table>

  <div class="footer">
    <div class="ttd-box">
      <p>........., ${formatTgl(new Date().toISOString().slice(0,10))}</p>
      <p>Orang Tua / Wali,</p>
      <div class="ttd-line"></div>
      <p>(${reg.nama_ayah || reg.nama_ibu || '............................'})</p>
    </div>
  </div>

  <script>window.onload = function() { window.print(); }<\/script>
</body>
</html>`;

    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
  };

  const handlePrintPDF = () => {
    const headers = ['No', 'No. Pendaftaran', 'Nama Lengkap', 'NISN', 'Jenis Kelamin', 'Asal Sekolah', 'Status', 'Tanggal Daftar'];
    const rows = filteredData.map((reg, idx) => [
      idx + 1,
      reg.nomor_pendaftaran || '-',
      reg.nama_lengkap,
      reg.nisn || '-',
      reg.jenis_kelamin,
      reg.asal_sekolah || '-',
      reg.status,
      reg.tanggal_daftar ? format(new Date(reg.tanggal_daftar), 'dd/MM/yyyy') : '-'
    ]);
    exportTableToPDF('Pendaftaran Siswa Baru', headers, rows, '', '', schoolProfile);
  };

  const columns = [
    { header: 'No. Pendaftaran', accessor: 'nomor_pendaftaran' },
    { header: 'Nama Lengkap', accessor: 'nama_lengkap', render: (row) => <span className="font-semibold">{row.nama_lengkap}</span> },
    { header: 'Jenis Kelamin', accessor: 'jenis_kelamin' },
    { header: 'Asal Sekolah', accessor: 'asal_sekolah' },
    ...(isPKBM ? [{ header: 'Paket', accessor: 'paket', render: (row) => row.paket ? <Badge className="bg-indigo-100 text-indigo-700">{row.paket}</Badge> : '-' }] : []),
    { header: 'Tgl Daftar', accessor: 'tanggal_daftar', render: (row) => format(new Date(row.tanggal_daftar), 'dd/MM/yyyy') },
    { header: 'Status', accessor: 'status', render: (row) => <Badge className={statusColors[row.status]}>{row.status}</Badge> },
    {
      header: 'Aksi',
      accessor: 'id',
      render: (row) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="text-blue-600 border-blue-300 hover:bg-blue-50 gap-1 text-xs"
            onClick={(e) => { e.stopPropagation(); handlePrintIdentitas(row); }}
          >
            <FileText className="w-3 h-3" />
            Identitas
          </Button>
          {row.status === 'Diterima' && (
            <Button
              size="sm"
              variant="outline"
              className="text-green-600 border-green-300 hover:bg-green-50 gap-1 text-xs"
              onClick={(e) => { e.stopPropagation(); handleTransferToStudent(row); }}
            >
              <UserPlus className="w-3 h-3" />
              → Data Siswa
            </Button>
          )}
        </div>
      )
    }
  ];

  const stats = {
    total: registrations.length,
    pending: registrations.filter(r => r.status === 'Pending').length,
    diterima: registrations.filter(r => r.status === 'Diterima').length,
    ditolak: registrations.filter(r => r.status === 'Ditolak').length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <PageHeader 
          title={`📝 Pendaftaran ${studentWord} Baru`} 
          description={`Kelola pendaftaran calon ${studentWord.toLowerCase()} baru`}
          actions={
            <>
              <Button 
                onClick={() => setShowQRCode(true)} 
                variant="outline" 
                className="border-green-600 text-green-600 hover:bg-green-50"
              >
                <QrCode className="w-4 h-4 mr-2" />
                Link SPMB Online
              </Button>
              <Button onClick={handlePrintPDF} variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-50">
                <Printer className="w-4 h-4 mr-2" />
                Cetak PDF
              </Button>
              {canCreate && (
                <Button onClick={() => setIsOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Pendaftaran
                </Button>
              )}
            </>
          }
        />

        <div className="grid grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-gray-600">Total Pendaftar</p>
              <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-gray-600">Diterima</p>
              <p className="text-2xl font-bold text-green-600">{stats.diterima}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-gray-600">Ditolak</p>
              <p className="text-2xl font-bold text-red-600">{stats.ditolak}</p>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6">
          <CardContent className="p-4">
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-56">
                <SelectValue placeholder="Filter Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Diterima">Diterima</SelectItem>
                <SelectItem value="Ditolak">Ditolak</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <DataTable 
          columns={columns}
          data={filteredData}
          isLoading={isLoading}
          onEdit={canEdit ? handleEdit : undefined}
          onDelete={canDelete ? handleDelete : undefined}
        />

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Edit Pendaftaran' : 'Tambah Pendaftaran Baru'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>No. Pendaftaran</Label>
                  <Input value={formData.nomor_pendaftaran} onChange={(e) => setFormData({...formData, nomor_pendaftaran: e.target.value})} />
                </div>
                <div>
                  <Label>Tahun Ajaran</Label>
                  <Select 
                    value={formData.tahun_ajaran || activeYear} 
                    onValueChange={(v) => setFormData({...formData, tahun_ajaran: v})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih Tahun Ajaran" />
                    </SelectTrigger>
                    <SelectContent>
                      {academicYears.map(year => (
                        <SelectItem key={year} value={year}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500 mt-1">Tahun ajaran aktif: {activeYear}</p>
                </div>
              </div>
              {isPKBM && activePackages.length > 0 && (
                <div>
                  <Label>Paket</Label>
                  <Select value={formData.paket} onValueChange={(v) => setFormData({...formData, paket: v})}>
                    <SelectTrigger><SelectValue placeholder="Pilih Paket" /></SelectTrigger>
                    <SelectContent>
                      {activePackages.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div>
                <Label>Nama Lengkap *</Label>
                <Input value={formData.nama_lengkap} onChange={(e) => setFormData({...formData, nama_lengkap: e.target.value})} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>NIK</Label>
                  <Input value={formData.nik} onChange={(e) => setFormData({...formData, nik: e.target.value})} maxLength="16" />
                </div>
                <div>
                  <Label>NISN</Label>
                  <Input value={formData.nisn} onChange={(e) => setFormData({...formData, nisn: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Jenis Kelamin *</Label>
                  <Select value={formData.jenis_kelamin} onValueChange={(v) => setFormData({...formData, jenis_kelamin: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Laki-laki">Laki-laki</SelectItem>
                      <SelectItem value="Perempuan">Perempuan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Agama</Label>
                  <Select value={formData.agama} onValueChange={(v) => setFormData({...formData, agama: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Islam">Islam</SelectItem>
                      <SelectItem value="Kristen">Kristen</SelectItem>
                      <SelectItem value="Katolik">Katolik</SelectItem>
                      <SelectItem value="Hindu">Hindu</SelectItem>
                      <SelectItem value="Buddha">Buddha</SelectItem>
                      <SelectItem value="Konghucu">Konghucu</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Tempat Lahir</Label>
                  <Input value={formData.tempat_lahir} onChange={(e) => setFormData({...formData, tempat_lahir: e.target.value})} />
                </div>
                <div>
                  <Label>Tanggal Lahir</Label>
                  <Input type="date" value={formData.tanggal_lahir} onChange={(e) => setFormData({...formData, tanggal_lahir: e.target.value})} />
                </div>
              </div>
              <div>
                <Label>Alamat</Label>
                <Input value={formData.alamat} onChange={(e) => setFormData({...formData, alamat: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Nama Ayah</Label>
                  <Input value={formData.nama_ayah} onChange={(e) => setFormData({...formData, nama_ayah: e.target.value})} />
                </div>
                <div>
                  <Label>Nama Ibu</Label>
                  <Input value={formData.nama_ibu} onChange={(e) => setFormData({...formData, nama_ibu: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>No. HP Orang Tua</Label>
                  <Input value={formData.no_hp_ortu} onChange={(e) => setFormData({...formData, no_hp_ortu: e.target.value})} />
                </div>
                <div>
                  <Label>Email Orang Tua</Label>
                  <Input type="email" value={formData.email_ortu} onChange={(e) => setFormData({...formData, email_ortu: e.target.value})} />
                </div>
              </div>
              <div>
                <Label>No. HP Siswa</Label>
                <Input value={formData.no_hp_siswa} onChange={(e) => setFormData({...formData, no_hp_siswa: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Asal Sekolah</Label>
                  <Input value={formData.asal_sekolah} onChange={(e) => setFormData({...formData, asal_sekolah: e.target.value})} />
                </div>
                <div>
                  <Label>Tahun Lulus</Label>
                  <Input value={formData.tahun_lulus} onChange={(e) => setFormData({...formData, tahun_lulus: e.target.value})} placeholder="2025" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Nama Ayah</Label>
                  <Input value={formData.nama_ayah} onChange={(e) => setFormData({...formData, nama_ayah: e.target.value})} />
                </div>
                <div>
                  <Label>Pekerjaan Ayah</Label>
                  <Input value={formData.pekerjaan_ayah} onChange={(e) => setFormData({...formData, pekerjaan_ayah: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Nama Ibu</Label>
                  <Input value={formData.nama_ibu} onChange={(e) => setFormData({...formData, nama_ibu: e.target.value})} />
                </div>
                <div>
                  <Label>Pekerjaan Ibu</Label>
                  <Input value={formData.pekerjaan_ibu} onChange={(e) => setFormData({...formData, pekerjaan_ibu: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Status</Label>
                  <Select value={formData.status} onValueChange={(v) => setFormData({...formData, status: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="Diterima">Diterima</SelectItem>
                      <SelectItem value="Ditolak">Ditolak</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Tanggal Daftar *</Label>
                  <Input type="date" value={formData.tanggal_daftar} onChange={(e) => setFormData({...formData, tanggal_daftar: e.target.value})} required />
                </div>
              </div>
              <div>
                <Label>Catatan</Label>
                <Input value={formData.catatan} onChange={(e) => setFormData({...formData, catatan: e.target.value})} placeholder="Catatan tambahan (opsional)" />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>Batal</Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isProcessing}>
                  {editingId ? 'Simpan' : 'Tambah'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus Pendaftaran?</AlertDialogTitle>
              <AlertDialogDescription>
                Anda yakin ingin menghapus data pendaftaran "{selectedReg?.nama_lengkap}"?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction onClick={() => handleDeleteRegistration(selectedReg?.id)} className="bg-red-600 hover:bg-red-700" disabled={isProcessing}>
                Hapus
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <LoadingOverlay {...loadingState} />
        
        {showQRCode && <PPDBQRCode onClose={() => setShowQRCode(false)} />}

        <AlertDialog open={transferDialogOpen} onOpenChange={setTransferDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Pindahkan ke Data Siswa?</AlertDialogTitle>
              <AlertDialogDescription>
                Data <strong>{transferReg?.nama_lengkap}</strong> akan dipindahkan ke halaman Data Siswa. Pilih kelas tujuan terlebih dahulu.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="py-2">
              <Label className="mb-1 block">{classWord} Tujuan *</Label>
              <Select value={transferClassId} onValueChange={setTransferClassId}>
                <SelectTrigger><SelectValue placeholder={`Pilih ${classWord.toLowerCase()}`} /></SelectTrigger>
                <SelectContent>
                  {classes.map(cls => (
                    <SelectItem key={cls.id} value={cls.id}>
                      {cls.nama_kelas}{cls.tingkat ? ` (${cls.tingkat})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isTransferring}>Batal</AlertDialogCancel>
              <AlertDialogAction
                onClick={doTransfer}
                className="bg-green-600 hover:bg-green-700"
                disabled={isTransferring || !transferClassId}
              >
                {isTransferring ? 'Memindahkan...' : 'Ya, Pindahkan'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}