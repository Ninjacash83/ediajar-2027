import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import useHolidayDates from '@/hooks/useHolidayDates';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Save, Printer, Trash2, Clock, Lock, Unlock } from 'lucide-react';

const ALL_DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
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
import { format, startOfMonth, endOfMonth, parseISO, getDaysInMonth, eachDayOfInterval } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const STATUS_OPTIONS = ['Hadir', 'Izin', 'Sakit', 'Alpa'];

const STATUS_COLORS = {
  'Hadir': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  'Izin': 'bg-blue-100 text-blue-700 border-blue-200',
  'Sakit': 'bg-amber-100 text-amber-700 border-amber-200',
  'Alpa': 'bg-red-100 text-red-700 border-red-200'
};

const STATUS_ACTIVE_COLORS = {
  'Hadir': 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-600',
  'Izin': 'bg-blue-500 hover:bg-blue-600 text-white border-blue-600',
  'Sakit': 'bg-amber-400 hover:bg-amber-500 text-white border-amber-500',
  'Alpa': 'bg-red-500 hover:bg-red-600 text-white border-red-600'
};

const STATUS_IDLE_COLORS = {
  'Hadir': 'bg-white hover:bg-gray-50 text-gray-600 border-gray-300',
  'Izin': 'bg-white hover:bg-gray-50 text-gray-600 border-gray-300',
  'Sakit': 'bg-white hover:bg-gray-50 text-gray-600 border-gray-300',
  'Alpa': 'bg-white hover:bg-gray-50 text-gray-600 border-gray-300'
};

