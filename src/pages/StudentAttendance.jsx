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
import { Save, Printer, Trash2, Clock, AlertTriangle, Lock, Unlock } from 'lucide-react';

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
import { format, startOfMonth, endOfMonth, eachDayOfInterval, parseISO, getDaysInMonth } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import usePKBMClassFilter from '@/hooks/usePKBMClassFilter';
import PKBMFilters from '@/components/pkbm/PKBMFilters';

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

export default function StudentAttendance() {
  const { canCreate, canEdit } = usePageLock('student_attendance');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [attendanceData, setAttendanceData] = useState({});
  const [viewMode, setViewMode] = useState('daily');
  const [selectedSemester, setSelectedSemester] = useState(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    return month >= 7 ? `${year}-1` : `${year - 1}-2`;
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [pulangAwalData, setPulangAwalData] = useState({}); // { [studentId]: { jam, alasan } }
  const [showPulangAwalForm, setShowPulangAwalForm] = useState({}); // { [studentId]: bool }
  const [offDays, setOffDays] = useState(() => {
    const saved = localStorage.getItem('student_offDays');
    return saved ? JSON.parse(saved) : ['Minggu'];
  }); // hari libur mingguan
  const [isLockedOffDays, setIsLockedOffDays] = useState(() => {
    const saved = localStorage.getItem('student_isLockedOffDays');
    return saved ? JSON.parse(saved) : false;
  });
  const holidayDates = useHolidayDates(selectedMonth, offDays);

  useEffect(() => {
    localStorage.setItem('student_offDays', JSON.stringify(offDays));
  }, [offDays]);

  useEffect(() => {
    localStorage.setItem('student_isLockedOffDays', JSON.stringify(isLockedOffDays));
  }, [isLockedOffDays]);
  
  const queryClient = useQueryClient();

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: async () => {
      const data = await base44.entities.Student.list();
      return data.sort((a, b) => a.nama.localeCompare(b.nama));
    }
  });

  const { data: attendances = [] } = useQuery({
    queryKey: ['studentAttendances'],
    queryFn: () => base44.entities.StudentAttendance.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    }
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.StudentAttendance.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studentAttendances'] })
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.StudentAttendance.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studentAttendances'] })
  });

  const filteredStudents = students.filter(s => s.kelas_id === selectedClass && !s.tanggal_keluar && !s.alasan_keluar);

  const getExistingAttendance = (studentId, date) => {
    return attendances.find(a => a.siswa_id === studentId && a.tanggal === date);
  };

  const handleStatusChange = (studentId, status) => {
    setAttendanceData(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handlePulangAwalChange = (studentId, field, value) => {
    setPulangAwalData(prev => ({
      ...prev,
      [studentId]: { ...(prev[studentId] || {}), [field]: value }
    }));
  };

  const handleSavePulangAwal = async (studentId) => {
    const existing = getExistingAttendance(studentId, selectedDate);
    if (!existing) { toast.error(`${t('Siswa')} belum memiliki data kehadiran hari ini`); return; }
    const { jam, alasan } = pulangAwalData[studentId] || {};
    await updateMutation.mutateAsync({
      id: existing.id,
      data: { pulang_awal: true, jam_pulang_awal: jam || '', alasan_pulang_awal: alasan || '' }
    });
    toast.success('Keterangan pulang awal berhasil disimpan');
    setShowPulangAwalForm(prev => ({ ...prev, [studentId]: false }));
    queryClient.invalidateQueries({ queryKey: ['studentAttendances'] });
  };

  const handleSave = async () => {
    if (!selectedClass || !selectedDate) {
      toast.error(`Pilih ${classWord.toLowerCase()} dan tanggal terlebih dahulu`);
      return;
    }

    setIsSaving(true);
    try {
      const promises = Object.entries(attendanceData).map(async ([studentId, status]) => {
        // Check if duplicate exists (multiple records for same student, class, date)
        const existingRecords = attendances.filter(
          a => a.siswa_id === studentId && a.kelas_id === selectedClass && a.tanggal === selectedDate
        );
        
        const data = {
          siswa_id: studentId,
          kelas_id: selectedClass,
          tanggal: selectedDate,
          status
        };

        if (existingRecords.length > 0) {
          // Update the first record and delete duplicates
          await updateMutation.mutateAsync({ id: existingRecords[0].id, data });
          
          // Delete any duplicate records
          for (let i = 1; i < existingRecords.length; i++) {
            await base44.entities.StudentAttendance.delete(existingRecords[i].id);
          }
        } else {
          await createMutation.mutateAsync(data);
        }
      });

      await Promise.all(promises);
      toast.success('Kehadiran berhasil disimpan');
      setAttendanceData({});
      queryClient.invalidateQueries({ queryKey: ['studentAttendances'] });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSetAllStatus = (status) => {
    const newData = {};
    filteredStudents.forEach(student => {
      newData[student.id] = status;
    });
    setAttendanceData(newData);
  };

  const handleDeleteByDate = async () => {
    if (!selectedClass || !selectedDate) {
      toast.error(`Pilih ${classWord.toLowerCase()} dan tanggal terlebih dahulu`);
      return;
    }

    setIsDeleting(true);
    try {
      const toDelete = attendances.filter(
        a => a.kelas_id === selectedClass && a.tanggal === selectedDate
      );

      if (toDelete.length === 0) {
        toast.info('Tidak ada data kehadiran untuk dihapus');
        return;
      }

      await Promise.all(toDelete.map(a => base44.entities.StudentAttendance.delete(a.id)));
      
      queryClient.invalidateQueries({ queryKey: ['studentAttendances'] });
      toast.success(`${toDelete.length} data kehadiran berhasil dihapus`);
      setShowDeleteDialog(false);
    } catch (error) {
      toast.error('Gagal menghapus data kehadiran');
    } finally {
      setIsDeleting(false);
    }
  };

  // Monthly recap calculations
  const getMonthlyRecap = () => {
    if (!selectedClass || !selectedMonth) return [];
    
    const monthStart = startOfMonth(parseISO(selectedMonth + '-01'));
    const monthEnd = endOfMonth(monthStart);
    
    return filteredStudents.map(student => {
      const studentAttendances = attendances.filter(
        a => a.siswa_id === student.id && 
        a.tanggal >= format(monthStart, 'yyyy-MM-dd') && 
        a.tanggal <= format(monthEnd, 'yyyy-MM-dd')
      );
      
      // Count unique dates only (prevent duplicate counting)
      const uniqueDates = {};
      studentAttendances.forEach(a => {
        if (!uniqueDates[a.tanggal]) {
          uniqueDates[a.tanggal] = a.status;
        }
      });
      
      const statuses = Object.values(uniqueDates);
      
      return {
        student,
        hadir: statuses.filter(s => s === 'Hadir').length,
        izin: statuses.filter(s => s === 'Izin').length,
        sakit: statuses.filter(s => s === 'Sakit').length,
        alpa: statuses.filter(s => s === 'Alpa').length,
      };
    });
  };

  const getDateRecap = () => {
    if (!selectedClass || !selectedMonth) return { students: [], days: [] };
    
    const monthStart = startOfMonth(parseISO(selectedMonth + '-01'));
    const monthEnd = endOfMonth(monthStart);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
    
    const studentData = filteredStudents.map(student => {
      const dailyStatus = {};
      days.forEach(day => {
        const dateStr = format(day, 'yyyy-MM-dd');
        // Find first attendance record for this date (ignore duplicates)
        const att = attendances.find(a => a.siswa_id === student.id && a.tanggal === dateStr);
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
        student,
        dailyStatus,
        hadir,
        sakit,
        izin,
        alpa
      };
    });
    
    return { students: studentData, days };
  };

  const printDailyToPDF = () => {
    if (!selectedClass || !selectedDate) {
      toast.error(`Pilih ${classWord.toLowerCase()} dan tanggal terlebih dahulu`);
      return;
    }

    const className = getClassName(selectedClass);
    const title = `Kehadiran ${studentWord} ${className} - ${format(parseISO(selectedDate), 'dd MMMM yyyy', { locale: id })}`;

    const rows = filteredStudents.map((student, idx) => {
      const existing = getExistingAttendance(student.id, selectedDate);
      const status = existing?.status || '-';
      const jamMasuk = existing?.jam_masuk || '-';
      const jamPulang = existing?.jam_pulang || '-';
      const pulangAwal = existing?.pulang_awal
        ? `Ya${existing.jam_pulang_awal ? ` (${existing.jam_pulang_awal})` : ''}${existing.alasan_pulang_awal ? ` - ${existing.alasan_pulang_awal}` : ''}`
        : '-';
      return `<tr>
        <td>${idx + 1}</td>
        <td class="nama">${student.nama}</td>
        <td>${student.nis || '-'}</td>
        <td style="font-weight:bold;color:${status==='Hadir'?'#065f46':status==='Sakit'?'#92400e':status==='Izin'?'#1e40af':status==='Alpa'?'#991b1b':'#666'}">${status}</td>
        <td>${jamMasuk}</td>
        <td>${jamPulang}</td>
        <td style="color:${existing?.pulang_awal?'#c2410c':'#666'};font-size:8px;">${pulangAwal}</td>
      </tr>`;
    }).join('');

    const pw = window.open('', '_blank');
    pw.document.write(`<!DOCTYPE html><html><head><title>${title}</title><style>
      @page { size: A4; margin: 10mm 15mm; }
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
      th, td { border:1px solid #ccc; padding:4px 6px; text-align:center; }
      th { background-color:#047857; color:white; font-weight:bold; }
      td.nama { text-align:left; font-weight:500; }
      .footer { margin-top:14px; font-size:9px; color:#666; }
      .signature-section { margin-top:30px; display:flex; justify-content:flex-end; font-size:10px; }
      .signature-box { text-align:center; width:160px; }
      .signature-box .sig-name { font-weight:bold; font-size:10px; }
      @media print { body { print-color-adjust:exact; -webkit-print-color-adjust:exact; } }
    </style></head><body>
      ${buildKopHtml(title)}
      <table>
        <thead><tr>
          <th>No</th>
          <th style="text-align:left;min-width:150px;">Nama ${t('Siswa')}</th>
          <th>NIS</th>
          <th>Status</th>
          <th>Jam Masuk</th>
          <th>Jam Pulang</th>
          <th style="min-width:120px;">Pulang Awal / Keterangan</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="footer">Dicetak: ${new Date().toLocaleDateString('id-ID')}</div>
      ${buildSignatureHtml()}
      <script>window.onload=function(){window.print();}</script>
    </body></html>`);
    pw.document.close();
  };

  const printMonthlyToPDF = () => {
    if (!selectedClass || !selectedMonth) {
      toast.error(`Pilih ${classWord.toLowerCase()} dan bulan terlebih dahulu`);
      return;
    }
    
    const monthlyData = getMonthlyRecap();
    const className = getClassName(selectedClass);
    const headers = [`Nama ${t('Siswa')}`, 'NIS', 'Hadir', 'Izin', 'Sakit', 'Alpa', 'Total'];
    const rows = monthlyData.map(m => [
      m.student.nama,
      m.student.nis,
      m.hadir,
      m.izin,
      m.sakit,
      m.alpa,
      m.hadir + m.izin + m.sakit + m.alpa
    ]);
    
    const title = `Rekap Kehadiran ${studentWord} - ${className} - ${format(parseISO(selectedMonth + '-01'), 'MMMM yyyy', { locale: id })}`;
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
      <div class="doc-title-section"><h2>${title}</h2></div>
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

  const printDateRecapToPDF = () => {
    if (!selectedClass || !selectedMonth) { toast.error(`Pilih ${classWord.toLowerCase()} dan bulan terlebih dahulu`); return; }
    const { students: studentData, days } = getDateRecap();
    const className = getClassName(selectedClass);
    const title = `Rekap Kehadiran Per Tanggal - ${className} - ${format(parseISO(selectedMonth + '-01'), 'MMMM yyyy', { locale: id })}`;

    const headerCols = days.map(d => {
      const dateStr = format(d, 'yyyy-MM-dd');
      const isHol = holidayDates.has(dateStr);
      return `<th class="${isHol ? 'th-holiday' : ''}">${format(d, 'd')}<br/><span style="font-weight:normal;font-size:8px;">${format(d, 'EEE', { locale: id })}</span></th>`;
    }).join('');

    const bodyRows = studentData.map((item, idx) => {
      const dayCells = days.map(d => {
        const dateStr = format(d, 'yyyy-MM-dd');
        const isHol = holidayDates.has(dateStr);
        const s = item.dailyStatus[dateStr];
        const color = s === 'H' ? '#065f46' : s === 'S' ? '#92400e' : s === 'I' ? '#1e40af' : s === 'A' ? '#991b1b' : '#ccc';
        return `<td class="${isHol ? 'td-holiday' : ''}" style="color:${color};font-weight:${s && s !== '-' ? 'bold' : 'normal'}">${s || '-'}</td>`;
      }).join('');
      return `<tr>
        <td>${idx + 1}</td><td class="nama">${item.student.nama}</td>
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
          <th>No</th><th style="text-align:left;min-width:150px;">Nama ${t('Siswa')}</th>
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
    if (!selectedClass || !selectedMonth) { toast.error(`Pilih ${classWord.toLowerCase()} dan bulan terlebih dahulu`); return; }
    const { students: timeData, days } = getTimeRecap();
    const className = getClassName(selectedClass);
    const title = `Rekap Jam Masuk/Pulang - ${className} - ${format(parseISO(selectedMonth + '-01'), 'MMMM yyyy', { locale: id })}`;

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
      return `<tr><td>${idx + 1}</td><td class="nama">${item.student.nama}</td>${dayCells}</tr>`;
    }).join('');

    const pw = window.open('', '_blank');
    pw.document.write(`<!DOCTYPE html><html><head><title>${title}</title><style>${buildKopStyles()}</style></head><body>
      ${buildKopHtml(title)}
      <table>
        <thead><tr>
          <th>No</th><th style="text-align:left;min-width:150px;">Nama ${t('Siswa')}</th>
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
    if (!selectedClass || !selectedMonth) return { students: [], days: [] };
    
    const monthStart = startOfMonth(parseISO(selectedMonth + '-01'));
    const monthEnd = endOfMonth(monthStart);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
    
    const studentData = filteredStudents.map(student => {
      const dailyTimes = {};
      days.forEach(day => {
        const dateStr = format(day, 'yyyy-MM-dd');
        const att = attendances.find(a => a.siswa_id === student.id && a.tanggal === dateStr);
        dailyTimes[dateStr] = att ? {
          masuk: att.jam_masuk || null,
          pulang: att.jam_pulang || null
        } : null;
      });
      
      return {
        student,
        dailyTimes
      };
    });
    
    return { students: studentData, days };
  };

  const getClassName = (classId) => classes.find(c => c.id === classId)?.nama_kelas || '-';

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
    if (!selectedClass || !selectedSemester) return [];
    const { start, end } = getSemesterDateRange(selectedSemester);
    return filteredStudents.map(student => {
      const studentAttendances = attendances.filter(
        a => a.siswa_id === student.id && a.tanggal >= start && a.tanggal <= end
      );
      const uniqueDates = {};
      studentAttendances.forEach(a => { if (!uniqueDates[a.tanggal]) uniqueDates[a.tanggal] = a.status; });
      const statuses = Object.values(uniqueDates);
      return {
        student,
        hadir: statuses.filter(s => s === 'Hadir').length,
        izin: statuses.filter(s => s === 'Izin').length,
        sakit: statuses.filter(s => s === 'Sakit').length,
        alpa: statuses.filter(s => s === 'Alpa').length,
      };
    });
  };

  const printSemesterToPDF = () => {
    if (!selectedClass || !selectedSemester) { toast.error(`Pilih ${classWord.toLowerCase()} dan semester terlebih dahulu`); return; }
    const semesterData = getSemesterRecap();
    const className = getClassName(selectedClass);
    const headers = ['No', `Nama ${t('Siswa')}`, 'NIS', 'Hadir', 'Izin', 'Sakit', 'Alpa', 'Total'];
    const rows = semesterData.map((m, idx) => [idx+1, m.student.nama, m.student.nis || '-', m.hadir, m.izin, m.sakit, m.alpa, m.hadir + m.izin + m.sakit + m.alpa]);
    const title = `Rekap Kehadiran Per Semester - ${className} - ${getSemesterLabel(selectedSemester)}`;
    exportTableToPDF(title, headers, rows, '', '', schoolProfile);
  };

  const { studentWord, classWord, t } = useSchoolTerminology();
  const { filterWilayah, setFilterWilayah, filterPaket, setFilterPaket, filterClasses } = usePKBMClassFilter();
  const pkbmFilteredClasses = filterClasses(classes);

  return (
    <div>
      <PageHeader 
        title={`Kehadiran ${studentWord}`}
        description={`Kelola absensi ${studentWord.toLowerCase()} harian`}
        actions={
          <div className="flex gap-2">
            {viewMode === 'daily' && canEdit && (
              <Button 
                variant="outline" 
                onClick={() => setShowDeleteDialog(true)} 
                disabled={!selectedClass || !selectedDate}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Hapus Kehadiran
              </Button>
            )}
            <Button 
              variant="outline" 
              onClick={
                viewMode === 'daily' ? printDailyToPDF : 
                viewMode === 'monthly' ? printMonthlyToPDF :
                viewMode === 'semester' ? printSemesterToPDF :
                viewMode === 'timeRecap' ? printTimeRecapToPDF :
                printDateRecapToPDF
              } 
              disabled={!selectedClass}
            >
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
          </div>
        }
      />

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <PKBMFilters
              filterWilayah={filterWilayah} setFilterWilayah={setFilterWilayah}
              filterPaket={filterPaket} setFilterPaket={setFilterPaket}
            />
            <div>
              <Label>{classWord}</Label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder={`Pilih ${classWord}`} />
                </SelectTrigger>
                <SelectContent>
                  {pkbmFilteredClasses.map((cls) => (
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
                  <SelectItem value="semester">Rekap Per Semester</SelectItem>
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

      {selectedClass && viewMode === 'daily' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">
              Daftar Siswa - {getClassName(selectedClass)}
              <span className="text-sm font-normal text-gray-500 ml-2">
                ({format(parseISO(selectedDate), 'EEEE, dd MMMM yyyy', { locale: id })})
              </span>
            </CardTitle>
            {(canCreate || canEdit) && (
              <div className="flex gap-2">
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
            <div className="space-y-2">
              {filteredStudents.length === 0 ? (
                <p className="text-center py-8 text-gray-500">Tidak ada siswa di kelas ini</p>
              ) : (
                filteredStudents.map((student, idx) => {
                  const existing = getExistingAttendance(student.id, selectedDate);
                  const currentStatus = attendanceData[student.id] || existing?.status || '';
                  
                  const isPulangAwal = existing?.pulang_awal;
                  const isShowingForm = showPulangAwalForm[student.id];

                  return (
                    <div key={student.id} className={cn("p-3 rounded-lg", isPulangAwal ? "bg-orange-50 border border-orange-200" : "bg-gray-50")}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          <span className="w-8 h-8 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center text-sm font-medium">
                            {idx + 1}
                          </span>
                          <div className="flex-1">
                            <p className="font-medium">{student.nama}</p>
                            <p className="text-sm text-gray-500">NIS: {student.nis}</p>
                            {existing && (existing.jam_masuk || existing.jam_pulang) && (
                              <div className="flex items-center gap-2 mt-1 text-xs text-gray-600">
                                <Clock className="w-3 h-3" />
                                {existing.jam_masuk && <span>Masuk: {existing.jam_masuk}</span>}
                                {existing.jam_masuk && existing.jam_pulang && <span>•</span>}
                                {existing.jam_pulang && <span>Pulang: {existing.jam_pulang}</span>}
                              </div>
                            )}
                            {isPulangAwal && (
                              <div className="flex items-center gap-1 mt-1 text-xs text-orange-600 font-medium">
                                <AlertTriangle className="w-3 h-3" />
                                <span>Pulang lebih awal{existing.jam_pulang_awal ? ` pukul ${existing.jam_pulang_awal}` : ''}</span>
                                {existing.alasan_pulang_awal && <span className="text-gray-500 font-normal ml-1">— {existing.alasan_pulang_awal}</span>}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {(canCreate || canEdit) ? (
                            <>
                              {STATUS_OPTIONS.map(status => (
                                <Button
                                  key={status}
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleStatusChange(student.id, status)}
                                  className={cn(
                                    "min-w-16 font-semibold transition-all",
                                    currentStatus === status ? STATUS_ACTIVE_COLORS[status] : STATUS_IDLE_COLORS[status]
                                  )}
                                >
                                  {status}
                                </Button>
                              ))}
                              {existing && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setShowPulangAwalForm(prev => ({ ...prev, [student.id]: !isShowingForm }))}
                                  className={cn("text-orange-600 border-orange-300 hover:bg-orange-50", isPulangAwal && "bg-orange-100")}
                                  title="Catat pulang awal"
                                >
                                  <AlertTriangle className="w-3 h-3 mr-1" />
                                  Pulang Awal
                                </Button>
                              )}
                            </>
                          ) : (
                            <Badge className={STATUS_COLORS[currentStatus] || 'bg-gray-100 text-gray-700'}>
                              {currentStatus || '-'}
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Form Pulang Awal */}
                      {isShowingForm && (canCreate || canEdit) && (
                        <div className="mt-3 pt-3 border-t border-orange-200 flex flex-wrap gap-3 items-end">
                          <div>
                            <Label className="text-xs text-orange-700">Jam Pulang Awal</Label>
                            <Input
                              type="time"
                              className="w-36 mt-1"
                              value={pulangAwalData[student.id]?.jam || existing?.jam_pulang_awal || ''}
                              onChange={e => handlePulangAwalChange(student.id, 'jam', e.target.value)}
                            />
                          </div>
                          <div className="flex-1 min-w-48">
                            <Label className="text-xs text-orange-700">Alasan Pulang Awal</Label>
                            <Input
                              className="mt-1"
                              placeholder="Contoh: Sakit, keperluan keluarga..."
                              value={pulangAwalData[student.id]?.alasan || existing?.alasan_pulang_awal || ''}
                              onChange={e => handlePulangAwalChange(student.id, 'alasan', e.target.value)}
                            />
                          </div>
                          <Button
                            size="sm"
                            className="bg-orange-500 hover:bg-orange-600 text-white"
                            onClick={() => handleSavePulangAwal(student.id)}
                          >
                            <Save className="w-3 h-3 mr-1" />
                            Simpan
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
            
            {(canCreate || canEdit) && filteredStudents.length > 0 && Object.keys(attendanceData).length > 0 && (
              <div className="mt-6 flex justify-end">
                <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700" disabled={isSaving}>
                  <Save className="w-4 h-4 mr-2" />
                  {isSaving ? 'Menyimpan...' : 'Simpan Kehadiran'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {selectedClass && viewMode === 'monthly' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Rekap Bulanan - {getClassName(selectedClass)}
              <span className="text-sm font-normal text-gray-500 ml-2">
                ({format(parseISO(selectedMonth + '-01'), 'MMMM yyyy', { locale: id })})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3">No</th>
                    <th className="text-left p-3">Nama {t('Siswa')}</th>
                    <th className="text-left p-3">NIS</th>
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
                    <th className="text-center p-3">Rata-rata Masuk</th>
                    <th className="text-center p-3">Rata-rata Pulang</th>
                  </tr>
                </thead>
                <tbody>
                  {getMonthlyRecap().map((item, idx) => {
                    const studentAttendances = attendances.filter(
                      a => a.siswa_id === item.student.id && 
                      a.tanggal >= format(startOfMonth(parseISO(selectedMonth + '-01')), 'yyyy-MM-dd') && 
                      a.tanggal <= format(endOfMonth(parseISO(selectedMonth + '-01')), 'yyyy-MM-dd')
                    );
                    
                    const validMasuk = studentAttendances.filter(a => a.jam_masuk);
                    const validPulang = studentAttendances.filter(a => a.jam_pulang);
                    
                    const avgMasuk = validMasuk.length > 0 
                      ? validMasuk.reduce((sum, a) => {
                          const [h, m] = a.jam_masuk.split(':');
                          return sum + parseInt(h) * 60 + parseInt(m);
                        }, 0) / validMasuk.length
                      : null;
                    
                    const avgPulang = validPulang.length > 0
                      ? validPulang.reduce((sum, a) => {
                          const [h, m] = a.jam_pulang.split(':');
                          return sum + parseInt(h) * 60 + parseInt(m);
                        }, 0) / validPulang.length
                      : null;
                    
                    const formatAvgTime = (minutes) => {
                      if (!minutes) return '-';
                      const h = Math.floor(minutes / 60);
                      const m = Math.round(minutes % 60);
                      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
                    };
                    
                    return (
                      <tr key={item.student.id} className="border-b hover:bg-gray-50">
                        <td className="p-3">{idx + 1}</td>
                        <td className="p-3 font-medium">{item.student.nama}</td>
                        <td className="p-3">{item.student.nis}</td>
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
                        <td className="p-3 text-center text-sm">{formatAvgTime(avgMasuk)}</td>
                        <td className="p-3 text-center text-sm">{formatAvgTime(avgPulang)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {selectedClass && viewMode === 'semester' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Rekap Per Semester - {getClassName(selectedClass)}
              <span className="text-sm font-normal text-gray-500 ml-2">({getSemesterLabel(selectedSemester)})</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3">No</th>
                    <th className="text-left p-3">Nama {t('Siswa')}</th>
                    <th className="text-left p-3">NIS</th>
                    <th className="text-center p-3"><Badge className="bg-emerald-100 text-emerald-700">Hadir</Badge></th>
                    <th className="text-center p-3"><Badge className="bg-blue-100 text-blue-700">Izin</Badge></th>
                    <th className="text-center p-3"><Badge className="bg-amber-100 text-amber-700">Sakit</Badge></th>
                    <th className="text-center p-3"><Badge className="bg-red-100 text-red-700">Alpa</Badge></th>
                    <th className="text-center p-3">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {getSemesterRecap().map((item, idx) => (
                    <tr key={item.student.id} className="border-b hover:bg-gray-50">
                      <td className="p-3">{idx + 1}</td>
                      <td className="p-3 font-medium">{item.student.nama}</td>
                      <td className="p-3">{item.student.nis}</td>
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

      {selectedClass && viewMode === 'dateRecap' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Rekap Per Tanggal - {getClassName(selectedClass)}
              <span className="text-sm font-normal text-gray-500 ml-2">
                ({format(parseISO(selectedMonth + '-01'), 'MMMM yyyy', { locale: id })})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2">
                    <th className="text-left p-2 sticky left-0 bg-white z-10 border-r">No</th>
                    <th className="text-left p-2 sticky left-10 bg-white z-10 border-r min-w-[200px]">Nama {t('Siswa')}</th>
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
                    const { students: studentData, days } = getDateRecap();
                    return studentData.map((item, idx) => (
                     <tr key={item.student.id} className="border-b hover:bg-gray-50">
                       <td className="p-2 sticky left-0 bg-white z-10 border-r">{idx + 1}</td>
                       <td className="p-2 font-medium sticky left-10 bg-white z-10 border-r">{item.student.nama}</td>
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

      {selectedClass && viewMode === 'timeRecap' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Rekap Jam Masuk/Pulang - {getClassName(selectedClass)}
              <span className="text-sm font-normal text-gray-500 ml-2">
                ({format(parseISO(selectedMonth + '-01'), 'MMMM yyyy', { locale: id })})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2">
                    <th className="text-left p-2 sticky left-0 bg-white z-10 border-r">No</th>
                    <th className="text-left p-2 sticky left-10 bg-white z-10 border-r min-w-[200px]">Nama {t('Siswa')}</th>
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
                    const { students: timeData, days } = getTimeRecap();
                    return timeData.map((item, idx) => (
                     <tr key={item.student.id} className="border-b hover:bg-gray-50">
                       <td className="p-2 sticky left-0 bg-white z-10 border-r">{idx + 1}</td>
                       <td className="p-2 font-medium sticky left-10 bg-white z-10 border-r">{item.student.nama}</td>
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
              Apakah Anda yakin ingin menghapus semua data kehadiran siswa untuk kelas {getClassName(selectedClass)} pada tanggal {selectedDate ? format(parseISO(selectedDate), 'dd MMMM yyyy', { locale: id }) : ''}?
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