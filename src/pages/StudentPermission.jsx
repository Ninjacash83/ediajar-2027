import React, { useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { Plus, FileText, Upload, Check, X, Clock, QrCode, ExternalLink, Copy, Download, Printer } from 'lucide-react';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import UploadSizeHint from '@/components/ui/UploadSizeHint';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import QRCode from 'qrcode.react';
import { createPageUrl } from '../utils';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import usePKBMClassFilter from '@/hooks/usePKBMClassFilter';
import PKBMFilters from '@/components/pkbm/PKBMFilters';

export default function StudentPermission() {
  const { canCreate, canEdit, canDelete } = usePageLock('student_permission');
  const { studentWord, classWord } = useSchoolTerminology();
  const { filterWilayah, setFilterWilayah, filterPaket, setFilterPaket, filterClasses } = usePKBMClassFilter();
  const { teacherRecord, teacherIdentity, isAdminBackdoor } = useTeacherIdentity();
  const queryClient = useQueryClient();
  const qrCodeRef = useRef();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterKelas, setFilterKelas] = useState('all');
  const [filterKelasForm, setFilterKelasForm] = useState('all');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [showQRDialog, setShowQRDialog] = useState(false);

  const publicUrl = `${window.location.origin}${createPageUrl('PublicStudentPermission')}`;

  const [formData, setFormData] = useState({
    siswa_id: '',
    tanggal_mulai: '',
    tanggal_selesai: '',
    jenis_izin: 'Izin',
    alasan: '',
    surat_izin_url: '',
    status: 'Pending',
    catatan: '',
    disetujui_oleh: ''
  });

  const { data: permissions = [], isLoading } = useQuery({
    queryKey: ['studentPermissions'],
    queryFn: () => base44.entities.StudentPermission.list('-tanggal_mulai')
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
    },
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.StudentPermission.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentPermissions'] });
      toast.success('Perizinan berhasil ditambahkan');
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.StudentPermission.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentPermissions'] });
      toast.success('Perizinan berhasil diperbarui');
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.StudentPermission.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentPermissions'] });
      toast.success('Perizinan berhasil dihapus');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      updateMutation.mutate({ id: editingId, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (permission) => {
    setFormData(permission);
    setEditingId(permission.id);
    setShowForm(true);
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

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingFile(true);
    try {
      const result = await base44.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, surat_izin_url: result.file_url });
      toast.success('File berhasil diupload');
    } catch (error) {
      toast.error('Gagal upload file');
    } finally {
      setUploadingFile(false);
    }
  };

  // Dapatkan nama guru yang login
  const getApproverName = () => {
    if (teacherRecord?.nama) return teacherRecord.nama;
    if (teacherIdentity?.name) return teacherIdentity.name;
    return 'Admin';
  };

  // Buat record kehadiran untuk setiap tanggal dalam rentang izin
  const createAttendanceRecords = async (permission) => {
    const student = students.find(s => s.id === permission.siswa_id);
    if (!student?.kelas_id) return;

    const statusKehadiran = permission.jenis_izin === 'Sakit' ? 'Sakit' : 'Izin';

    // Iterasi setiap tanggal dari tanggal_mulai ke tanggal_selesai
    const startDate = new Date(permission.tanggal_mulai);
    const endDate = new Date(permission.tanggal_selesai);

    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const tanggal = d.toISOString().split('T')[0];

      // Cek apakah sudah ada record untuk tanggal ini
      const existing = await base44.entities.StudentAttendance.filter({
        siswa_id: permission.siswa_id,
        tanggal,
        kelas_id: student.kelas_id
      });

      if (existing.length === 0) {
        await base44.entities.StudentAttendance.create({
          siswa_id: permission.siswa_id,
          kelas_id: student.kelas_id,
          tanggal,
          status: statusKehadiran
        });
      } else {
        // Update record yang ada
        await base44.entities.StudentAttendance.update(existing[0].id, {
          status: statusKehadiran
        });
      }
    }

    queryClient.invalidateQueries({ queryKey: ['studentAttendance'] });
  };

  const handleApprove = async (id) => {
    const permission = permissions.find(p => p.id === id);
    const approverName = getApproverName();

    updateMutation.mutate({
      id,
      data: { status: 'Disetujui', disetujui_oleh: approverName }
    });

    if (permission) {
      await createAttendanceRecords(permission);
      toast.success(`Kehadiran ${studentWord.toLowerCase()} otomatis diperbarui`);
    }
  };

  const handleReject = (id) => {
    const approverName = getApproverName();
    updateMutation.mutate({
      id,
      data: { status: 'Ditolak', disetujui_oleh: approverName }
    });
  };

  const resetForm = () => {
    setFormData({
      siswa_id: '',
      tanggal_mulai: '',
      tanggal_selesai: '',
      jenis_izin: 'Izin',
      alasan: '',
      surat_izin_url: '',
      status: 'Pending',
      catatan: '',
      disetujui_oleh: ''
    });
    setEditingId(null);
    setShowForm(false);
    setFilterKelasForm('all');
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    toast.success('Link berhasil disalin!');
  };

  const handleOpenPublic = () => {
    window.open(publicUrl, '_blank');
  };

  const handleDownloadQR = () => {
    const canvas = qrCodeRef.current.querySelector('canvas');
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = 'QR_Perizinan_Siswa.png';
      link.href = url;
      link.click();
      toast.success('QR Code berhasil didownload');
    }
  };

  const handlePrintPDF = () => {
    const headers = ['No', 'Nama', 'NIS', classWord, 'Jenis', 'Periode', 'Alasan', 'Status', 'Disetujui Oleh'];
    const rows = filteredPermissions.map((permission, index) => {
      const student = students.find(s => s.id === permission.siswa_id);
      const kelas = classes.find(c => c.id === student?.kelas_id);

      return [
        index + 1,
        student?.nama || '-',
        student?.nis || '-',
        kelas?.nama_kelas || '-',
        permission.jenis_izin,
        `${permission.tanggal_mulai} s/d ${permission.tanggal_selesai}`,
        permission.alasan,
        permission.status,
        permission.disetujui_oleh || '-'
      ];
    });
    const filterText = filterStatus === 'all' ? 'Semua Status' : 
                       filterStatus === 'Pending' ? 'Status: Pending' :
                       filterStatus === 'Disetujui' ? 'Status: Disetujui' : 'Status: Ditolak';
    exportTableToPDF(`Laporan Perizinan ${studentWord}`, headers, rows, filterText, '', schoolProfile);
  };

  const pkbmFilterActive = filterPaket !== '' || filterWilayah !== 'all';
  const pkbmClassIds = new Set(filterClasses(classes).map(c => c.id));
  const pkbmAllowedStudentIds = pkbmFilterActive ? new Set(students.filter(s => pkbmClassIds.has(s.kelas_id)).map(s => s.id)) : null;

  const kelasStudentIds = filterKelas !== 'all' ? new Set(students.filter(s => s.kelas_id === filterKelas).map(s => s.id)) : null;
  const activeStudentIds = new Set(students.filter(s => !s.tanggal_keluar && !s.alasan_keluar).map(s => s.id));

  const filteredPermissions = permissions.filter(p => {
    if (!activeStudentIds.has(p.siswa_id)) return false;
    if (filterStatus !== 'all' && p.status !== filterStatus) return false;
    if (kelasStudentIds && !kelasStudentIds.has(p.siswa_id)) return false;
    if (pkbmAllowedStudentIds && !pkbmAllowedStudentIds.has(p.siswa_id)) return false;
    return true;
  });

  const pendingCount = permissions.filter(p => p.status === 'Pending').length;
  const approvedCount = permissions.filter(p => p.status === 'Disetujui').length;
  const rejectedCount = permissions.filter(p => p.status === 'Ditolak').length;

  const columns = [
    {
      key: 'siswa_id',
      label: `Nama ${studentWord}`,
      render: (row) => {
        const student = students.find(s => s.id === row.siswa_id);
        const kelas = classes.find(c => c.id === student?.kelas_id);
        return (
          <div>
            <div className="font-semibold">{student?.nama || '-'}</div>
            <div className="text-xs text-gray-500">{student?.nis} - {kelas?.nama_kelas}</div>
          </div>
        );
      }
    },
    {
      key: 'tanggal_mulai',
      label: 'Periode',
      render: (row) => (
        <div className="text-sm">
          {row.tanggal_mulai} s/d {row.tanggal_selesai}
        </div>
      )
    },
    {
      key: 'jenis_izin',
      label: 'Jenis',
      render: (row) => (
        <span className={`px-2 py-1 rounded text-xs font-medium ${
          row.jenis_izin === 'Sakit' ? 'bg-red-100 text-red-700' :
          row.jenis_izin === 'Izin' ? 'bg-blue-100 text-blue-700' :
          'bg-purple-100 text-purple-700'
        }`}>
          {row.jenis_izin}
        </span>
      )
    },
    { key: 'alasan', label: 'Alasan' },
    {
      key: 'surat_izin_url',
      label: 'Surat',
      render: (row) => row.surat_izin_url ? (
        <a href={row.surat_izin_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm">
          <FileText className="w-4 h-4 inline mr-1" />
          Lihat
        </a>
      ) : '-'
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
          row.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
          row.status === 'Disetujui' ? 'bg-green-100 text-green-700' :
          'bg-red-100 text-red-700'
        }`}>
          {row.status}
        </span>
      )
    },
    {
      key: 'actions',
      label: 'Aksi',
      render: (row) => canEdit && row.status === 'Pending' ? (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
            onClick={() => handleApprove(row.id)}
          >
            <Check className="w-3 h-3 mr-1" />
            Setujui
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="bg-red-50 hover:bg-red-100 text-red-700 border-red-200"
            onClick={() => handleReject(row.id)}
          >
            <X className="w-3 h-3 mr-1" />
            Tolak
          </Button>
        </div>
      ) : row.disetujui_oleh ? (
        <span className="text-xs text-gray-500">
          oleh {row.disetujui_oleh}
        </span>
      ) : null
    }
  ];

  return (
    <div>
      <PageHeader
        title={`Perizinan ${studentWord}`}
        description={`Kelola permohonan izin ${studentWord.toLowerCase()}`}
        actions={
          <div className="flex gap-3">
            <Button 
              onClick={handlePrintPDF} 
              variant="outline"
              className="flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Cetak PDF
            </Button>
            <Button 
              onClick={() => setShowQRDialog(true)} 
              variant="outline"
              className="flex items-center gap-2"
            >
              <QrCode className="w-4 h-4" />
              QR Code Portal Publik
            </Button>
            {canCreate && (
              <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Perizinan
              </Button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="w-4 h-4 text-yellow-600" />
              Menunggu Persetujuan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Check className="w-4 h-4 text-green-600" />
              Disetujui
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">{approvedCount}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <X className="w-4 h-4 text-red-600" />
              Ditolak
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-600">{rejectedCount}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Filter</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 flex-wrap items-end">
            <PKBMFilters
              filterWilayah={filterWilayah} setFilterWilayah={setFilterWilayah}
              filterPaket={filterPaket} setFilterPaket={setFilterPaket}
            />
            <div className="flex-1">
              <Label>{classWord}</Label>
              <Select value={filterKelas} onValueChange={setFilterKelas}>
                <SelectTrigger>
                  <SelectValue placeholder={`Semua ${classWord}`} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua {classWord}</SelectItem>
                  {filterClasses(classes).map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Label>Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Status</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Disetujui">Disetujui</SelectItem>
                  <SelectItem value="Ditolak">Ditolak</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <DataTable
        columns={columns}
        data={filteredPermissions}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
      />

      <Dialog open={showForm} onOpenChange={(open) => !open && resetForm()}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Perizinan' : 'Tambah Perizinan Baru'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Filter {classWord}</Label>
                <Select value={filterKelasForm} onValueChange={setFilterKelasForm}>
                  <SelectTrigger>
                    <SelectValue placeholder={`Semua ${classWord}`} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua {classWord}</SelectItem>
                    {filterClasses(classes).map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{studentWord} *</Label>
                <Select 
                  value={formData.siswa_id} 
                  onValueChange={(val) => setFormData({...formData, siswa_id: val})}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder={`Pilih ${studentWord.toLowerCase()}`} />
                  </SelectTrigger>
                  <SelectContent>
                    {students.filter(s => !s.tanggal_keluar && !s.alasan_keluar && (filterKelasForm === 'all' || s.kelas_id === filterKelasForm)).map(student => {
                      const kelas = classes.find(c => c.id === student.kelas_id);
                      return (
                        <SelectItem key={student.id} value={student.id}>
                          {student.nama} ({student.nis}) - {kelas?.nama_kelas}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tanggal Mulai *</Label>
                <Input
                  type="date"
                  value={formData.tanggal_mulai}
                  onChange={(e) => setFormData({...formData, tanggal_mulai: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>Tanggal Selesai *</Label>
                <Input
                  type="date"
                  value={formData.tanggal_selesai}
                  onChange={(e) => setFormData({...formData, tanggal_selesai: e.target.value})}
                  required
                />
              </div>
            </div>

            <div>
              <Label>Jenis Izin *</Label>
              <Select 
                value={formData.jenis_izin} 
                onValueChange={(val) => setFormData({...formData, jenis_izin: val})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Sakit">Sakit</SelectItem>
                  <SelectItem value="Izin">Izin</SelectItem>
                  <SelectItem value="Keperluan Keluarga">Keperluan Keluarga</SelectItem>
                  <SelectItem value="Lainnya">Lainnya</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Alasan *</Label>
              <Textarea
                value={formData.alasan}
                onChange={(e) => setFormData({...formData, alasan: e.target.value})}
                placeholder="Jelaskan alasan izin..."
                rows={3}
                required
              />
            </div>

            <div>
              <Label>Upload Surat Izin (Opsional)</Label>
              <div className="flex items-center gap-3">
                <Input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileUpload}
                  disabled={uploadingFile}
                />
                {uploadingFile && <span className="text-sm text-gray-500">Uploading...</span>}
              </div>
              <UploadSizeHint guide="permission_file" className="mt-1" />
              {formData.surat_izin_url && (
                <a 
                  href={formData.surat_izin_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline mt-2 inline-block"
                >
                  Lihat file yang diupload
                </a>
              )}
            </div>

            {canEdit && (
              <>
                <div>
                  <Label>Status</Label>
                  <Select 
                    value={formData.status} 
                    onValueChange={(val) => setFormData({...formData, status: val})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="Disetujui">Disetujui</SelectItem>
                      <SelectItem value="Ditolak">Ditolak</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Catatan</Label>
                  <Textarea
                    value={formData.catatan}
                    onChange={(e) => setFormData({...formData, catatan: e.target.value})}
                    placeholder="Catatan dari admin/guru..."
                    rows={2}
                  />
                </div>

                <div>
                  <Label>Disetujui Oleh</Label>
                  <Input
                    value={formData.disetujui_oleh || getApproverName()}
                    readOnly
                    className="bg-gray-50 text-gray-600 cursor-not-allowed"
                    placeholder="Nama yang menyetujui"
                  />
                  <p className="text-xs text-gray-400 mt-1">Otomatis terisi dari akun yang login</p>
                </div>
              </>
            )}

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={resetForm}>
                Batal
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {editingId ? 'Update' : 'Simpan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={confirmDelete}
        title="Hapus Perizinan"
        description="Apakah Anda yakin ingin menghapus data perizinan ini?"
      />

      {/* QR Code Dialog */}
      <Dialog open={showQRDialog} onOpenChange={setShowQRDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>QR Code Portal Perizinan Publik</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div className="flex justify-center p-6 bg-white rounded-lg border-2 border-gray-200">
              <div ref={qrCodeRef}>
                <QRCode value={publicUrl} size={200} level="H" />
              </div>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-2 font-medium">Link Portal Publik:</p>
              <div className="flex items-center gap-2">
                <Input 
                  value={publicUrl} 
                  readOnly 
                  className="text-xs"
                />
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={handleCopyLink}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <Button
                onClick={handleDownloadQR}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                <Download className="w-4 h-4 mr-2" />
                Download QR Code
              </Button>
              <Button
                onClick={handleOpenPublic}
                variant="outline"
                className="w-full"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Buka Halaman Publik
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}