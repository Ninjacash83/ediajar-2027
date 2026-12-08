import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, ClipboardCheck, Users, CheckCircle, XCircle, AlertCircle, Clock, Printer, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { toast } from 'sonner';

const STATUS_OPTIONS = ['Hadir', 'Izin', 'Sakit', 'Alpa'];
const STATUS_COLOR = {
  Hadir:  'bg-green-100 text-green-700',
  Izin:   'bg-blue-100 text-blue-700',
  Sakit:  'bg-yellow-100 text-yellow-700',
  Alpa:   'bg-red-100 text-red-700',
};
const STATUS_ICON = {
  Hadir: <CheckCircle className="w-4 h-4 text-green-500" />,
  Izin: <Clock className="w-4 h-4 text-blue-500" />,
  Sakit: <AlertCircle className="w-4 h-4 text-yellow-500" />,
  Alpa: <XCircle className="w-4 h-4 text-red-500" />,
};

export default function JournalAttendanceTab({ classes, subjects, teacherIdentity }) {
  const isTeacherLogin = teacherIdentity?.type === 'Guru';
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [filterKelas, setFilterKelas] = useState('');
  const [filterMapel, setFilterMapel] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterSemester, setFilterSemester] = useState('');

  // Form state for batch attendance
  const [formKelas, setFormKelas] = useState('');
  const [formMapel, setFormMapel] = useState('');
  const [formDate, setFormDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [formSemester, setFormSemester] = useState('Ganjil');
  const [formTahun, setFormTahun] = useState('2025/2026');
  const [attendanceMap, setAttendanceMap] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: attendance = [], isLoading } = useQuery({
    queryKey: ['journalAttendance'],
    queryFn: () => base44.entities.JournalAttendance.list('-tanggal', 500),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.JournalAttendance.create(data),
    onSuccess: () => queryClient.invalidateQueries(['journalAttendance']),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.JournalAttendance.update(id, data),
    onSuccess: () => queryClient.invalidateQueries(['journalAttendance']),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.JournalAttendance.delete(id),
    onSuccess: () => queryClient.invalidateQueries(['journalAttendance']),
  });

  const getKelasName = (kelasId) => classes.find(c => c.id === kelasId)?.nama_kelas || '-';
  const getMapelName = (mapelId) => subjects.find(s => s.id === mapelId)?.nama_mapel || '-';

  // Students in selected class for form
  const studentsInClass = useMemo(() => {
    if (!formKelas) return [];
    return students.filter(s => s.kelas_id === formKelas && !s.tanggal_keluar);
  }, [formKelas, students]);

  // Initialize attendance map when class/date/mapel changes
  const initAttendanceMap = (kelasId, mapelId, tanggal, latestAttendance) => {
    const source = latestAttendance ?? attendance;
    const existingRecords = source.filter(
      a => a.kelas_id === kelasId && a.mapel_id === mapelId && a.tanggal === tanggal
    );
    const newMap = {};
    const studentsInKelas = students.filter(s => s.kelas_id === kelasId && !s.tanggal_keluar);
    studentsInKelas.forEach(s => {
      const existing = existingRecords.find(r => r.siswa_id === s.id);
      newMap[s.id] = {
        status: existing?.status || 'Hadir',
        keterangan: existing?.keterangan || '',
        existingId: existing?.id || null,
      };
    });
    setAttendanceMap(newMap);
  };

  const handleOpenForm = async () => {
    await queryClient.invalidateQueries(['journalAttendance']);
    setFormKelas('');
    setFormMapel('');
    setFormDate(format(new Date(), 'yyyy-MM-dd'));
    setFormSemester('Ganjil');
    setAttendanceMap({});
    setShowForm(true);
  };

  const handleFormKelasChange = (val) => {
    setFormKelas(val);
    if (val && formMapel && formDate) initAttendanceMap(val, formMapel, formDate);
    else setAttendanceMap({});
  };

  const handleFormMapelChange = (val) => {
    setFormMapel(val);
    if (formKelas && val && formDate) initAttendanceMap(formKelas, val, formDate);
    else setAttendanceMap({});
  };

  const handleFormDateChange = (val) => {
    setFormDate(val);
    if (formKelas && formMapel && val) initAttendanceMap(formKelas, formMapel, val);
    else setAttendanceMap({});
  };

  const handleStatusChange = (siswaId, status) => {
    setAttendanceMap(prev => ({ ...prev, [siswaId]: { ...prev[siswaId], status } }));
  };

  const handleKeteranganChange = (siswaId, keterangan) => {
    setAttendanceMap(prev => ({ ...prev, [siswaId]: { ...prev[siswaId], keterangan } }));
  };

  const handleSave = async () => {
    if (!formKelas || !formMapel || !formDate) {
      toast.error('Lengkapi kelas, mapel, dan tanggal'); return;
    }
    const studentsToSave = students.filter(s => s.kelas_id === formKelas && !s.tanggal_keluar);

    // Always look up existing records from latest attendance state to prevent duplicates
    const existingRecords = attendance.filter(
      a => a.kelas_id === formKelas && a.mapel_id === formMapel && a.tanggal === formDate
    );

    const promises = studentsToSave.map(s => {
      const entry = attendanceMap[s.id] || { status: 'Hadir', keterangan: '' };
      const payload = {
        tanggal: formDate,
        kelas_id: formKelas,
        mapel_id: formMapel,
        semester: formSemester,
        tahun_ajaran: formTahun,
        siswa_id: s.id,
        nama_siswa: s.nama,
        status: entry.status,
        keterangan: entry.keterangan || '',
        guru_id: isTeacherLogin ? teacherIdentity.id : '',
      };
      // Find existing record from server data (source of truth) to avoid duplicates
      const existingRecord = existingRecords.find(r => r.siswa_id === s.id);
      const existingId = existingRecord?.id || entry.existingId || null;
      if (existingId) return updateMutation.mutateAsync({ id: existingId, data: payload });
      return createMutation.mutateAsync(payload);
    });
    await Promise.all(promises);
    toast.success('Kehadiran berhasil disimpan');
    setShowForm(false);
  };

  // Grouped view: group by date+kelas+mapel
  const grouped = useMemo(() => {
    const filtered = attendance.filter(a => {
      // Jika login sebagai guru, hanya tampilkan kehadiran yang diinput guru itu
      if (isTeacherLogin && a.guru_id && a.guru_id !== teacherIdentity.id) return false;
      if (filterKelas && a.kelas_id !== filterKelas) return false;
      if (filterMapel && a.mapel_id !== filterMapel) return false;
      if (filterDate && a.tanggal !== filterDate) return false;
      if (filterSemester && a.semester !== filterSemester) return false;
      return true;
    });
    const map = {};
    filtered.forEach(a => {
      const key = `${a.tanggal}_${a.kelas_id}_${a.mapel_id}`;
      if (!map[key]) map[key] = { tanggal: a.tanggal, kelas_id: a.kelas_id, mapel_id: a.mapel_id, records: [] };
      map[key].records.push(a);
    });
    return Object.values(map).sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  }, [attendance, filterKelas, filterMapel, filterDate, filterSemester]);

  const handleDeleteGroup = (group) => {
    setDeleteTarget(group);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    for (const r of deleteTarget.records) {
      try {
        await base44.entities.JournalAttendance.delete(r.id);
      } catch (e) {
        // skip if already deleted (404)
        if (!e?.message?.includes('not found')) throw e;
      }
    }
    queryClient.invalidateQueries(['journalAttendance']);
    toast.success('Data kehadiran dihapus');
    setDeleteTarget(null);
  };

  const handlePrintGroup = (group) => {
    const kelasName = getKelasName(group.kelas_id);
    const mapelName = getMapelName(group.mapel_id);
    const tanggalStr = group.tanggal ? format(new Date(group.tanggal), 'dd MMMM yyyy', { locale: id }) : '-';
    const semester = group.records[0]?.semester || '-';
    const tahunAjaran = group.records[0]?.tahun_ajaran || '-';

    const sortedRecords = [...group.records].sort((a, b) => (a.nama_siswa || '').localeCompare(b.nama_siswa || ''));

    const rows = sortedRecords.map((r, idx) => `
      <tr style="border-bottom:1px solid #e5e7eb;">
        <td style="padding:6px 8px;text-align:center;">${idx + 1}</td>
        <td style="padding:6px 8px;">${r.nama_siswa || '-'}</td>
        <td style="padding:6px 8px;text-align:center;">
          <span style="padding:2px 10px;border-radius:999px;font-size:12px;font-weight:600;
            background:${r.status === 'Hadir' ? '#dcfce7' : r.status === 'Izin' ? '#dbeafe' : r.status === 'Sakit' ? '#fef9c3' : '#fee2e2'};
            color:${r.status === 'Hadir' ? '#15803d' : r.status === 'Izin' ? '#1d4ed8' : r.status === 'Sakit' ? '#a16207' : '#dc2626'};">
            ${r.status}
          </span>
        </td>
        <td style="padding:6px 8px;">${r.keterangan || ''}</td>
      </tr>
    `).join('');

    const hadir = group.records.filter(r => r.status === 'Hadir').length;
    const izin  = group.records.filter(r => r.status === 'Izin').length;
    const sakit = group.records.filter(r => r.status === 'Sakit').length;
    const alpa  = group.records.filter(r => r.status === 'Alpa').length;

    const html = `
      <html><head><title>Kehadiran Siswa</title>
      <style>
        body { font-family: Arial, sans-serif; font-size: 13px; margin: 24px; color: #111; }
        h2 { margin: 0 0 4px; font-size: 16px; }
        .info-row { display:flex; gap:24px; margin-bottom:16px; font-size:13px; color:#444; }
        table { width:100%; border-collapse:collapse; }
        thead tr { background:#f3f4f6; }
        th { padding:8px; text-align:left; font-size:12px; text-transform:uppercase; color:#6b7280; border-bottom:2px solid #d1d5db; }
        .summary { margin-top:16px; display:flex; gap:16px; font-size:12px; }
        .badge { padding:2px 10px; border-radius:999px; font-weight:600; }
        @media print { body { margin: 10px; } }
      </style></head>
      <body>
        <h2>Daftar Kehadiran Siswa</h2>
        <div class="info-row">
          <span><b>Kelas:</b> ${kelasName}</span>
          <span><b>Mata Pelajaran:</b> ${mapelName}</span>
          <span><b>Tanggal:</b> ${tanggalStr}</span>
          <span><b>Semester:</b> ${semester} — ${tahunAjaran}</span>
        </div>
        <table>
          <thead><tr>
            <th style="width:40px;text-align:center;">No</th>
            <th>Nama Siswa</th>
            <th style="width:100px;text-align:center;">Status</th>
            <th>Keterangan</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="summary">
          <span class="badge" style="background:#dcfce7;color:#15803d;">Hadir: ${hadir}</span>
          <span class="badge" style="background:#dbeafe;color:#1d4ed8;">Izin: ${izin}</span>
          <span class="badge" style="background:#fef9c3;color:#a16207;">Sakit: ${sakit}</span>
          <span class="badge" style="background:#fee2e2;color:#dc2626;">Alpa: ${alpa}</span>
          <span style="color:#6b7280;">Total: ${group.records.length} siswa</span>
        </div>
      </body></html>
    `;

    const win = window.open('', '_blank');
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); }, 400);
  };

  const handleEditGroup = (group) => {
    setFormKelas(group.kelas_id);
    setFormMapel(group.mapel_id);
    setFormDate(group.tanggal);
    const rec = group.records[0];
    setFormSemester(rec?.semester || 'Ganjil');
    setFormTahun(rec?.tahun_ajaran || '2025/2026');
    // Build attendance map from existing
    const studentsInKelas = students.filter(s => s.kelas_id === group.kelas_id && !s.tanggal_keluar);
    const newMap = {};
    studentsInKelas.forEach(s => {
      const existing = group.records.find(r => r.siswa_id === s.id);
      newMap[s.id] = {
        status: existing?.status || 'Hadir',
        keterangan: existing?.keterangan || '',
        existingId: existing?.id || null,
      };
    });
    setAttendanceMap(newMap);
    setShowForm(true);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-sm text-gray-500">Rekap kehadiran siswa per mata pelajaran (administrasi guru)</p>
        <Button onClick={handleOpenForm} className="bg-green-600 hover:bg-green-700 text-white">
          <Plus className="w-4 h-4 mr-1" /> Input Kehadiran
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4 pb-3">
          <div className="flex flex-wrap gap-3">
            <Input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} className="w-40" />
            <Select value={filterKelas} onValueChange={setFilterKelas}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Semua Kelas" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>Semua Kelas</SelectItem>
                {classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filterMapel} onValueChange={setFilterMapel}>
              <SelectTrigger className="w-44"><SelectValue placeholder="Semua Mapel" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>Semua Mapel</SelectItem>
                {subjects.map(s => <SelectItem key={s.id} value={s.id}>{s.nama_mapel}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filterSemester} onValueChange={setFilterSemester}>
              <SelectTrigger className="w-36"><SelectValue placeholder="Semua Semester" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>Semua Semester</SelectItem>
                <SelectItem value="Ganjil">Ganjil</SelectItem>
                <SelectItem value="Genap">Genap</SelectItem>
              </SelectContent>
            </Select>
            {(filterDate || filterKelas || filterMapel || filterSemester) && (
              <Button variant="outline" size="sm" onClick={() => { setFilterDate(''); setFilterKelas(''); setFilterMapel(''); setFilterSemester(''); }}>Reset</Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* List */}
      {isLoading ? (
        <div className="text-center py-12 text-gray-400">Memuat...</div>
      ) : grouped.length === 0 ? (
        <Card><CardContent className="text-center py-12 text-gray-400">
          <ClipboardCheck className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p>Belum ada data kehadiran</p>
        </CardContent></Card>
      ) : (
        <div className="space-y-3">
          {grouped.map(group => {
            const hadir = group.records.filter(r => r.status === 'Hadir').length;
            const izin = group.records.filter(r => r.status === 'Izin').length;
            const sakit = group.records.filter(r => r.status === 'Sakit').length;
            const alpa = group.records.filter(r => r.status === 'Alpa').length;
            const key = `${group.tanggal}_${group.kelas_id}_${group.mapel_id}`;
            return (
              <Card key={key} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="font-semibold text-gray-900">{getKelasName(group.kelas_id)}</span>
                        <span className="text-gray-400">•</span>
                        <span className="font-medium text-blue-700">{getMapelName(group.mapel_id)}</span>
                        <span className="text-xs text-gray-400">{group.tanggal ? format(new Date(group.tanggal), 'dd MMM yyyy', { locale: id }) : '-'}</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700"><CheckCircle className="w-3 h-3" /> Hadir: {hadir}</span>
                        <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700"><Clock className="w-3 h-3" /> Izin: {izin}</span>
                        <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700"><AlertCircle className="w-3 h-3" /> Sakit: {sakit}</span>
                        <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700"><XCircle className="w-3 h-3" /> Alpa: {alpa}</span>
                        <span className="text-xs text-gray-400">({group.records.length} siswa)</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="text-green-700 border-green-300 hover:bg-green-50" onClick={() => handlePrintGroup(group)}>
                        <Printer className="w-3.5 h-3.5 mr-1" /> Cetak
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleEditGroup(group)}>Edit</Button>
                      <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-700" onClick={() => handleDeleteGroup(group)}>Hapus</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="w-5 h-5" /> Hapus Data Kehadiran
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-700">
              Apakah Anda yakin ingin menghapus data kehadiran{' '}
              <span className="font-semibold">{deleteTarget ? getKelasName(deleteTarget.kelas_id) : ''}</span>
              {' — '}
              <span className="font-semibold">{deleteTarget ? getMapelName(deleteTarget.mapel_id) : ''}</span>
              {' tanggal '}
              <span className="font-semibold">
                {deleteTarget?.tanggal ? format(new Date(deleteTarget.tanggal), 'dd MMMM yyyy', { locale: id }) : ''}
              </span>
              ?<br />
              <span className="text-red-500 text-xs mt-1 block">Tindakan ini tidak dapat dibatalkan dan akan menghapus {deleteTarget?.records?.length || 0} data siswa.</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700 text-white">
              Ya, Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={(open) => { if (!open) setShowForm(false); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-green-600" /> Input Kehadiran Siswa
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Tanggal *</Label>
                <Input type="date" value={formDate} onChange={e => handleFormDateChange(e.target.value)} />
              </div>
              <div>
                <Label>Semester</Label>
                <Select value={formSemester} onValueChange={setFormSemester}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ganjil">Ganjil</SelectItem>
                    <SelectItem value="Genap">Genap</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Kelas *</Label>
                <Select value={formKelas} onValueChange={handleFormKelasChange}>
                  <SelectTrigger><SelectValue placeholder="Pilih Kelas" /></SelectTrigger>
                  <SelectContent>
                    {classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Mata Pelajaran *</Label>
                <Select value={formMapel} onValueChange={handleFormMapelChange}>
                  <SelectTrigger><SelectValue placeholder="Pilih Mapel" /></SelectTrigger>
                  <SelectContent>
                    {subjects.map(s => <SelectItem key={s.id} value={s.id}>{s.nama_mapel}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tahun Ajaran</Label>
                <Input value={formTahun} onChange={e => setFormTahun(e.target.value)} placeholder="2025/2026" />
              </div>
            </div>

            {formKelas && formMapel && formDate && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-base font-semibold">Daftar Siswa ({studentsInClass.length})</Label>
                  <div className="flex gap-1">
                    {STATUS_OPTIONS.map(s => (
                      <Button key={s} size="sm" variant="outline" className="text-xs h-7 px-2"
                        onClick={() => {
                          const newMap = { ...attendanceMap };
                          studentsInClass.forEach(stu => {
                            newMap[stu.id] = { ...(newMap[stu.id] || {}), status: s };
                          });
                          setAttendanceMap(newMap);
                        }}>
                        Semua {s}
                      </Button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto border rounded-lg p-2">
                  {studentsInClass.length === 0 ? (
                    <p className="text-center text-gray-400 py-4 text-sm">Tidak ada siswa di kelas ini</p>
                  ) : studentsInClass.map((stu, idx) => {
                    const entry = attendanceMap[stu.id] || { status: 'Hadir', keterangan: '' };
                    return (
                      <div key={stu.id} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                        <span className="w-6 text-xs text-gray-400">{idx + 1}.</span>
                        <span className="flex-1 text-sm font-medium">{stu.nama}</span>
                        <div className="flex gap-1">
                          {STATUS_OPTIONS.map(s => (
                            <button key={s} type="button"
                              onClick={() => handleStatusChange(stu.id, s)}
                              className={`text-xs px-2 py-0.5 rounded-full border transition-all ${entry.status === s ? STATUS_COLOR[s] + ' border-transparent font-semibold' : 'border-gray-200 text-gray-500 hover:bg-gray-100'}`}>
                              {s}
                            </button>
                          ))}
                        </div>
                        <Input
                          placeholder="Ket."
                          value={entry.keterangan}
                          onChange={e => handleKeteranganChange(stu.id, e.target.value)}
                          className="w-28 h-7 text-xs"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button onClick={handleSave} disabled={!formKelas || !formMapel || !formDate} className="flex-1 bg-green-600 hover:bg-green-700 text-white">
                Simpan Kehadiran
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)} className="flex-1">Batal</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}