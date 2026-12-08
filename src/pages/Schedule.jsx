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
import { Plus, Printer, AlertCircle, Pencil, Trash2, Trash, QrCode, X, Copy, Download, ExternalLink, Upload } from 'lucide-react';
import ScheduleImport from '@/components/schedule/ScheduleImport';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import { QRCodeSVG } from 'qrcode.react';
import { useSubjectLabel, formatSubjectLabel } from '@/hooks/useSubjectLabel';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

const generateTimeSlots = () => {
  const slots = [];
  for (let hour = 7; hour <= 16; hour++) {
    slots.push(`${hour.toString().padStart(2, '0')}:00`);
  }
  return slots;
};

const JENIS_SLOT = ['Pelajaran', 'Upacara', 'Istirahat', 'Ekstrakurikuler', 'Olahraga', 'Kegiatan Khusus', 'Lainnya'];

const SLOT_ICONS = {
  'Pelajaran': '📚',
  'Upacara': '🚩',
  'Istirahat': '☕',
  'Ekstrakurikuler': '🎯',
  'Olahraga': '⚽',
  'Kegiatan Khusus': '⭐',
  'Lainnya': '📌',
};

const SLOT_COLORS = {
  'Upacara': 'from-red-50 to-red-100 border-red-200 text-red-800',
  'Istirahat': 'from-yellow-50 to-yellow-100 border-yellow-200 text-yellow-800',
  'Ekstrakurikuler': 'from-green-50 to-green-100 border-green-200 text-green-800',
  'Olahraga': 'from-orange-50 to-orange-100 border-orange-200 text-orange-800',
  'Kegiatan Khusus': 'from-violet-50 to-violet-100 border-violet-200 text-violet-800',
  'Lainnya': 'from-gray-50 to-gray-100 border-gray-200 text-gray-800',
};

const initialFormState = {
  hari: '',
  kelas_id: '',
  jenis_slot: 'Pelajaran',
  mapel_id: '',
  jam_mulai: '',
  jam_selesai: '',
  guru_id: '',
  keterangan: ''
};

