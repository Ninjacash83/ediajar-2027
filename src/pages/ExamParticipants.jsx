import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, Users, RefreshCw, Printer } from 'lucide-react';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const SESI_OPTIONS = ['Sesi 1', 'Sesi 2', 'Sesi 3', 'Sesi 4'];

export default function ExamParticipants() {
  const queryClient = useQueryClient();
  const { canCreate, canEdit, canDelete } = usePageLock('exam_participants');
  const { classWord, studentWord } = useSchoolTerminology();
  const [selectedExamId, setSelectedExamId] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [formData, setFormData] = useState({ exam_schedule_id: '', student_id: '', nomor_peserta: '', username: '', sesi: 'Sesi 1', ruangan: '', password: '', keterangan: '' });
  const [autoGenLoading, setAutoGenLoading] = useState(false);
  const [filterKelasId, setFilterKelasId] = useState('');

  const { data: examNames = [] } = useQuery({
    queryKey: ['examNames'],
    queryFn: () => base44.entities.ExamName.list(),
  });

  const { data: examSchedules = [] } = useQuery({
    queryKey: ['examSchedules'],
    queryFn: () => base44.entities.ExamSchedule.list(),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  // Jadwal ujian yang memiliki nama sesuai dengan ujian yang dipilih
  const selectedExamName = examNames.find(e => e.id === selectedExamId);
  const matchedScheduleIds = examSchedules
    .filter(s => s.nama_ujian === selectedExamName?.nama_ujian)
    .map(s => s.id);

  const { data: participants = [], isLoading } = useQuery({
    queryKey: ['examParticipants', selectedExamId],
    queryFn: async () => {
      if (!selectedExamId || matchedScheduleIds.length === 0) return [];
      const all = await Promise.all(
        matchedScheduleIds.map(id => base44.entities.ExamParticipant.filter({ exam_schedule_id: id }))
      );
      return all.flat();
    },
    enabled: !!selectedExamId,
  });

  const selectedExam = selectedExamName;

  const getClassName = (classId) => classes.find(c => c.id === classId)?.nama_kelas || '-';
  const getStudent = (id) => students.find(s => s.id === id);

  const handleOpen = (item = null) => {
    if (item) {
      setEditingId(item.id);
      setFormData({
        exam_schedule_id: item.exam_schedule_id || '',
        student_id: item.student_id || '',
        nomor_peserta: item.nomor_peserta || '',
        username: item.username || '',
        sesi: item.sesi || 'Sesi 1',
        ruangan: item.ruangan || '',
        password: item.password || '',
        keterangan: item.keterangan || '',
      });
    } else {
      setEditingId(null);
      setFormData({ exam_schedule_id: '', student_id: '', nomor_peserta: '', username: '', sesi: 'Sesi 1', ruangan: '', password: '', keterangan: '' });
    }
    setIsOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedExamId) return;

    if (editingId) {
      // Edit: update SEMUA record milik siswa ini di ujian yang sama
      const studentRecords = participants.filter(p => p.student_id === formData.student_id);
      for (const rec of studentRecords) {
        await base44.entities.ExamParticipant.update(rec.id, {
          nomor_peserta: formData.nomor_peserta,
          username: formData.username,
          sesi: formData.sesi,
          ruangan: formData.ruangan,
          password: formData.password,
          keterangan: formData.keterangan,
        });
      }
      toast.success('Data peserta berhasil diperbarui');
    } else {
      // Tambah baru: buat entri untuk SEMUA jadwal di bawah nama ujian yang dipilih
      if (matchedScheduleIds.length === 0) {
        toast.error('Tidak ada jadwal ditemukan untuk nama ujian ini');
        return;
      }
      // Cek apakah siswa sudah terdaftar di salah satu jadwal
      const existingStudentIds = participants.map(p => p.student_id);
      if (existingStudentIds.includes(formData.student_id)) {
        toast.error('Siswa ini sudah terdaftar sebagai peserta ujian ini');
        return;
      }
      // Buat satu entri per jadwal
      for (const schedId of matchedScheduleIds) {
        await base44.entities.ExamParticipant.create({
          ...formData,
          exam_schedule_id: schedId,
        });
      }
      toast.success(`Peserta berhasil ditambahkan untuk ${matchedScheduleIds.length} jadwal`);
    }

    queryClient.invalidateQueries({ queryKey: ['examParticipants', selectedExamId] });
    setIsOpen(false);
  };

  const handleDelete = async () => {
    // Hapus semua record milik siswa ini di ujian yang sama
    const studentRecords = participants.filter(p => p.student_id === deleteItem.student_id);
    for (const rec of studentRecords) {
      await base44.entities.ExamParticipant.delete(rec.id);
    }
    toast.success('Peserta berhasil dihapus');
    queryClient.invalidateQueries({ queryKey: ['examParticipants', selectedExamId] });
    setDeleteItem(null);
  };

  // Auto-generate peserta dari semua siswa di kelas yang terdaftar pada jadwal ujian
  const handleAutoGenerate = async () => {
    if (!selectedExam) return;

    if (matchedScheduleIds.length === 0) {
      toast.error('Belum ada jadwal ujian untuk nama ujian ini. Buat jadwal ujian terlebih dahulu.');
      return;
    }

    // Ambil kelas_ids dari ExamSchedule (bukan ExamName)
    const matchedSchedules = examSchedules.filter(s => matchedScheduleIds.includes(s.id));
    const kelasIdsRaw = matchedSchedules.flatMap(s => {
      let k = s.kelas_ids || [];
      if (typeof k === 'string') { try { k = JSON.parse(k); } catch { k = []; } }
      return k;
    });
    const kelasIds = [...new Set(kelasIdsRaw)];

    if (kelasIds.length === 0) {
      toast.error('Tidak ada kelas yang ditemukan di jadwal ujian. Pastikan jadwal ujian sudah memiliki kelas.');
      return;
    }

    setAutoGenLoading(true);

    const eligibleStudents = students.filter(s => kelasIds.includes(s.kelas_id) && !s.tanggal_keluar && !s.alasan_keluar);
    const existingIds = new Set(participants.map(p => p.student_id));
    const newStudents = eligibleStudents.filter(s => !existingIds.has(s.id));

    if (newStudents.length === 0) {
      toast.info('Semua siswa dari kelas terdaftar sudah menjadi peserta');
      setAutoGenLoading(false);
      return;
    }

    // Sort by class then name
    newStudents.sort((a, b) => {
      const ca = getClassName(a.kelas_id);
      const cb = getClassName(b.kelas_id);
      if (ca !== cb) return ca.localeCompare(cb);
      return a.nama.localeCompare(b.nama);
    });

    const startNo = Math.floor(participants.length / Math.max(matchedScheduleIds.length, 1)) + 1;

    // Buat semua records sekaligus menggunakan bulkCreate (jauh lebih cepat)
    const allRecords = [];
    for (let i = 0; i < newStudents.length; i++) {
      const s = newStudents[i];
      const no = String(startNo + i).padStart(3, '0');
      for (const schedId of matchedScheduleIds) {
        allRecords.push({
          exam_schedule_id: schedId,
          student_id: s.id,
          nomor_peserta: no,
          username: s.nis || '',
          sesi: 'Sesi 1',
          ruangan: '',
          password: '',
          keterangan: '',
        });
      }
    }

    // bulkCreate dalam batch 100 agar tidak timeout
    const BATCH_SIZE = 100;
    for (let i = 0; i < allRecords.length; i += BATCH_SIZE) {
      await base44.entities.ExamParticipant.bulkCreate(allRecords.slice(i, i + BATCH_SIZE));
    }

    queryClient.invalidateQueries({ queryKey: ['examParticipants', selectedExamId] });
    toast.success(`${newStudents.length} peserta berhasil ditambahkan otomatis`);
    setAutoGenLoading(false);
  };

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });

  const printToPDF = () => {
    if (!selectedExamId || sortedParticipants.length === 0) {
      toast.error('Pilih ujian dan pastikan ada peserta terlebih dahulu');
      return;
    }
    const school = schoolProfile || {};
    const logoKiriHtml = school.logo_url ? `<img src="${school.logo_url}" style="width:60px;height:60px;object-fit:contain;" />` : '';
    const logoKananHtml = school.logo_kanan_url ? `<img src="${school.logo_kanan_url}" style="width:60px;height:60px;object-fit:contain;" />` : '';
    let rows = '';
    sortedParticipants.forEach((p, idx) => {
      const student = getStudent(p.student_id);
      const kelas = student ? getClassName(student.kelas_id) : '-';
      rows += `<tr style="background:${idx % 2 === 0 ? '#fff' : '#eff6ff'}">
        <td style="text-align:center">${idx + 1}</td>
        <td style="text-align:center;font-family:monospace;color:#1d4ed8;font-weight:bold">${p.nomor_peserta || '-'}</td>
        <td style="text-align:center">${p.username || student?.nis || '-'}</td>
        <td>${student?.nama || '-'}</td>
        <td style="text-align:center">${kelas}</td>
        <td style="text-align:center">${p.sesi || '-'}</td>
        <td style="text-align:center">${p.ruangan || '-'}</td>
        <td style="text-align:center;font-family:monospace">${p.password || '-'}</td>
        <td>${p.keterangan || '-'}</td>
      </tr>`;
    });
    const html = `<!DOCTYPE html><html><head><title>Daftar Peserta Ujian</title>
<style>
  @page { margin: 12mm 15mm; }
  body { font-family: Arial, sans-serif; font-size: 10px; margin: 0; }
  .kop { display:flex; align-items:center; gap:10px; padding-bottom:8px; border-bottom:4px double #1d4ed8; margin-bottom:8px; }
  .kop-logo { flex-shrink:0; width:60px; }
  .kop-logo img { width:60px; height:60px; object-fit:contain; }
  .kop-info { flex:1; text-align:center; }
  .kop-info .naungan { font-size:10px; font-weight:bold; color:#1d4ed8; margin:0 0 2px; }
  .kop-info .sn { font-size:14px; font-weight:bold; color:#1d4ed8; text-transform:uppercase; margin:0 0 2px; }
  .kop-info .addr { font-size:9px; color:#444; margin:2px 0; }
  .doc-title { text-align:center; margin:6px 0 8px; }
  .doc-title h2 { margin:0; font-size:12px; font-weight:bold; text-decoration:underline; text-transform:uppercase; }
  .doc-title h3 { margin:2px 0 0; font-size:11px; }
  table { width:100%; border-collapse:collapse; font-size:10px; }
  th { background:#1d4ed8; color:white; padding:5px 6px; border:1px solid #3b82f6; text-align:center; white-space:nowrap; }
  td { border:1px solid #ccc; padding:4px 6px; }
  tfoot td { font-weight:bold; background:#f0f9ff; }
  @media print { body { print-color-adjust:exact; -webkit-print-color-adjust:exact; } }
</style></head><body>
<div class="kop">
  <div class="kop-logo">${logoKiriHtml}</div>
  <div class="kop-info">
    ${school.naungan ? `<div class="naungan">${school.naungan}</div>` : ''}
    <div class="sn">${school.nama_sekolah || ''}</div>
    ${school.jalan ? `<div class="addr">${school.jalan}${school.kode_pos ? ', Kode Pos ' + school.kode_pos : ''}</div>` : ''}
    ${[school.kecamatan, school.kabupaten, school.provinsi].filter(Boolean).length ? `<div class="addr">${[school.kecamatan, school.kabupaten, school.provinsi].filter(Boolean).join(', ')}</div>` : ''}
  </div>
  ${logoKananHtml ? `<div class="kop-logo">${logoKananHtml}</div>` : ''}
</div>
<div class="doc-title">
  <h2>Daftar Peserta Ujian</h2>
  <h3>${selectedExamName?.nama_ujian || ''}${selectedExamName?.tahun_ajaran ? ' – Tahun Pelajaran ' + selectedExamName.tahun_ajaran : ''}</h3>
</div>
<table>
  <thead><tr>
    <th style="width:35px">NO</th>
    <th style="width:70px">NO. PESERTA</th>
    <th style="width:80px">USERNAME/NIS</th>
    <th>NAMA ${studentWord.toUpperCase()}</th>
    <th style="width:60px">${classWord.toUpperCase()}</th>
    <th style="width:55px">SESI</th>
    <th style="width:70px">RUANGAN</th>
    <th style="width:80px">PASSWORD</th>
    <th>KETERANGAN</th>
  </tr></thead>
  <tbody>${rows}</tbody>
  <tfoot><tr><td colspan="9">Total: ${sortedParticipants.length} peserta</td></tr></tfoot>
</table>
<div style="margin-top:8px;font-size:8px;color:#666;text-align:right">Dicetak: ${new Date().toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric', hour:'2-digit', minute:'2-digit' })}</div>
</body></html>`;
    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
    w.onload = () => w.print();
  };

  // Deduplikasi: tampilkan satu baris per siswa (ambil satu record per student_id)
  const uniqueParticipantMap = new Map();
  for (const p of participants) {
    if (!uniqueParticipantMap.has(p.student_id)) {
      uniqueParticipantMap.set(p.student_id, p);
    }
  }
  const sortedParticipants = [...uniqueParticipantMap.values()].sort((a, b) => {
    if (a.sesi !== b.sesi) return (a.sesi || '').localeCompare(b.sesi || '');
    return (a.nomor_peserta || '').localeCompare(b.nomor_peserta || '');
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title="📋 Daftar Peserta Ujian"
          description="Kelola dan atur sesi peserta ujian untuk setiap jadwal ujian"
          actions={
            selectedExamId && (
              <div className="flex gap-2 flex-wrap">
                <Button variant="outline" onClick={printToPDF} className="border-2">
                  <Printer className="w-4 h-4 mr-2" />Cetak PDF
                </Button>
                {canCreate && (
                  <>
                    <Button variant="outline" onClick={handleAutoGenerate} disabled={autoGenLoading} className="border-2">
                      <RefreshCw className={`w-4 h-4 mr-2 ${autoGenLoading ? 'animate-spin' : ''}`} />
                      Generate Otomatis
                    </Button>
                    <Button onClick={() => handleOpen()} className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800">
                      <Plus className="w-4 h-4 mr-2" />Tambah Peserta
                    </Button>
                  </>
                )}
              </div>
            )
          }
        />

        {/* Pilih Jadwal Ujian */}
        <div className="bg-white rounded-2xl border-2 shadow p-4 mb-5">
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Pilih Jadwal Ujian</Label>
          <Select value={selectedExamId} onValueChange={setSelectedExamId}>
            <SelectTrigger className="max-w-lg">
              <SelectValue placeholder="-- Pilih nama ujian --" />
            </SelectTrigger>
            <SelectContent>
              {examNames.map(e => (
                <SelectItem key={e.id} value={e.id}>
                  {e.nama_ujian}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedExam && (
            <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-600">
              {selectedExam.tahun_ajaran && (
                <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full font-medium">
                  📅 TA {selectedExam.tahun_ajaran}
                </span>
              )}
              <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
                📋 {matchedScheduleIds.length} jadwal
              </span>
              <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                <Users className="inline w-3 h-3 mr-1" />{sortedParticipants.length} peserta
              </span>
            </div>
          )}
        </div>

        {!selectedExamId ? (
          <div className="bg-white rounded-2xl border-2 shadow p-12 text-center text-gray-400">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Silakan pilih jadwal ujian terlebih dahulu</p>
          </div>
        ) : isLoading ? (
          <div className="bg-white rounded-2xl border-2 shadow p-12 text-center text-gray-400">Memuat data...</div>
        ) : (
          <div className="bg-white rounded-2xl border-2 shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-blue-700 text-white">
                    <th className="border border-blue-500 px-3 py-2 text-center whitespace-nowrap">No</th>
                    <th className="border border-blue-500 px-3 py-2 text-center whitespace-nowrap">No. Peserta</th>
                    <th className="border border-blue-500 px-3 py-2 text-center whitespace-nowrap">Username/NIS</th>
                    <th className="border border-blue-500 px-3 py-2 text-center">Nama {studentWord}</th>
                    <th className="border border-blue-500 px-3 py-2 text-center whitespace-nowrap">{classWord}</th>
                    <th className="border border-blue-500 px-3 py-2 text-center whitespace-nowrap">Sesi</th>
                    <th className="border border-blue-500 px-3 py-2 text-center whitespace-nowrap">Ruangan</th>
                    <th className="border border-blue-500 px-3 py-2 text-center whitespace-nowrap">Password</th>
                    <th className="border border-blue-500 px-3 py-2 text-center">Keterangan</th>
                    <th className="border border-blue-500 px-3 py-2 text-center whitespace-nowrap">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedParticipants.length === 0 ? (
                    <tr><td colSpan={9} className="text-center py-10 text-gray-400">Belum ada peserta. Klik "Generate Otomatis" atau tambah manual.</td></tr>
                  ) : sortedParticipants.map((p, idx) => {
                    const student = getStudent(p.student_id);
                    return (
                      <tr key={p.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-blue-50'}>
                        <td className="border border-gray-200 px-3 py-2 text-center font-bold">{idx + 1}</td>
                        <td className="border border-gray-200 px-3 py-2 text-center font-mono font-semibold text-blue-700">{p.nomor_peserta || '-'}</td>
                        <td className="border border-gray-200 px-3 py-2 text-center text-gray-600">{p.username || student?.nis || '-'}</td>
                        <td className="border border-gray-200 px-3 py-2 font-medium">{student?.nama || '-'}</td>
                        <td className="border border-gray-200 px-3 py-2 text-center">{student ? getClassName(student.kelas_id) : '-'}</td>
                        <td className="border border-gray-200 px-3 py-2 text-center">
                          <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full text-xs font-semibold">{p.sesi || '-'}</span>
                        </td>
                        <td className="border border-gray-200 px-3 py-2 text-center text-gray-600">{p.ruangan || '-'}</td>
                        <td className="border border-gray-200 px-3 py-2 text-center font-mono text-gray-700">{p.password || '-'}</td>
                        <td className="border border-gray-200 px-3 py-2 text-gray-600 text-xs">{p.keterangan || '-'}</td>
                        <td className="border border-gray-200 px-2 py-2 text-center">
                          <div className="flex gap-1 justify-center">
                            {canEdit && <Button variant="ghost" size="icon" onClick={() => handleOpen(p)} className="h-7 w-7 text-blue-600 hover:bg-blue-100"><Pencil className="h-3 w-3" /></Button>}
                            {canDelete && <Button variant="ghost" size="icon" onClick={() => setDeleteItem(p)} className="h-7 w-7 text-red-500 hover:bg-red-100"><Trash2 className="h-3 w-3" /></Button>}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Form Dialog */}
      <Dialog open={isOpen} onOpenChange={v => { if (!v) setIsOpen(false); }}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-blue-700">
              {editingId ? '✏️ Edit Peserta Ujian' : '➕ Tambah Peserta Ujian'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Info Nama Ujian */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 text-sm">
              <span className="font-semibold text-blue-700">Nama Ujian: </span>
              <span className="text-blue-900">{selectedExam?.nama_ujian || '-'}</span>
              <span className="ml-2 text-xs text-blue-500">({matchedScheduleIds.length} jadwal akan otomatis ditambahkan)</span>
            </div>
            <div>
              <Label>Filter {classWord}</Label>
              <Select value={filterKelasId} onValueChange={setFilterKelasId}>
                <SelectTrigger><SelectValue placeholder={`-- Semua ${classWord} --`} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">-- Semua {classWord} --</SelectItem>
                  {classes.sort((a, b) => a.nama_kelas.localeCompare(b.nama_kelas)).map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{studentWord} *</Label>
              <Select value={formData.student_id} onValueChange={v => {
                const s = students.find(st => st.id === v);
                setFormData(p => ({ ...p, student_id: v, username: s?.nis || p.username }));
              }}>
                <SelectTrigger><SelectValue placeholder={`Pilih ${studentWord.toLowerCase()}`} /></SelectTrigger>
                <SelectContent>
                  {students
                    .filter(s => (!filterKelasId || filterKelasId === 'all' || s.kelas_id === filterKelasId) && !s.tanggal_keluar && !s.alasan_keluar)
                    .sort((a, b) => a.nama.localeCompare(b.nama))
                    .map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.nama} ({getClassName(s.kelas_id)})</SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>No. Peserta</Label>
                <Input value={formData.nomor_peserta} onChange={e => setFormData(p => ({ ...p, nomor_peserta: e.target.value }))} placeholder="001" />
              </div>
              <div>
                <Label>Username/NIS</Label>
                <Input value={formData.username} onChange={e => setFormData(p => ({ ...p, username: e.target.value }))} placeholder={`NIS ${studentWord.toLowerCase()}`} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Sesi</Label>
                <Select value={formData.sesi} onValueChange={v => setFormData(p => ({ ...p, sesi: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{SESI_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Ruangan</Label>
                <Input value={formData.ruangan} onChange={e => setFormData(p => ({ ...p, ruangan: e.target.value }))} placeholder="Ruang 1" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Password</Label>
                <Input value={formData.password} onChange={e => setFormData(p => ({ ...p, password: e.target.value }))} placeholder="Password ujian" />
              </div>
              <div>
                <Label>Keterangan</Label>
                <Input value={formData.keterangan} onChange={e => setFormData(p => ({ ...p, keterangan: e.target.value }))} placeholder="Keterangan (opsional)" />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Batal</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {editingId ? '💾 Simpan' : '➕ Tambah'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteItem} onOpenChange={v => { if (!v) setDeleteItem(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>🗑️ Hapus Peserta?</AlertDialogTitle>
            <AlertDialogDescription>Anda yakin ingin menghapus peserta ini dari daftar ujian?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}