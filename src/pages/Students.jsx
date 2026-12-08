import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Printer, Download, Upload, Camera, Image as ImageIcon } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import UploadSizeHint from '@/components/ui/UploadSizeHint';
import useJurusan from '@/hooks/useJurusan';
import { getDirectImageUrl } from '@/lib/utils';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import * as XLSX from 'xlsx';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import PaketFilter from '@/components/pkbm/PaketFilter';
import RegionFilter from '@/components/pkbm/RegionFilter';

const initialFormState = {
  nama: '',
  nis: '',
  nisn: '',
  jenis_kelamin: '',
  tempat_lahir: '',
  tanggal_lahir: '',
  alamat: '',
  kecamatan: '',
  kabupaten: '',
  provinsi: '',
  kelas_id: ''
};

export default function Students() {
  const { canCreate, canEdit, canDelete } = usePageLock('students');
  const { jurusanEnabled } = useJurusan();
  const { isPKBM, studentWord, classWord } = useSchoolTerminology();
  const [paketFilter, setPaketFilter] = useState('');
  const [regionFilter, setRegionFilter] = useState('all');
  const { 
    loadingState, 
    isProcessing, 
    createWithProgress, 
    updateWithProgress, 
    deleteWithProgress,
    bulkCreateWithProgress
  } = useCRUDWithProgress();
  
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [filterKelas, setFilterKelas] = useState('all');
  const [filterJurusan, setFilterJurusan] = useState('all');
  const [importing, setImporting] = useState(false);
  const [uploadingPhotoId, setUploadingPhotoId] = useState(null);
  
  const queryClient = useQueryClient();

  const { data: students = [], isLoading } = useQuery({
    queryKey: ['students'],
    queryFn: async () => {
      const data = await base44.entities.Student.list();
      return data.sort((a, b) => a.nama.localeCompare(b.nama));
    }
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

  const handleCreateOrUpdate = async (data, isEdit, id) => {
    try {
      if (isEdit) {
        await updateWithProgress(
          id,
          data,
          (id, data) => base44.entities.Student.update(id, data),
          {
            title: `Memperbarui Data ${studentWord}`,
            successMessage: `Data ${studentWord.toLowerCase()} berhasil diperbarui`,
            errorMessage: `Gagal memperbarui data ${studentWord.toLowerCase()}`,
            onSuccess: () => {
              queryClient.invalidateQueries({ queryKey: ['students'] });
              handleClose();
            }
          }
        );
      } else {
        await createWithProgress(
          data,
          (data) => base44.entities.Student.create(data),
          {
            title: `Menambah Data ${studentWord}`,
            successMessage: `Data ${studentWord.toLowerCase()} berhasil ditambahkan`,
            errorMessage: `Gagal menambahkan data ${studentWord.toLowerCase()}`,
            onSuccess: () => {
              queryClient.invalidateQueries({ queryKey: ['students'] });
              handleClose();
            }
          }
        );
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleDeleteStudent = async (id) => {
    setDeleteDialogOpen(false);
    try {
      await deleteWithProgress(
        id,
        (id) => base44.entities.Student.delete(id),
        {
          title: `Menghapus Data ${studentWord}`,
          successMessage: `Data ${studentWord.toLowerCase()} berhasil dihapus`,
          errorMessage: `Gagal menghapus data ${studentWord.toLowerCase()}`,
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['students'] });
          }
        }
      );
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
    setIsStudentActive(true);
  };

  const handleEdit = (student) => {
    setFormData(student);
    setEditingId(student.id);
    setIsStudentActive(!(student.tanggal_keluar || student.alasan_keluar));
    setIsOpen(true);
  };

  const handleDelete = (student) => {
    setSelectedStudent(student);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Pastikan field keluar dikosongkan jika siswa aktif
    const dataToSave = isStudentActive
      ? { ...formData, tanggal_keluar: '', alasan_keluar: '' }
      : formData;
    handleCreateOrUpdate(dataToSave, !!editingId, editingId);
  };

  const handlePhotoUpload = async (e, studentId) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('File harus berupa gambar'); return; }
    setUploadingPhotoId(studentId);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await base44.entities.Student.update(studentId, { foto_url: file_url });
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Foto berhasil diupload');
    } catch (error) {
      toast.error('Gagal upload foto');
    } finally {
      setUploadingPhotoId(null);
      e.target.value = '';
    }
  };

  const getClassName = (classId) => {
    const cls = classes.find(c => c.id === classId);
    return cls?.nama_kelas || '-';
  };

  const getJurusan = (classId) => {
    const cls = classes.find(c => c.id === classId);
    return cls?.jurusan || '';
  };

  const uniqueJurusan = [...new Set(classes.map(c => c.jurusan).filter(Boolean))];

  const [isStudentActive, setIsStudentActive] = useState(true);
  const [filterStatus, setFilterStatus] = useState('aktif'); // 'aktif' | 'keluar' | 'semua'

  const filteredStudents = students.filter(s => {
    if (filterKelas !== 'all' && s.kelas_id !== filterKelas) return false;
    if (isPKBM && paketFilter) {
      const cls = classes.find(c => c.id === s.kelas_id);
      if (!cls || (cls.tingkat !== paketFilter && cls.paket !== paketFilter)) return false;
    }
    if (regionFilter !== 'all') {
      const cls = classes.find(c => c.id === s.kelas_id);
      if (!cls || cls.region_id !== regionFilter) return false;
    }
    if (jurusanEnabled && filterJurusan !== 'all') {
      const cls = classes.find(c => c.id === s.kelas_id);
      if (cls?.jurusan !== filterJurusan) return false;
    }
    const sudahKeluar = !!(s.tanggal_keluar || s.alasan_keluar);
    if (filterStatus === 'aktif' && sudahKeluar) return false;
    if (filterStatus === 'keluar' && !sudahKeluar) return false;
    return true;
  });

  const printToPDF = () => {
    const headers = ['Nama', 'NIS', 'NISN', 'L/P', 'Tempat Lahir', 'Tgl Lahir', 'Alamat', classWord];
    const rows = filteredStudents.map(s => [
      s.nama, s.nis || '-', s.nisn || '-', s.jenis_kelamin, s.tempat_lahir || '-', 
      s.tanggal_lahir ? format(new Date(s.tanggal_lahir), 'dd/MM/yyyy') : '-', 
      s.alamat || '-', getClassName(s.kelas_id)
    ]);
    
    exportTableToPDF(`Data ${studentWord}`, headers, rows, '', '', schoolProfile);
  };

  const exportToExcel = () => {
    const data = filteredStudents.map(s => ({
      'Nama': s.nama,
      'NIS': s.nis || '',
      'NISN': s.nisn || '',
      'Jenis Kelamin': s.jenis_kelamin,
      'Tempat Lahir': s.tempat_lahir || '',
      'Tanggal Lahir': s.tanggal_lahir || '',
      'Alamat': s.alamat || '',
      'Kecamatan': s.kecamatan || '',
      'Kabupaten': s.kabupaten || '',
      'Provinsi': s.provinsi || '',
      'Tahun Masuk': s.tahun_masuk || '',
      [`Nama ${classWord}`]: getClassName(s.kelas_id),
      'Status': (s.tanggal_keluar || s.alasan_keluar) ? 'Keluar' : 'Aktif',
    }));
    
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `Data ${studentWord}`);
    XLSX.writeFile(wb, `data_${studentWord.toLowerCase().replace(/\s+/g, '_')}_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
    toast.success('Data berhasil diekspor ke Excel');
  };

  const downloadTemplate = () => {
    // Sheet 1: Template isian
    const templateData = [{
      'Nama': 'Contoh Nama Siswa',
      'NIS': '12345',
      'NISN': '0012345678',
      'Jenis Kelamin': 'Laki-laki',
      'Tempat Lahir': 'Bondowoso',
      'Tanggal Lahir': '2010-01-15',
      'Alamat': 'Jl. Contoh No. 1',
      'Kecamatan': 'Bondowoso',
      'Kabupaten': 'Bondowoso',
      'Provinsi': 'Jawa Timur',
      'Tahun Masuk': '2023',
      [`Nama ${classWord}`]: 'VII A'
    }];
    
    // Sheet 2: Daftar kelas yang tersedia
    const kelasData = classes.map(c => ({
      [`Nama ${classWord}`]: c.nama_kelas,
      'Tingkat': c.tingkat || '',
      'Keterangan': `Gunakan Nama ${classWord} di kolom "Nama ${classWord}" pada sheet Template`
    }));

    const wb = XLSX.utils.book_new();
    const wsTemplate = XLSX.utils.json_to_sheet(templateData);
    const wsKelas = XLSX.utils.json_to_sheet(kelasData.length > 0 ? kelasData : [{ [`Nama ${classWord}`]: `(Belum ada ${classWord.toLowerCase()})`, 'Tingkat': '', 'Keterangan': `Tambahkan ${classWord.toLowerCase()} terlebih dahulu di menu Data ${classWord}` }]);
    
    XLSX.utils.book_append_sheet(wb, wsTemplate, `Template ${studentWord}`);
    XLSX.utils.book_append_sheet(wb, wsKelas, `Daftar ${classWord}`);
    XLSX.writeFile(wb, `template_import_${studentWord.toLowerCase().replace(/\s+/g, '_')}.xlsx`);
    toast.success(`Template berhasil diunduh. Lihat sheet "Daftar ${classWord}" untuk nama ${classWord.toLowerCase()} yang tersedia.`);
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImporting(true);
    
    try {
      const data = await file.arrayBuffer();
      const wb = XLSX.read(data, { type: 'array' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const jsonData = XLSX.utils.sheet_to_json(ws, { raw: false });
      
      if (jsonData.length === 0) {
        toast.error('File Excel kosong');
        setImporting(false);
        e.target.value = '';
        return;
      }

      // Ambil data siswa terkini untuk keperluan upsert
      const existingStudents = await base44.entities.Student.list();
      
      const toCreate = [];
      const toUpdate = [];
      const errors = [];
      
      for (let i = 0; i < jsonData.length; i++) {
        const row = jsonData[i];
        
        try {
          const nama = (row['Nama'] || row.nama || row['Nama Lengkap'] || '').toString().trim();
          const nis = (row['NIS'] || row.nis || '').toString().trim();
          const nisn = (row['NISN'] || row.nisn || '').toString().trim();
          const jenisKelamin = (row['Jenis Kelamin'] || row.jenis_kelamin || '').toString().trim();
          const tempatLahir = (row['Tempat Lahir'] || row.tempat_lahir || '').toString().trim();
          const tanggalLahir = (row['Tanggal Lahir'] || row.tanggal_lahir || '').toString().trim();
          const alamat = (row['Alamat'] || row.alamat || '').toString().trim();
          const kecamatan = (row['Kecamatan'] || row.kecamatan || '').toString().trim();
          const kabupaten = (row['Kabupaten'] || row.kabupaten || '').toString().trim();
          const provinsi = (row['Provinsi'] || row.provinsi || '').toString().trim();
          const kelasValue = (row[`Nama ${classWord}`] || row['Nama Kelas'] || row['Kelas'] || row.kelas_id || row.kelas || '').toString().trim();
          const tahunMasuk = (row['Tahun Masuk'] || row.tahun_masuk || '').toString().trim();
          
          // Lewati baris contoh
          if (!nama || nama === 'Contoh Nama Siswa') continue;
          
          // Validasi field wajib
          if (!nama) { errors.push(`Baris ${i + 2}: Nama kosong`); continue; }
          if (!nis) { errors.push(`Baris ${i + 2}: NIS kosong`); continue; }
          if (!jenisKelamin) { errors.push(`Baris ${i + 2}: Jenis Kelamin kosong`); continue; }
          if (!kelasValue) { errors.push(`Baris ${i + 2}: Nama ${classWord} kosong`); continue; }
          
          // Cari kelas_id berdasarkan nama kelas
          const foundClass = classes.find(c => 
            c.nama_kelas.toLowerCase() === kelasValue.toLowerCase()
          );
          if (!foundClass) {
            errors.push(`Baris ${i + 2}: ${classWord} "${kelasValue}" tidak ditemukan`);
            continue;
          }

          const studentData = {
            nama,
            nis,
            nisn,
            jenis_kelamin: jenisKelamin,
            tempat_lahir: tempatLahir,
            tanggal_lahir: tanggalLahir,
            alamat,
            kecamatan,
            kabupaten,
            provinsi,
            tahun_masuk: tahunMasuk,
            kelas_id: foundClass.id
          };
          
          // Cek apakah siswa sudah ada (berdasarkan NIS atau NISN)
          const existingByNis = existingStudents.find(s => s.nis && s.nis === nis);
          const existingByNisn = nisn ? existingStudents.find(s => s.nisn && s.nisn === nisn) : null;
          const existing = existingByNis || existingByNisn;

          if (existing) {
            toUpdate.push({ id: existing.id, data: studentData });
          } else {
            toCreate.push(studentData);
          }
        } catch (err) {
          errors.push(`Baris ${i + 2}: ${err.message}`);
        }
      }
      
      if (toCreate.length === 0 && toUpdate.length === 0) {
        toast.error('Tidak ada data valid untuk diimport');
        setImporting(false);
        e.target.value = '';
        return;
      }

      let createCount = 0;
      let updateCount = 0;
      let failCount = 0;

      // Proses create baru dalam batch
      if (toCreate.length > 0) {
        const BATCH_SIZE = 20;
        setImporting(true);
        for (let i = 0; i < toCreate.length; i += BATCH_SIZE) {
          const batch = toCreate.slice(i, i + BATCH_SIZE);
          const results = await Promise.all(
            batch.map(data => base44.entities.Student.create(data).then(() => true).catch(() => false))
          );
          createCount += results.filter(Boolean).length;
          failCount += results.filter(r => !r).length;
          toast.info(`Mengimpor ${studentWord.toLowerCase()} baru: ${Math.min(i + BATCH_SIZE, toCreate.length)} / ${toCreate.length}...`);
        }
      }

      // Proses update dalam batch
      if (toUpdate.length > 0) {
        const BATCH_SIZE = 20;
        for (let i = 0; i < toUpdate.length; i += BATCH_SIZE) {
          const batch = toUpdate.slice(i, i + BATCH_SIZE);
          const results = await Promise.all(
            batch.map(item => base44.entities.Student.update(item.id, item.data).then(() => true).catch(() => false))
          );
          updateCount += results.filter(Boolean).length;
          failCount += results.filter(r => !r).length;
        }
      }

      if (createCount > 0 || updateCount > 0) {
        queryClient.invalidateQueries({ queryKey: ['students'] });
      }

      // Ringkasan hasil impor
      const summary = [];
      if (createCount > 0) summary.push(`${createCount} ${studentWord.toLowerCase()} baru ditambahkan`);
      if (updateCount > 0) summary.push(`${updateCount} ${studentWord.toLowerCase()} diperbarui`);
      if (failCount > 0) summary.push(`${failCount} data gagal disimpan`);
      if (errors.length > 0) summary.push(`${errors.length} baris dilewati (validasi)`);
      
      if (errors.length > 0 || failCount > 0) {
        const errorDetail = errors.slice(0, 5).join('\n') + (errors.length > 5 ? `\n...dan ${errors.length - 5} error lainnya` : '');
        toast.warning(`Impor selesai: ${summary.join(', ')}.${errorDetail ? `\n\nError:\n${errorDetail}` : ''}`);
      } else {
        toast.success(`Impor selesai: ${summary.join(', ')}.`);
      }

    } catch (error) {
      toast.error('Gagal membaca file: ' + error.message);
      console.error('Import error:', error);
    } finally {
      setImporting(false);
      e.target.value = '';
    }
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
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploadingPhotoId === row.id}
              onChange={(e) => handlePhotoUpload(e, row.id)}
            />
            <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded border border-gray-300 hover:bg-gray-50 transition-colors ${uploadingPhotoId === row.id ? 'opacity-50' : ''}`}>
              <Camera className="w-3 h-3" />
              {uploadingPhotoId === row.id ? '...' : 'Upload'}
            </span>
          </label>
        )}
      </div>
    )},
    { header: 'Nama', accessor: 'nama' },
    { header: 'NIS', accessor: 'nis' },
    { header: 'NISN', accessor: 'nisn' },
    { header: 'L/P', render: (row) => (
      <Badge variant="outline" className={row.jenis_kelamin === 'Laki-laki' ? 'bg-blue-50 text-blue-700' : 'bg-pink-50 text-pink-700'}>
        {row.jenis_kelamin === 'Laki-laki' ? 'L' : 'P'}
      </Badge>
    )},
    { header: classWord, render: (row) => (
      <Badge variant="secondary">{getClassName(row.kelas_id)}</Badge>
    )},
    ...(isPKBM ? [{ header: 'Paket', render: (row) => {
      const cls = classes.find(c => c.id === row.kelas_id);
      const paket = cls?.paket || (cls?.tingkat && cls.tingkat.startsWith('Paket') ? cls.tingkat : '');
      return paket ? <Badge variant="outline" className="bg-blue-50 text-blue-700">{paket}</Badge> : <span className="text-gray-400">-</span>;
    }}] : []),
    { header: 'Status', render: (row) => {
      const keluar = !!(row.tanggal_keluar || row.alasan_keluar);
      return keluar
        ? <Badge className="bg-red-100 text-red-700 border-0 text-xs">Keluar</Badge>
        : <Badge className="bg-green-100 text-green-700 border-0 text-xs">Aktif</Badge>;
    }},
    ...(jurusanEnabled ? [{ header: 'Jurusan', render: (row) => (
      getJurusan(row.kelas_id) ? <Badge variant="outline" className="bg-amber-50 text-amber-700">{getJurusan(row.kelas_id)}</Badge> : <span className="text-gray-400">-</span>
    )}] : [])
  ];

  return (
    <div>
      <PageHeader 
        title={`Data ${studentWord}`}
        description={`Total ${filteredStudents.length} ${studentWord.toLowerCase()}`}
        actions={
          <>
            <Button variant="outline" onClick={exportToExcel}>
              <Download className="w-4 h-4 mr-2" />
              Export Excel
            </Button>
            {canCreate && (
              <>
                <Button variant="outline" onClick={downloadTemplate}>
                  <Download className="w-4 h-4 mr-2" />
                  Template
                </Button>
                <Button variant="outline" onClick={() => document.getElementById('import-excel').click()} disabled={importing}>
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
                </Button>
                <input
                  id="import-excel"
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleImport}
                  className="hidden"
                />
              </>
            )}
            <Button variant="outline" onClick={printToPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={() => setIsOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
                <Plus className="w-4 h-4 mr-2" />
                {`Tambah ${studentWord}`}
              </Button>
            )}
          </>
        }
      />

      <UploadSizeHint guide="student_photo" className="mb-3" />

      <div className="mb-4 flex flex-wrap gap-3 items-end">
        <RegionFilter value={regionFilter} onChange={setRegionFilter} />
        {isPKBM && (
          <PaketFilter value={paketFilter} onChange={setPaketFilter} />
        )}
        {jurusanEnabled && uniqueJurusan.length > 0 && (
          <Select value={filterJurusan} onValueChange={(v) => { setFilterJurusan(v); setFilterKelas('all'); }}>
            <SelectTrigger className="w-48 bg-white">
              <SelectValue placeholder="Filter Jurusan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Jurusan</SelectItem>
              {uniqueJurusan.map((j) => (
                <SelectItem key={j} value={j}>{j}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Select value={filterKelas} onValueChange={setFilterKelas}>
          <SelectTrigger className="w-48 bg-white">
            <SelectValue placeholder={`Filter ${classWord}`} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{`Semua ${classWord}`}</SelectItem>
            {classes
              .filter(cls => !jurusanEnabled || filterJurusan === 'all' || cls.jurusan === filterJurusan)
              .filter(cls => !isPKBM || !paketFilter || cls.tingkat === paketFilter || cls.paket === paketFilter)
              .filter(cls => regionFilter === 'all' || cls.region_id === regionFilter)
              .map((cls) => (
                <SelectItem key={cls.id} value={cls.id}>{cls.nama_kelas}{jurusanEnabled && cls.jurusan ? ` (${cls.jurusan})` : ''}</SelectItem>
              ))}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-44 bg-white">
            <SelectValue placeholder={`Status ${studentWord}`} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="aktif">{`${studentWord} Aktif`}</SelectItem>
            <SelectItem value="keluar">{`${studentWord} Keluar`}</SelectItem>
            <SelectItem value="semua">{`Semua ${studentWord}`}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={filteredStudents}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        emptyMessage={`Belum ada data ${studentWord.toLowerCase()}`}
      />

      <Dialog open={isOpen} onOpenChange={(open) => { if (!open) handleClose(); else setIsOpen(true); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? `Edit Data ${studentWord}` : `Tambah ${studentWord} Baru`}</DialogTitle>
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
                <Label>NIS *</Label>
                <Input
                  value={formData.nis}
                  onChange={(e) => setFormData({...formData, nis: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>NISN</Label>
                <Input
                  value={formData.nisn}
                  onChange={(e) => setFormData({...formData, nisn: e.target.value})}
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
                <Label>{`${classWord} *`}</Label>
                <Select value={formData.kelas_id} onValueChange={(v) => setFormData({...formData, kelas_id: v})}>
                  <SelectTrigger><SelectValue placeholder={`Pilih ${classWord}`} /></SelectTrigger>
                  <SelectContent>
                    {classes.map((cls) => (
                      <SelectItem key={cls.id} value={cls.id}>{cls.nama_kelas}</SelectItem>
                    ))}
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
              <div className="md:col-span-2">
                <Label>Alamat</Label>
                <Textarea
                  value={formData.alamat}
                  onChange={(e) => setFormData({...formData, alamat: e.target.value})}
                  rows={3}
                />
              </div>
              <div className="md:col-span-2 flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                <div>
                  <p className="font-medium text-sm text-gray-700">{`Status ${studentWord}`}</p>
                  <p className="text-xs text-gray-500">{isStudentActive ? `${studentWord} masih aktif` : `${studentWord} tidak aktif / sudah keluar`}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-red-500">Tidak Aktif</span>
                  <Switch
                    checked={isStudentActive}
                    onCheckedChange={(checked) => {
                      setIsStudentActive(checked);
                      if (checked) {
                        setFormData(f => ({...f, tanggal_keluar: '', alasan_keluar: ''}));
                      }
                    }}
                  />
                  <span className="text-sm text-green-600">Aktif</span>
                </div>
              </div>
              {!isStudentActive && (
                <>
                  <div>
                    <Label>Tanggal Keluar</Label>
                    <Input
                      type="date"
                      value={formData.tanggal_keluar || ''}
                      onChange={(e) => setFormData({...formData, tanggal_keluar: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label>Alasan Keluar</Label>
                    <Input
                      value={formData.alasan_keluar || ''}
                      onChange={(e) => setFormData({...formData, alasan_keluar: e.target.value})}
                      placeholder="Contoh: Pindah sekolah, DO, dll"
                    />
                  </div>
                </>
              )}
              <div className="md:col-span-2">
                <Label>Foto (URL)</Label>
                <div className="flex gap-2 items-start">
                  <Input
                    value={formData.foto_url || ''}
                    onChange={(e) => setFormData({...formData, foto_url: e.target.value})}
                    placeholder="https://..."
                    className="flex-1"
                  />
                  {formData.foto_url && (
                    <div className="w-12 h-12 rounded border overflow-hidden flex-shrink-0 bg-gray-50">
                      <img src={getDirectImageUrl(formData.foto_url)} alt="Preview" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-1">Tempel URL gambar, atau upload langsung dari tabel</p>
              </div>
              <div>
                <Label>Kecamatan</Label>
                <Input
                  value={formData.kecamatan}
                  onChange={(e) => setFormData({...formData, kecamatan: e.target.value})}
                  placeholder="Kecamatan"
                />
              </div>
              <div>
                <Label>Kabupaten/Kota</Label>
                <Input
                  value={formData.kabupaten}
                  onChange={(e) => setFormData({...formData, kabupaten: e.target.value})}
                  placeholder="Kabupaten/Kota"
                />
              </div>
              <div>
                <Label>Provinsi</Label>
                <Input
                  value={formData.provinsi}
                  onChange={(e) => setFormData({...formData, provinsi: e.target.value})}
                  placeholder="Provinsi"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>Batal</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={isProcessing}>
                {editingId ? 'Simpan Perubahan' : `Tambah ${studentWord}`}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{`Hapus Data ${studentWord}?`}</AlertDialogTitle>
            <AlertDialogDescription>
              {`Anda yakin ingin menghapus data ${studentWord.toLowerCase()} "${selectedStudent?.nama}"? Tindakan ini tidak dapat dibatalkan.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDeleteStudent(selectedStudent?.id)}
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