export default function TeacherAttendance() {
  const { canCreate, canEdit } = usePageLock('teacher_attendance');
  const { teacherWord, t } = useSchoolTerminology();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [attendanceData, setAttendanceData] = useState({});
  const [viewMode, setViewMode] = useState('daily');
  const [selectedSemester, setSelectedSemester] = useState(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    // Semester 1 = Juli-Des tahun ini, Semester 2 = Jan-Juni tahun ini (TP tahun lalu/tahun ini)
    return month >= 7 ? `${year}-1` : `${year - 1}-2`;
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [offDays, setOffDays] = useState(() => {
    const saved = localStorage.getItem('teacher_offDays');
    return saved ? JSON.parse(saved) : ['Minggu'];
  });
  const [isLockedOffDays, setIsLockedOffDays] = useState(() => {
    const saved = localStorage.getItem('teacher_isLockedOffDays');
    return saved ? JSON.parse(saved) : false;
  });
  const holidayDates = useHolidayDates(selectedMonth, offDays);

  React.useEffect(() => {
    localStorage.setItem('teacher_offDays', JSON.stringify(offDays));
  }, [offDays]);

  React.useEffect(() => {
    localStorage.setItem('teacher_isLockedOffDays', JSON.stringify(isLockedOffDays));
  }, [isLockedOffDays]);
  
  const queryClient = useQueryClient();

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: async () => {
      const data = await base44.entities.Teacher.list();
      return data
        .filter(t => t.status_aktif !== false)
        .sort((a, b) => a.nama.localeCompare(b.nama));
    }
  });

  const { data: attendances = [] } = useQuery({
    queryKey: ['teacherAttendances'],
    queryFn: () => base44.entities.TeacherAttendance.list()
  });

  const { data: schedules = [] } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.Schedule.list()
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    }
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.TeacherAttendance.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teacherAttendances'] })
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.TeacherAttendance.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teacherAttendances'] })
  });

  const getExistingAttendance = (teacherId, date) => {
    return attendances.find(a => a.guru_id === teacherId && a.tanggal === date);
  };

  const handleStatusChange = (teacherId, status) => {
    setAttendanceData(prev => ({
      ...prev,
      [teacherId]: status
    }));
  };

  const handleSave = async () => {
    if (!selectedDate) {
      toast.error('Pilih tanggal terlebih dahulu');
      return;
    }

    setIsSaving(true);
    try {
      const promises = Object.entries(attendanceData).map(async ([teacherId, status]) => {
        const existing = getExistingAttendance(teacherId, selectedDate);
        
        // Hitung jam mengajar (hadir sesuai jadwal) dan jam kehadiran (hadir tanpa jadwal)
        const teachingHours = getTeachingHours(teacherId, selectedDate);
        
        const data = {
          guru_id: teacherId,
          tanggal: selectedDate,
          status,
          hadir_sesuai_jadwal: status === 'Hadir' ? teachingHours : 0,
          hadir_tanpa_jadwal: status === 'Hadir' && teachingHours === 0 ? 1 : 0,
          jam_masuk: existing?.jam_masuk || null,
          jam_pulang: existing?.jam_pulang || null
        };

        if (existing) {
          return updateMutation.mutateAsync({ id: existing.id, data });
        } else {
          return createMutation.mutateAsync(data);
        }
      });

      await Promise.all(promises);
      await queryClient.invalidateQueries({ queryKey: ['teacherAttendances'] });
      toast.success('Kehadiran berhasil disimpan');
      setAttendanceData({});
    } finally {
      setIsSaving(false);
    }
  };

  const handleSetAllStatus = (status) => {
    const newData = {};
    teachers.forEach(teacher => {
      newData[teacher.id] = status;
    });
    setAttendanceData(newData);
  };

  const handleDeleteByDate = async () => {
    if (!selectedDate) {
      toast.error('Pilih tanggal terlebih dahulu');
      return;
    }

    setIsDeleting(true);
    try {
      const toDelete = attendances.filter(a => a.tanggal === selectedDate);

      if (toDelete.length === 0) {
        toast.info('Tidak ada data kehadiran untuk dihapus');
        return;
      }

      await Promise.all(toDelete.map(a => base44.entities.TeacherAttendance.delete(a.id)));
      
      queryClient.invalidateQueries({ queryKey: ['teacherAttendances'] });
      toast.success(`${toDelete.length} data kehadiran berhasil dihapus`);
      setShowDeleteDialog(false);
    } catch (error) {
      toast.error('Gagal menghapus data kehadiran');
    } finally {
      setIsDeleting(false);
    }
  };

  // Get teaching hours for a teacher on a specific date
  const getTeachingHours = (teacherId, date) => {
    const dateObj = parseISO(date);
    const dayName = format(dateObj, 'EEEE', { locale: id });
    
    // Map day name to Indonesian
    const dayMap = {
      'Monday': 'Senin',
      'Tuesday': 'Selasa',
      'Wednesday': 'Rabu',
      'Thursday': 'Kamis',
      'Friday': 'Jumat',
      'Saturday': 'Sabtu',
      'Sunday': 'Minggu'
    };
    
    const indonesianDay = dayMap[format(dateObj, 'EEEE')] || dayName;
    
    const teacherSchedules = schedules.filter(
      s => s.guru_id === teacherId && s.hari === indonesianDay
    );
    
    // Calculate total teaching hours (JP)
    let totalHours = 0;
    teacherSchedules.forEach(schedule => {
      const subject = subjects.find(s => s.id === schedule.mapel_id);
      if (subject) {
        // Assume each schedule entry represents the subject's teaching hours
        totalHours += 1; // Each schedule entry = 1 teaching session
      }
    });
    
    return totalHours;
  };

  const getMonthlyRecap = () => {
    if (!selectedMonth) return [];
    
    const monthStart = startOfMonth(parseISO(selectedMonth + '-01'));
    const monthEnd = endOfMonth(monthStart);
    
    return teachers.map(teacher => {
      const teacherAttendances = attendances.filter(
        a => a.guru_id === teacher.id && 
        a.tanggal >= format(monthStart, 'yyyy-MM-dd') && 
        a.tanggal <= format(monthEnd, 'yyyy-MM-dd')
      );
      
      return {
        teacher,
        hadir: teacherAttendances.filter(a => a.status === 'Hadir').length,
        izin: teacherAttendances.filter(a => a.status === 'Izin').length,
        sakit: teacherAttendances.filter(a => a.status === 'Sakit').length,
        alpa: teacherAttendances.filter(a => a.status === 'Alpa').length,
      };
    });
  };

  const getMonthlyScheduleRecap = () => {
    if (!selectedMonth) return [];
    
    const monthStart = startOfMonth(parseISO(selectedMonth + '-01'));
    const monthEnd = endOfMonth(monthStart);
    
    return teachers.map(teacher => {
      const teacherAttendances = attendances.filter(
        a => a.guru_id === teacher.id && 
        a.tanggal >= format(monthStart, 'yyyy-MM-dd') && 
        a.tanggal <= format(monthEnd, 'yyyy-MM-dd')
      );
      
      let hadirDenganJadwal = 0;
      let hadirTanpaJadwal = 0;
      
      teacherAttendances.forEach(att => {
        if (att.status === 'Hadir') {
          const jp = getTeachingHours(teacher.id, att.tanggal);
          if (jp > 0) {
            hadirDenganJadwal += jp;
          } else {
            hadirTanpaJadwal += 1;
          }
        }
        // Izin, Sakit, Alpa = 0 JP
      });
      
      return {
        teacher,
        hadirDenganJadwal,
        hadirTanpaJadwal,
        totalJP: hadirDenganJadwal + hadirTanpaJadwal,
        hadir: teacherAttendances.filter(a => a.status === 'Hadir').length,
        izin: teacherAttendances.filter(a => a.status === 'Izin').length,
        sakit: teacherAttendances.filter(a => a.status === 'Sakit').length,
        alpa: teacherAttendances.filter(a => a.status === 'Alpa').length,
      };
    });
  };

  const getDateRecap = () => {
    if (!selectedMonth) return { teachers: [], days: [] };
    
    const monthStart = startOfMonth(parseISO(selectedMonth + '-01'));
    const monthEnd = endOfMonth(monthStart);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
    
    const teacherData = teachers.map(teacher => {
      const dailyStatus = {};
      days.forEach(day => {
        const dateStr = format(day, 'yyyy-MM-dd');
        const att = attendances.find(a => a.guru_id === teacher.id && a.tanggal === dateStr);
        const statusCode = att ? 
          (att.status === 'Hadir' ? 'H' : 
           att.status === 'Sakit' ? 'S' : 
           att.status === 'Izin' ? 'I' : 
           att.status === 'Alpa' ? 'A' : '-') : '-';
        dailyStatus[dateStr] = statusCode;
      });
      
      const hadir = Object.values(dailyStatus).filter(s => s === 'H').length;
      const sakit = Object.values(dailyStatus).filter(s => s === 'S').length;
      const izin = Object.values(dailyStatus).filter(s => s === 'I').length;
      const alpa = Object.values(dailyStatus).filter(s => s === 'A').length;
      
      return {
        teacher,
        dailyStatus,
        hadir,
        sakit,
        izin,
        alpa
      };
    });
    
    return { teachers: teacherData, days };
  };

  const printDailyToPDF = () => {
    if (!selectedDate) {
      toast.error('Pilih tanggal terlebih dahulu');
      return;
    }
    
    const headers = ['No', `Nama ${t('Guru')}`, 'NIP', 'Jabatan', 'Status', 'Masuk', 'Pulang'];
    const rows = teachers.map((teacher, idx) => {
      const existing = getExistingAttendance(teacher.id, selectedDate);
      const status = existing?.status || '-';
      const jamMasuk = existing?.jam_masuk || '-';
      const jamPulang = existing?.jam_pulang || '-';
      return [idx + 1, teacher.nama, teacher.nip || '-', teacher.jabatan, status, jamMasuk, jamPulang];
    });
    
    const title = `Kehadiran ${teacherWord} - ${format(parseISO(selectedDate), 'dd MMMM yyyy', { locale: id })}`;
    exportTableToPDF(title, headers, rows, '', '', schoolProfile);
  };

  const printMonthlyToPDF = () => {
    if (!selectedMonth) {
      toast.error('Pilih bulan terlebih dahulu');
      return;
    }
    
    const monthlyData = getMonthlyRecap();
    const headers = [`Nama ${t('Guru')}`, 'NIP', 'Jabatan', 'Hadir', 'Izin', 'Sakit', 'Alpa', 'Total'];
    const rows = monthlyData.map(m => [
      m.teacher.nama,
      m.teacher.nip || '-',
      m.teacher.jabatan,
      m.hadir,
      m.izin,
      m.sakit,
      m.alpa,
      m.hadir + m.izin + m.sakit + m.alpa
    ]);
    
    const title = `Rekap Kehadiran ${teacherWord} - ${format(parseISO(selectedMonth + '-01'), 'MMMM yyyy', { locale: id })}`;
    exportTableToPDF(title, headers, rows, '', '', schoolProfile);
  };

  const printScheduleToPDF = () => {
    if (!selectedMonth) {
      toast.error('Pilih bulan terlebih dahulu');
      return;
    }
    
    const scheduleData = getMonthlyScheduleRecap();
    const headers = [`Nama ${teacherWord}`, 'NIP', 'Jabatan', 'Hadir (Sesuai Jadwal)', 'Hadir (Tanpa Jadwal)', 'Total JP', 'Hadir', 'Izin', 'Sakit', 'Alpa'];
    const rows = scheduleData.map(m => [
      m.teacher.nama,
      m.teacher.nip || '-',
      m.teacher.jabatan,
      m.hadirDenganJadwal,
      m.hadirTanpaJadwal,
      m.totalJP,
      m.hadir,
      m.izin,
      m.sakit,
      m.alpa
    ]);
    
    const title = `Rekap Kehadiran Sesuai Jadwal - ${format(parseISO(selectedMonth + '-01'), 'MMMM yyyy', { locale: id })}`;
    exportTableToPDF(title, headers, rows, '', '', schoolProfile);
  };

  const buildKopHtml = (title) => {
    const sp = schoolProfile || {};
    const logoUrl = sp.logo_url || '';
    const logoKananUrl = sp.logo_kanan_url || '';
    const logoKiriHtml = logoUrl
      ? `<img src="${logoUrl}" alt="Logo" style="width:70px;height:70px;object-fit:contain;" />`
      : (logoKananUrl ? `<div style="width:70px;"></div>` : `<div style="width:70px;height:70px;border:2px solid #047857;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:20px;color:#047857;">🏫</div>`);
    const logoKananHtml = logoKananUrl
      ? `<img src="${logoKananUrl}" alt="Logo Kanan" style="width:70px;height:70px;object-fit:contain;" />`
      : (logoUrl ? `<div style="width:70px;"></div>` : '');
    const kontakLine = [sp.kontak ? `Telp: ${sp.kontak}` : '', sp.email ? `Email: ${sp.email}` : ''].filter(Boolean).join('  |  ');
    const wilayah = [sp.kelurahan, sp.kecamatan, sp.kabupaten, sp.provinsi].filter(Boolean).join(', ');
    return `
      <div class="kop-surat">
        <div class="kop-logo">${logoKiriHtml}</div>
        <div class="kop-info">
          ${sp.pemerintah ? `<p class="school-type">${sp.pemerintah}</p>` : ''}
          ${sp.naungan ? `<p class="school-type">${sp.naungan}</p>` : ''}
          <p class="school-name">${sp.nama_sekolah || 'Nama Sekolah'}</p>
          ${(sp.jalan || sp.kode_pos) ? `<p class="school-address">${[sp.jalan, sp.kode_pos ? `Kode Pos: ${sp.kode_pos}` : ''].filter(Boolean).join(', ')}</p>` : ''}
          ${kontakLine ? `<p class="school-address">${kontakLine}</p>` : ''}
          ${wilayah ? `<p class="school-address">${wilayah}</p>` : ''}
        </div>
        ${logoKananHtml ? `<div class="kop-logo">${logoKananHtml}</div>` : ''}
      </div>
      <div class="doc-title-section">
        <h2>${title}</h2>
      </div>
    `;
  };

  const buildKopStyles = () => `
    @page { margin: 10mm 15mm; }
    body { font-family: Arial, sans-serif; padding: 0; margin: 0; }
    .kop-surat { display:flex; align-items:center; gap:10px; padding-bottom:10px; border-bottom:4px double #047857; margin-bottom:8px; }
    .kop-logo { flex-shrink:0; }
    .kop-info { flex:1; text-align:center; }
    .kop-info .school-name { font-size:18px; font-weight:bold; color:#047857; text-transform:uppercase; letter-spacing:1px; margin:0 0 2px 0; }
    .kop-info .school-type { font-size:12px; color:#333; margin:0 0 2px 0; }
    .kop-info .school-address { font-size:11px; color:#555; margin:0 0 1px 0; }
    .doc-title-section { text-align:center; margin:10px 0 8px 0; }
    .doc-title-section h2 { margin:0; font-size:13px; font-weight:bold; color:#222; text-transform:uppercase; text-decoration:underline; }
    table { width:100%; border-collapse:collapse; margin-top:8px; font-size:9px; }
    th, td { border:1px solid #ccc; padding:4px 5px; text-align:center; }
    th { background-color:#047857; color:white; font-weight:bold; }
    .th-holiday { background-color:#fca5a5 !important; color:#b91c1c !important; }
    .td-holiday { background-color:#fff1f1 !important; }
    td.nama { text-align:left; font-weight:500; }
    .footer { margin-top:14px; text-align:right; font-size:9px; color:#666; }
    .signature-section { margin-top:30px; display:flex; justify-content:flex-end; font-size:10px; }
    .signature-box { text-align:center; width:160px; }
    .signature-box .sig-name { font-weight:bold; font-size:10px; }
    @media print { body { print-color-adjust:exact; -webkit-print-color-adjust:exact; } }
  `;

  const buildSignatureHtml = () => {
    const sp = schoolProfile || {};
    const kota = sp.kabupaten || '';
    const dateStr = new Date().toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' });
    return `
      <div class="signature-section">
        <div class="signature-box">
          <p>${kota}${kota ? ', ' : ''}${dateStr}</p>
          <p style="margin:2px 0 50px 0;">${sp.jenis_sekolah === 'Madrasah' ? 'Kepala Madrasah' : sp.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah'}</p>
          <div class="sig-name">${sp.kepala_sekolah || '(Nama)'}</div>
          ${sp.nip_kepala_sekolah ? `<div style="font-size:9px;">NIP. ${sp.nip_kepala_sekolah}</div>` : ''}
        </div>
      </div>
    `;
  };

  // Semester key: "{startYear}-{sem}" misal "2025-1" = Sem1 TP 2025/2026 (Jul-Des 2025)
  // "2025-2" = Sem2 TP 2025/2026 (Jan-Jun 2026)
  const getSemesterDateRange = (semesterKey) => {
    const [year, sem] = semesterKey.split('-').map(Number);
    if (sem === 1) return { start: `${year}-07-01`, end: `${year}-12-31` };
    return { start: `${year + 1}-01-01`, end: `${year + 1}-06-30` };
  };

  const getSemesterLabel = (semesterKey) => {
    const [year, sem] = semesterKey.split('-').map(Number);
    const tp = `${year}/${year + 1}`;
    if (sem === 1) return `Semester 1 (Ganjil) TP ${tp} - Juli s/d Desember ${year}`;
    return `Semester 2 (Genap) TP ${tp} - Januari s/d Juni ${year + 1}`;
  };

  // Daftar semester hanya untuk tahun pelajaran aktif
  const getSemesterOptions = () => {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    const activeTpStart = month >= 7 ? year : year - 1;
    return [
      { key: `${activeTpStart}-1`, label: `Semester 1 (Ganjil) TP ${activeTpStart}/${activeTpStart + 1}` },
      { key: `${activeTpStart}-2`, label: `Semester 2 (Genap) TP ${activeTpStart}/${activeTpStart + 1}` },
    ];
  };

  const getSemesterRecap = () => {
    if (!selectedSemester) return [];
    const { start, end } = getSemesterDateRange(selectedSemester);
    return teachers.map(teacher => {
      const teacherAttendances = attendances.filter(a => a.guru_id === teacher.id && a.tanggal >= start && a.tanggal <= end);
      return {
        teacher,
        hadir: teacherAttendances.filter(a => a.status === 'Hadir').length,
        izin: teacherAttendances.filter(a => a.status === 'Izin').length,
        sakit: teacherAttendances.filter(a => a.status === 'Sakit').length,
        alpa: teacherAttendances.filter(a => a.status === 'Alpa').length,
      };
    });
  };

  const printSemesterToPDF = () => {
    if (!selectedSemester) { toast.error('Pilih semester terlebih dahulu'); return; }
    const semesterData = getSemesterRecap();
    const headers = ['No', `Nama ${teacherWord}`, 'NIP', 'Jabatan', 'Hadir', 'Izin', 'Sakit', 'Alpa', 'Total'];
    const rows = semesterData.map((m, idx) => [idx+1, m.teacher.nama, m.teacher.nip || '-', m.teacher.jabatan, m.hadir, m.izin, m.sakit, m.alpa, m.hadir + m.izin + m.sakit + m.alpa]);
    const title = `Rekap Kehadiran ${teacherWord} Per Semester - ${getSemesterLabel(selectedSemester)}`;
    exportTableToPDF(title, headers, rows, '', '', schoolProfile);
  };

  const printDateRecapToPDF = () => {
    if (!selectedMonth) { toast.error('Pilih bulan terlebih dahulu'); return; }
    const { teachers: teacherData, days } = getDateRecap();
    const title = `Rekap Kehadiran Per Tanggal - ${format(parseISO(selectedMonth + '-01'), 'MMMM yyyy', { locale: id })}`;

    const headerCols = days.map(d => {
      const dateStr = format(d, 'yyyy-MM-dd');
      const isHol = holidayDates.has(dateStr);
      return `<th class="${isHol ? 'th-holiday' : ''}">${format(d, 'd')}<br/><span style="font-weight:normal;font-size:8px;">${format(d, 'EEE', { locale: id })}</span></th>`;
    }).join('');

    const bodyRows = teacherData.map((item, idx) => {
      const dayCells = days.map(d => {
        const dateStr = format(d, 'yyyy-MM-dd');
        const isHol = holidayDates.has(dateStr);
        const s = item.dailyStatus[dateStr];
        const color = s === 'H' ? '#065f46' : s === 'S' ? '#92400e' : s === 'I' ? '#1e40af' : s === 'A' ? '#991b1b' : '#ccc';
        return `<td class="${isHol ? 'td-holiday' : ''}" style="color:${color};font-weight:${s && s !== '-' ? 'bold' : 'normal'}">${s || '-'}</td>`;
      }).join('');
      return `<tr>
        <td>${idx + 1}</td>
        <td class="nama">${item.teacher.nama}</td>
        ${dayCells}
        <td style="background:#ecfdf5;color:#065f46;font-weight:bold;">${item.hadir}</td>
        <td style="background:#fffbeb;color:#92400e;font-weight:bold;">${item.sakit}</td>
        <td style="background:#eff6ff;color:#1e40af;font-weight:bold;">${item.izin}</td>
        <td style="background:#fef2f2;color:#991b1b;font-weight:bold;">${item.alpa}</td>
      </tr>`;
    }).join('');

    const pw = window.open('', '_blank');
    pw.document.write(`<!DOCTYPE html><html><head><title>${title}</title><style>${buildKopStyles()}</style></head><body>
      ${buildKopHtml(title)}
      <table>
        <thead><tr>
          <th>No</th><th style="text-align:left;min-width:150px;">Nama ${teacherWord}</th>
          ${headerCols}
          <th style="background:#065f46;">H</th><th style="background:#92400e;">S</th><th style="background:#1e40af;">I</th><th style="background:#991b1b;">A</th>
        </tr></thead>
        <tbody>${bodyRows}</tbody>
      </table>
      <div class="footer">Keterangan: H=Hadir, S=Sakit, I=Izin, A=Alpa &nbsp;|&nbsp; Kolom merah = hari libur &nbsp;|&nbsp; Dicetak: ${new Date().toLocaleDateString('id-ID')}</div>
      ${buildSignatureHtml()}
      <script>window.onload=function(){window.print();}</script>
    </body></html>`);
    pw.document.close();
  };

  const printTimeRecapToPDF = () => {
    if (!selectedMonth) { toast.error('Pilih bulan terlebih dahulu'); return; }
    const { teachers: timeData, days } = getTimeRecap();
    const title = `Rekap Jam Masuk/Pulang ${teacherWord} - ${format(parseISO(selectedMonth + '-01'), 'MMMM yyyy', { locale: id })}`;

    const headerCols = days.map(d => {
      const dateStr = format(d, 'yyyy-MM-dd');
      const isHol = holidayDates.has(dateStr);
      return `<th class="${isHol ? 'th-holiday' : ''}" style="min-width:70px;">${format(d, 'd')}<br/><span style="font-weight:normal;font-size:8px;">${format(d, 'EEE', { locale: id })}</span></th>`;
    }).join('');

    const bodyRows = timeData.map((item, idx) => {
      const dayCells = days.map(d => {
        const dateStr = format(d, 'yyyy-MM-dd');
        const isHol = holidayDates.has(dateStr);
        const t = item.dailyTimes[dateStr];
        const cellContent = t
          ? `<span style="color:#065f46;">${t.masuk || '-'}</span><br/><span style="color:#c2410c;">${t.pulang || '-'}</span>`
          : '<span style="color:#ccc;">-</span>';
        return `<td class="${isHol ? 'td-holiday' : ''}">${cellContent}</td>`;
      }).join('');
      return `<tr><td>${idx + 1}</td><td class="nama">${item.teacher.nama}</td>${dayCells}</tr>`;
    }).join('');

    const pw = window.open('', '_blank');
    pw.document.write(`<!DOCTYPE html><html><head><title>${title}</title><style>${buildKopStyles()}</style></head><body>
      ${buildKopHtml(title)}
      <table>
        <thead><tr>
          <th>No</th><th style="text-align:left;min-width:150px;">Nama ${teacherWord}</th>
          ${headerCols}
        </tr></thead>
        <tbody>${bodyRows}</tbody>
      </table>
      <div class="footer">Baris atas = Jam Masuk &nbsp;|&nbsp; Baris bawah = Jam Pulang &nbsp;|&nbsp; Kolom merah = hari libur &nbsp;|&nbsp; Dicetak: ${new Date().toLocaleDateString('id-ID')}</div>
      ${buildSignatureHtml()}
      <script>window.onload=function(){window.print();}</script>
    </body></html>`);
    pw.document.close();
  };

  const getTimeRecap = () => {
    if (!selectedMonth) return { teachers: [], days: [] };
    
    const monthStart = startOfMonth(parseISO(selectedMonth + '-01'));
    const monthEnd = endOfMonth(monthStart);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
    
    const teacherData = teachers.map(teacher => {
      const dailyTimes = {};
      days.forEach(day => {
        const dateStr = format(day, 'yyyy-MM-dd');
        const att = attendances.find(a => a.guru_id === teacher.id && a.tanggal === dateStr);
        dailyTimes[dateStr] = att ? {
          masuk: att.jam_masuk || null,
          pulang: att.jam_pulang || null
        } : null;
      });
      
      return {
        teacher,
        dailyTimes
      };
    });
    
    return { teachers: teacherData, days };
  };

  return (
    <div>
      <PageHeader 
        title={`Kehadiran ${teacherWord}`} 
        description={`Kelola absensi ${teacherWord.toLowerCase()} harian`}
        actions={
          <div className="flex gap-2">
            {viewMode === 'daily' && canEdit && (
              <Button 
                variant="outline" 
                onClick={() => setShowDeleteDialog(true)} 
                disabled={!selectedDate}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Hapus Kehadiran
              </Button>
            )}
            <Button variant="outline" onClick={
              viewMode === 'daily' ? printDailyToPDF : 
              viewMode === 'monthly' ? printMonthlyToPDF :
              viewMode === 'semester' ? printSemesterToPDF :
              viewMode === 'schedule' ? printScheduleToPDF :
              viewMode === 'timeRecap' ? printTimeRecapToPDF :
              viewMode === 'dateRecap' ? printDateRecapToPDF :
              printDailyToPDF
            }>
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
              <Label>Mode</Label>
              <Select value={viewMode} onValueChange={setViewMode}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Harian</SelectItem>
                  <SelectItem value="monthly">Rekap Bulanan</SelectItem>
                  <SelectItem value="semester">Rekap Per Semester</SelectItem>
                  <SelectItem value="schedule">Sesuai Jadwal</SelectItem>
                  <SelectItem value="dateRecap">Rekap Per Tanggal</SelectItem>
                  <SelectItem value="timeRecap">Rekap Jam Masuk/Pulang</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {viewMode === 'daily' ? (
              <div>
                <Label>Tanggal</Label>
                <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="w-48" />
              </div>
            ) : viewMode === 'semester' ? (
              <div>
                <Label>Semester</Label>
                <Select value={selectedSemester} onValueChange={setSelectedSemester}>
                  <SelectTrigger className="w-64">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {getSemesterOptions().map(opt => (
                      <SelectItem key={opt.key} value={opt.key}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div>
                <Label>Bulan</Label>
                <Input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="w-48" />
              </div>
            )}
            {viewMode === 'schedule' && viewMode !== 'dateRecap' && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800 max-w-md">
                <strong>Info:</strong> Hadir dengan jadwal = jumlah JP, Hadir tanpa jadwal = 1, Izin/Sakit/Alpa = 0
              </div>
            )}
            {(viewMode === 'dateRecap' || viewMode === 'timeRecap') && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Label>Hari Libur Mingguan</Label>
                  <button
                    type="button"
                    onClick={() => setIsLockedOffDays(!isLockedOffDays)}
                    className={cn(
                      "px-2 py-1 rounded text-xs font-semibold border transition-colors flex items-center gap-1",
                      isLockedOffDays
                        ? "bg-blue-100 text-blue-700 border-blue-300 hover:bg-blue-200"
                        : "bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200"
                    )}
                    title={isLockedOffDays ? "Klik untuk buka kunci" : "Klik untuk kunci pilihan"}
                  >
                    {isLockedOffDays ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                    {isLockedOffDays ? "Terkunci" : "Buka"}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1">
                  {ALL_DAYS.map(day => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => !isLockedOffDays && setOffDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day])}
                      disabled={isLockedOffDays}
                      className={cn(
                        "px-2 py-1 rounded text-xs font-semibold border transition-colors",
                        offDays.includes(day)
                          ? "bg-red-100 text-red-700 border-red-300"
                          : "bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200",
                        isLockedOffDays && "opacity-75 cursor-not-allowed"
                      )}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {viewMode === 'daily' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {`Daftar ${teacherWord}`} - {format(parseISO(selectedDate), 'EEEE, dd MMMM yyyy', { locale: id })}
            </CardTitle>
            {(canCreate || canEdit) && (
              <div className="flex gap-2 mt-2">
                {STATUS_OPTIONS.map(status => (
                  <Button
                    key={status}
                    variant="outline"
                    size="sm"
                    onClick={() => handleSetAllStatus(status)}
                    className={STATUS_ACTIVE_COLORS[status]}
                  >
                    Semua {status}
                  </Button>
                ))}
              </div>
            )}
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2">
                    <th className="text-left p-3">No</th>
                    <th className="text-left p-3">{`Nama ${teacherWord}`}</th>
                    <th className="text-left p-3">Jabatan</th>
                    <th className="text-center p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {teachers.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center py-8 text-gray-500">{`Tidak ada data ${teacherWord.toLowerCase()}`}</td>
                    </tr>
                  ) : (
                    teachers.map((teacher, idx) => {
                      const existing = getExistingAttendance(teacher.id, selectedDate);
                      const currentStatus = attendanceData[teacher.id] || existing?.status || '';
                      
                      return (
                        <tr key={teacher.id} className="border-b hover:bg-gray-50">
                          <td className="p-3">{idx + 1}</td>
                          <td className="p-3">
                            <p className="font-medium">{teacher.nama}</p>
                            {existing && (existing.jam_masuk || existing.jam_pulang) && (
                              <p className="text-xs text-gray-600 mt-1">
                                {existing.jam_masuk && `Masuk: ${existing.jam_masuk}`}
                                {existing.jam_masuk && existing.jam_pulang && ' • '}
                                {existing.jam_pulang && `Pulang: ${existing.jam_pulang}`}
                              </p>
                            )}
                          </td>
                          <td className="p-3 text-sm text-gray-600">{teacher.jabatan}</td>
                          <td className="p-3">
                            <div className="flex gap-1 justify-center flex-wrap">
                              {(canCreate || canEdit) ? (
                                STATUS_OPTIONS.map(status => (
                                  <Button
                                    key={status}
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleStatusChange(teacher.id, status)}
                                    className={cn(
                                      "text-xs px-2 py-1 font-semibold transition-all",
                                      currentStatus === status ? STATUS_ACTIVE_COLORS[status] : STATUS_IDLE_COLORS[status]
                                    )}
                                  >
                                    {status}
                                  </Button>
                                ))
                              ) : (
                                <Badge className={STATUS_COLORS[currentStatus] || 'bg-gray-100 text-gray-700'}>
                                  {currentStatus || '-'}
                                </Badge>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            
            {(canCreate || canEdit) && teachers.length > 0 && Object.keys(attendanceData).length > 0 && (
              <div className="mt-6 flex justify-end">
                <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700" disabled={isSaving}>
                  <Save className="w-4 h-4 mr-2" />
                  {isSaving ? 'Menyimpan...' : 'Simpan Kehadiran'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {viewMode === 'semester' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Rekap Per Semester - {getSemesterLabel(selectedSemester)}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3">No</th>
                    <th className="text-left p-3">{`Nama ${teacherWord}`}</th>
                    <th className="text-left p-3">Jabatan</th>
                    <th className="text-center p-3"><Badge className="bg-emerald-100 text-emerald-700">Hadir</Badge></th>
                    <th className="text-center p-3"><Badge className="bg-blue-100 text-blue-700">Izin</Badge></th>
                    <th className="text-center p-3"><Badge className="bg-amber-100 text-amber-700">Sakit</Badge></th>
                    <th className="text-center p-3"><Badge className="bg-red-100 text-red-700">Alpa</Badge></th>
                    <th className="text-center p-3">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {getSemesterRecap().map((item, idx) => (
                    <tr key={item.teacher.id} className="border-b hover:bg-gray-50">
                      <td className="p-3">{idx + 1}</td>
                      <td className="p-3 font-medium">{item.teacher.nama}</td>
                      <td className="p-3">{item.teacher.jabatan}</td>
                      <td className="p-3 text-center"><span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full">{item.hadir}</span></td>
                      <td className="p-3 text-center"><span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full">{item.izin}</span></td>
                      <td className="p-3 text-center"><span className="bg-amber-50 text-amber-700 px-3 py-1 rounded-full">{item.sakit}</span></td>
                      <td className="p-3 text-center"><span className="bg-red-50 text-red-700 px-3 py-1 rounded-full">{item.alpa}</span></td>
                      <td className="p-3 text-center font-semibold">{item.hadir + item.izin + item.sakit + item.alpa}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {viewMode === 'monthly' && (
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
                    <th className="text-left p-3">{`Nama ${teacherWord}`}</th>
                    <th className="text-left p-3">Jabatan</th>
                    <th className="text-center p-3">
                      <Badge className="bg-emerald-100 text-emerald-700">Hadir</Badge>
                    </th>
                    <th className="text-center p-3">
                      <Badge className="bg-blue-100 text-blue-700">Izin</Badge>
                    </th>
                    <th className="text-center p-3">
                      <Badge className="bg-amber-100 text-amber-700">Sakit</Badge>
                    </th>
                    <th className="text-center p-3">
                      <Badge className="bg-red-100 text-red-700">Alpa</Badge>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {getMonthlyRecap().map((item, idx) => (
                    <tr key={item.teacher.id} className="border-b hover:bg-gray-50">
                      <td className="p-3">{idx + 1}</td>
                      <td className="p-3 font-medium">{item.teacher.nama}</td>
                      <td className="p-3">{item.teacher.jabatan}</td>
                      <td className="p-3 text-center">
                        <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full">{item.hadir}</span>
                      </td>
                      <td className="p-3 text-center">
                        <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full">{item.izin}</span>
                      </td>
                      <td className="p-3 text-center">
                        <span className="bg-amber-50 text-amber-700 px-3 py-1 rounded-full">{item.sakit}</span>
                      </td>
                      <td className="p-3 text-center">
                        <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full">{item.alpa}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {viewMode === 'schedule' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Rekap Sesuai Jadwal - {format(parseISO(selectedMonth + '-01'), 'MMMM yyyy', { locale: id })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2">
                    <th className="text-left p-3">No</th>
                    <th className="text-left p-3">{`Nama ${teacherWord}`}</th>
                    <th className="text-left p-3">Jabatan</th>
                    <th className="text-center p-3 bg-green-50">
                      <div className="flex flex-col items-center">
                        <Badge className="bg-green-600 text-white mb-1">Hadir Sesuai Jadwal</Badge>
                        <span className="text-xs text-gray-500">JP</span>
                      </div>
                    </th>
                    <th className="text-center p-3 bg-cyan-50">
                      <div className="flex flex-col items-center">
                        <Badge className="bg-cyan-600 text-white mb-1">Hadir Tanpa Jadwal</Badge>
                        <span className="text-xs text-gray-500">JP</span>
                      </div>
                    </th>
                    <th className="text-center p-3 bg-purple-50">
                      <div className="flex flex-col items-center">
                        <Badge className="bg-purple-600 text-white mb-1">Total JP</Badge>
                        <span className="text-xs text-gray-500">Jam Pelajaran</span>
                      </div>
                    </th>
                    <th className="text-center p-3">
                      <Badge className="bg-emerald-100 text-emerald-700">Hadir</Badge>
                    </th>
                    <th className="text-center p-3">
                      <Badge className="bg-blue-100 text-blue-700">Izin</Badge>
                    </th>
                    <th className="text-center p-3">
                      <Badge className="bg-amber-100 text-amber-700">Sakit</Badge>
                    </th>
                    <th className="text-center p-3">
                      <Badge className="bg-red-100 text-red-700">Alpa</Badge>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {getMonthlyScheduleRecap().map((item, idx) => (
                    <tr key={item.teacher.id} className="border-b hover:bg-gray-50">
                      <td className="p-3">{idx + 1}</td>
                      <td className="p-3 font-medium">{item.teacher.nama}</td>
                      <td className="p-3">{item.teacher.jabatan}</td>
                      <td className="p-3 text-center">
                        <span className="bg-green-100 text-green-800 px-4 py-1 rounded-full font-semibold">
                          {item.hadirDenganJadwal}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <span className="bg-cyan-100 text-cyan-800 px-4 py-1 rounded-full font-semibold">
                          {item.hadirTanpaJadwal}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <span className="bg-purple-100 text-purple-800 px-4 py-1 rounded-full font-bold text-lg">
                          {item.totalJP}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full">{item.hadir}</span>
                      </td>
                      <td className="p-3 text-center">
                        <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full">{item.izin}</span>
                      </td>
                      <td className="p-3 text-center">
                        <span className="bg-amber-50 text-amber-700 px-3 py-1 rounded-full">{item.sakit}</span>
                      </td>
                      <td className="p-3 text-center">
                        <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full">{item.alpa}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {viewMode === 'dateRecap' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Rekap Per Tanggal - {format(parseISO(selectedMonth + '-01'), 'MMMM yyyy', { locale: id })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2">
                    <th className="text-left p-2 sticky left-0 bg-white z-10 border-r">No</th>
                    <th className="text-left p-2 sticky left-10 bg-white z-10 border-r min-w-[200px]">{`Nama ${teacherWord}`}</th>
                    {(() => {
                     const { days } = getDateRecap();
                     return days.map(day => {
                       const dateStr = format(day, 'yyyy-MM-dd');
                       const isHoliday = holidayDates.has(dateStr);
                       return (
                         <th key={dateStr} className={cn("text-center p-2 border-r", isHoliday && "bg-red-50")}>
                           <div className="flex flex-col">
                             <span className={cn("font-bold", isHoliday && "text-red-600")}>{format(day, 'd')}</span>
                             <span className={cn("text-xs", isHoliday ? "text-red-400" : "text-gray-500")}>{format(day, 'EEE', { locale: id })}</span>
                           </div>
                         </th>
                       );
                     });
                    })()}
                    <th className="text-center p-2 bg-emerald-50 border-r font-semibold">H</th>
                    <th className="text-center p-2 bg-amber-50 border-r font-semibold">S</th>
                    <th className="text-center p-2 bg-blue-50 border-r font-semibold">I</th>
                    <th className="text-center p-2 bg-red-50 font-semibold">A</th>
                    </tr>
                    </thead>
                    <tbody>
                    {(() => {
                    const { teachers: teacherData, days } = getDateRecap();
                    return teacherData.map((item, idx) => (
                     <tr key={item.teacher.id} className="border-b hover:bg-gray-50">
                       <td className="p-2 sticky left-0 bg-white z-10 border-r">{idx + 1}</td>
                       <td className="p-2 font-medium sticky left-10 bg-white z-10 border-r">{item.teacher.nama}</td>
                       {days.map(day => {
                         const dateStr = format(day, 'yyyy-MM-dd');
                         const status = item.dailyStatus[dateStr];
                         const isHoliday = holidayDates.has(dateStr);
                         return (
                           <td key={dateStr} className={cn("text-center p-2 border-r", isHoliday && "bg-red-50")}>
                              <span className={cn(
                                "px-2 py-1 rounded text-xs font-semibold",
                                status === 'H' && "bg-emerald-100 text-emerald-700",
                                status === 'S' && "bg-amber-100 text-amber-700",
                                status === 'I' && "bg-blue-100 text-blue-700",
                                status === 'A' && "bg-red-100 text-red-700",
                                status === '-' && "text-gray-300"
                              )}>
                                {status}
                              </span>
                            </td>
                          );
                        })}
                        <td className="text-center p-2 bg-emerald-50 border-r font-semibold">{item.hadir}</td>
                        <td className="text-center p-2 bg-amber-50 border-r font-semibold">{item.sakit}</td>
                        <td className="text-center p-2 bg-blue-50 border-r font-semibold">{item.izin}</td>
                        <td className="text-center p-2 bg-red-50 font-semibold">{item.alpa}</td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600"><strong>Keterangan:</strong> H = Hadir, S = Sakit, I = Izin, A = Alpa</p>
            </div>
          </CardContent>
        </Card>
      )}

      {viewMode === 'timeRecap' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Rekap Jam Masuk/Pulang - {format(parseISO(selectedMonth + '-01'), 'MMMM yyyy', { locale: id })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2">
                    <th className="text-left p-2 sticky left-0 bg-white z-10 border-r">No</th>
                    <th className="text-left p-2 sticky left-10 bg-white z-10 border-r min-w-[200px]">{`Nama ${teacherWord}`}</th>
                    {(() => {
                     const { days } = getTimeRecap();
                     return days.map(day => {
                       const dateStr = format(day, 'yyyy-MM-dd');
                       const isHoliday = holidayDates.has(dateStr);
                       return (
                         <th key={dateStr} className={cn("text-center p-2 border-r min-w-[120px]", isHoliday && "bg-red-50")}>
                           <div className="flex flex-col">
                             <span className={cn("font-bold", isHoliday && "text-red-600")}>{format(day, 'd')}</span>
                             <span className={cn("text-xs", isHoliday ? "text-red-400" : "text-gray-500")}>{format(day, 'EEE', { locale: id })}</span>
                           </div>
                         </th>
                       );
                     });
                    })()}
                    </tr>
                    </thead>
                    <tbody>
                    {(() => {
                    const { teachers: timeData, days } = getTimeRecap();
                    return timeData.map((item, idx) => (
                     <tr key={item.teacher.id} className="border-b hover:bg-gray-50">
                       <td className="p-2 sticky left-0 bg-white z-10 border-r">{idx + 1}</td>
                       <td className="p-2 font-medium sticky left-10 bg-white z-10 border-r">{item.teacher.nama}</td>
                       {days.map(day => {
                         const dateStr = format(day, 'yyyy-MM-dd');
                         const timeData = item.dailyTimes[dateStr];
                         const isHoliday = holidayDates.has(dateStr);

                         return (
                           <td key={dateStr} className={cn("text-center p-2 border-r", isHoliday && "bg-red-50")}>
                              {timeData ? (
                                <div className="flex flex-col items-center gap-0.5">
                                  <div className="flex items-center gap-1 text-xs">
                                    <Clock className="w-3 h-3 text-green-600" />
                                    <span className="font-semibold text-green-700">
                                      {timeData.masuk || '-'}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 text-xs">
                                    <Clock className="w-3 h-3 text-orange-600" />
                                    <span className="font-semibold text-orange-700">
                                      {timeData.pulang || '-'}
                                    </span>
                                  </div>
                                </div>
                              ) : (
                                <span className="text-gray-300">-</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-green-600" />
                  <span>Jam Masuk</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-orange-600" />
                  <span>Jam Pulang</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Kehadiran?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus semua data kehadiran {teacherWord.toLowerCase()} pada tanggal {selectedDate ? format(parseISO(selectedDate), 'dd MMMM yyyy', { locale: id }) : ''}?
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