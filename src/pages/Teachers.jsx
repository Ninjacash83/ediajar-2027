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
import { Plus, Printer, Download, Upload, Camera, Image as ImageIcon, Filter, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Switch } from '@/components/ui/switch';
import UploadSizeHint from '@/components/ui/UploadSizeHint';
import * as XLSX from 'xlsx';
import { getDirectImageUrl } from '@/lib/utils';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const initialFormState = {
  nama: '',
  nip: '',
  nik: '',
  nuptk: '',
  jenis_kelamin: '',
  tempat_lahir: '',
  tanggal_lahir: '',
  status_kepegawaian: '',
  golongan: '',
  jabatan: '',
  tugas_tambahan: 'Tidak Ada',
  email: '',
  nomor_hp: '',
  status_aktif: true,
  foto_url: ''
};

export default function Teachers() {
  const { canCreate, canEdit, canDelete } = usePageLock('teachers');
  const { isPKBM, teacherWord } = useSchoolTerminology();
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  
  const queryClient = useQueryClient();
  const [uploadingPhotoId, setUploadingPhotoId] = useState(null);
  const [filterAktif, setFilterAktif] = useState('semua'); // 'semua' | 'aktif' | 'tidak_aktif'
  const [importing, setImporting] = useState(false);

  const handlePhotoUpload = async (e, teacherId) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('File harus berupa gambar'); return; }
    setUploadingPhotoId(teacherId);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await base44.entities.Teacher.update(teacherId, { foto_url: file_url });
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      toast.success('Foto berhasil diupload');
    } catch {
      toast.error('Gagal upload foto');
    } finally {
      setUploadingPhotoId(null);
      e.target.value = '';
    }
  };

  const { data: teachers = [], isLoading } = useQuery({
    queryKey: ['teachers'],
    queryFn: async () => {
      const data = await base44.entities.Teacher.list();
      return data.sort((a, b) => a.nama.localeCompare(b.nama));
    }
  });

  const filteredTeachers = teachers.filter(t => {
    if (filterAktif === 'aktif') return t.status_aktif !== false;
    if (filterAktif === 'tidak_aktif') return t.status_aktif === false;
    return true;
  });

  const { data: jobPositions = [] } = useQuery({
    queryKey: ['JobPosition'],
    queryFn: () => base44.entities.JobPosition.list('urutan', 100),
  });

  const { data: additionalDuties = [] } = useQuery({
    queryKey: ['AdditionalDuty'],
    queryFn: () => base44.entities.AdditionalDuty.list('urutan', 100),
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    }
  });

  const handleCreateOrUpdate = async (data, isEdit, id) => {
    try {
      if (isEdit) {
        await updateWithProgress(id, data, (id, data) => base44.entities.Teacher.update(id, data), {
          title: `Memperbarui Data ${teacherWord}`,
          successMessage: `Data ${teacherWord.toLowerCase()} berhasil diperbarui`,
          onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['teachers'] }); handleClose(); }
        });
      } else {
        await createWithProgress(data, (data) => base44.entities.Teacher.create(data), {
          title: `Menambah Data ${teacherWord}`,
          successMessage: `Data ${teacherWord.toLowerCase()} berhasil ditambahkan`,
          onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['teachers'] }); handleClose(); }
        });
      }
    } catch (error) {}
  };

  const handleDeleteTeacher = async (id) => {
    setDeleteDialogOpen(false);
    try {
      await deleteWithProgress(id, (id) => base44.entities.Teacher.delete(id), {
        title: `Menghapus Data ${teacherWord}`,
        successMessage: `Data ${teacherWord.toLowerCase()} berhasil dihapus`,
        errorMessage: 'Gagal menghapus data. Data ini mungkin masih digunakan di tempat lain.',
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teachers'] })
      });
    } catch (error) {
      console.error('Error deleting teacher:', error);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
  };

  const handleEdit = (teacher) => {
    setFormData(teacher);
    setEditingId(teacher.id);
    setIsOpen(true);
  };

  const handleDelete = (teacher) => {
    setSelectedTeacher(teacher);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleCreateOrUpdate(formData, !!editingId, editingId);
  };

  const downloadTemplate = () => {
    const headers = [['nama','nip','nik','nuptk','jenis_kelamin','tempat_lahir','tanggal_lahir','status_kepegawaian','golongan','jabatan','tugas_tambahan','email','nomor_hp']];
    const example = [['Contoh: Budi Santoso','199001012015011001','3201010101900001','1234567890123456','Laki-laki','Jakarta','1990-01-01','PNS','III/a','Guru','Wali Kelas','budi@email.com','08123456789']];
    const ws = XLSX.utils.aoa_to_sheet([...headers, ...example]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template Guru');
    XLSX.writeFile(wb, 'template_data_guru.xlsx');
    toast.success('Template berhasil diunduh');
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
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });
        if (rows.length < 2) { toast.error('File kosong atau tidak valid'); return; }
        const [headerRow, ...dataRows] = rows;
        const keys = headerRow.map(h => String(h).trim());
        const requiredKeys = ['nama', 'jenis_kelamin', 'jabatan'];
        const missingKeys = requiredKeys.filter(k => !keys.includes(k));
        if (missingKeys.length > 0) { toast.error(`Kolom wajib tidak ditemukan: ${missingKeys.join(', ')}. Gunakan template yang tersedia.`); return; }
        let successCount = 0;
        let errorCount = 0;
        for (const row of dataRows) {
          if (!row.length || !row[keys.indexOf('nama')]) continue;
          const data = {};
          keys.forEach((key, i) => { if (row[i] !== undefined && row[i] !== '') data[key] = String(row[i]).trim(); });
          if (!data.nama || !data.jenis_kelamin || !data.jabatan) { errorCount++; continue; }
          if (!data.tugas_tambahan) data.tugas_tambahan = 'Tidak Ada';
          try { await base44.entities.Teacher.create(data); successCount++; } catch { errorCount++; }
        }
        await queryClient.invalidateQueries({ queryKey: ['teachers'] });
        if (successCount > 0) toast.success(`${successCount} data guru berhasil diimpor${errorCount > 0 ? `, ${errorCount} gagal` : ''}`);
        else toast.error('Tidak ada data yang berhasil diimpor');
      } finally {
        setImporting(false);
        e.target.value = '';
      }
    };
    reader.readAsBinaryString(file);
  };

  const printToPDF = () => {
    const headers = ['Nama', 'NIP', 'NIK', 'NUPTK', 'L/P', 'Tempat Lahir', 'Tgl Lahir', 'Status', 'Jabatan', 'Tugas Tambahan', 'Email', 'No HP'];
    const rows = teachers.map(t => [
      t.nama, t.nip || '-', t.nik || '-', t.nuptk || '-', t.jenis_kelamin, t.tempat_lahir || '-', 
      t.tanggal_lahir ? format(new Date(t.tanggal_lahir), 'dd/MM/yyyy') : '-', 
      t.status_kepegawaian || '-', t.jabatan, t.tugas_tambahan || '-', t.email || '-', t.nomor_hp || '-'
    ]);
    exportTableToPDF(`Data ${teacherWord}`, headers, rows, '', '', schoolProfile);
  };

  const columns = [
    { header: 'Foto', render: (row) => (
      <div className="flex items-center gap-2">
        <div className="w-9 h-9 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 flex items-center justify-center border">
          <img 
            src={getDirectImageUrl(row.foto_url)} 
            alt={row.nama} 
            className="w-full h-full object-cover" 
            onError={(e) => { e.target.style.display = 'none'; e.target.nextElementSibling.style.display = 'flex'; }}
            style={{ display: row.foto_url ? 'block' : 'none' }}
          />
          <div className="flex items-center justify-center w-full h-full" style={{ display: row.foto_url ? 'none' : 'flex' }}>
            <ImageIcon className="w-4 h-4 text-gray-400" />
          </div>
        </div>
        {canEdit && (
          <label className="cursor-pointer">
            <input type="file" accept="image/*" className="hidden" disabled={uploadingPhotoId === row.id} onChange={(e) => handlePhotoUpload(e, row.id)} />
            <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded border border-gray-300 hover:bg-gray-50 transition-colors ${uploadingPhotoId === row.id ? 'opacity-50' : ''}`}>
              <Camera className="w-3 h-3" />
              {uploadingPhotoId === row.id ? '...' : 'Upload'}
            </span>
          </label>
        )}
      </div>
    )},
    { header: 'Nama', accessor: 'nama' },
    { header: 'NIP', accessor: 'nip' },
    { header: 'L/P', render: (row) => (
      <Badge variant="outline" className={row.jenis_kelamin === 'Laki-laki' ? 'bg-blue-50 text-blue-700' : 'bg-pink-50 text-pink-700'}>
        {row.jenis_kelamin === 'Laki-laki' ? 'L' : 'P'}
      </Badge>
    )},
    { header: 'Jabatan', accessor: 'jabatan' },
    { header: 'Status', render: (row) => (
      <Badge variant="secondary">{row.status_kepegawaian}</Badge>
    )},
    { header: 'Nomor HP', accessor: 'nomor_hp' },
    { header: 'Status', render: (row) => (
      <Badge className={row.status_aktif === false ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}>
        {row.status_aktif === false ? 'Tidak Aktif' : 'Aktif'}
      </Badge>
    )}
  ];

  return (
    <div>
      <PageHeader 
        title={`Data ${teacherWord}`}
        description={`Total ${filteredTeachers.length} ${teacherWord.toLowerCase()}${filterAktif !== 'semua' ? ` (${filterAktif === 'aktif' ? 'Aktif' : 'Tidak Aktif'})` : ''}`}
        actions={
          <>
            <Button variant="outline" onClick={printToPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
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
                      <><Upload className="w-4 h-4 mr-2" />Import Excel</>
                    )}
                  </span>
                </Button>
                <input type="file" accept=".xlsx,.xls" className="hidden" onChange={handleImportExcel} disabled={importing} />
              </label>
            )}
            {canCreate && (
              <Button variant="outline" asChild>
                <Link to="/JobPositionSettings">
                  <Settings className="w-4 h-4 mr-2" />
                  Kelola Jabatan
                </Link>
              </Button>
            )}
            {canCreate && (
              <Button onClick={() => setIsOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
                <Plus className="w-4 h-4 mr-2" />
                {`Tambah ${teacherWord}`}
              </Button>
            )}
          </>
        }
      />

      <UploadSizeHint guide="teacher_photo" className="mb-3" />

      {/* Filter Status */}
      <div className="flex items-center gap-2 mb-4">
        <Filter className="w-4 h-4 text-gray-500" />
        <span className="text-sm text-gray-600">Filter:</span>
        {['semua', 'aktif', 'tidak_aktif'].map(f => (
          <button
            key={f}
            onClick={() => setFilterAktif(f)}
            className={`text-sm px-3 py-1 rounded-full border transition-colors ${filterAktif === f ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'}`}
          >
            {f === 'semua' ? 'Semua' : f === 'aktif' ? 'Aktif' : 'Tidak Aktif'}
          </button>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={filteredTeachers}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        emptyMessage={`Belum ada data ${teacherWord.toLowerCase()}`}
      />

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? `Edit Data ${teacherWord}` : `Tambah ${teacherWord} Baru`}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label>Nama Lengkap *</Label>
                <Input
                  value={formData.nama}
                  onChange={(e) => setFormData({...formData, nama: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>NIP</Label>
                <Input
                  value={formData.nip}
                  onChange={(e) => setFormData({...formData, nip: e.target.value})}
                />
              </div>
              <div>
                <Label>NIK</Label>
                <Input
                  value={formData.nik}
                  onChange={(e) => setFormData({...formData, nik: e.target.value})}
                />
              </div>
              <div>
                <Label>NUPTK</Label>
                <Input
                  value={formData.nuptk}
                  onChange={(e) => setFormData({...formData, nuptk: e.target.value})}
                />
              </div>
              <div>
                <Label>Jenis Kelamin *</Label>
                <Select value={formData.jenis_kelamin} onValueChange={(v) => setFormData({...formData, jenis_kelamin: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Laki-laki">Laki-laki</SelectItem>
                    <SelectItem value="Perempuan">Perempuan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tempat Lahir</Label>
                <Input
                  value={formData.tempat_lahir}
                  onChange={(e) => setFormData({...formData, tempat_lahir: e.target.value})}
                />
              </div>
              <div>
                <Label>Tanggal Lahir</Label>
                <Input
                  type="date"
                  value={formData.tanggal_lahir}
                  onChange={(e) => setFormData({...formData, tanggal_lahir: e.target.value})}
                />
              </div>
              <div>
                <Label>Status Kepegawaian</Label>
                <Select value={formData.status_kepegawaian} onValueChange={(v) => setFormData({...formData, status_kepegawaian: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PNS">PNS</SelectItem>
                    <SelectItem value="PPPK">PPPK</SelectItem>
                    <SelectItem value="GTY/PTY">GTY/PTY</SelectItem>
                    <SelectItem value="GTT/PTT">GTT/PTT</SelectItem>
                    <SelectItem value="Honorer">Honorer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Pangkat / Golongan</Label>
                <Input
                  value={formData.golongan || ''}
                  onChange={(e) => setFormData({...formData, golongan: e.target.value})}
                  placeholder="mis. III/a, IV/b..."
                />
              </div>
              <div>
                <Label>Jabatan *</Label>
                <Select value={formData.jabatan} onValueChange={(v) => setFormData({...formData, jabatan: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih" /></SelectTrigger>
                  <SelectContent>
                    {jobPositions.filter(j => j.aktif !== false).sort((a,b) => (a.urutan||0)-(b.urutan||0)).map(j => (
                      <SelectItem key={j.id} value={j.nama}>{j.nama}</SelectItem>
                    ))}
                    {jobPositions.length === 0 && (
                      <>
                        <SelectItem value={isPKBM ? 'Kepala PKBM' : 'Kepala Sekolah'}>{isPKBM ? 'Kepala PKBM' : 'Kepala Sekolah'}</SelectItem>
                        <SelectItem value={teacherWord}>{teacherWord}</SelectItem>
                        <SelectItem value="Tenaga Kependidikan">Tenaga Kependidikan</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tugas Tambahan</Label>
                <Select value={formData.tugas_tambahan} onValueChange={(v) => setFormData({...formData, tugas_tambahan: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {additionalDuties.filter(d => d.aktif !== false).sort((a,b) => (a.urutan||0)-(b.urutan||0)).map(d => (
                      <SelectItem key={d.id} value={d.nama}>{d.nama}</SelectItem>
                    ))}
                    {additionalDuties.length === 0 && (
                      <SelectItem value="Tidak Ada">Tidak Ada</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Email</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
              <div>
                <Label>Nomor HP</Label>
                <Input
                  value={formData.nomor_hp}
                  onChange={(e) => setFormData({...formData, nomor_hp: e.target.value})}
                />
              </div>
              <div className="md:col-span-2">
                <Label>URL Foto</Label>
                <div className="flex gap-2 items-start">
                  <Input
                    value={formData.foto_url || ''}
                    onChange={(e) => setFormData({...formData, foto_url: e.target.value})}
                    placeholder="https://drive.google.com/..."
                    className="flex-1"
                  />
                  {formData.foto_url && (
                    <div className="w-12 h-12 rounded border overflow-hidden flex-shrink-0 bg-gray-50">
                      <img src={getDirectImageUrl(formData.foto_url)} alt="Preview" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-1">Tempel link Google Drive atau URL foto lainnya</p>
              </div>
              <div className="md:col-span-2 flex items-center gap-3 pt-1">
                <Switch
                  checked={formData.status_aktif !== false}
                  onCheckedChange={(checked) => setFormData({...formData, status_aktif: checked})}
                />
                <Label className="cursor-pointer">
                  Status: <span className={formData.status_aktif !== false ? 'text-green-600 font-semibold' : 'text-red-500 font-semibold'}>
                    {formData.status_aktif !== false ? 'Aktif' : 'Tidak Aktif'}
                  </span>
                </Label>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>Batal</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={isProcessing}>
                {editingId ? 'Simpan Perubahan' : 'Tambah Guru'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Data Guru?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda yakin ingin menghapus data guru "{selectedTeacher?.nama}"? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDeleteTeacher(selectedTeacher?.id)}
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