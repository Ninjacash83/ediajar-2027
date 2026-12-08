import React, { useState, useRef, useEffect } from 'react';
import ReactDOMServer from 'react-dom/server';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Search, Printer, BookOpen, Edit, Camera, Image as ImageIcon, CheckSquare, Square } from 'lucide-react';
import usePageLock from '@/components/utils/usePageLock';
import { format } from 'date-fns';
import UploadSizeHint from '@/components/ui/UploadSizeHint';
import BukuIndukPrintView from '@/components/student/BukuIndukPrintView';
import { toast } from 'sonner';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import { getCorsProxyUrl } from '@/lib/imageToBase64';

export default function BukuIndukSiswa() {
  const { canEdit } = usePageLock('buku_induk_siswa');
  const { studentWord, classWord, bukuIndukSiswa } = useSchoolTerminology();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterKelas, setFilterKelas] = useState('all');
  const [filterStatus, setFilterStatus] = useState('aktif'); // 'aktif' | 'keluar' | 'all'
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [printStudent, setPrintStudent] = useState(null);
  const [uploadingPhotoId, setUploadingPhotoId] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [bulkPrintStudents, setBulkPrintStudents] = useState([]);
  const printAreaRef = useRef(null);
  const hiddenRef = useRef(null);
  const bulkHiddenRef = useRef(null);

  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: schoolProfile } = useQuery({ queryKey: ['schoolProfile'], queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; } });

  // Opsi asal siswa berdasarkan jenjang sekolah
  const asalSiswaOptions = (() => {
    const jenjang = schoolProfile?.jenjang || 'SMP';
    if (['SMA', 'SMK', 'MA'].includes(jenjang)) return ['SMP', 'MTs'];
    if (['SD', 'MI'].includes(jenjang)) return ['TK', 'RA', 'PAUD'];
    // Default SMP/MTs
    return ['SD', 'MI'];
  })();
  const { data: subjects = [] } = useQuery({ queryKey: ['subjects'], queryFn: () => base44.entities.Subject.list() });

  const getClass = (id) => classes.find(c => c.id === id);
  const jkLabel = (jk) => (jk === 'L' ? 'Laki-laki' : jk === 'P' ? 'Perempuan' : jk || '-');

  const isStudentActive = (s) => !(s.tanggal_keluar || s.alasan_keluar);

  const filtered = students.filter(s => {
    const ms = s.nama?.toLowerCase().includes(search.toLowerCase()) || (s.nis || '').includes(search) || (s.nisn || '').includes(search);
    const mk = filterKelas === 'all' || s.kelas_id === filterKelas;
    const mStatus = filterStatus === 'all' || (filterStatus === 'aktif' && isStudentActive(s)) || (filterStatus === 'keluar' && !isStudentActive(s));
    return ms && mk && mStatus;
  }).sort((a, b) => (a.nama || '').localeCompare(b.nama || ''));

  const openEdit = (s) => { setForm({ ...s }); setEditing(s); setShowForm(true); };
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const saveMutation = useMutation({
    mutationFn: (data) => base44.entities.Student.update(editing.id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['students'] }); setShowForm(false); }
  });

  // After printStudent is set and rendered, grab HTML and open in new window
  useEffect(() => {
    if (!printStudent || !hiddenRef.current) return;
    const timer = setTimeout(() => {
      const content = hiddenRef.current.innerHTML;
      const win = window.open('', '_blank');
      if (!win) { alert('Popup diblokir. Izinkan popup untuk halaman ini.'); setPrintStudent(null); return; }
      win.document.write(`<!DOCTYPE html><html><head>
        <meta charset="utf-8"/>
        <title>Buku Induk - ${printStudent.nama}</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { background: white; }
          @page { size: A4; margin: 0; }
          @media print { html, body { width: 210mm; } }
        </style>
      </head><body>${content}</body></html>`);
      win.document.close();
      win.focus();
      const tryPrint = () => {
        const imgs = win.document.querySelectorAll('img');
        const pending = Array.from(imgs).filter(img => !img.complete);
        if (pending.length === 0) { win.print(); return; }
        let loaded = 0;
        pending.forEach(img => {
          const done = () => { loaded++; if (loaded >= pending.length) win.print(); };
          img.addEventListener('load', done);
          img.addEventListener('error', done);
        });
      };
      setTimeout(() => { tryPrint(); }, 500);
      setPrintStudent(null);
    }, 200);
    return () => clearTimeout(timer);
  }, [printStudent]);

  const handlePrintSingle = (s) => {
    setPrintStudent({ ...s });
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map(s => s.id)));
    }
  };

  const handleBulkPrint = () => {
    if (selectedIds.size === 0) { toast.error(`Pilih minimal 1 ${studentWord.toLowerCase()}`); return; }
    const toPrint = filtered.filter(s => selectedIds.has(s.id));
    setBulkPrintStudents(toPrint);
  };

  // Bulk print: after render, open new window
  useEffect(() => {
    if (bulkPrintStudents.length === 0 || !bulkHiddenRef.current) return;
    const timer = setTimeout(() => {
      const content = bulkHiddenRef.current.innerHTML;
      const win = window.open('', '_blank');
      if (!win) { alert('Popup diblokir. Izinkan popup untuk halaman ini.'); setBulkPrintStudents([]); return; }
      win.document.write(`<!DOCTYPE html><html><head>
        <meta charset="utf-8"/>
        <title>Cetak Massal Buku Induk (${bulkPrintStudents.length} ${studentWord})</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { background: white; }
          @page { size: A4; margin: 0; }
          @media print { html, body { width: 210mm; } .page-break { page-break-before: always; } }
        </style>
      </head><body>${content}</body></html>`);
      win.document.close();
      win.focus();
      const tryPrint = () => {
        const imgs = win.document.querySelectorAll('img');
        const pending = Array.from(imgs).filter(img => !img.complete);
        if (pending.length === 0) { win.print(); return; }
        let loaded = 0;
        pending.forEach(img => {
          const done = () => { loaded++; if (loaded >= pending.length) win.print(); };
          img.addEventListener('load', done);
          img.addEventListener('error', done);
        });
      };
      setTimeout(() => { tryPrint(); }, 800);
      setBulkPrintStudents([]);
    }, 400);
    return () => clearTimeout(timer);
  }, [bulkPrintStudents]);

  const handlePhotoUpload = async (e, studentId) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('File harus berupa gambar'); return; }
    setUploadingPhotoId(studentId);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await base44.entities.Student.update(studentId, { foto_url: file_url });
      qc.invalidateQueries({ queryKey: ['students'] });
      toast.success('Foto berhasil diupload');
    } catch {
      toast.error('Gagal upload foto');
    } finally {
      setUploadingPhotoId(null);
      e.target.value = '';
    }
  };

  const formFields = [
    { section: 'Data Pribadi Siswa' },
    { key: 'nama', label: 'Nama Lengkap' },
    { key: 'nama_panggilan', label: 'Nama Panggilan' },
    { key: 'nis', label: 'NIS' },
    { key: 'nisn', label: 'NISN' },
    { key: 'tanggal_lahir', label: 'Tanggal Lahir', type: 'date' },
    { key: 'tempat_lahir', label: 'Tempat Lahir' },
    { key: 'jenis_kelamin', label: 'Jenis Kelamin', type: 'select', options: ['Laki-laki', 'Perempuan'] },
    { key: 'agama', label: 'Agama', type: 'select', options: ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'] },
    { key: 'kewarganegaraan', label: 'Kewarganegaraan', placeholder: 'WNI / WNA Keturunan' },
    { key: 'bahasa_sehari_hari', label: 'Bahasa Sehari-hari di Keluarga' },
    { key: 'saudara_kandung', label: 'Jml Saudara Kandung', type: 'number' },
    { key: 'saudara_tiri', label: 'Jml Saudara Tiri', type: 'number' },
    { key: 'saudara_angkat', label: 'Jml Saudara Angkat', type: 'number' },
    { key: 'berat_badan', label: 'Berat Badan (kg)', type: 'number' },
    { key: 'tinggi_badan', label: 'Tinggi Badan (cm)', type: 'number' },
    { key: 'golongan_darah', label: 'Golongan Darah', type: 'select', options: ['A', 'B', 'AB', 'O', 'Tidak Diketahui'] },
    { key: 'penyakit_diderita', label: 'Penyakit yang Pernah Diderita' },
    { key: 'alamat', label: 'Alamat' },
    { key: 'no_telepon', label: 'No. Telepon' },
    { key: 'tinggal_bersama', label: 'Bertempat Tinggal Bersama', type: 'select', options: ['Orang Tua', 'Menumpang', 'Asrama'] },
    { key: 'tahun_masuk', label: 'Tahun Masuk' },
    { section: 'Data Orang Tua / Wali' },
    { key: 'nama_ayah', label: 'Nama Ayah' },
    { key: 'tempat_lahir_ayah', label: 'Tempat Lahir Ayah' },
    { key: 'tanggal_lahir_ayah', label: 'Tanggal Lahir Ayah' },
    { key: 'pendidikan_ayah', label: 'Pendidikan Terakhir Ayah' },
    { key: 'pekerjaan_ayah', label: 'Pekerjaan Ayah' },
    { key: 'penghasilan_ayah', label: 'Penghasilan Ayah/Bulan' },
    { key: 'nama_ibu', label: 'Nama Ibu' },
    { key: 'tempat_lahir_ibu', label: 'Tempat Lahir Ibu' },
    { key: 'tanggal_lahir_ibu', label: 'Tanggal Lahir Ibu' },
    { key: 'pendidikan_ibu', label: 'Pendidikan Terakhir Ibu' },
    { key: 'pekerjaan_ibu', label: 'Pekerjaan Ibu' },
    { key: 'penghasilan_ibu', label: 'Penghasilan Ibu/Bulan' },
    { key: 'alamat_ortu', label: 'Alamat Orang Tua' },
    { key: 'nomor_hp_ortu', label: 'No. HP Orang Tua' },
    { key: 'nama_wali', label: 'Nama Wali' },
    { key: 'hubungan_wali', label: 'Hubungan Keluarga Wali' },
    { key: 'tempat_lahir_wali', label: 'Tempat Lahir Wali' },
    { key: 'tanggal_lahir_wali', label: 'Tanggal Lahir Wali' },
    { key: 'pendidikan_wali', label: 'Pendidikan Terakhir Wali' },
    { key: 'pekerjaan_wali', label: 'Pekerjaan Wali' },
    { key: 'penghasilan_wali', label: 'Penghasilan Wali/Bulan' },
    { key: 'alamat_wali', label: 'Alamat Wali' },
    { section: 'Pendidikan Sebelumnya' },
    { key: 'asal_siswa', label: 'Asal Siswa', type: 'select', options: asalSiswaOptions },
    { key: 'nama_sd_mi', label: `Nama ${asalSiswaOptions.join('/')}` },
    { key: 'alamat_sd_mi', label: `Alamat ${asalSiswaOptions.join('/')}` },
    { key: 'tgl_no_surat_keterangan', label: 'Tgl & No. Surat Keterangan' },
    { key: 'nama_sekolah_asal_pindahan', label: 'Nama Sekolah Asal (Pindahan)' },
    { key: 'kelas_asal_pindahan', label: 'Dari Kelas (Pindahan)' },
    { key: 'tanggal_diterima_pindahan', label: 'Tanggal Diterima (Pindahan)' },
    { key: 'kelas_diterima_pindahan', label: 'Diterima di Kelas (Pindahan)' },
    { section: 'Beasiswa & Meninggalkan Sekolah' },
    { key: 'beasiswa', label: 'Jenis Beasiswa' },
    { key: 'tahun_no_ijazah', label: 'Tahun / No. STTB (Ijazah)', placeholder: 'Tahun/Nomor' },
    { key: 'lanjut_ke_sekolah', label: 'Melanjutkan ke Sekolah' },
    { key: 'lanjut_di_kota', label: 'Di Kota/Kabupaten' },
    { key: 'pindah_dari_kelas', label: 'Pindah dari Kelas' },
    { key: 'pindah_ke_sekolah', label: 'Pindah ke Sekolah' },
    { key: 'pindah_ke_kelas', label: 'Pindah ke Kelas' },
    { key: 'alasan_pindah', label: 'Alasan Pindah' },
    { key: 'tanggal_keluar', label: 'Tanggal Keluar Sekolah' },
    { key: 'alasan_keluar', label: 'Alasan Keluar' },
    { section: 'Identitas Tahun Pelajaran (Rapor)' },
    { key: 'tahun_pel_1', label: 'Tahun Pelajaran 1', placeholder: '2022/2023' },
    { key: 'kelas_raport_1', label: 'Kelas Tahun Pel. 1', placeholder: 'Kelas VII A' },
    { key: 'tahun_pel_2', label: 'Tahun Pelajaran 2', placeholder: '2023/2024' },
    { key: 'kelas_raport_2', label: 'Kelas Tahun Pel. 2', placeholder: 'Kelas VIII A' },
    { key: 'tahun_pel_3', label: 'Tahun Pelajaran 3', placeholder: '2024/2025' },
    { key: 'kelas_raport_3', label: 'Kelas Tahun Pel. 3', placeholder: 'Kelas IX A' },
  ];

  return (
    <>
      {/* Hidden render area - single print */}
      <div ref={hiddenRef} style={{ position: 'absolute', left: '-9999px', top: 0, pointerEvents: 'none' }}>
        {printStudent && (
          <BukuIndukPrintView student={printStudent} schoolProfile={schoolProfile} classes={classes} subjects={subjects} />
        )}
      </div>
      {/* Hidden render area - bulk print */}
      <div ref={bulkHiddenRef} style={{ position: 'absolute', left: '-9999px', top: 0, pointerEvents: 'none' }}>
        {bulkPrintStudents.map((s, i) => (
          <div key={s.id} className={i > 0 ? 'page-break' : ''}>
            <BukuIndukPrintView student={s} schoolProfile={schoolProfile} classes={classes} subjects={subjects} />
          </div>
        ))}
      </div>

      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-blue-600" />{bukuIndukSiswa}
            </h1>
            <p className="text-gray-500 text-sm mt-1">Format S-4. Centang {studentWord.toLowerCase()} untuk cetak massal, atau klik ikon 🖨️ per {studentWord.toLowerCase()}.</p>
          </div>
          <div className="flex items-center gap-2">
            {selectedIds.size > 0 && (
              <Button onClick={handleBulkPrint} className="bg-blue-600 hover:bg-blue-700 gap-2">
                <Printer className="w-4 h-4" />
                Cetak {selectedIds.size} {studentWord}
              </Button>
            )}
            {selectedIds.size > 0 && (
              <Button variant="outline" onClick={() => setSelectedIds(new Set())} className="text-xs">
                Batal Pilih
              </Button>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input className="pl-9" placeholder="Cari nama, NIS, NISN..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={filterKelas} onValueChange={setFilterKelas}>
            <SelectTrigger className="w-44"><SelectValue placeholder={`Semua ${classWord}`} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua {classWord}</SelectItem>
              {classes.sort((a, b) => a.nama_kelas.localeCompare(b.nama_kelas)).map(c =>
                <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>
              )}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-44"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="aktif">Aktif</SelectItem>
              <SelectItem value="keluar">Tidak Aktif / Lulus</SelectItem>
              <SelectItem value="all">Semua Status</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <UploadSizeHint guide="student_photo" />

        <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-3 py-3">
                  <button onClick={toggleSelectAll} className="text-gray-500 hover:text-blue-600">
                    {selectedIds.size > 0 && selectedIds.size === filtered.length
                      ? <CheckSquare className="w-4 h-4 text-blue-600" />
                      : <Square className="w-4 h-4" />}
                  </button>
                </th>
                {['No','Foto','NIS','NISN','Nama Lengkap','L/P','TTL','Agama','Nama Ayah','Nama Ibu','Kelas','Aksi'].map(h =>
                  <th key={h} className="text-left px-3 py-3 font-semibold text-gray-600 text-xs whitespace-nowrap">{h}</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.length === 0
                ? <tr><td colSpan={12} className="text-center py-10 text-gray-400">Tidak ada data {studentWord.toLowerCase()}</td></tr>
                : filtered.map((s, i) => {
                  const kls = getClass(s.kelas_id);
                  const incomplete = !s.nama_ayah || !s.nisn || !s.tempat_lahir;
                  return (
                    <tr key={s.id} className={`hover:bg-gray-50 ${selectedIds.has(s.id) ? 'bg-blue-50' : ''}`}>
                      <td className="px-3 py-2">
                        <button onClick={() => toggleSelect(s.id)} className="text-gray-400 hover:text-blue-600">
                          {selectedIds.has(s.id) ? <CheckSquare className="w-4 h-4 text-blue-600" /> : <Square className="w-4 h-4" />}
                        </button>
                      </td>
                      <td className="px-3 py-2 text-gray-500 text-xs">{i + 1}</td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <div className="w-9 h-9 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 flex items-center justify-center border">
                            {s.foto_url ? (
                              <img src={getCorsProxyUrl(s.foto_url)} alt={s.nama} className="w-full h-full object-cover" />
                            ) : (
                              <ImageIcon className="w-4 h-4 text-gray-400" />
                            )}
                          </div>
                          {canEdit && (
                            <label className="cursor-pointer">
                              <input type="file" accept="image/*" className="hidden" disabled={uploadingPhotoId === s.id} onChange={(e) => handlePhotoUpload(e, s.id)} />
                              <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded border border-gray-300 hover:bg-gray-50 transition-colors ${uploadingPhotoId === s.id ? 'opacity-50' : ''}`}>
                                <Camera className="w-3 h-3" />
                                {uploadingPhotoId === s.id ? '...' : 'Upload'}
                              </span>
                            </label>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-2 font-mono text-xs">{s.nis || <span className="text-red-400">—</span>}</td>
                      <td className="px-3 py-2 font-mono text-xs">{s.nisn || <span className="text-red-400">—</span>}</td>
                      <td className="px-3 py-2 font-semibold text-sm whitespace-nowrap">
                        {s.nama}
                        {incomplete && <span className="ml-1 text-xs text-orange-400" title="Data belum lengkap">⚠</span>}
                      </td>
                      <td className="px-3 py-2 text-xs">{jkLabel(s.jenis_kelamin)?.charAt(0)}</td>
                      <td className="px-3 py-2 text-xs whitespace-nowrap">
                        {s.tempat_lahir || '—'}, {s.tanggal_lahir ? format(new Date(s.tanggal_lahir), 'dd/MM/yyyy') : '—'}
                      </td>
                      <td className="px-3 py-2 text-xs">{s.agama || '—'}</td>
                      <td className="px-3 py-2 text-xs">{s.nama_ayah || <span className="text-red-400">—</span>}</td>
                      <td className="px-3 py-2 text-xs">{s.nama_ibu || '—'}</td>
                      <td className="px-3 py-2"><Badge className="bg-blue-100 text-blue-700 text-xs">{kls?.nama_kelas || '—'}</Badge></td>
                      <td className="px-3 py-2 flex gap-1">
                        {canEdit && (
                          <Button size="sm" variant="ghost" onClick={() => openEdit(s)} title="Lengkapi data">
                            <Edit className="w-3.5 h-3.5" />
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" onClick={() => handlePrintSingle(s)} title="Cetak Buku Induk">
                          <Printer className="w-3.5 h-3.5 text-blue-600" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-gray-500">Total: {filtered.length} {studentWord.toLowerCase()}</p>

        {/* Edit / Lengkapi Dialog */}
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Lengkapi Data Buku Induk — {editing?.nama}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-2">
              {formFields.map((field, idx) => {
                if (field.section) return (
                  <div key={idx} className="pt-2">
                    <h3 className="font-bold text-sm text-blue-700 border-b border-blue-200 pb-1">{field.section}</h3>
                  </div>
                );
                return (
                  <div key={field.key} className="grid grid-cols-3 items-center gap-2">
                    <Label className="text-xs text-right pr-2 col-span-1">{field.label}</Label>
                    <div className="col-span-2">
                      {field.type === 'select' ? (
                        <Select value={form[field.key] || ''} onValueChange={v => set(field.key, v)}>
                          <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Pilih" /></SelectTrigger>
                          <SelectContent>{field.options.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                        </Select>
                      ) : (
                        <Input
                          type={field.type || 'text'}
                          value={form[field.key] || ''}
                          placeholder={field.placeholder || ''}
                          onChange={e => set(field.key, e.target.value)}
                          className="h-8 text-xs"
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" size="sm" onClick={() => handlePrintSingle(form)}>
                <Printer className="w-4 h-4 mr-1" />Cetak
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>Batal</Button>
              <Button onClick={() => saveMutation.mutate(form)} className="bg-blue-600 hover:bg-blue-700">
                Simpan
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}