import React, { useState, useMemo, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import PageHeader from '@/components/ui/PageHeader';
import { Printer, Plus, Edit, Eye, DollarSign, Calendar, User, TrendingUp, Trash2, Lock, Shield, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function TeacherHonorarium() {
  const { canCreate, canEdit, canDelete } = usePageLock('teacher_honorarium');
  const { teacherWord } = useSchoolTerminology();
  const [selectedPeriod, setSelectedPeriod] = useState(format(new Date(), 'yyyy-MM'));
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingHonor, setEditingHonor] = useState(null);
  const [slipDialogOpen, setSlipDialogOpen] = useState(false);
  const [selectedSlip, setSelectedSlip] = useState(null);
  const [filterGuru, setFilterGuru] = useState('all');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [honorToDelete, setHonorToDelete] = useState(null);
  const [tunjanganCount, setTunjanganCount] = useState(0);
  const [potonganCount, setPotonganCount] = useState(0);

  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    guru_id: '',
    bulan: format(new Date(), 'MM'),
    tahun: format(new Date(), 'yyyy'),
    jam_mengajar: 0,
    jam_kehadiran: 0,
    tarif_jam_mengajar: 50000,
    tarif_jam_kehadiran: 30000,
    tunjangan_1: 0,
    tunjangan_2: 0,
    tunjangan_3: 0,
    tunjangan_4: 0,
    tunjangan_5: 0,
    potongan_1: 0,
    potongan_2: 0,
    potongan_3: 0,
    potongan_4: 0,
    potongan_5: 0,
    nama_tunjangan_1: 'Tunjangan 1',
    nama_tunjangan_2: 'Tunjangan 2',
    nama_tunjangan_3: 'Tunjangan 3',
    nama_tunjangan_4: 'Tunjangan 4',
    nama_tunjangan_5: 'Tunjangan 5',
    nama_potongan_1: 'Potongan 1',
    nama_potongan_2: 'Potongan 2',
    nama_potongan_3: 'Potongan 3',
    nama_potongan_4: 'Potongan 4',
    nama_potongan_5: 'Potongan 5',
    status_pembayaran: 'Belum Dibayar',
    tanggal_pembayaran: '',
    catatan: ''
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: async () => {
      const data = await base44.entities.Teacher.list();
      return data.filter(t => t.status_aktif !== false).sort((a, b) => a.nama.localeCompare(b.nama));
    }
  });

  const { data: honorariums = [] } = useQuery({
    queryKey: ['honorariums'],
    queryFn: () => base44.entities.TeacherHonorarium.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    }
  });

  const { data: schedules = [] } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.Schedule.list()
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list()
  });

  const { data: attendances = [], isLoading: isLoadingAttendances } = useQuery({
    queryKey: ['teacherAttendances'],
    queryFn: () => base44.entities.TeacherAttendance.list(),
    refetchOnMount: 'always',
    staleTime: 0
  });



  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.TeacherHonorarium.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['honorariums'] });
      toast.success('Honor guru berhasil ditambahkan');
      setDialogOpen(false);
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.TeacherHonorarium.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['honorariums'] });
      toast.success('Honor guru berhasil diperbarui');
      setDialogOpen(false);
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.TeacherHonorarium.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['honorariums'] });
      toast.success('Honor guru berhasil dihapus');
      setDeleteDialogOpen(false);
      setHonorToDelete(null);
    }
  });

  const resetForm = () => {
    setFormData({
      guru_id: '',
      bulan: format(new Date(), 'MM'),
      tahun: format(new Date(), 'yyyy'),
      jam_mengajar: 0,
      jam_kehadiran: 0,
      tarif_jam_mengajar: 50000,
      tarif_jam_kehadiran: 30000,
      tunjangan_1: 0,
      tunjangan_2: 0,
      tunjangan_3: 0,
      tunjangan_4: 0,
      tunjangan_5: 0,
      potongan_1: 0,
      potongan_2: 0,
      potongan_3: 0,
      potongan_4: 0,
      potongan_5: 0,
      nama_tunjangan_1: 'Tunjangan 1',
      nama_tunjangan_2: 'Tunjangan 2',
      nama_tunjangan_3: 'Tunjangan 3',
      nama_tunjangan_4: 'Tunjangan 4',
      nama_tunjangan_5: 'Tunjangan 5',
      nama_potongan_1: 'Potongan 1',
      nama_potongan_2: 'Potongan 2',
      nama_potongan_3: 'Potongan 3',
      nama_potongan_4: 'Potongan 4',
      nama_potongan_5: 'Potongan 5',
      status_pembayaran: 'Belum Dibayar',
      tanggal_pembayaran: '',
      catatan: ''
    });
    setEditingHonor(null);
  };

  const calculateHonor = (data) => {
    const honorMengajar = (data.jam_mengajar || 0) * (data.tarif_jam_mengajar || 0);
    const honorKehadiran = (data.jam_kehadiran || 0) * (data.tarif_jam_kehadiran || 0);
    const honorPokok = honorMengajar + honorKehadiran;
    const totalTunjangan = (data.tunjangan_1 || 0) + (data.tunjangan_2 || 0) + (data.tunjangan_3 || 0) + (data.tunjangan_4 || 0) + (data.tunjangan_5 || 0);
    const totalPotongan = (data.potongan_1 || 0) + (data.potongan_2 || 0) + (data.potongan_3 || 0) + (data.potongan_4 || 0) + (data.potongan_5 || 0);
    const totalGajiBersih = honorPokok + totalTunjangan - totalPotongan;

    return {
      honorPokok,
      honorMengajar,
      honorKehadiran,
      totalTunjangan,
      totalPotongan,
      totalGajiBersih
    };
  };

  const calculateTeacherHours = (guruId, bulan, tahun) => {
    if (!guruId || !bulan || !tahun) {
      return { jamMengajar: 0, jamKehadiran: 0 };
    }
    
    if (!attendances || attendances.length === 0 || !schedules || !subjects) {
      return { jamMengajar: 0, jamKehadiran: 0 };
    }
    
    // Format bulan dan tahun untuk perbandingan string
    const targetMonth = `${tahun}-${String(bulan).padStart(2, '0')}`;
    
    // Filter kehadiran guru untuk bulan yang dipilih dengan status Hadir
    const filteredAttendances = attendances.filter(att => {
      if (att.guru_id !== guruId || att.status !== 'Hadir') return false;
      return att.tanggal && att.tanggal.startsWith(targetMonth);
    });

    let jamMengajar = 0;
    let jamKehadiran = 0;

    // Hitung total jam dari setiap record kehadiran
    filteredAttendances.forEach(att => {
      // Cek apakah ada data hadir_sesuai_jadwal dan hadir_tanpa_jadwal
      if (att.hadir_sesuai_jadwal !== undefined || att.hadir_tanpa_jadwal !== undefined) {
        // Data sudah ada di database
        jamMengajar += parseFloat(att.hadir_sesuai_jadwal || 0);
        jamKehadiran += parseFloat(att.hadir_tanpa_jadwal || 0);
      } else {
        // Fallback: hitung dari jadwal (untuk data lama yang belum ada kolom ini)
        const dateObj = new Date(att.tanggal + 'T00:00:00');
        const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        const dayName = dayNames[dateObj.getDay()];
        
        const teacherSchedules = schedules.filter(
          s => s.guru_id === guruId && s.hari === dayName
        );
        
        if (teacherSchedules.length > 0) {
          jamMengajar += teacherSchedules.length;
        } else {
          jamKehadiran += 1;
        }
      }
    });

    return { 
      jamMengajar: Math.round(jamMengajar * 10) / 10, 
      jamKehadiran: Math.round(jamKehadiran * 10) / 10 
    };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingHonor) {
      updateMutation.mutate({ id: editingHonor.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (honor) => {
    setEditingHonor(honor);
    
    // Count existing tunjangan and potongan
    let tCount = 0;
    let pCount = 0;
    for (let i = 1; i <= 5; i++) {
      if (honor[`tunjangan_${i}`] && honor[`tunjangan_${i}`] > 0) tCount = i;
      if (honor[`potongan_${i}`] && honor[`potongan_${i}`] > 0) pCount = i;
    }
    setTunjanganCount(tCount);
    setPotonganCount(pCount);
    
    setFormData({
      guru_id: honor.guru_id,
      bulan: honor.bulan,
      tahun: honor.tahun,
      jam_mengajar: honor.jam_mengajar,
      jam_kehadiran: honor.jam_kehadiran || 0,
      tarif_jam_mengajar: honor.tarif_jam_mengajar || honor.tarif_per_jam || 50000,
      tarif_jam_kehadiran: honor.tarif_jam_kehadiran || 30000,
      tunjangan_1: honor.tunjangan_1 || 0,
      tunjangan_2: honor.tunjangan_2 || 0,
      tunjangan_3: honor.tunjangan_3 || 0,
      tunjangan_4: honor.tunjangan_4 || 0,
      tunjangan_5: honor.tunjangan_5 || 0,
      potongan_1: honor.potongan_1 || 0,
      potongan_2: honor.potongan_2 || 0,
      potongan_3: honor.potongan_3 || 0,
      potongan_4: honor.potongan_4 || 0,
      potongan_5: honor.potongan_5 || 0,
      nama_tunjangan_1: honor.nama_tunjangan_1 || 'Tunjangan 1',
      nama_tunjangan_2: honor.nama_tunjangan_2 || 'Tunjangan 2',
      nama_tunjangan_3: honor.nama_tunjangan_3 || 'Tunjangan 3',
      nama_tunjangan_4: honor.nama_tunjangan_4 || 'Tunjangan 4',
      nama_tunjangan_5: honor.nama_tunjangan_5 || 'Tunjangan 5',
      nama_potongan_1: honor.nama_potongan_1 || 'Potongan 1',
      nama_potongan_2: honor.nama_potongan_2 || 'Potongan 2',
      nama_potongan_3: honor.nama_potongan_3 || 'Potongan 3',
      nama_potongan_4: honor.nama_potongan_4 || 'Potongan 4',
      nama_potongan_5: honor.nama_potongan_5 || 'Potongan 5',
      status_pembayaran: honor.status_pembayaran,
      tanggal_pembayaran: honor.tanggal_pembayaran || '',
      catatan: honor.catatan || ''
    });
    setDialogOpen(true);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const handleDelete = (honor) => {
    setHonorToDelete(honor);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (honorToDelete) {
      deleteMutation.mutate(honorToDelete.id);
    }
  };

  const printSlip = (honor) => {
    const teacher = teachers.find(t => t.id === honor.guru_id);
    const calc = calculateHonor(honor);
    
    const printWindow = window.open('', '', 'width=800,height=600');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Slip Gaji Guru - ${teacher?.nama}</title>
        <style>
          @page {
            size: A4;
            margin: 15mm;
          }
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
            html, body {
              width: 210mm;
              height: 297mm;
            }
          }
          body {
            font-family: Arial, sans-serif;
            padding: 0;
            margin: 0;
            width: 210mm;
            height: 297mm;
            box-sizing: border-box;
          }
          .container {
            padding: 15mm;
            height: 100%;
            display: flex;
            flex-direction: column;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #333;
            padding-bottom: 8px;
            margin-bottom: 12px;
          }
          .header h1 {
            margin: 3px 0;
            font-size: 16px;
            color: #333;
            font-weight: bold;
          }
          .header p {
            margin: 2px 0;
            color: #666;
            font-size: 8px;
            line-height: 1.2;
          }
          .title {
            text-align: center;
            font-size: 14px;
            font-weight: bold;
            margin: 10px 0;
            color: #2563eb;
          }
          .info-section {
            margin: 10px 0;
            border: 1px solid #ddd;
            padding: 8px;
            border-radius: 4px;
            background: #f9fafb;
          }
          .info-row {
            display: flex;
            margin: 4px 0;
            font-size: 9px;
          }
          .info-label {
            width: 120px;
            font-weight: bold;
            color: #555;
          }
          .info-value {
            flex: 1;
            color: #333;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 10px 0;
            font-size: 9px;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 4px 6px;
            text-align: left;
          }
          th {
            background: #2563eb;
            color: white;
            font-weight: bold;
            font-size: 9px;
          }
          .section-header {
            background: #e5e7eb;
            font-weight: bold;
            color: #333;
            font-size: 9px;
          }
          .total-row {
            background: #fef3c7;
            font-weight: bold;
            font-size: 9px;
          }
          .final-total {
            background: #dcfce7;
            font-weight: bold;
            font-size: 10px;
            color: #166534;
          }
          .text-right {
            text-align: right;
          }
          .footer {
            margin-top: 20px;
            padding-top: 10px;
            display: flex;
            justify-content: space-between;
          }
          .signature {
            text-align: center;
            width: 150px;
            font-size: 9px;
          }
          .signature-line {
            margin-top: 35px;
            border-top: 1px solid #333;
            padding-top: 3px;
            font-weight: bold;
          }
          .no-print {
            text-align: center;
            margin: 15px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
        <div class="header" style="display:flex;align-items:center;gap:16px;justify-content:center;">
          ${schoolProfile?.logo_url ? `<img src="${schoolProfile.logo_url}" style="height:70px;width:70px;object-fit:contain;" />` : ''}
          <div style="flex:1;">
            ${schoolProfile?.naungan ? `<p style="margin:2px 0;color:#666;font-size:11px;font-weight:bold;">${schoolProfile.naungan}</p>` : ''}
            <h1>${schoolProfile?.nama_sekolah || 'Sekolah'}</h1>
            <p>${[schoolProfile?.jalan, schoolProfile?.kelurahan, schoolProfile?.kecamatan, schoolProfile?.kabupaten, schoolProfile?.provinsi].filter(Boolean).join(', ')}</p>
            <p>Telp: ${schoolProfile?.kontak || '-'} | NPSN: ${schoolProfile?.npsn || '-'}</p>
          </div>
          ${schoolProfile?.logo_kanan_url ? `<img src="${schoolProfile.logo_kanan_url}" style="height:70px;width:70px;object-fit:contain;" />` : ''}
        </div>

        <div class="title">SLIP GAJI GURU</div>

        <div class="info-section">
          <div class="info-row">
            <div class="info-label">Periode Gaji</div>
            <div class="info-value">: ${format(new Date(honor.tahun, parseInt(honor.bulan) - 1), 'MMMM yyyy', { locale: id })}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Nama Guru</div>
            <div class="info-value">: ${teacher?.nama || '-'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">NIP</div>
            <div class="info-value">: ${teacher?.nip || '-'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Jabatan</div>
            <div class="info-value">: ${teacher?.jabatan || '-'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Status Kepegawaian</div>
            <div class="info-value">: ${teacher?.status_kepegawaian || '-'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Tugas Tambahan</div>
            <div class="info-value">: ${teacher?.tugas_tambahan || 'Tidak Ada'}</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Komponen</th>
              <th class="text-right">Jumlah</th>
            </tr>
          </thead>
          <tbody>
            <tr class="section-header">
              <td colspan="2">PENGHASILAN</td>
            </tr>
            <tr>
              <td>Honor Mengajar (${honor.jam_mengajar || 0} jam × ${formatCurrency(honor.tarif_jam_mengajar || honor.tarif_per_jam || 0)})</td>
              <td class="text-right">${formatCurrency(calc.honorMengajar)}</td>
            </tr>
            <tr>
              <td>Honor Kehadiran (${honor.jam_kehadiran || 0} jam × ${formatCurrency(honor.tarif_jam_kehadiran || 0)})</td>
              <td class="text-right">${formatCurrency(calc.honorKehadiran)}</td>
            </tr>
            <tr class="section-header">
              <td>Total Honor Pokok</td>
              <td class="text-right">${formatCurrency(calc.honorPokok)}</td>
            </tr>
            ${calc.totalTunjangan > 0 ? `
            <tr class="section-header">
              <td colspan="2">TUNJANGAN</td>
            </tr>
            ${[1,2,3,4,5].filter(i => honor[`tunjangan_${i}`] && honor[`tunjangan_${i}`] > 0).map(i => `
            <tr>
              <td>${honor[`nama_tunjangan_${i}`] || `Tunjangan ${i}`}</td>
              <td class="text-right">${formatCurrency(honor[`tunjangan_${i}`])}</td>
            </tr>`).join('')}` : ''}
            <tr class="total-row">
              <td>Total Penghasilan Kotor</td>
              <td class="text-right">${formatCurrency(calc.honorPokok + calc.totalTunjangan)}</td>
            </tr>
            ${calc.totalPotongan > 0 ? `
            <tr class="section-header">
              <td colspan="2">POTONGAN</td>
            </tr>
            ${[1,2,3,4,5].filter(i => honor[`potongan_${i}`] && honor[`potongan_${i}`] > 0).map(i => `
            <tr>
              <td>${honor[`nama_potongan_${i}`] || `Potongan ${i}`}</td>
              <td class="text-right">${formatCurrency(honor[`potongan_${i}`])}</td>
            </tr>`).join('')}` : ''}
            <tr class="total-row">
              <td>Total Potongan</td>
              <td class="text-right">${formatCurrency(calc.totalPotongan)}</td>
            </tr>
            <tr class="final-total">
              <td>TOTAL GAJI BERSIH</td>
              <td class="text-right">${formatCurrency(calc.totalGajiBersih)}</td>
            </tr>
          </tbody>
        </table>

        ${honor.catatan ? `<div class="info-section"><strong>Catatan:</strong><br>${honor.catatan}</div>` : ''}

        <div class="info-section">
          <div class="info-row">
            <div class="info-label">Status Pembayaran</div>
            <div class="info-value">: ${honor.status_pembayaran}</div>
          </div>
          ${honor.tanggal_pembayaran ? `
          <div class="info-row">
            <div class="info-label">Tanggal Pembayaran</div>
            <div class="info-value">: ${format(new Date(honor.tanggal_pembayaran), 'dd MMMM yyyy', { locale: id })}</div>
          </div>
          ` : ''}
        </div>

        <div class="footer">
          <div class="signature">
            <div>Penerima,</div>
            <div class="signature-line">${teacher?.nama || ''}</div>
          </div>
          <div class="signature">
            <div>${schoolProfile?.kabupaten || ''}, ${format(new Date(), 'dd MMMM yyyy', { locale: id })}</div>
            <div>Kepala Sekolah,</div>
            <div class="signature-line">${schoolProfile?.kepala_sekolah || ''}</div>
          </div>
        </div>

        <div class="no-print">
          <button onclick="window.print()" style="padding: 8px 16px; background: #2563eb; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px;">
            Cetak Slip Gaji
          </button>
          <button onclick="window.close()" style="padding: 8px 16px; background: #6b7280; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px; margin-left: 8px;">
            Tutup
          </button>
        </div>
        </div>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const printRekapToPDF = () => {
    if (filteredHonorariums.length === 0) { toast.error('Tidak ada data honorarium untuk periode ini'); return; }
    const periodLabel = format(new Date(selectedPeriod + '-01'), 'MMMM yyyy', { locale: id });
    const printWindow = window.open('', '', 'width=900,height=700');
    const rows = filteredHonorariums.map((honor, idx) => {
      const teacher = teachers.find(t => t.id === honor.guru_id);
      const calc = calculateHonor(honor);
      return `<tr>
        <td style="padding:5px 8px;border:1px solid #ddd;text-align:center;">${idx + 1}</td>
        <td style="padding:5px 8px;border:1px solid #ddd;">${teacher?.nama || '-'}</td>
        <td style="padding:5px 8px;border:1px solid #ddd;">${teacher?.jabatan || '-'}</td>
        <td style="padding:5px 8px;border:1px solid #ddd;text-align:center;">${honor.jam_mengajar || 0}</td>
        <td style="padding:5px 8px;border:1px solid #ddd;text-align:center;">${honor.jam_kehadiran || 0}</td>
        <td style="padding:5px 8px;border:1px solid #ddd;text-align:right;">${formatCurrency(calc.honorPokok)}</td>
        <td style="padding:5px 8px;border:1px solid #ddd;text-align:right;">${formatCurrency(calc.totalTunjangan)}</td>
        <td style="padding:5px 8px;border:1px solid #ddd;text-align:right;color:#dc2626;">${formatCurrency(calc.totalPotongan)}</td>
        <td style="padding:5px 8px;border:1px solid #ddd;text-align:right;font-weight:bold;color:#16a34a;">${formatCurrency(calc.totalGajiBersih)}</td>
        <td style="padding:5px 8px;border:1px solid #ddd;text-align:center;">${honor.status_pembayaran}</td>
      </tr>`;
    }).join('');
    printWindow.document.write(`<!DOCTYPE html><html><head><title>Rekap Honorarium - ${periodLabel}</title>
    <style>
      @page { size: A4 landscape; margin: 15mm; }
      body { font-family: Arial, sans-serif; font-size: 10px; margin: 0; }
      h2 { text-align: center; margin: 8px 0; font-size: 14px; }
      .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 8px; margin-bottom: 12px; }
      .header h1 { margin: 3px 0; font-size: 15px; }
      .header p { margin: 2px 0; color: #555; font-size: 9px; }
      table { width: 100%; border-collapse: collapse; margin-top: 10px; }
      th { background: #2563eb; color: white; padding: 6px 8px; border: 1px solid #1d4ed8; font-size: 9px; }
      .total-row td { background: #dcfce7; font-weight: bold; }
      .no-print { text-align: center; margin: 15px 0; }
      @media print { .no-print { display: none; } }
    </style></head><body>
    <div class="header" style="display:flex;align-items:center;gap:16px;justify-content:center;">
      ${schoolProfile?.logo_url ? `<img src="${schoolProfile.logo_url}" style="height:60px;width:60px;object-fit:contain;" />` : ''}
      <div style="flex:1;">
        ${schoolProfile?.naungan ? `<p style="font-weight:bold;">${schoolProfile.naungan}</p>` : ''}
        <h1>${schoolProfile?.nama_sekolah || 'Sekolah'}</h1>
        <p>${[schoolProfile?.jalan, schoolProfile?.kelurahan, schoolProfile?.kecamatan, schoolProfile?.kabupaten].filter(Boolean).join(', ')}</p>
        <p>Telp: ${schoolProfile?.kontak || '-'} | NPSN: ${schoolProfile?.npsn || '-'}</p>
      </div>
      ${schoolProfile?.logo_kanan_url ? `<img src="${schoolProfile.logo_kanan_url}" style="height:60px;width:60px;object-fit:contain;" />` : ''}
    </div>
    <h2>REKAPITULASI HONORARIUM GURU</h2>
    <p style="text-align:center;margin:4px 0 12px;">Periode: ${periodLabel}</p>
    <table>
      <thead><tr>
        <th>No</th><th>Nama Guru</th><th>Jabatan</th>
        <th>Jam Mengajar</th><th>Jam Kehadiran</th>
        <th>Honor Pokok</th><th>Tunjangan</th><th>Potongan</th><th>Gaji Bersih</th><th>Status</th>
      </tr></thead>
      <tbody>${rows}
        <tr class="total-row">
          <td colspan="5" style="padding:5px 8px;border:1px solid #ddd;text-align:right;">TOTAL</td>
          <td style="padding:5px 8px;border:1px solid #ddd;text-align:right;">${formatCurrency(summary.totalKotor - summary.totalPotongan)}</td>
          <td style="padding:5px 8px;border:1px solid #ddd;"></td>
          <td style="padding:5px 8px;border:1px solid #ddd;text-align:right;">${formatCurrency(summary.totalPotongan)}</td>
          <td style="padding:5px 8px;border:1px solid #ddd;text-align:right;">${formatCurrency(summary.totalBersih)}</td>
          <td style="padding:5px 8px;border:1px solid #ddd;"></td>
        </tr>
      </tbody>
    </table>
    <div style="display:flex;justify-content:flex-end;margin-top:30px;">
      <div style="text-align:center;width:200px;font-size:10px;">
        <div>${schoolProfile?.kabupaten || ''}, ${format(new Date(), 'dd MMMM yyyy', { locale: id })}</div>
        <div>Kepala Sekolah,</div>
        <div style="margin-top:40px;border-top:1px solid #333;padding-top:3px;font-weight:bold;">${schoolProfile?.kepala_sekolah || ''}</div>
      </div>
    </div>
    <div class="no-print" style="margin-top:20px;">
      <button onclick="window.print()" style="padding:8px 16px;background:#2563eb;color:white;border:none;border-radius:4px;cursor:pointer;">Cetak</button>
      <button onclick="window.close()" style="padding:8px 16px;background:#6b7280;color:white;border:none;border-radius:4px;cursor:pointer;margin-left:8px;">Tutup</button>
    </div>
    </body></html>`);
    printWindow.document.close();
  };

  const filteredHonorariums = useMemo(() => {
    return honorariums.filter(h => {
      const periodMatch = `${h.tahun}-${h.bulan.padStart(2, '0')}` === selectedPeriod;
      const guruMatch = filterGuru === 'all' || h.guru_id === filterGuru;
      return periodMatch && guruMatch;
    });
  }, [honorariums, selectedPeriod, filterGuru]);

  const summary = useMemo(() => {
    const total = filteredHonorariums.reduce((acc, h) => {
      const calc = calculateHonor(h);
      return {
        totalJam: acc.totalJam + h.jam_mengajar,
        totalKotor: acc.totalKotor + calc.honorPokok + calc.totalTunjangan + (h.lembur || 0),
        totalPotongan: acc.totalPotongan + calc.totalPotongan,
        totalBersih: acc.totalBersih + calc.totalGajiBersih
      };
    }, { totalJam: 0, totalKotor: 0, totalPotongan: 0, totalBersih: 0 });

    const statusCount = {
      'Belum Dibayar': filteredHonorariums.filter(h => h.status_pembayaran === 'Belum Dibayar').length,
      'Dibayar': filteredHonorariums.filter(h => h.status_pembayaran === 'Dibayar').length,
      'Ditunda': filteredHonorariums.filter(h => h.status_pembayaran === 'Ditunda').length
    };

    return { ...total, statusCount };
  }, [filteredHonorariums]);



  const _printRekapToPDF_UNUSED = () => {
    const periodeLabel = format(new Date(selectedPeriod + '-01'), 'MMMM yyyy', { locale: id });
    const printWindow = window.open('', '', 'width=900,height=700');
    const rows = filteredHonorariums.map((honor, idx) => {
      const teacher = teachers.find(t => t.id === honor.guru_id);
      const calc = calculateHonor(honor);
      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${teacher?.nama || '-'}</td>
          <td>${teacher?.jabatan || '-'}</td>
          <td class="text-center">${honor.jam_mengajar || 0}</td>
          <td class="text-center">${honor.jam_kehadiran || 0}</td>
          <td class="text-right">${formatCurrency(calc.honorPokok)}</td>
          <td class="text-right">${formatCurrency(calc.totalTunjangan)}</td>
          <td class="text-right">${formatCurrency(calc.totalPotongan)}</td>
          <td class="text-right font-bold">${formatCurrency(calc.totalGajiBersih)}</td>
          <td class="text-center">${honor.status_pembayaran}</td>
        </tr>`;
    }).join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Rekap Honorarium Guru - ${periodeLabel}</title>
        <style>
          @page { size: A4 landscape; margin: 15mm; }
          body { font-family: Arial, sans-serif; font-size: 10px; margin: 0; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 8px; margin-bottom: 12px; display: flex; align-items: center; gap: 12px; justify-content: center; }
          .header h1 { margin: 3px 0; font-size: 15px; font-weight: bold; }
          .header p { margin: 2px 0; color: #555; font-size: 9px; }
          .title { text-align: center; font-size: 13px; font-weight: bold; margin: 10px 0 14px; color: #1d4ed8; }
          table { width: 100%; border-collapse: collapse; font-size: 9px; }
          th { background: #1d4ed8; color: white; padding: 5px 6px; text-align: left; }
          td { border: 1px solid #ddd; padding: 4px 6px; }
          tr:nth-child(even) td { background: #f9fafb; }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .font-bold { font-weight: bold; }
          .total-row td { background: #dcfce7 !important; font-weight: bold; }
          .footer { margin-top: 20px; display: flex; justify-content: space-between; }
          .signature { text-align: center; width: 180px; font-size: 9px; }
          .signature-line { margin-top: 40px; border-top: 1px solid #333; padding-top: 3px; font-weight: bold; }
          .no-print { text-align: center; margin: 15px 0; }
          @media print { .no-print { display: none; } }
        </style>
      </head>
      <body>
        <div class="header">
          ${schoolProfile?.logo_url ? `<img src="${schoolProfile.logo_url}" style="height:65px;width:65px;object-fit:contain;" />` : ''}
          <div>
            ${schoolProfile?.naungan ? `<p style="font-weight:bold;">${schoolProfile.naungan}</p>` : ''}
            <h1>${schoolProfile?.nama_sekolah || 'Sekolah'}</h1>
            <p>${[schoolProfile?.jalan, schoolProfile?.kelurahan, schoolProfile?.kecamatan, schoolProfile?.kabupaten, schoolProfile?.provinsi].filter(Boolean).join(', ')}</p>
            <p>Telp: ${schoolProfile?.kontak || '-'} | NPSN: ${schoolProfile?.npsn || '-'}</p>
          </div>
          ${schoolProfile?.logo_kanan_url ? `<img src="${schoolProfile.logo_kanan_url}" style="height:65px;width:65px;object-fit:contain;" />` : ''}
        </div>
        <div class="title">REKAP HONORARIUM GURU<br><span style="font-size:11px;font-weight:normal;">Periode: ${periodeLabel}</span></div>
        <table>
          <thead>
            <tr>
              <th>No</th><th>Nama Guru</th><th>Jabatan</th>
              <th class="text-center">Jam Mengajar</th><th class="text-center">Jam Kehadiran</th>
              <th class="text-right">Honor Pokok</th><th class="text-right">Tunjangan</th>
              <th class="text-right">Potongan</th><th class="text-right">Gaji Bersih</th>
              <th class="text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
            <tr class="total-row">
              <td colspan="5" class="text-right">TOTAL</td>
              <td class="text-right">${formatCurrency(summary.totalKotor - filteredHonorariums.reduce((a,h) => a + ((h.tunjangan_1||0)+(h.tunjangan_2||0)+(h.tunjangan_3||0)+(h.tunjangan_4||0)+(h.tunjangan_5||0)), 0))}</td>
              <td class="text-right">${formatCurrency(filteredHonorariums.reduce((a,h) => a + ((h.tunjangan_1||0)+(h.tunjangan_2||0)+(h.tunjangan_3||0)+(h.tunjangan_4||0)+(h.tunjangan_5||0)), 0))}</td>
              <td class="text-right">${formatCurrency(summary.totalPotongan)}</td>
              <td class="text-right">${formatCurrency(summary.totalBersih)}</td>
              <td></td>
            </tr>
          </tbody>
        </table>
        <div class="footer">
          <div style="font-size:9px;color:#555;">Dicetak: ${format(new Date(), 'dd MMMM yyyy', { locale: id })}</div>
          <div class="signature">
            <div>${schoolProfile?.kabupaten || ''}, ${format(new Date(), 'dd MMMM yyyy', { locale: id })}</div>
            <div>Kepala Sekolah,</div>
            <div class="signature-line">${schoolProfile?.kepala_sekolah || ''}</div>
          </div>
        </div>
        <div class="no-print" style="margin-top:20px;">
          <button onclick="window.print()" style="padding:8px 16px;background:#1d4ed8;color:white;border:none;border-radius:4px;cursor:pointer;font-size:12px;">Cetak PDF</button>
          <button onclick="window.close()" style="padding:8px 16px;background:#6b7280;color:white;border:none;border-radius:4px;cursor:pointer;font-size:12px;margin-left:8px;">Tutup</button>
        </div>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="container mx-auto p-4 lg:p-6">
      <PageHeader
        title={`Honorarium ${teacherWord}`}
        description={`Kelola honor dan gaji ${teacherWord.toLowerCase()} dengan transparan`}
        actions={
          <Button variant="outline" onClick={printRekapToPDF} className="shadow-sm">
            <Printer className="w-4 h-4 mr-2" />Cetak PDF Rekap
          </Button>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Jam</p>
                <p className="text-2xl font-bold">{summary.totalJam}</p>
              </div>
              <Calendar className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Kotor</p>
                <p className="text-2xl font-bold">{formatCurrency(summary.totalKotor)}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Potongan</p>
                <p className="text-2xl font-bold">{formatCurrency(summary.totalPotongan)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Bersih</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(summary.totalBersih)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Periode</Label>
              <Input
                type="month"
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
              />
            </div>
            <div>
              <Label>Guru</Label>
              <Select value={filterGuru} onValueChange={setFilterGuru}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Guru</SelectItem>
                  {teachers.map(t => (
                    <SelectItem key={t.id} value={t.id}>{t.nama}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              {canCreate && (
                <Dialog open={dialogOpen} onOpenChange={(open) => {
                  setDialogOpen(open);
                  if (!open) {
                    setTunjanganCount(0);
                    setPotonganCount(0);
                  }
                }}>
                  <DialogTrigger asChild>
                    <Button className="w-full" onClick={async () => {
                      await queryClient.invalidateQueries({ queryKey: ['teacherAttendances'] });
                      resetForm();
                      setTunjanganCount(0);
                      setPotonganCount(0);
                    }}>
                      <Plus className="mr-2 h-4 w-4" />
                      Tambah Honor
                    </Button>
                  </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{editingHonor ? 'Edit' : 'Tambah'} Honorarium Guru</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                      {/* Data Guru */}
                      <div className="border-b pb-4">
                        <h3 className="font-semibold text-lg mb-4">Informasi Guru</h3>
                        
                        <div className="grid grid-cols-[200px_1fr] gap-4 items-center mb-3">
                          <Label className="text-right">Nama Guru *</Label>
                          <Select 
                            value={formData.guru_id} 
                            onValueChange={async (v) => {
                              // Refresh attendance data first
                              await queryClient.invalidateQueries({ queryKey: ['teacherAttendances'] });
                              await new Promise(resolve => setTimeout(resolve, 100));
                              
                              const hours = calculateTeacherHours(v, formData.bulan, formData.tahun);
                              setFormData({
                                ...formData, 
                                guru_id: v,
                                jam_mengajar: hours.jamMengajar,
                                jam_kehadiran: hours.jamKehadiran
                              });
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih Guru" />
                            </SelectTrigger>
                            <SelectContent>
                              {teachers.map(t => (
                                <SelectItem key={t.id} value={t.id}>{t.nama}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="grid grid-cols-[200px_1fr] gap-4 items-center mb-3">
                          <Label className="text-right">Bulan *</Label>
                          <Select 
                            value={formData.bulan} 
                            onValueChange={async (v) => {
                              if (formData.guru_id) {
                                await queryClient.invalidateQueries({ queryKey: ['teacherAttendances'] });
                                await new Promise(resolve => setTimeout(resolve, 100));
                                
                                const hours = calculateTeacherHours(formData.guru_id, v, formData.tahun);
                                setFormData({
                                  ...formData, 
                                  bulan: v,
                                  jam_mengajar: hours.jamMengajar,
                                  jam_kehadiran: hours.jamKehadiran
                                });
                              } else {
                                setFormData({
                                  ...formData, 
                                  bulan: v
                                });
                              }
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {Array.from({length: 12}, (_, i) => (
                                <SelectItem key={i+1} value={String(i+1).padStart(2, '0')}>
                                  {format(new Date(2000, i), 'MMMM', { locale: id })}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="grid grid-cols-[200px_1fr] gap-4 items-center mb-3">
                          <Label className="text-right">Tahun *</Label>
                          <Input
                            type="number"
                            value={formData.tahun}
                            onChange={async (e) => {
                              if (formData.guru_id) {
                                await queryClient.invalidateQueries({ queryKey: ['teacherAttendances'] });
                                await new Promise(resolve => setTimeout(resolve, 100));
                                
                                const hours = calculateTeacherHours(formData.guru_id, formData.bulan, e.target.value);
                                setFormData({
                                  ...formData, 
                                  tahun: e.target.value,
                                  jam_mengajar: hours.jamMengajar,
                                  jam_kehadiran: hours.jamKehadiran
                                });
                              } else {
                                setFormData({
                                  ...formData, 
                                  tahun: e.target.value
                                });
                              }
                            }}
                          />
                        </div>

                        {formData.guru_id && (() => {
                          const teacher = teachers.find(t => t.id === formData.guru_id);
                          const teacherSubjects = subjects.filter(s => s.guru_pengampu_id === formData.guru_id);
                          return (
                            <>
                              <div className="grid grid-cols-[200px_1fr] gap-4 items-center mb-3">
                                <Label className="text-right text-gray-600">Jabatan</Label>
                                <div className="text-sm font-medium">{teacher?.jabatan || '-'}</div>
                              </div>
                              <div className="grid grid-cols-[200px_1fr] gap-4 items-center mb-3">
                                <Label className="text-right text-gray-600">Status</Label>
                                <div className="text-sm font-medium">{teacher?.status_kepegawaian || '-'}</div>
                              </div>
                              <div className="grid grid-cols-[200px_1fr] gap-4 items-center mb-3">
                                <Label className="text-right text-gray-600">Mata Pelajaran/Bidang</Label>
                                <div className="text-sm font-medium">
                                  {teacherSubjects.length > 0 
                                    ? teacherSubjects.map(s => s.nama_mapel).join(', ')
                                    : '-'}
                                </div>
                              </div>
                            </>
                          );
                        })()}
                      </div>

                      {/* Jam & Tarif */}
                      <div className="border-b pb-4">
                        <h3 className="font-semibold text-lg mb-4">Jam Mengajar & Tarif</h3>
                        
                        <div className="grid grid-cols-[200px_1fr] gap-4 items-center mb-3">
                          <Label className="text-right">Jam Mengajar (Terjadwal)</Label>
                          <div className="flex gap-2 items-center">
                            <Input
                              type="number"
                              step="0.1"
                              value={formData.jam_mengajar}
                              onChange={(e) => setFormData({...formData, jam_mengajar: Number(e.target.value)})}
                              className="bg-blue-50"
                            />
                            <span className="text-xs text-blue-600 whitespace-nowrap font-medium">
                              JP (dari data kehadiran)
                            </span>
                          </div>
                          {formData.guru_id && formData.bulan && formData.tahun && (
                            <div className="col-start-2 text-xs text-gray-500 mt-1">
                              Data diambil otomatis dari kolom "Hadir Sesuai Jadwal" pada kehadiran guru
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-[200px_1fr] gap-4 items-center mb-3">
                          <Label className="text-right">Jam Kehadiran (Non-Jadwal)</Label>
                          <div className="flex gap-2 items-center">
                            <Input
                              type="number"
                              step="0.1"
                              value={formData.jam_kehadiran}
                              onChange={(e) => setFormData({...formData, jam_kehadiran: Number(e.target.value)})}
                              className="bg-blue-50"
                            />
                            <span className="text-xs text-blue-600 whitespace-nowrap font-medium">
                              JP (dari data kehadiran)
                            </span>
                          </div>
                          {formData.guru_id && formData.bulan && formData.tahun && (
                            <div className="col-start-2 text-xs text-gray-500 mt-1">
                              Data diambil otomatis dari kolom "Hadir Tanpa Jadwal" pada kehadiran guru
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-[200px_1fr] gap-4 items-center mb-3">
                          <Label className="text-right">Tarif Jam Mengajar</Label>
                          <Input
                            type="number"
                            value={formData.tarif_jam_mengajar}
                            onChange={(e) => setFormData({...formData, tarif_jam_mengajar: Number(e.target.value)})}
                          />
                        </div>

                        <div className="grid grid-cols-[200px_1fr] gap-4 items-center mb-3">
                          <Label className="text-right">Tarif Jam Kehadiran</Label>
                          <Input
                            type="number"
                            value={formData.tarif_jam_kehadiran}
                            onChange={(e) => setFormData({...formData, tarif_jam_kehadiran: Number(e.target.value)})}
                          />
                        </div>
                      </div>

                      {/* Tunjangan */}
                      <div className="border-b pb-4">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-lg">Tunjangan</h3>
                          {tunjanganCount < 5 && (
                            <Button 
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setTunjanganCount(tunjanganCount + 1)}
                              className="text-green-600 border-green-300 hover:bg-green-50"
                            >
                              <Plus className="w-4 h-4 mr-1" />
                              Tambah Tunjangan
                            </Button>
                          )}
                        </div>
                        
                        {tunjanganCount === 0 ? (
                          <p className="text-sm text-gray-500 text-center py-4">
                            Tidak ada tunjangan. Klik tombol "Tambah Tunjangan" untuk menambah.
                          </p>
                        ) : (
                          Array.from({length: tunjanganCount}, (_, i) => i + 1).map(i => (
                            <div key={i} className="grid grid-cols-[200px_1fr_auto] gap-4 items-center mb-3">
                              <Input
                                placeholder={`Nama Tunjangan ${i}`}
                                value={formData[`nama_tunjangan_${i}`]}
                                onChange={(e) => setFormData({...formData, [`nama_tunjangan_${i}`]: e.target.value})}
                                className="text-right"
                              />
                              <Input
                                type="number"
                                placeholder="0"
                                value={formData[`tunjangan_${i}`]}
                                onChange={(e) => setFormData({...formData, [`tunjangan_${i}`]: Number(e.target.value)})}
                              />
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  setFormData({
                                    ...formData,
                                    [`tunjangan_${i}`]: 0,
                                    [`nama_tunjangan_${i}`]: `Tunjangan ${i}`
                                  });
                                  if (i === tunjanganCount) {
                                    setTunjanganCount(tunjanganCount - 1);
                                  }
                                }}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Potongan */}
                      <div className="border-b pb-4">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-lg">Potongan</h3>
                          {potonganCount < 5 && (
                            <Button 
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setPotonganCount(potonganCount + 1)}
                              className="text-red-600 border-red-300 hover:bg-red-50"
                            >
                              <Plus className="w-4 h-4 mr-1" />
                              Tambah Potongan
                            </Button>
                          )}
                        </div>
                        
                        {potonganCount === 0 ? (
                          <p className="text-sm text-gray-500 text-center py-4">
                            Tidak ada potongan. Klik tombol "Tambah Potongan" untuk menambah.
                          </p>
                        ) : (
                          Array.from({length: potonganCount}, (_, i) => i + 1).map(i => (
                            <div key={i} className="grid grid-cols-[200px_1fr_auto] gap-4 items-center mb-3">
                              <Input
                                placeholder={`Nama Potongan ${i}`}
                                value={formData[`nama_potongan_${i}`]}
                                onChange={(e) => setFormData({...formData, [`nama_potongan_${i}`]: e.target.value})}
                                className="text-right"
                              />
                              <Input
                                type="number"
                                placeholder="0"
                                value={formData[`potongan_${i}`]}
                                onChange={(e) => setFormData({...formData, [`potongan_${i}`]: Number(e.target.value)})}
                              />
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  setFormData({
                                    ...formData,
                                    [`potongan_${i}`]: 0,
                                    [`nama_potongan_${i}`]: `Potongan ${i}`
                                  });
                                  if (i === potonganCount) {
                                    setPotonganCount(potonganCount - 1);
                                  }
                                }}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Status Pembayaran */}
                      <div className="border-b pb-4">
                        <h3 className="font-semibold text-lg mb-4">Status Pembayaran</h3>
                        
                        <div className="grid grid-cols-[200px_1fr] gap-4 items-center mb-3">
                          <Label className="text-right">Status Pembayaran</Label>
                          <Select value={formData.status_pembayaran} onValueChange={(v) => setFormData({...formData, status_pembayaran: v})}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Belum Dibayar">Belum Dibayar</SelectItem>
                              <SelectItem value="Dibayar">Dibayar</SelectItem>
                              <SelectItem value="Ditunda">Ditunda</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="grid grid-cols-[200px_1fr] gap-4 items-center mb-3">
                          <Label className="text-right">Tanggal Pembayaran</Label>
                          <Input
                            type="date"
                            value={formData.tanggal_pembayaran}
                            onChange={(e) => setFormData({...formData, tanggal_pembayaran: e.target.value})}
                          />
                        </div>
                      </div>
                    </div>
                      <div className="grid grid-cols-[200px_1fr] gap-4 items-center">
                        <Label className="text-right">Catatan</Label>
                        <Input
                          value={formData.catatan}
                          onChange={(e) => setFormData({...formData, catatan: e.target.value})}
                          placeholder="Catatan tambahan..."
                        />
                      </div>

                    {/* Preview Perhitungan */}
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <h4 className="font-semibold mb-2">Preview Perhitungan:</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Honor Pokok:</span>
                          <span className="font-semibold">{formatCurrency(calculateHonor(formData).honorPokok)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Total Tunjangan:</span>
                          <span className="font-semibold">{formatCurrency(calculateHonor(formData).totalTunjangan)}</span>
                        </div>
                        <div className="flex justify-between text-red-600">
                          <span>Total Potongan:</span>
                          <span className="font-semibold">-{formatCurrency(calculateHonor(formData).totalPotongan)}</span>
                        </div>
                        <div className="flex justify-between text-green-600 font-bold text-base pt-2 border-t">
                          <span>Gaji Bersih:</span>
                          <span>{formatCurrency(calculateHonor(formData).totalGajiBersih)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button type="submit" className="flex-1">
                        {editingHonor ? 'Perbarui' : 'Simpan'}
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                        Batal
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
              )}
            </div>
          </div>

          {/* Status Summary */}
          <div className="flex gap-4 mt-4 flex-wrap">
            <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
              Belum Dibayar: {summary.statusCount['Belum Dibayar']}
            </Badge>
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
              Dibayar: {summary.statusCount['Dibayar']}
            </Badge>
            <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-300">
              Ditunda: {summary.statusCount['Ditunda']}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Honorarium</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3">No</th>
                  <th className="text-left p-3">Nama Guru</th>
                  <th className="text-left p-3">Jabatan</th>
                  <th className="text-center p-3">Jam Mengajar</th>
                  <th className="text-center p-3">Jam Kehadiran</th>
                  <th className="text-right p-3">Honor Pokok</th>
                  <th className="text-right p-3">Tunjangan</th>
                  <th className="text-right p-3">Potongan</th>
                  <th className="text-right p-3">Gaji Bersih</th>
                  <th className="text-center p-3">Status</th>
                  <th className="text-center p-3">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredHonorariums.length === 0 ? (
                  <tr>
                    <td colSpan="11" className="text-center py-8 text-gray-500">
                      Belum ada data honorarium untuk periode ini
                    </td>
                  </tr>
                ) : (
                  filteredHonorariums.map((honor, idx) => {
                    const teacher = teachers.find(t => t.id === honor.guru_id);
                    const calc = calculateHonor(honor);
                    return (
                      <tr key={honor.id} className="border-b hover:bg-gray-50">
                        <td className="p-3">{idx + 1}</td>
                        <td className="p-3 font-medium">{teacher?.nama || '-'}</td>
                        <td className="p-3 text-gray-600">{teacher?.jabatan || '-'}</td>
                        <td className="p-3 text-center">{honor.jam_mengajar || 0}</td>
                        <td className="p-3 text-center">{honor.jam_kehadiran || 0}</td>
                        <td className="p-3 text-right">{formatCurrency(calc.honorPokok)}</td>
                        <td className="p-3 text-right">{formatCurrency(calc.totalTunjangan)}</td>
                        <td className="p-3 text-right text-red-600">{formatCurrency(calc.totalPotongan)}</td>
                        <td className="p-3 text-right font-semibold text-green-600">{formatCurrency(calc.totalGajiBersih)}</td>
                        <td className="p-3 text-center">
                          <Badge className={cn(
                            honor.status_pembayaran === 'Dibayar' && 'bg-green-100 text-green-700',
                            honor.status_pembayaran === 'Belum Dibayar' && 'bg-yellow-100 text-yellow-700',
                            honor.status_pembayaran === 'Ditunda' && 'bg-orange-100 text-orange-700'
                          )}>
                            {honor.status_pembayaran}
                          </Badge>
                        </td>
                        <td className="p-3">
                          <div className="flex gap-2 justify-center">
                            <Button size="sm" variant="outline" onClick={() => printSlip(honor)}>
                              <Printer className="h-4 w-4" />
                            </Button>
                            {canEdit && (
                              <Button size="sm" variant="outline" onClick={() => handleEdit(honor)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                            )}
                            {canDelete && (
                              <Button size="sm" variant="outline" onClick={() => handleDelete(honor)}>
                                <Trash2 className="h-4 w-4 text-red-600" />
                              </Button>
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
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Honorarium?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus honorarium untuk{' '}
              <span className="font-semibold">
                {teachers.find(t => t.id === honorToDelete?.guru_id)?.nama}
              </span>{' '}
              periode{' '}
              <span className="font-semibold">
                {honorToDelete && format(new Date(honorToDelete.tahun, parseInt(honorToDelete.bulan) - 1), 'MMMM yyyy', { locale: id })}
              </span>
              ? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}