export default function Schedule() {
  const { canCreate, canEdit, canDelete } = usePageLock('schedule');
  const { isAdmin } = useSubjectLabel();
  const { classWord, studentWord, teacherWord } = useSchoolTerminology();
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress, bulkDeleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [filterClass, setFilterClass] = useState('all');
  const [conflictWarning, setConflictWarning] = useState('');
  
  const queryClient = useQueryClient();

  const { data: schedules = [], isLoading } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.Schedule.list()
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: async () => {
      const data = await base44.entities.Subject.list();
      return data.sort((a, b) => a.nama_mapel.localeCompare(b.nama_mapel));
    }
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: async () => {
      const data = await base44.entities.Teacher.list();
      return data.filter(t => t.status_aktif !== false).sort((a, b) => a.nama.localeCompare(b.nama));
    }
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    }
  });

  const handleCreateOrUpdate = async (data, isEdit, id) => {
    // Jika "Semua Kelas" dipilih, buat jadwal untuk setiap kelas
    if (!isEdit && data.kelas_id === 'semua_kelas') {
      const items = classes.map(cls => ({ ...data, kelas_id: cls.id }));
      for (const item of items) {
        await base44.entities.Schedule.create(item);
      }
      toast.success(`Jadwal berhasil ditambahkan ke ${classes.length} ${classWord.toLowerCase()}`);
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      handleClose();
      return;
    }

    const warning = checkConflict(data);
    if (warning) {
      setConflictWarning(warning);
      return;
    }
    
    if (isEdit) {
      await updateWithProgress(id, data, (id, data) => base44.entities.Schedule.update(id, data), {
        title: 'Memperbarui Jadwal',
        successMessage: 'Jadwal berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['schedules'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.Schedule.create(data), {
        title: 'Menambah Jadwal',
        successMessage: 'Jadwal berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['schedules'] }); handleClose(); }
      });
    }

    // Notifikasi WhatsApp ke guru pengampu (hanya jika diaktifkan di Pengaturan)
    const slotJenis = data.jenis_slot || 'Pelajaran';
    if (slotJenis === 'Pelajaran' && data.guru_id) {
      base44.functions.invoke('kintunNotify', { action: 'schedule', schedule: data }).catch(() => {});
    }
  };

  const handleDeleteSchedule = async (id) => {
    setDeleteDialogOpen(false);
    await deleteWithProgress(id, (id) => base44.entities.Schedule.delete(id), {
      title: 'Menghapus Jadwal',
      successMessage: 'Jadwal berhasil dihapus',
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['schedules'] })
    });
  };

  const [clearAllDialogOpen, setClearAllDialogOpen] = useState(false);

  const clearAllSchedules = async () => {
    setClearAllDialogOpen(false);
    await bulkDeleteWithProgress(schedules, (item) => base44.entities.Schedule.delete(item.id), {
      title: 'Menghapus Semua Jadwal',
      successMessage: 'Semua jadwal berhasil dihapus',
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['schedules'] })
    });
  };

  const checkConflict = (data) => {
    const isPelajaran = !data.jenis_slot || data.jenis_slot === 'Pelajaran';

    const conflicts = schedules.filter(s => {
      if (editingId && s.id === editingId) return false;
      if (s.hari !== data.hari) return false;

      const isTimeOverlap = (
        (data.jam_mulai >= s.jam_mulai && data.jam_mulai < s.jam_selesai) ||
        (data.jam_selesai > s.jam_mulai && data.jam_selesai <= s.jam_selesai) ||
        (data.jam_mulai <= s.jam_mulai && data.jam_selesai >= s.jam_selesai)
      );
      if (!isTimeOverlap) return false;

      const sIsPelajaran = !s.jenis_slot || s.jenis_slot === 'Pelajaran';

      // Cek bentrok kelas: hanya jika keduanya Pelajaran
      const kelasConflict = isPelajaran && sIsPelajaran && s.kelas_id === data.kelas_id;

      // Cek bentrok guru: hanya jika keduanya Pelajaran dan guru diisi
      const guruConflict = isPelajaran && sIsPelajaran && data.guru_id && s.guru_id && s.guru_id === data.guru_id;

      return kelasConflict || guruConflict;
    });

    if (conflicts.length > 0) {
      const conflict = conflicts[0];
      const conflictClass = classes.find(c => c.id === conflict.kelas_id)?.nama_kelas;
      const conflictTeacher = teachers.find(t => t.id === conflict.guru_id)?.nama;

      if (conflict.kelas_id === data.kelas_id) {
        return `Bentrok! ${conflictClass} sudah memiliki jadwal pelajaran pada waktu tersebut.`;
      }
      if (conflict.guru_id === data.guru_id) {
        return `Bentrok! ${conflictTeacher} sudah mengajar di ${classWord.toLowerCase()} lain pada waktu tersebut.`;
      }
    }
    return '';
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
    setConflictWarning('');
  };

  const handleEdit = (schedule) => {
    setFormData(schedule);
    setEditingId(schedule.id);
    setIsOpen(true);
  };

  const handleDelete = (schedule) => {
    setSelectedSchedule(schedule);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleCreateOrUpdate(formData, !!editingId, editingId);
  };

  const handleFormChange = (field, value) => {
    const newData = { ...formData, [field]: value };

    // Otomatis isi guru pengampu berdasarkan mapel yang dipilih
    if (field === 'mapel_id' && value) {
      const selectedSubject = subjects.find(s => s.id === value);
      if (selectedSubject?.guru_pengampu_id) {
        newData.guru_id = selectedSubject.guru_pengampu_id;
      }
    }

    setFormData(newData);
    
    const isPelajaran = !newData.jenis_slot || newData.jenis_slot === 'Pelajaran';
    const baseReady = newData.hari && newData.kelas_id && newData.jam_mulai && newData.jam_selesai;
    if (baseReady && (!isPelajaran || newData.guru_id)) {
      const warning = checkConflict(newData);
      setConflictWarning(warning);
    } else {
      setConflictWarning('');
    }
  };

  const getClassName = (classId) => classes.find(c => c.id === classId)?.nama_kelas || '-';
  const getSubjectName = (subjectId) => formatSubjectLabel(subjects.find(s => s.id === subjectId), teachers, isAdmin);
  const getTeacherName = (teacherId) => teachers.find(t => t.id === teacherId)?.nama || '-';

  const filteredSchedules = schedules.filter(s => {
    if (filterClass !== 'all' && s.kelas_id !== filterClass) return false;
    return true;
  });

  const getSchedulesForDay = (day) => {
    return filteredSchedules.filter(s => s.hari === day).sort((a, b) => {
      return a.jam_mulai.localeCompare(b.jam_mulai);
    });
  };

  const printToPDF = () => {
    const headers = DAYS;
    const maxSchedules = Math.max(...DAYS.map(day => getSchedulesForDay(day).length));
    const rows = [];
    
    for (let i = 0; i < maxSchedules; i++) {
      const row = [];
      DAYS.forEach(day => {
        const daySchedules = getSchedulesForDay(day);
        if (daySchedules[i]) {
          const s = daySchedules[i];
          const jenis = s.jenis_slot || 'Pelajaran';
          const mapelName = jenis === 'Pelajaran' ? (subjects.find(sub => sub.id === s.mapel_id)?.nama_mapel || '-') : (s.keterangan || jenis);
          row.push(mapelName);
        } else {
          row.push('-');
        }
      });
      rows.push(row);
    }
    
    const title = filterClass !== 'all' && filterClass
      ? `Jadwal Pelajaran ${classWord} ${getClassName(filterClass)}`
      : 'Jadwal Pelajaran';
    exportTableToPDF(title, headers, rows, '', '', schoolProfile);
  };

  const timeSlots = generateTimeSlots();

  const getSlotColor = (schedule) => {
    const jenis = schedule.jenis_slot || 'Pelajaran';
    if (jenis !== 'Pelajaran') return SLOT_COLORS[jenis] || SLOT_COLORS['Lainnya'];
    const colors = [
      'from-blue-50 to-blue-100 border-blue-200 text-blue-800',
      'from-purple-50 to-purple-100 border-purple-200 text-purple-800',
      'from-pink-50 to-pink-100 border-pink-200 text-pink-800',
      'from-teal-50 to-teal-100 border-teal-200 text-teal-800',
      'from-indigo-50 to-indigo-100 border-indigo-200 text-indigo-800',
      'from-rose-50 to-rose-100 border-rose-200 text-rose-800',
      'from-cyan-50 to-cyan-100 border-cyan-200 text-cyan-800',
      'from-amber-50 to-amber-100 border-amber-200 text-amber-800',
      'from-emerald-50 to-emerald-100 border-emerald-200 text-emerald-800',
      'from-lime-50 to-lime-100 border-lime-200 text-lime-800',
      'from-fuchsia-50 to-fuchsia-100 border-fuchsia-200 text-fuchsia-800',
    ];
    const index = subjects.findIndex(s => s.id === schedule.mapel_id);
    return colors[index % colors.length];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <PageHeader 
          title="📅 Jadwal Pelajaran" 
          description="Kelola jadwal mata pelajaran dengan mudah dan terstruktur"
          actions={
            <>
              <Button
                variant="outline"
                onClick={() => setShowQRModal(true)}
                className="shadow-sm hover:shadow-md transition-all border-2"
              >
                <QrCode className="w-4 h-4 mr-2" />
                QR Code
              </Button>
              <Button 
                variant="outline" 
                onClick={printToPDF}
                className="shadow-sm hover:shadow-md transition-all border-2"
              >
                <Printer className="w-4 h-4 mr-2" />
                Cetak PDF
              </Button>
              {canCreate && (
                <Button 
                  variant="outline" 
                  onClick={() => setShowImportModal(true)}
                  className="shadow-sm hover:shadow-md transition-all border-2"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Impor Jadwal
                </Button>
              )}
              {canDelete && (
                <Button 
                  variant="destructive" 
                  onClick={() => setClearAllDialogOpen(true)}
                  className="shadow-sm hover:shadow-md transition-all"
                  disabled={schedules.length === 0}
                >
                  <Trash className="w-4 h-4 mr-2" />
                  Kosongkan Jadwal
                </Button>
              )}
              {canCreate && (
                <Button 
                  onClick={() => setIsOpen(true)} 
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-md hover:shadow-lg transition-all"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Jadwal
                </Button>
              )}
            </>
          }
        />

        <div className="flex gap-4 mb-6">
          <Select value={filterClass} onValueChange={setFilterClass}>
            <SelectTrigger className="w-56 bg-white shadow-sm border-2 hover:border-blue-300 transition-colors">
              <SelectValue placeholder={`🎓 Filter ${classWord}`} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{`Semua ${classWord}`}</SelectItem>
              {classes.map((cls) => (
                <SelectItem key={cls.id} value={cls.id}>{cls.nama_kelas}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="bg-white rounded-2xl border-2 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gradient-to-r from-blue-600 to-blue-700">
                  {DAYS.map((day, idx) => (
                    <th key={day} className="border border-blue-500 p-3 font-bold text-white">
                      {['📅', '📘', '📗', '📙', '📕', '📔', '📓'][idx]} {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {DAYS.map(day => {
                    const daySchedules = getSchedulesForDay(day);
                    return (
                      <td key={day} className="border border-gray-200 p-2 align-top bg-slate-50/50">
                        <div className="flex flex-col gap-2">
                          {daySchedules.map(schedule => (
                            <div 
                              key={schedule.id} 
                              className={`bg-gradient-to-br ${getSlotColor(schedule)} border-2 rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200 cursor-pointer group relative`}
                              style={{ width: '140px', height: '140px', minWidth: '140px', minHeight: '140px', flexShrink: 0, padding: '10px' }}
                              onClick={() => handleEdit(schedule)}
                            >
                              {(canEdit || canDelete) && (
                                <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity flex gap-0.5 bg-white/90 backdrop-blur-sm rounded-lg p-0.5">
                                  {canEdit && (
                                    <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handleEdit(schedule); }} className="h-5 w-5 text-blue-600 hover:text-blue-700 hover:bg-blue-100">
                                      <Pencil className="h-2.5 w-2.5" />
                                    </Button>
                                  )}
                                  {canDelete && (
                                    <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handleDelete(schedule); }} className="h-5 w-5 text-red-600 hover:text-red-700 hover:bg-red-100">
                                      <Trash2 className="h-2.5 w-2.5" />
                                    </Button>
                                  )}
                                </div>
                              )}
                              <div className="text-xs font-bold mb-1 pr-10 leading-tight line-clamp-2">
                                 {SLOT_ICONS[schedule.jenis_slot || 'Pelajaran']}{' '}
                                 {schedule.jenis_slot && schedule.jenis_slot !== 'Pelajaran'
                                   ? (schedule.keterangan || schedule.jenis_slot)
                                   : getSubjectName(schedule.mapel_id)}
                               </div>
                               {(!schedule.jenis_slot || schedule.jenis_slot === 'Pelajaran') && schedule.keterangan && (
                                 <div className="text-xs italic opacity-75 mb-1 line-clamp-2 leading-tight">{schedule.keterangan}</div>
                               )}
                              {(!schedule.jenis_slot || schedule.jenis_slot === 'Pelajaran') && (
                                <div className="text-xs text-gray-700 mb-1 truncate">👨‍🏫 {getTeacherName(schedule.guru_id)}</div>
                              )}
                              <div className="flex flex-col gap-1 mt-auto">
                                <Badge variant="secondary" className="text-xs font-semibold w-fit max-w-full truncate">
                                  {getClassName(schedule.kelas_id)}
                                </Badge>
                                <span className="text-xs font-bold opacity-80">{schedule.jam_mulai}-{schedule.jam_selesai}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
              {editingId ? '✏️ Edit Jadwal' : '➕ Tambah Jadwal Baru'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {conflictWarning && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{conflictWarning}</AlertDescription>
              </Alert>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Hari *</Label>
                <Select value={formData.hari} onValueChange={(v) => handleFormChange('hari', v)}>
                  <SelectTrigger><SelectValue placeholder="Pilih Hari" /></SelectTrigger>
                  <SelectContent>
                    {DAYS.map((day) => (
                      <SelectItem key={day} value={day}>{day}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Jenis Slot *</Label>
                <Select value={formData.jenis_slot || 'Pelajaran'} onValueChange={(v) => handleFormChange('jenis_slot', v)}>
                  <SelectTrigger><SelectValue placeholder="Pilih Jenis" /></SelectTrigger>
                  <SelectContent>
                    {JENIS_SLOT.map((j) => (
                      <SelectItem key={j} value={j}>{SLOT_ICONS[j]} {j}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>{`${classWord} *`}</Label>
              <Select value={formData.kelas_id} onValueChange={(v) => handleFormChange('kelas_id', v)}>
                <SelectTrigger><SelectValue placeholder={`Pilih ${classWord}`} /></SelectTrigger>
                <SelectContent>
                  {!editingId && formData.jenis_slot && formData.jenis_slot !== 'Pelajaran' && (
                    <SelectItem value="semua_kelas">🏫 {`Semua ${classWord}`}</SelectItem>
                  )}
                  {classes.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>{cls.nama_kelas}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formData.kelas_id === 'semua_kelas' && (
                <p className="text-xs text-blue-600 mt-1">⚡ Jadwal akan ditambahkan ke semua {classes.length} {classWord.toLowerCase()} sekaligus</p>
              )}
            </div>
            {(!formData.jenis_slot || formData.jenis_slot === 'Pelajaran') && (
              <div>
                <Label>Mata Pelajaran *</Label>
                <Select value={formData.mapel_id} onValueChange={(v) => handleFormChange('mapel_id', v)}>
                  <SelectTrigger><SelectValue placeholder="Pilih Mapel" /></SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {subjects.map((subject) => (
                      <SelectItem key={subject.id} value={subject.id}>
                        {formatSubjectLabel(subject, teachers, isAdmin)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            {formData.jenis_slot && formData.jenis_slot !== 'Pelajaran' && (
              <div>
                <Label>Nama Kegiatan *</Label>
                <Input
                  value={formData.keterangan || ''}
                  onChange={(e) => handleFormChange('keterangan', e.target.value)}
                  placeholder={`Contoh: ${formData.jenis_slot === 'Istirahat' ? 'Istirahat 1' : formData.jenis_slot === 'Upacara' ? 'Upacara Bendera' : formData.jenis_slot}`}
                  required
                />
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Jam Mulai *</Label>
                <Input
                  type="time"
                  value={formData.jam_mulai}
                  onChange={(e) => handleFormChange('jam_mulai', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label>Jam Selesai *</Label>
                <Input
                  type="time"
                  value={formData.jam_selesai}
                  onChange={(e) => handleFormChange('jam_selesai', e.target.value)}
                  required
                />
              </div>
            </div>
            {(!formData.jenis_slot || formData.jenis_slot === 'Pelajaran') && (
              <div>
                <Label>{`${teacherWord} Pengampu`}</Label>
                <Select value={formData.guru_id} onValueChange={(v) => handleFormChange('guru_id', v)}>
                  <SelectTrigger><SelectValue placeholder={`Pilih ${teacherWord}`} /></SelectTrigger>
                  <SelectContent>
                    {teachers.map((teacher) => (
                      <SelectItem key={teacher.id} value={teacher.id}>{teacher.nama}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            {(!formData.jenis_slot || formData.jenis_slot === 'Pelajaran') && (
              <div>
                <Label>Keterangan Tambahan</Label>
                <Input
                  value={formData.keterangan || ''}
                  onChange={(e) => handleFormChange('keterangan', e.target.value)}
                  placeholder={`Contoh: Wajib seluruh ${studentWord.toLowerCase()}, Lapangan utama, dll.`}
                />
              </div>
            )}
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={handleClose} className="hover:bg-gray-100" disabled={isProcessing}>
                Batal
              </Button>
              <Button 
                type="submit" 
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-md" 
                disabled={!!conflictWarning || isProcessing}
              >
                {editingId ? '💾 Simpan Perubahan' : '➕ Tambah Jadwal'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl">🗑️ Hapus Jadwal?</AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              Anda yakin ingin menghapus jadwal ini? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="hover:bg-gray-100">Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDeleteSchedule(selectedSchedule?.id)}
              className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800"
              disabled={isProcessing}
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={clearAllDialogOpen} onOpenChange={setClearAllDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl">⚠️ Kosongkan Semua Jadwal?</AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              Anda yakin ingin menghapus SEMUA jadwal pelajaran? Tindakan ini tidak dapat dibatalkan dan akan menghapus {schedules.length} jadwal.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="hover:bg-gray-100">Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={clearAllSchedules}
              className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800"
              disabled={isProcessing}
            >
              Ya, Hapus Semua
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <ScheduleImport open={showImportModal} onOpenChange={setShowImportModal} />

      <LoadingOverlay {...loadingState} />

      {/* QR Code Modal */}
      {showQRModal && (() => {
        const publicUrl = `${window.location.origin}/PublicSchedule`;
        const handleCopyLink = () => {
          navigator.clipboard.writeText(publicUrl);
          toast.success('Link disalin!');
        };
        const handleDownloadQR = () => {
          const svg = document.getElementById('schedule-qr-svg');
          if (!svg) return;
          const svgData = new XMLSerializer().serializeToString(svg);
          const canvas = document.createElement('canvas');
          canvas.width = 400; canvas.height = 400;
          const ctx = canvas.getContext('2d');
          const img = new Image();
          img.onload = () => {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, 400, 400);
            ctx.drawImage(img, 0, 0, 400, 400);
            const link = document.createElement('a');
            link.download = 'qr-jadwal-pelajaran.png';
            link.href = canvas.toDataURL();
            link.click();
          };
          img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
        };
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setShowQRModal(false)}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">QR Code Jadwal Pelajaran Publik</h3>
                <button onClick={() => setShowQRModal(false)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
                  <X className="w-4 h-4 text-gray-600" />
                </button>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 flex justify-center mb-4">
                <QRCodeSVG id="schedule-qr-svg" value={publicUrl} size={220} level="H" includeMargin={false} />
              </div>
              <p className="text-xs text-gray-500 text-center mb-4 break-all">{publicUrl}</p>
              <div className="flex flex-col gap-2">
                <button onClick={handleDownloadQR} className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors">
                  <Download className="w-4 h-4" /> Unduh Barcode
                </button>
                <button onClick={handleCopyLink} className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg border-2 border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-sm transition-colors">
                  <Copy className="w-4 h-4" /> Salin Link
                </button>
                <a href="/PublicSchedule" target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg border-2 border-green-200 hover:bg-green-50 text-green-700 font-semibold text-sm transition-colors">
                  <ExternalLink className="w-4 h-4" /> Buka Halaman
                </a>
              </div>
            </div>
          </div>
        );
      })()}
      </div>
      );
      }