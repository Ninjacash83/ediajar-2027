import React, { useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertTriangle, Users, TrendingUp, Printer, AlertCircle, CheckCircle, UserX } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const BATAS_POIN = 50;
const BATAS_ALPA = 3;
const COLORS = ['#f59e0b', '#f97316', '#ef4444'];

export default function ViolationDashboard() {
  const { t, classWord, studentWord } = useSchoolTerminology();
  const { isViewOnly } = usePageLock('violation_dashboard');
  const [batasPoin, setBatasPoin] = useState(String(BATAS_POIN));
  const [batasAlpa, setBatasAlpa] = useState(String(BATAS_ALPA));
  const [suratDialogOpen, setSuratDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [filterKelas, setFilterKelas] = useState('all');
  const [activeTab, setActiveTab] = useState('pelanggaran');
  const [nomorSurat, setNomorSurat] = useState('');
  const [hariPanggilan, setHariPanggilan] = useState('');
  const [tanggalPanggilan, setTanggalPanggilan] = useState('');
  const [jamPanggilan, setJamPanggilan] = useState('');
  const suratRef = useRef(null);

  const { data: violations = [] } = useQuery({
    queryKey: ['violations'],
    queryFn: () => base44.entities.Violation.list()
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
    }
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list()
  });

  const { data: attendances = [] } = useQuery({
    queryKey: ['studentAttendance'],
    queryFn: () => base44.entities.StudentAttendance.list()
  });

  const { data: achievements = [] } = useQuery({
    queryKey: ['achievements'],
    queryFn: () => base44.entities.StudentAchievement.list()
  });

  // Hitung total poin per siswa
  const studentStats = students
    .filter(s => !s.tanggal_keluar && !s.alasan_keluar && (filterKelas === 'all' || s.kelas_id === filterKelas))
    .map(student => {
      const studentViolations = violations.filter(v => v.siswa_id === student.id);
      const totalPoin = studentViolations.reduce((sum, v) => sum + (v.poin || 0), 0);
      const jumlahPelanggaran = studentViolations.length;
      const kelas = classes.find(c => c.id === student.kelas_id);
      const waliKelas = kelas?.wali_kelas_id ? teachers.find(t => t.id === kelas.wali_kelas_id) : null;
      const ringan = studentViolations.filter(v => v.jenis_pelanggaran === 'Ringan').length;
      const sedang = studentViolations.filter(v => v.jenis_pelanggaran === 'Sedang').length;
      const berat = studentViolations.filter(v => v.jenis_pelanggaran === 'Berat').length;
      // Data kehadiran siswa
      const studentAttendances = attendances.filter(a => a.siswa_id === student.id);
      const totalAlpa = studentAttendances.filter(a => a.status === 'Alpa').length;
      const totalIzin = studentAttendances.filter(a => a.status === 'Izin').length;
      const totalSakit = studentAttendances.filter(a => a.status === 'Sakit').length;
      const alpaRecords = studentAttendances.filter(a => a.status === 'Alpa').sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));
      const studentAchievements = achievements.filter(a => a.siswa_id === student.id);
      const totalPoinPrestasi = studentAchievements.reduce((sum, a) => sum + (a.poin_prestasi || 0), 0);
      const netPoin = totalPoinPrestasi - totalPoin;
      return {
        ...student,
        totalPoin,
        jumlahPelanggaran,
        namaKelas: kelas?.nama_kelas || '-',
        namaWaliKelas: waliKelas?.nama || '-',
        nipWaliKelas: waliKelas?.nip || '-',
        ringan, sedang, berat,
        violations: studentViolations,
        totalAlpa, totalIzin, totalSakit,
        alpaRecords,
        totalPoinPrestasi,
        netPoin
      };
    })
    .filter(s => s.jumlahPelanggaran > 0 || s.totalAlpa > 0)
    .sort((a, b) => b.totalPoin - a.totalPoin);

  const batasPoinNum = Number(batasPoin) || 0;
  const batasAlpaNum = Number(batasAlpa) || 0;

  const melebihiBatas = studentStats.filter(s => batasPoinNum > 0 && s.totalPoin >= batasPoinNum);
  const mendekatiAbatas = studentStats.filter(s => batasPoinNum > 0 && s.totalPoin >= batasPoinNum * 0.7 && s.totalPoin < batasPoinNum);

  // Siswa dengan alpa melebihi batas
  const siswaAlpaBanyak = studentStats.filter(s => batasAlpaNum > 0 && s.totalAlpa >= batasAlpaNum);

  // Hanya siswa bermasalah kehadiran (tanpa pelanggaran poin) untuk tab kehadiran
  const siswaKehadiranStats = students
    .filter(s => !s.tanggal_keluar && !s.alasan_keluar && (filterKelas === 'all' || s.kelas_id === filterKelas))
    .map(student => {
      const kelas = classes.find(c => c.id === student.kelas_id);
      const waliKelas = kelas?.wali_kelas_id ? teachers.find(t => t.id === kelas.wali_kelas_id) : null;
      const studentAttendances = attendances.filter(a => a.siswa_id === student.id);
      const totalAlpa = studentAttendances.filter(a => a.status === 'Alpa').length;
      const totalIzin = studentAttendances.filter(a => a.status === 'Izin').length;
      const totalSakit = studentAttendances.filter(a => a.status === 'Sakit').length;
      const alpaRecords = studentAttendances.filter(a => a.status === 'Alpa').sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));
      const studentViolations = violations.filter(v => v.siswa_id === student.id);
      const totalPoin = studentViolations.reduce((sum, v) => sum + (v.poin || 0), 0);
      const jumlahPelanggaran = studentViolations.length;
      return {
        ...student,
        namaKelas: kelas?.nama_kelas || '-',
        namaWaliKelas: waliKelas?.nama || '-',
        nipWaliKelas: waliKelas?.nip || '-',
        totalAlpa, totalIzin, totalSakit, alpaRecords,
        totalPoin, jumlahPelanggaran,
        violations: studentViolations
      };
    })
    .filter(s => batasAlpaNum > 0 && s.totalAlpa >= batasAlpaNum)
    .sort((a, b) => b.totalAlpa - a.totalAlpa);

  // Data untuk chart kategori
  const kategoriData = ['Kedisiplinan', 'Ketertiban', 'Kebersihan', 'Kesopanan', 'Lainnya'].map(k => ({
    name: k,
    jumlah: violations.filter(v => v.kategori === k).length
  })).filter(d => d.jumlah > 0);

  // Data pie chart jenis
  const jenisData = [
    { name: 'Ringan', value: violations.filter(v => v.jenis_pelanggaran === 'Ringan').length },
    { name: 'Sedang', value: violations.filter(v => v.jenis_pelanggaran === 'Sedang').length },
    { name: 'Berat', value: violations.filter(v => v.jenis_pelanggaran === 'Berat').length },
  ].filter(d => d.value > 0);

  // Top 10 siswa poin tertinggi untuk chart
  const topChartData = studentStats.slice(0, 10).map(s => ({
    nama: s.nama.split(' ')[0],
    poin: s.totalPoin,
    fill: s.totalPoin >= batasPoinNum ? '#ef4444' : s.totalPoin >= batasPoinNum * 0.7 ? '#f97316' : '#3b82f6'
  }));

  const handleCetakSurat = (student) => {
    setSelectedStudent(student);
    setNomorSurat('');
    setHariPanggilan('');
    setTanggalPanggilan('');
    setJamPanggilan('');
    setSuratDialogOpen(true);
  };

  const handlePrintSurat = () => {
    if (!selectedStudent) return;
    const s = selectedStudent;
    const logoKiriHtml = schoolProfile?.logo_url
      ? `<img src="${schoolProfile.logo_url}" style="width:70px;height:70px;object-fit:contain;" />`
      : '';
    const logoKananHtml = schoolProfile?.logo_kanan_url
      ? `<img src="${schoolProfile.logo_kanan_url}" style="width:70px;height:70px;object-fit:contain;" />`
      : '';
    const alamat = [schoolProfile?.jalan, schoolProfile?.kelurahan, schoolProfile?.kecamatan].filter(Boolean).join(', ');
    const rincianRows = (s.violations || []).map((v, i) => `
      <tr>
        <td style="border:1px solid #999;padding:4px 8px;">${i + 1}</td>
        <td style="border:1px solid #999;padding:4px 8px;">${format(new Date(v.tanggal), 'dd/MM/yyyy')}</td>
        <td style="border:1px solid #999;padding:4px 8px;">${v.jenis_pelanggaran}</td>
        <td style="border:1px solid #999;padding:4px 8px;">${v.deskripsi}</td>
        <td style="border:1px solid #999;padding:4px 8px;text-align:center;">${v.poin || 0}</td>
      </tr>
    `).join('');

    const alpaRows = (s.alpaRecords || []).map((a, i) => `
      <tr>
        <td style="border:1px solid #999;padding:4px 8px;">${i + 1}</td>
        <td style="border:1px solid #999;padding:4px 8px;">${format(new Date(a.tanggal), 'dd MMMM yyyy', { locale: localeId })}</td>
        <td style="border:1px solid #999;padding:4px 8px;color:#c00;font-weight:bold;">Alpa</td>
      </tr>
    `).join('');

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Surat Panggilan Orang Tua</title>
        <style>
          @media print { body { margin: 0; } }
          body { font-family: 'Times New Roman', Times, serif; font-size: 12pt; color: #000; margin: 40px 50px; }
          table { width: 100%; border-collapse: collapse; }
          td { vertical-align: top; }
        </style>
      </head>
      <body>
        <!-- KOP SURAT -->
        <div style="display:flex;align-items:flex-start;gap:16px;border-bottom:4px double #047857;padding-bottom:12px;margin-bottom:20px;">
          <div style="flex-shrink:0;">${logoKiriHtml}</div>
          <div style="flex:1;text-align:center;">
            ${schoolProfile?.naungan ? `<p style="font-weight:bold;font-size:11pt;color:#047857;margin:0 0 2px 0;">${schoolProfile.naungan}</p>` : ''}
            <p style="font-weight:bold;font-size:14pt;text-transform:uppercase;margin:0 0 4px 0;color:#047857;letter-spacing:1px;">${schoolProfile?.nama_sekolah || 'NAMA SEKOLAH'}</p>
            ${(schoolProfile?.jalan || schoolProfile?.kode_pos) ? `<p style="margin:0 0 2px 0;font-size:11pt;color:#555;">${[schoolProfile?.jalan || '', schoolProfile?.kode_pos ? 'Kode Pos: ' + schoolProfile.kode_pos : ''].filter(Boolean).join(', ')}</p>` : ''}
            <p style="margin:0 0 2px 0;font-size:11pt;color:#555;">${[schoolProfile?.kontak ? 'Telp: ' + schoolProfile.kontak : '', schoolProfile?.email ? 'Email: ' + schoolProfile.email : ''].filter(Boolean).join('  |  ')}</p>
            ${(schoolProfile?.kelurahan || schoolProfile?.kecamatan || schoolProfile?.kabupaten || schoolProfile?.provinsi) ? `<p style="margin:0;font-size:11pt;color:#555;">${[schoolProfile?.kelurahan, schoolProfile?.kecamatan, schoolProfile?.kabupaten, schoolProfile?.provinsi].filter(Boolean).join(', ')}</p>` : ''}
          </div>
          <div style="flex-shrink:0;">${logoKananHtml}</div>
        </div>

        <!-- JUDUL -->
        <div style="text-align:center;margin-bottom:20px;">
          <p style="font-weight:bold;font-size:13pt;text-decoration:underline;text-transform:uppercase;margin:0 0 4px 0;">SURAT PANGGILAN ORANG TUA / WALI MURID</p>
          <p style="font-size:11pt;margin:0;">Nomor: ${nomorSurat || '…… / …… / ' + new Date().getFullYear()}</p>
        </div>

        <!-- ISI -->
        <p style="margin-bottom:8px;line-height:1.8;">Yang bertanda tangan di bawah ini, Kepala ${schoolProfile?.nama_sekolah || 'Sekolah'}, dengan ini memanggil Orang Tua/Wali murid dari siswa:</p>
        <table style="width:60%;margin-bottom:12px;">
          <tbody>
            <tr><td style="width:180px;padding:2px 0;">Nama ${studentWord}</td><td style="width:12px;">:</td><td style="font-weight:bold;">${s.nama}</td></tr>
            <tr><td style="padding:2px 0;">${classWord}</td><td>:</td><td>${s.namaKelas}</td></tr>
            <tr><td style="padding:2px 0;">NIS</td><td>:</td><td>${s.nis || '-'}</td></tr>
            <tr><td style="padding:2px 0;">Total Poin Pelanggaran</td><td>:</td><td style="font-weight:bold;color:#c00;">${s.totalPoin} poin</td></tr>
            <tr><td style="padding:2px 0;">Jumlah Pelanggaran</td><td>:</td><td>${s.jumlahPelanggaran} kali</td></tr>
            <tr><td style="padding:2px 0;">Jumlah Alpa</td><td>:</td><td style="font-weight:bold;color:#c00;">${s.totalAlpa || 0} hari</td></tr>
            <tr><td style="padding:2px 0;">Jumlah Izin</td><td>:</td><td>${s.totalIzin || 0} hari</td></tr>
            <tr><td style="padding:2px 0;">Jumlah Sakit</td><td>:</td><td>${s.totalSakit || 0} hari</td></tr>
          </tbody>
        </table>

        <p style="line-height:1.8;margin-bottom:16px;">
          Untuk hadir di sekolah pada hari <span style="text-decoration:underline;">${hariPanggilan || '____________'}</span>, tanggal <span style="text-decoration:underline;">${tanggalPanggilan ? format(new Date(tanggalPanggilan), 'dd MMMM yyyy', { locale: localeId }) : '____________'}</span>, pukul <span style="text-decoration:underline;">${jamPanggilan || '______'} WIB</span>, guna membicarakan perihal pelanggaran tata tertib dan ketidakhadiran yang telah dilakukan oleh putra/putri Bapak/Ibu tersebut di atas.
        </p>

        ${rincianRows ? `
        <p style="font-weight:bold;margin-bottom:6px;">Rincian Pelanggaran:</p>
        <table style="width:100%;border-collapse:collapse;margin-bottom:16px;font-size:11pt;">
          <thead>
            <tr style="background:#f0f0f0;">
              <th style="border:1px solid #999;padding:5px 8px;text-align:left;width:30px;">No</th>
              <th style="border:1px solid #999;padding:5px 8px;text-align:left;width:90px;">Tanggal</th>
              <th style="border:1px solid #999;padding:5px 8px;text-align:left;width:80px;">Jenis</th>
              <th style="border:1px solid #999;padding:5px 8px;text-align:left;">Deskripsi</th>
              <th style="border:1px solid #999;padding:5px 8px;text-align:center;width:50px;">Poin</th>
            </tr>
          </thead>
          <tbody>${rincianRows}</tbody>
        </table>` : ''}

        ${alpaRows ? `
        <p style="font-weight:bold;margin-bottom:6px;">Rincian Ketidakhadiran (Alpa):</p>
        <table style="width:100%;border-collapse:collapse;margin-bottom:16px;font-size:11pt;">
          <thead>
            <tr style="background:#fff3f3;">
              <th style="border:1px solid #999;padding:5px 8px;text-align:left;width:30px;">No</th>
              <th style="border:1px solid #999;padding:5px 8px;text-align:left;width:160px;">Tanggal</th>
              <th style="border:1px solid #999;padding:5px 8px;text-align:left;">Keterangan</th>
            </tr>
          </thead>
          <tbody>${alpaRows}</tbody>
        </table>` : ''}

        <p style="line-height:1.8;margin-bottom:40px;">Demikian surat panggilan ini kami sampaikan. Atas perhatian dan kehadirannya, kami ucapkan terima kasih.</p>

        <!-- TANDA TANGAN -->
        <div style="display:flex;justify-content:space-between;font-size:11pt;margin-top:10px;">
          <div style="text-align:center;width:220px;">
            <p style="margin:0 0 80px 0;">Wali Kelas,</p>
            <p style="margin:0;font-weight:bold;text-decoration:underline;">${s.namaWaliKelas && s.namaWaliKelas !== '-' ? s.namaWaliKelas : '(________________________)'}</p>
            ${s.nipWaliKelas && s.nipWaliKelas !== '-' ? `<p style="margin:0;">NIP. ${s.nipWaliKelas}</p>` : ''}
          </div>
          <div style="text-align:center;width:240px;">
            <p style="margin:0;">${schoolProfile?.kabupaten || '____________'}, ${todayFormatted}</p>
            <p style="margin:0 0 60px 0;">Kepala Sekolah,</p>
            <p style="margin:0;font-weight:bold;text-decoration:underline;">${schoolProfile?.kepala_sekolah || '________________________'}</p>
            <p style="margin:0;">NIP. ${schoolProfile?.nip_kepala_sekolah || '______________________'}</p>
          </div>
        </div>

        <!-- PAGE BREAK: SURAT PERNYATAAN -->
        <div style="page-break-before:always;padding-top:20px;">

          <!-- KOP SURAT (ulang) -->
          <div style="display:flex;align-items:flex-start;gap:16px;border-bottom:4px double #047857;padding-bottom:12px;margin-bottom:20px;">
            <div style="flex-shrink:0;">${logoKiriHtml}</div>
            <div style="flex:1;text-align:center;">
              ${schoolProfile?.naungan ? `<p style="font-weight:bold;font-size:11pt;color:#047857;margin:0 0 2px 0;">${schoolProfile.naungan}</p>` : ''}
              <p style="font-weight:bold;font-size:14pt;text-transform:uppercase;margin:0 0 4px 0;color:#047857;letter-spacing:1px;">${schoolProfile?.nama_sekolah || 'NAMA SEKOLAH'}</p>
              ${(schoolProfile?.jalan || schoolProfile?.kode_pos) ? `<p style="margin:0 0 2px 0;font-size:11pt;color:#555;">${[schoolProfile?.jalan || '', schoolProfile?.kode_pos ? 'Kode Pos: ' + schoolProfile.kode_pos : ''].filter(Boolean).join(', ')}</p>` : ''}
              <p style="margin:0 0 2px 0;font-size:11pt;color:#555;">${[schoolProfile?.kontak ? 'Telp: ' + schoolProfile.kontak : '', schoolProfile?.email ? 'Email: ' + schoolProfile.email : ''].filter(Boolean).join('  |  ')}</p>
              ${(schoolProfile?.kelurahan || schoolProfile?.kecamatan || schoolProfile?.kabupaten || schoolProfile?.provinsi) ? `<p style="margin:0;font-size:11pt;color:#555;">${[schoolProfile?.kelurahan, schoolProfile?.kecamatan, schoolProfile?.kabupaten, schoolProfile?.provinsi].filter(Boolean).join(', ')}</p>` : ''}
            </div>
            <div style="flex-shrink:0;">${logoKananHtml}</div>
          </div>

          <!-- JUDUL SURAT PERNYATAAN -->
          <div style="text-align:center;margin-bottom:24px;">
            <p style="font-weight:bold;font-size:13pt;text-decoration:underline;text-transform:uppercase;margin:0;">SURAT PERNYATAAN</p>
            <p style="font-size:11pt;margin:4px 0 0 0;">Tidak Akan Mengulangi Pelanggaran</p>
          </div>

          <!-- ISI PERNYATAAN -->
          <p style="margin-bottom:12px;line-height:1.8;">Yang bertanda tangan di bawah ini:</p>
          <table style="width:65%;margin-bottom:16px;">
            <tbody>
              <tr><td style="width:180px;padding:2px 0;">Nama</td><td style="width:12px;">:</td><td style="font-weight:bold;">${s.nama}</td></tr>
              <tr><td style="padding:2px 0;">NIS</td><td>:</td><td>${s.nis || '-'}</td></tr>
              <tr><td style="padding:2px 0;">${classWord}</td><td>:</td><td>${s.namaKelas}</td></tr>
              <tr><td style="padding:2px 0;">Sekolah</td><td>:</td><td>${schoolProfile?.nama_sekolah || '________________________'}</td></tr>
            </tbody>
          </table>

          <p style="line-height:1.8;margin-bottom:12px;">
            Dengan ini menyatakan dengan sesungguhnya bahwa saya <strong>tidak akan mengulangi</strong> pelanggaran tata tertib sekolah yang telah saya lakukan, sebagaimana tercatat sebanyak <strong>${s.jumlahPelanggaran || 0} pelanggaran</strong> dengan total poin <strong>${s.totalPoin || 0} poin</strong>${s.totalAlpa > 0 ? ` dan ketidakhadiran tanpa keterangan (alpa) sebanyak <strong>${s.totalAlpa} hari</strong>` : ''}.
          </p>

          <p style="line-height:1.8;margin-bottom:12px;">
            Apabila di kemudian hari saya terbukti kembali melanggar tata tertib sekolah, saya bersedia menerima sanksi yang berlaku sesuai ketentuan yang ditetapkan oleh pihak sekolah.
          </p>

          <p style="line-height:1.8;margin-bottom:32px;">
            Demikian surat pernyataan ini saya buat dengan sadar, tanpa paksaan dari pihak manapun, dan dapat digunakan sebagaimana mestinya.
          </p>

          <!-- TANDA TANGAN SURAT PERNYATAAN -->
          <div style="display:flex;justify-content:space-between;font-size:11pt;margin-top:10px;">
            <div style="text-align:center;width:220px;">
              <p style="margin:0;">Mengetahui,</p>
              <p style="margin:0 0 80px 0;">Orang Tua / Wali,</p>
              <p style="margin:0;font-weight:bold;">( ________________________ )</p>
            </div>
            <div style="text-align:center;width:220px;">
              <p style="margin:0;">Yang Membuat Pernyataan,</p>
              <p style="margin:0 0 80px 0;">${t('Siswa')},</p>
              <p style="margin:0;font-weight:bold;">( ${s.nama} )</p>
            </div>
            <div style="text-align:center;width:220px;">
              <p style="margin:0;">${schoolProfile?.kabupaten || '____________'}, ${todayFormatted}</p>
              <p style="margin:0 0 60px 0;">Wali Kelas,</p>
              <p style="margin:0;font-weight:bold;text-decoration:underline;">${s.namaWaliKelas && s.namaWaliKelas !== '-' ? s.namaWaliKelas : '(________________________)'}</p>
              ${s.nipWaliKelas && s.nipWaliKelas !== '-' ? `<p style="margin:0;">NIP. ${s.nipWaliKelas}</p>` : ''}
            </div>
          </div>

        </div>
      </body>
      </html>
    `;

    const win = window.open('', '_blank');
    win.document.write(html);
    win.document.close();
    win.onload = () => win.print();
  };

  const todayFormatted = format(new Date(), 'dd MMMM yyyy', { locale: localeId });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title="📊 Dasbor Pelanggaran & Kehadiran"
          description={`Pantau catatan pelanggaran dan ketidakhadiran ${studentWord.toLowerCase()} secara menyeluruh`}
        />

        {/* Alert melebihi batas poin */}
        {melebihiBatas.length > 0 && (
          <div className="mb-4 p-4 bg-red-50 border-2 border-red-400 rounded-xl animate-pulse">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-red-700">⚠️ {melebihiBatas.length} {t('Siswa')} Melebihi Batas Poin ({batasPoinNum} poin)</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {melebihiBatas.map(s => (
                    <Badge key={s.id} className="bg-red-600 text-white text-sm px-3 py-1">{s.nama} — {s.totalPoin} poin</Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Alert alpa banyak */}
        {siswaAlpaBanyak.length > 0 && (
          <div className="mb-4 p-4 bg-purple-50 border-2 border-purple-400 rounded-xl">
            <div className="flex items-start gap-3">
              <UserX className="w-6 h-6 text-purple-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-purple-700">🚫 {siswaAlpaBanyak.length} {t('Siswa')} Alpa Melebihi Batas ({batasAlpaNum} hari)</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {siswaAlpaBanyak.map(s => (
                    <Badge key={s.id} className="bg-purple-600 text-white text-sm px-3 py-1">{s.nama} — {s.totalAlpa} hari alpa</Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Alert mendekati batas poin */}
        {mendekatiAbatas.length > 0 && (
          <div className="mb-4 p-4 bg-orange-50 border border-orange-300 rounded-xl">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-orange-700">{mendekatiAbatas.length} {t('Siswa')} mendekati batas poin (≥{Math.round(batasPoinNum * 0.7)} poin)</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {mendekatiAbatas.map(s => (
                    <Badge key={s.id} className="bg-orange-100 text-orange-700 border border-orange-300 text-sm">{s.nama} — {s.totalPoin} poin</Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <Card className="border-0 shadow-md bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardContent className="p-4">
              <p className="text-blue-100 text-xs">Total Pelanggaran</p>
              <p className="text-3xl font-bold mt-1">{violations.length}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardContent className="p-4">
              <p className="text-purple-100 text-xs">{studentWord} Bermasalah</p>
              <p className="text-3xl font-bold mt-1">{studentStats.length}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-gradient-to-br from-red-500 to-red-600 text-white">
            <CardContent className="p-4">
              <p className="text-red-100 text-xs">Melebihi Batas Poin</p>
              <p className="text-3xl font-bold mt-1">{melebihiBatas.length}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <CardContent className="p-4">
              <p className="text-orange-100 text-xs">Pelanggaran Berat</p>
              <p className="text-3xl font-bold mt-1">{violations.filter(v => v.jenis_pelanggaran === 'Berat').length}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-gradient-to-br from-pink-500 to-pink-600 text-white">
            <CardContent className="p-4">
              <p className="text-pink-100 text-xs">Alpa Melebihi Batas</p>
              <p className="text-3xl font-bold mt-1">{siswaAlpaBanyak.length}</p>
            </CardContent>
          </Card>
        </div>

        {/* Filter & Pengaturan Batas */}
        <div className="flex flex-wrap gap-4 mb-6">
          <Select value={filterKelas} onValueChange={setFilterKelas}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder={`Filter ${classWord}`} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua {classWord}</SelectItem>
              {classes.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2 bg-white rounded-lg border px-3 py-2 shadow-sm">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            <span className="text-sm font-medium text-gray-700">Batas Poin:</span>
            <Input type="number" value={batasPoin} onChange={e => setBatasPoin(e.target.value)} className="w-16 h-7 text-sm border-0 p-0 focus-visible:ring-0" min={1} />
          </div>
          <div className="flex items-center gap-2 bg-white rounded-lg border px-3 py-2 shadow-sm">
            <UserX className="w-4 h-4 text-purple-500" />
            <span className="text-sm font-medium text-gray-700">Batas Alpa:</span>
            <Input type="number" value={batasAlpa} onChange={e => setBatasAlpa(e.target.value)} className="w-16 h-7 text-sm border-0 p-0 focus-visible:ring-0" min={1} />
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <Card className="shadow-md border-0">
            <CardHeader><CardTitle className="text-base">Poin Pelanggaran Tertinggi (Top 10)</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={topChartData} margin={{ top: 5, right: 10, left: 0, bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="nama" angle={-35} textAnchor="end" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="poin" name="Poin" radius={[4, 4, 0, 0]}>
                    {topChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card className="shadow-md border-0">
            <CardHeader><CardTitle className="text-base">Distribusi Jenis Pelanggaran</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={jenisData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {jenisData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Tab Pelanggaran / Kehadiran */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab('pelanggaran')}
            className={`px-5 py-2 rounded-lg font-semibold text-sm transition-colors ${activeTab === 'pelanggaran' ? 'bg-blue-600 text-white shadow' : 'bg-white text-gray-600 border hover:bg-blue-50'}`}
          >
            📋 Pelanggaran {studentWord}
          </button>
          <button
            onClick={() => setActiveTab('kehadiran')}
            className={`px-5 py-2 rounded-lg font-semibold text-sm transition-colors ${activeTab === 'kehadiran' ? 'bg-purple-600 text-white shadow' : 'bg-white text-gray-600 border hover:bg-purple-50'}`}
          >
            🚫 Ketidakhadiran (Alpa ≥ {batasAlpaNum})
          </button>
        </div>

        {/* Tabel Pelanggaran */}
        {activeTab === 'pelanggaran' && (
        <Card className="shadow-md border-0">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-5 h-5" />
              Ringkasan Poin Pelanggaran Per {studentWord}
              </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {studentStats.filter(s => s.jumlahPelanggaran > 0).length === 0 ? (
              <div className="p-8 text-center text-gray-400">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-400" />
                <p>Tidak ada {studentWord.toLowerCase()} dengan catatan pelanggaran</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">No</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Nama {studentWord}</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">{classWord}</th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-600">Jml Pelanggaran</th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-600">Ringan</th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-600">Sedang</th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-600">Berat</th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-600">Total Poin</th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-600">Alpa</th>
                      <th className="px-4 py-3 text-center font-semibold text-emerald-600">Poin Prestasi</th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-600">Net Poin</th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-600">Status</th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-600">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentStats.filter(s => s.jumlahPelanggaran > 0).map((s, idx) => {
                      const melebihi = batasPoinNum > 0 && s.totalPoin >= batasPoinNum;
                      const mendekati = batasPoinNum > 0 && s.totalPoin >= batasPoinNum * 0.7 && !melebihi;
                      const alpaKritis = batasAlpaNum > 0 && s.totalAlpa >= batasAlpaNum;
                      return (
                        <tr key={s.id} className={`border-b ${melebihi ? 'bg-red-50' : mendekati ? 'bg-orange-50' : 'hover:bg-gray-50'}`}>
                          <td className="px-4 py-3 text-gray-500">{idx + 1}</td>
                          <td className="px-4 py-3 font-semibold">{s.nama}</td>
                          <td className="px-4 py-3 text-gray-600">{s.namaKelas}</td>
                          <td className="px-4 py-3 text-center">{s.jumlahPelanggaran}</td>
                          <td className="px-4 py-3 text-center"><Badge className="bg-yellow-100 text-yellow-700">{s.ringan}</Badge></td>
                          <td className="px-4 py-3 text-center"><Badge className="bg-orange-100 text-orange-700">{s.sedang}</Badge></td>
                          <td className="px-4 py-3 text-center"><Badge className="bg-red-100 text-red-700">{s.berat}</Badge></td>
                          <td className="px-4 py-3 text-center">
                            <span className={`font-bold text-base ${melebihi ? 'text-red-600' : mendekati ? 'text-orange-600' : 'text-gray-700'}`}>{s.totalPoin}</span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`font-bold ${alpaKritis ? 'text-purple-600' : 'text-gray-500'}`}>{s.totalAlpa}</span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className="font-bold text-emerald-600">+{s.totalPoinPrestasi}</span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`font-bold text-base ${s.netPoin >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                              {s.netPoin >= 0 ? '+' : ''}{s.netPoin}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            {melebihi ? <Badge className="bg-red-600 text-white">Kritis</Badge>
                              : mendekati ? <Badge className="bg-orange-500 text-white">Waspada</Badge>
                              : <Badge className="bg-green-100 text-green-700">Normal</Badge>}
                          </td>
                          <td className="px-4 py-3 text-center">
                           <Button size="sm" variant="outline" onClick={() => handleCetakSurat(s)} disabled={isViewOnly} className="border-blue-500 text-blue-600 hover:bg-blue-50 disabled:opacity-50">
                             <Printer className="w-3 h-3 mr-1" />
                             Surat Panggilan
                           </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
        )}

        {/* Tabel Kehadiran */}
        {activeTab === 'kehadiran' && (
        <Card className="shadow-md border-0">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <UserX className="w-5 h-5 text-purple-600" />
              {studentWord} dengan Alpa ≥ {batasAlpaNum} Hari
              </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {siswaKehadiranStats.length === 0 ? (
              <div className="p-8 text-center text-gray-400">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-400" />
                <p>Tidak ada {studentWord.toLowerCase()} dengan alpa melebihi batas</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-purple-50 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">No</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Nama {studentWord}</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">{classWord}</th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-600">Alpa</th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-600">Izin</th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-600">Sakit</th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-600">Poin Pelanggaran</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Tgl Alpa Terakhir</th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-600">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {siswaKehadiranStats.map((s, idx) => (
                      <tr key={s.id} className="border-b bg-purple-50 hover:bg-purple-100">
                        <td className="px-4 py-3 text-gray-500">{idx + 1}</td>
                        <td className="px-4 py-3 font-semibold">{s.nama}</td>
                        <td className="px-4 py-3 text-gray-600">{s.namaKelas}</td>
                        <td className="px-4 py-3 text-center"><Badge className="bg-purple-600 text-white">{s.totalAlpa}</Badge></td>
                        <td className="px-4 py-3 text-center"><Badge className="bg-blue-100 text-blue-700">{s.totalIzin}</Badge></td>
                        <td className="px-4 py-3 text-center"><Badge className="bg-green-100 text-green-700">{s.totalSakit}</Badge></td>
                        <td className="px-4 py-3 text-center">
                          <span className={`font-bold ${batasPoinNum > 0 && s.totalPoin >= batasPoinNum ? 'text-red-600' : 'text-gray-700'}`}>{s.totalPoin}</span>
                        </td>
                        <td className="px-4 py-3 text-gray-600 text-xs">
                          {s.alpaRecords.length > 0 ? format(new Date(s.alpaRecords[s.alpaRecords.length - 1].tanggal), 'dd MMM yyyy') : '-'}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <Button size="sm" variant="outline" onClick={() => handleCetakSurat(s)} disabled={isViewOnly} className="border-purple-500 text-purple-600 hover:bg-purple-50 disabled:opacity-50">
                            <Printer className="w-3 h-3 mr-1" />
                            Surat Panggilan
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
        )}
      </div>

      {/* Dialog Surat Panggilan */}
      <Dialog open={suratDialogOpen} onOpenChange={setSuratDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Surat Panggilan Orang Tua / Wali</DialogTitle>
          </DialogHeader>

          {/* Form Input Surat */}
          <div className="grid grid-cols-2 gap-3 p-4 bg-blue-50 rounded-lg mb-4 border border-blue-200">
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-1 block">Nomor Surat</label>
              <Input value={nomorSurat} onChange={e => setNomorSurat(e.target.value)} placeholder="001/PAN/III/2026" className="h-8 text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-1 block">Hari Pemanggilan</label>
              <Input value={hariPanggilan} onChange={e => setHariPanggilan(e.target.value)} placeholder="Senin" className="h-8 text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-1 block">Tanggal Pemanggilan</label>
              <Input type="date" value={tanggalPanggilan} onChange={e => setTanggalPanggilan(e.target.value)} className="h-8 text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-1 block">Jam Pemanggilan</label>
              <Input value={jamPanggilan} onChange={e => setJamPanggilan(e.target.value)} placeholder="09.00" className="h-8 text-sm" />
            </div>
          </div>

          <div ref={suratRef}>
           <div className="kop border-b-4 border-double border-green-700 pb-3 mb-4 flex items-start gap-4">
             {schoolProfile?.logo_url && (
               <img src={schoolProfile.logo_url} alt="logo" className="w-20 h-20 object-contain flex-shrink-0" />
             )}
             <div className="flex-1 text-center">
               <p className="font-bold text-lg uppercase tracking-wider text-green-700">{schoolProfile?.nama_sekolah || 'NAMA SEKOLAH'}</p>
               {(schoolProfile?.jalan || schoolProfile?.kode_pos) && (
                 <p className="text-sm text-gray-600 mb-1">{[schoolProfile?.jalan || '', schoolProfile?.kode_pos ? `Kode Pos: ${schoolProfile.kode_pos}` : ''].filter(Boolean).join(', ')}</p>
               )}
               <p className="text-sm text-gray-600 mb-1">{[schoolProfile?.kontak ? `Telp: ${schoolProfile.kontak}` : '', schoolProfile?.email ? `Email: ${schoolProfile.email}` : ''].filter(Boolean).join('  |  ')}</p>
               {(schoolProfile?.kelurahan || schoolProfile?.kecamatan || schoolProfile?.kabupaten || schoolProfile?.provinsi) && (
                 <p className="text-sm text-gray-600">{[schoolProfile?.kelurahan, schoolProfile?.kecamatan, schoolProfile?.kabupaten, schoolProfile?.provinsi].filter(Boolean).join(', ')}</p>
               )}
             </div>
           </div>

            <div className="text-center mb-4">
              <p className="font-bold text-base underline uppercase">SURAT PANGGILAN ORANG TUA / WALI MURID</p>
              <p className="text-sm">Nomor: {nomorSurat || `…… / …… / ${new Date().getFullYear()}`}</p>
            </div>

            <div className="mb-4 text-sm leading-7">
              <p>Yang bertanda tangan di bawah ini, Kepala {schoolProfile?.nama_sekolah || 'Sekolah'}, dengan ini memanggil Orang Tua/Wali murid dari siswa:</p>
              <table className="my-2 w-full">
                <tbody>
                  <tr><td className="w-40">Nama {studentWord}</td><td className="w-4">:</td><td className="font-semibold">{selectedStudent?.nama}</td></tr>
                  <tr><td>{classWord}</td><td>:</td><td>{selectedStudent?.namaKelas}</td></tr>
                  <tr><td>NIS</td><td>:</td><td>{selectedStudent?.nis || '-'}</td></tr>
                  <tr><td>Total Poin Pelanggaran</td><td>:</td><td className="font-bold text-red-600">{selectedStudent?.totalPoin} poin</td></tr>
                  <tr><td>Jumlah Pelanggaran</td><td>:</td><td>{selectedStudent?.jumlahPelanggaran} kali</td></tr>
                  <tr><td>Jumlah Alpa</td><td>:</td><td className="font-bold text-purple-700">{selectedStudent?.totalAlpa || 0} hari</td></tr>
                  <tr><td>Jumlah Izin</td><td>:</td><td>{selectedStudent?.totalIzin || 0} hari</td></tr>
                  <tr><td>Jumlah Sakit</td><td>:</td><td>{selectedStudent?.totalSakit || 0} hari</td></tr>
                </tbody>
              </table>
            </div>

            <p className="text-sm leading-7 mb-3">
              Untuk hadir di sekolah pada hari <span className="underline">{hariPanggilan || '____________'}</span>, tanggal <span className="underline">{tanggalPanggilan ? format(new Date(tanggalPanggilan), 'dd MMMM yyyy', { locale: localeId }) : '____________'}</span>, pukul <span className="underline">{jamPanggilan || '______'} WIB</span>, guna membicarakan perihal pelanggaran tata tertib dan ketidakhadiran yang telah dilakukan oleh putra/putri Bapak/Ibu tersebut di atas.
            </p>

            {selectedStudent?.violations && selectedStudent.violations.length > 0 && (
              <div className="mb-4">
                <p className="text-sm font-semibold mb-1">Rincian Pelanggaran:</p>
                <table className="w-full text-xs border border-gray-300">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-300 px-2 py-1 text-left">No</th>
                      <th className="border border-gray-300 px-2 py-1 text-left">Tanggal</th>
                      <th className="border border-gray-300 px-2 py-1 text-left">Jenis</th>
                      <th className="border border-gray-300 px-2 py-1 text-left">Deskripsi</th>
                      <th className="border border-gray-300 px-2 py-1 text-center">Poin</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedStudent.violations.map((v, i) => (
                      <tr key={v.id}>
                        <td className="border border-gray-300 px-2 py-1">{i + 1}</td>
                        <td className="border border-gray-300 px-2 py-1">{format(new Date(v.tanggal), 'dd/MM/yyyy')}</td>
                        <td className="border border-gray-300 px-2 py-1">{v.jenis_pelanggaran}</td>
                        <td className="border border-gray-300 px-2 py-1">{v.deskripsi}</td>
                        <td className="border border-gray-300 px-2 py-1 text-center">{v.poin || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {selectedStudent?.alpaRecords && selectedStudent.alpaRecords.length > 0 && (
              <div className="mb-4">
                <p className="text-sm font-semibold mb-1 text-purple-700">Rincian Ketidakhadiran (Alpa):</p>
                <table className="w-full text-xs border border-purple-200">
                  <thead>
                    <tr className="bg-purple-50">
                      <th className="border border-purple-200 px-2 py-1 text-left">No</th>
                      <th className="border border-purple-200 px-2 py-1 text-left">Tanggal</th>
                      <th className="border border-purple-200 px-2 py-1 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedStudent.alpaRecords.map((a, i) => (
                      <tr key={a.id}>
                        <td className="border border-purple-200 px-2 py-1">{i + 1}</td>
                        <td className="border border-purple-200 px-2 py-1">{format(new Date(a.tanggal), 'dd MMMM yyyy', { locale: localeId })}</td>
                        <td className="border border-purple-200 px-2 py-1 text-red-600 font-bold">Alpa</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <p className="text-sm leading-7 mb-6">Demikian surat panggilan ini kami sampaikan. Atas perhatian dan kehadirannya, kami ucapkan terima kasih.</p>

            <div className="flex justify-between text-sm mt-4">
              <div className="text-center">
                <p>Wali Kelas,</p>
                <div style={{ height: 70 }}></div>
                <p className="font-semibold underline">{selectedStudent?.namaWaliKelas !== '-' ? selectedStudent?.namaWaliKelas : '(__________________)'}</p>
                {selectedStudent?.nipWaliKelas && selectedStudent?.nipWaliKelas !== '-' && (
                  <p>NIP. {selectedStudent.nipWaliKelas}</p>
                )}
              </div>
              <div className="text-center">
                <p>{schoolProfile?.kabupaten || '____________'}, {todayFormatted}</p>
                <p>Kepala Sekolah,</p>
                <div style={{ height: 50 }}></div>
                <p className="font-semibold underline">{schoolProfile?.kepala_sekolah || '________________________'}</p>
                <p>NIP. {schoolProfile?.nip_kepala_sekolah || '______________________'}</p>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-4 pt-4 border-t">
            <Button variant="outline" onClick={() => setSuratDialogOpen(false)}>Tutup</Button>
            <Button onClick={handlePrintSurat} className="bg-blue-600 hover:bg-blue-700">
              <Printer className="w-4 h-4 mr-2" />
              Cetak Surat
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}