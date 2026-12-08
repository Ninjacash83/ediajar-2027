import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Save, Printer, Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from 'sonner';
import { format, startOfMonth, endOfMonth, parseISO, eachDayOfInterval } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const STATUS_OPTIONS = ['Hadir', 'Tidak Hadir'];

const STATUS_COLORS = {
  'Hadir': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  'Tidak Hadir': 'bg-red-100 text-red-700 border-red-200'
};

const NILAI_OPTIONS = [
  { value: 1, label: '1 - Kurang' },
  { value: 2, label: '2 - Cukup' },
  { value: 3, label: '3 - Baik' },
  { value: 4, label: '4 - Sangat Baik' }
];

export default function CocurricularAttendance() {
  const { canCreate, canEdit, canDelete } = usePageLock('cocurricular_attendance');
  const { t } = useSchoolTerminology();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [selectedKokurikuler, setSelectedKokurikuler] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [attendanceData, setAttendanceData] = useState({});
  const [viewMode, setViewMode] = useState('daily');
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  
  const queryClient = useQueryClient();

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: cocurriculars = [] } = useQuery({
    queryKey: ['cocurriculars'],
    queryFn: () => base44.entities.Cocurricular.list()
  });

  const { data: attendances = [] } = useQuery({
    queryKey: ['cocurricularAttendances'],
    queryFn: () => base44.entities.CocurricularAttendance.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    }
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.CocurricularAttendance.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cocurricularAttendances'] })
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CocurricularAttendance.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cocurricularAttendances'] })
  });

  const getExistingAttendance = (studentId, date) => {
    return attendances.find(a => a.siswa_id === studentId && a.tanggal === date && a.kokurikuler_id === selectedKokurikuler);
  };

  const handleStatusChange = (studentId, status) => {
    setAttendanceData(prev => ({
      ...prev,
      [studentId]: { 
        ...prev[studentId],
        status 
      }
    }));
  };

  const handleNilaiChange = (studentId, nilai) => {
    setAttendanceData(prev => ({
      ...prev,
      [studentId]: { 
        ...prev[studentId],
        nilai 
      }
    }));
  };

  const handleHadirSemua = () => {
    const newData = {};
    filteredStudents.forEach(student => {
      newData[student.id] = {
        status: 'Hadir',
        nilai: 3
      };
    });
    setAttendanceData(newData);
    toast.success('Semua siswa ditandai hadir');
  };

  const handleTidakHadirSemua = () => {
    const newData = {};
    filteredStudents.forEach(student => {
      newData[student.id] = {
        status: 'Tidak Hadir',
        nilai: null
      };
    });
    setAttendanceData(newData);
    toast.success('Semua siswa ditandai tidak hadir');
  };

  const handleDeleteByDate = async () => {
    if (!selectedDate || !selectedKokurikuler) {
      toast.error('Pilih tanggal dan kokurikuler terlebih dahulu');
      return;
    }

    setIsDeleting(true);
    try {
      const toDelete = attendances.filter(
        a => a.kokurikuler_id === selectedKokurikuler && a.tanggal === selectedDate
      );

      if (toDelete.length === 0) {
        toast.info('Tidak ada data kehadiran untuk dihapus');
        return;
      }

      await Promise.all(toDelete.map(a => base44.entities.CocurricularAttendance.delete(a.id)));
      
      queryClient.invalidateQueries({ queryKey: ['cocurricularAttendances'] });
      toast.success(`${toDelete.length} data kehadiran berhasil dihapus`);
      setShowDeleteDialog(false);
    } catch (error) {
      toast.error('Gagal menghapus data kehadiran');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSave = async () => {
    if (!selectedDate || !selectedKokurikuler) {
      toast.error('Pilih tanggal dan kokurikuler terlebih dahulu');
      return;
    }

    setIsSaving(true);
    try {
      const promises = Object.entries(attendanceData).map(([studentId, data]) => {
        const existing = getExistingAttendance(studentId, selectedDate);
        const payload = {
          siswa_id: studentId,
          kokurikuler_id: selectedKokurikuler,
          tanggal: selectedDate,
          status: data.status,
          nilai: data.nilai || null
        };

        if (existing) {
          return updateMutation.mutateAsync({ id: existing.id, data: payload });
        } else {
          return createMutation.mutateAsync(payload);
        }
      });

      await Promise.all(promises);
      toast.success('Kehadiran berhasil disimpan');
      setAttendanceData({});
    } finally {
      setIsSaving(false);
    }
  };

  const filteredStudents = students
    .filter(s => (!selectedClass || s.kelas_id === selectedClass) && !s.tanggal_keluar && !s.alasan_keluar)
    .sort((a, b) => a.nama.localeCompare(b.nama));

  const getMonthlyRecap = () => {
    if (!selectedMonth || !selectedKokurikuler) return [];
    
    const monthStart = startOfMonth(parseISO(selectedMonth + '-01'));
    const monthEnd = endOfMonth(monthStart);
    
    return filteredStudents.map(student => {
      const studentAttendances = attendances.filter(
        a => a.siswa_id === student.id && 
        a.kokurikuler_id === selectedKokurikuler &&
        a.tanggal >= format(monthStart, 'yyyy-MM-dd') && 
        a.tanggal <= format(monthEnd, 'yyyy-MM-dd')
      );
      
      const hadirAttendances = studentAttendances.filter(a => a.status === 'Hadir');
      const avgNilai = hadirAttendances.length > 0
        ? (hadirAttendances.reduce((sum, a) => sum + (a.nilai || 0), 0) / hadirAttendances.length).toFixed(1)
        : '-';
      
      return {
        student,
        hadir: hadirAttendances.length,
        tidakHadir: studentAttendances.filter(a => a.status === 'Tidak Hadir').length,
        rataRataNilai: avgNilai
      };
    });
  };



  const printDailyToPDF = () => {
    if (!selectedDate || !selectedKokurikuler) {
      toast.error('Pilih tanggal dan kokurikuler terlebih dahulu');
      return;
    }
    
    const kokurikuler = cocurriculars.find(k => k.id === selectedKokurikuler);
    const headers = ['No', 'Nama Siswa', t('Kelas'), 'Status', 'Nilai'];
    const rows = filteredStudents.map((student, idx) => {
      const existing = getExistingAttendance(student.id, selectedDate);
      const status = existing?.status || '-';
      const nilai = existing?.nilai ? `${existing.nilai} (${['Kurang', 'Cukup', 'Baik', 'Sangat Baik'][existing.nilai - 1]})` : '-';
      const cls = classes.find(c => c.id === student.kelas_id);
      return [idx + 1, student.nama, cls?.nama_kelas || '-', status, nilai];
    });
    
    const title = `Kehadiran Kokurikuler ${kokurikuler?.nama_kokurikuler} - ${format(parseISO(selectedDate), 'dd MMMM yyyy', { locale: id })}`;
    exportTableToPDF(title, headers, rows, '', '', schoolProfile);
  };

  const printMonthlyToPDF = () => {
    if (!selectedMonth || !selectedKokurikuler) {
      toast.error('Pilih bulan dan kokurikuler terlebih dahulu');
      return;
    }
    
    const kokurikuler = cocurriculars.find(k => k.id === selectedKokurikuler);
    const monthlyData = getMonthlyRecap();
    const headers = ['Nama Siswa', t('Kelas'), 'Hadir', 'Tidak Hadir', 'Rata-Rata Nilai'];
    const rows = monthlyData.map(m => {
      const cls = classes.find(c => c.id === m.student.kelas_id);
      return [m.student.nama, cls?.nama_kelas || '-', m.hadir, m.tidakHadir, m.rataRataNilai];
    });
    
    const title = `Rekap Kehadiran Kokurikuler ${kokurikuler?.nama_kokurikuler} - ${format(parseISO(selectedMonth + '-01'), 'MMMM yyyy', { locale: id })}`;
    exportTableToPDF(title, headers, rows, '', '', schoolProfile);
  };

  return (
    <div>
      <PageHeader 
        title="📖 Kehadiran Kokurikuler" 
        description="Kelola kehadiran siswa kokurikuler"
        actions={
          <div className="flex gap-2">
            {viewMode === 'daily' && canEdit && (
              <Button 
                variant="outline" 
                onClick={() => setShowDeleteDialog(true)} 
                disabled={!selectedKokurikuler || !selectedDate}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Hapus Kehadiran
              </Button>
            )}
            <Button variant="outline" onClick={viewMode === 'daily' ? printDailyToPDF : printMonthlyToPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
          </div>
        }
      />

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div>
              <Label>Kokurikuler *</Label>
              <Select value={selectedKokurikuler} onValueChange={setSelectedKokurikuler}>
                <SelectTrigger className="w-60">
                  <SelectValue placeholder="Pilih Kokurikuler" />
                </SelectTrigger>
                <SelectContent>
                  {cocurriculars.map((kokurikuler) => (
                    <SelectItem key={kokurikuler.id} value={kokurikuler.id}>{kokurikuler.nama_kokurikuler}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{t('Kelas')}</Label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder={t('Semua Kelas')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>{t('Semua Kelas')}</SelectItem>
                  {classes.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>{cls.nama_kelas}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Mode</Label>
              <Select value={viewMode} onValueChange={setViewMode}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Harian</SelectItem>
                  <SelectItem value="monthly">Rekap Bulanan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {viewMode === 'daily' ? (
              <div>
                <Label>Tanggal</Label>
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-48"
                />
              </div>
            ) : (
              <div>
                <Label>Bulan</Label>
                <Input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-48"
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {!selectedKokurikuler ? (
        <Card>
          <CardContent className="p-12 text-center text-gray-500">
            Pilih kokurikuler untuk melihat data kehadiran
          </CardContent>
        </Card>
      ) : viewMode === 'daily' ? (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">
                Kehadiran - {format(parseISO(selectedDate), 'EEEE, dd MMMM yyyy', { locale: id })}
              </CardTitle>
              {canEdit && (
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={handleHadirSemua} className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700">
                    Hadir Semua
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleTidakHadirSemua} className="bg-red-50 hover:bg-red-100 text-red-700">
                    Tidak Hadir Semua
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2">
                    <th className="text-left p-3">No</th>
                    <th className="text-left p-3">Nama Siswa</th>
                    <th className="text-left p-3">{t('Kelas')}</th>
                    <th className="text-center p-3">Status</th>
                    <th className="text-center p-3">Nilai</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-8 text-gray-500">Tidak ada data siswa</td>
                    </tr>
                  ) : (
                    filteredStudents.map((student, idx) => {
                      const existing = getExistingAttendance(student.id, selectedDate);
                      const currentData = attendanceData[student.id] || {};
                      const currentStatus = currentData.status || existing?.status || '';
                      const currentNilai = currentData.nilai || existing?.nilai || '';
                      const cls = classes.find(c => c.id === student.kelas_id);
                      
                      return (
                        <tr key={student.id} className="border-b hover:bg-gray-50">
                          <td className="p-3">{idx + 1}</td>
                          <td className="p-3 font-medium">{student.nama}</td>
                          <td className="p-3 text-sm text-gray-600">{cls?.nama_kelas}</td>
                          <td className="p-3">
                            {canEdit ? (
                              <div className="flex gap-1 justify-center flex-wrap">
                                {STATUS_OPTIONS.map(status => (
                                  <Button
                                    key={status}
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleStatusChange(student.id, status)}
                                    className={cn(
                                      "text-xs px-2 py-1",
                                      currentStatus === status ? STATUS_COLORS[status] : ''
                                    )}
                                  >
                                    {status}
                                  </Button>
                                ))}
                              </div>
                            ) : (
                              <div className="text-center">
                                {currentStatus ? (
                                  <span className={cn("px-2 py-1 rounded text-xs", STATUS_COLORS[currentStatus])}>
                                    {currentStatus}
                                  </span>
                                ) : '-'}
                              </div>
                            )}
                          </td>
                          <td className="p-3">
                            {canEdit ? (
                              <Select 
                                value={currentNilai?.toString() || ''} 
                                onValueChange={(value) => handleNilaiChange(student.id, parseInt(value))}
                              >
                                <SelectTrigger className="w-40 mx-auto">
                                  <SelectValue placeholder="Pilih Nilai" />
                                </SelectTrigger>
                                <SelectContent>
                                  {NILAI_OPTIONS.map(opt => (
                                    <SelectItem key={opt.value} value={opt.value.toString()}>
                                      {opt.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            ) : (
                              <div className="text-center">
                                {currentNilai ? NILAI_OPTIONS.find(o => o.value === currentNilai)?.label || '-' : '-'}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            
            {canEdit && filteredStudents.length > 0 && Object.keys(attendanceData).length > 0 && (
              <div className="mt-6 flex justify-end">
                <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700" disabled={isSaving}>
                  <Save className="w-4 h-4 mr-2" />
                  {isSaving ? 'Menyimpan...' : 'Simpan Kehadiran'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Rekap Bulanan - {format(parseISO(selectedMonth + '-01'), 'MMMM yyyy', { locale: id })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3">No</th>
                    <th className="text-left p-3">Nama Siswa</th>
                    <th className="text-left p-3">{t('Kelas')}</th>
                    <th className="text-center p-3">
                      <Badge className="bg-emerald-100 text-emerald-700">Hadir</Badge>
                    </th>
                    <th className="text-center p-3">
                      <Badge className="bg-red-100 text-red-700">Tidak Hadir</Badge>
                    </th>
                    <th className="text-center p-3">
                      <Badge className="bg-blue-100 text-blue-700">Rata-Rata Nilai</Badge>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {getMonthlyRecap().map((item, idx) => {
                    const cls = classes.find(c => c.id === item.student.kelas_id);
                    return (
                      <tr key={item.student.id} className="border-b hover:bg-gray-50">
                        <td className="p-3">{idx + 1}</td>
                        <td className="p-3 font-medium">{item.student.nama}</td>
                        <td className="p-3">{cls?.nama_kelas}</td>
                        <td className="p-3 text-center">
                          <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full">{item.hadir}</span>
                        </td>
                        <td className="p-3 text-center">
                          <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full">{item.tidakHadir}</span>
                        </td>
                        <td className="p-3 text-center">
                          <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-semibold">{item.rataRataNilai}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Kehadiran?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus semua data kehadiran kokurikuler {cocurriculars.find(k => k.id === selectedKokurikuler)?.nama_kokurikuler} pada tanggal {selectedDate ? format(parseISO(selectedDate), 'dd MMMM yyyy', { locale: id }) : ''}?
              <br /><br />
              Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Batal</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteByDate} 
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? 'Menghapus...' : 'Hapus'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}