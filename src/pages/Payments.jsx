import React, { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Printer, Pencil, Trash2, History, X, Building2, Settings } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { exportTableToPDF, numberToWords } from '@/components/utils/pdfExport';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import PaymentCategoryManager from '@/components/payments/PaymentCategoryManager';
import RegionFilter from '@/components/pkbm/RegionFilter';

const DEFAULT_PAYMENT_TYPES = ['SPP', 'Ujian', 'Iuran', 'Kegiatan', 'Seragam', 'Lainnya'];
const COLOR_PALETTE = ['#10b981', '#3b82f6', '#a855f7', '#f97316', '#ec4899', '#6b7280', '#14b8a6', '#6366f1', '#eab308', '#ef4444'];
const colorStyle = (hex) => {
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  return { backgroundColor: `rgba(${r},${g},${b},0.12)`, color: hex };
};
const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const initialFormState = {
  siswa_id: '',
  kelas_id: '',
  jenis_pembayaran: '',
  keterangan: '',
  jumlah_tagihan: '',
  nominal: '',
  cicilan: [],
  tanggal_pembayaran: format(new Date(), 'yyyy-MM-dd'),
  bulan: '',
  tahun: new Date().getFullYear().toString(),
  nomor_kwitansi: ''
};

const getTotalDibayar = (payment) => {
  const cicilan = payment.cicilan || [];
  return (payment.nominal || 0) + cicilan.reduce((sum, c) => sum + (c.nominal || 0), 0);
};

const getLunasStatus = (payment) => {
  if (!payment.jumlah_tagihan) return null;
  const totalBayar = getTotalDibayar(payment);
  return totalBayar >= payment.jumlah_tagihan ? 'lunas' : 'belum';
};

const initialFilterState = {
  filterKelas: ''
};

import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';

export default function Payments() {
  const { canCreate, canEdit, canDelete } = usePageLock('payments');
  const { studentWord, classWord } = useSchoolTerminology();
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [receiptDialogOpen, setReceiptDialogOpen] = useState(false);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [selectedStudentHistory, setSelectedStudentHistory] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [filterClass, setFilterClass] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterPeriodMode, setFilterPeriodMode] = useState(''); // '' | 'bulanan' | 'tahunan'
  const [filterBulan, setFilterBulan] = useState('');
  const [filterTahun, setFilterTahun] = useState(new Date().getFullYear().toString());
  const [filterRegion, setFilterRegion] = useState('all');
  const [formFilterKelas, setFormFilterKelas] = useState('');
  const [bankSettingsOpen, setBankSettingsOpen] = useState(false);
  const [bankForm, setBankForm] = useState({ nama_bank: '', nomor_rekening: '', nama_rekening: '', no_hp: '' });
  
  const receiptRef = useRef(null);
  const queryClient = useQueryClient();

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ['payments'],
    queryFn: () => base44.entities.Payment.list('-created_date')
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list()
  });

  const { data: schoolProfiles = [] } = useQuery({
    queryKey: ['schoolProfiles'],
    queryFn: () => base44.entities.SchoolProfile.list()
  });

  const schoolProfile = schoolProfiles[0];

  const { data: paymentCategories = [] } = useQuery({
    queryKey: ['paymentCategories'],
    queryFn: () => base44.entities.PaymentCategory.list('urutan')
  });

  const paymentTypes = paymentCategories.length > 0
    ? paymentCategories.map(c => c.nama)
    : DEFAULT_PAYMENT_TYPES;

  const getTypeColor = (typeName) => {
    const cat = paymentCategories.find(c => c.nama === typeName);
    if (cat?.warna) return cat.warna;
    const idx = DEFAULT_PAYMENT_TYPES.indexOf(typeName);
    return COLOR_PALETTE[idx >= 0 ? idx % COLOR_PALETTE.length : 5];
  };

  const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);

  const { data: appSettings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => { const r = await base44.entities.AppSettings.list(); return r[0] || null; }
  });

  // Sync bankForm from appSettings whenever data loads/changes
  useEffect(() => {
    if (appSettings?.payment_bank_info) {
      const info = typeof appSettings.payment_bank_info === 'string'
        ? JSON.parse(appSettings.payment_bank_info)
        : appSettings.payment_bank_info;
      setBankForm(info);
    }
  }, [appSettings]);

  const openBankSettings = () => {
    setBankSettingsOpen(true);
  };

  const saveBankSettings = async () => {
    const currentSettings = appSettings || {};
    const updated = { ...currentSettings, payment_bank_info: JSON.stringify(bankForm) };
    if (currentSettings.id) {
      await base44.entities.AppSettings.update(currentSettings.id, updated);
    } else {
      await base44.entities.AppSettings.create(updated);
    }
    await queryClient.invalidateQueries({ queryKey: ['appSettings'] });
    toast.success('Info rekening bank berhasil disimpan');
    setBankSettingsOpen(false);
  };

  // Get bendahara name from teachers with tugas_tambahan "Bendahara"
  const getBendahara = () => {
    const matchBendahara = (t) => (t.tugas_tambahan || '').toLowerCase() === 'bendahara';
    const bendahara = teachers.find(t => matchBendahara(t) && t.status_aktif !== false)
      || teachers.find(t => matchBendahara(t));
    return bendahara?.nama || '________________';
  };

  const handleCreateOrUpdate = async (data, isEdit, id) => {
    if (isEdit) {
      await updateWithProgress(id, data, (id, data) => base44.entities.Payment.update(id, data), {
        title: 'Memperbarui Pembayaran',
        successMessage: 'Pembayaran berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['payments'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.Payment.create(data), {
        title: 'Menambah Pembayaran',
        successMessage: 'Pembayaran berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['payments'] }); handleClose(); }
      });
    }
  };

  const handleDeletePayment = async (id) => {
    setDeleteDialogOpen(false);
    await deleteWithProgress(id, (id) => base44.entities.Payment.delete(id), {
      title: 'Menghapus Pembayaran',
      successMessage: 'Pembayaran berhasil dihapus',
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['payments'] })
    });
  };

  const generateReceiptNumber = (jenisPembayaran, bulan, tahun) => {
    const paymentCount = payments.length + 1;
    const nomorUrut = paymentCount.toString().padStart(3, '0');
    const jenisCode = (jenisPembayaran || 'UMUM').substring(0, 3).toUpperCase();
    const bulanNum = bulan ? MONTHS.indexOf(bulan) + 1 : new Date().getMonth() + 1;
    const tahunStr = tahun || new Date().getFullYear().toString();
    return `${nomorUrut}/${jenisCode}/${bulanNum.toString().padStart(2, '0')}/${tahunStr}`;
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
    setFormFilterKelas('');
  };

  const handleAdd = () => {
    setFormData({ ...initialFormState });
    setEditingId(null);
    setFormFilterKelas('');
    setIsOpen(true);
  };

  const handleEdit = (payment) => {
    setFormData({
      ...payment,
      nominal: payment.nominal?.toString() || '',
      jumlah_tagihan: payment.jumlah_tagihan?.toString() || '',
      cicilan: (payment.cicilan || []).map(c => ({ ...c, nominal: c.nominal?.toString() || '' }))
    });
    setEditingId(payment.id);
    setFormFilterKelas(payment.kelas_id || '');
    setIsOpen(true);
  };

  const handleDelete = (payment) => {
    setSelectedPayment(payment);
    setDeleteDialogOpen(true);
  };

  const handlePrintReceipt = (payment) => {
    setSelectedPayment(payment);
    setReceiptDialogOpen(true);
  };

  const handleViewHistory = (studentId) => {
    setSelectedStudentHistory(studentId);
    setHistoryDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const student = students.find(s => s.id === formData.siswa_id);
    const receiptNumber = formData.nomor_kwitansi || generateReceiptNumber(
      formData.jenis_pembayaran,
      formData.bulan,
      formData.tahun
    );
    const data = {
      ...formData,
      kelas_id: student?.kelas_id || formData.kelas_id,
      nominal: parseFloat(formData.nominal) || 0,
      jumlah_tagihan: formData.jumlah_tagihan ? parseFloat(formData.jumlah_tagihan) : null,
      cicilan: (formData.cicilan || []).map(c => ({ ...c, nominal: parseFloat(c.nominal) || 0 })),
      nomor_kwitansi: receiptNumber
    };
    handleCreateOrUpdate(data, !!editingId, editingId);
  };

  const printReceipt = () => {
    const printWindow = window.open('', '_blank');
    const student = students.find(s => s.id === selectedPayment.siswa_id);
    const cls = classes.find(c => c.id === selectedPayment.kelas_id);
    const totalDibayar = getTotalDibayar(selectedPayment);
    const terbilang = numberToWords(totalDibayar);
    const bendahara = getBendahara();
    const lunasStatus = getLunasStatus(selectedPayment);
    const cicilanList = selectedPayment.cicilan || [];
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Kwitansi - ${selectedPayment.nomor_kwitansi}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; max-width: 500px; margin: 0 auto; }
          .kop { display: flex; align-items: center; gap: 14px; padding-bottom: 8px; }
          .kop-logo { width: 70px; height: 70px; object-fit: contain; flex-shrink: 0; }
          .kop-logo-placeholder { width: 70px; height: 70px; flex-shrink: 0; }
          .kop-text { flex: 1; text-align: center; }
          .kop-text .sekolah { font-size: 18px; font-weight: bold; text-transform: uppercase; margin: 0 0 2px; }
          .kop-text .alamat { font-size: 11px; margin: 2px 0; }
          .kop-text .npsn { font-size: 11px; margin: 2px 0; color: #444; }
          .garis-kop { border: none; border-top: 3px solid #000; margin: 4px 0 2px; }
          .garis-kop2 { border: none; border-top: 1px solid #000; margin: 2px 0 12px; }
          .kwitansi-title { text-align: center; font-size: 16px; font-weight: bold; margin: 10px 0 16px; text-decoration: underline; letter-spacing: 2px; }
          .content { margin-bottom: 20px; }
          .row { display: flex; margin-bottom: 8px; font-size: 13px; }
          .label { width: 130px; }
          .value { flex: 1; }
          .amount-box { border: 2px dashed #000; margin: 20px 0; padding: 15px 10px 10px; }
          .amount { font-size: 20px; font-weight: bold; text-align: center; margin-bottom: 10px; }
          .terbilang { font-style: italic; text-align: center; font-size: 12px; color: #333; }
          .footer { display: flex; flex-direction: column; align-items: flex-end; margin-top: 40px; }
          .footer-inner { text-align: center; }
          .footer-role { margin-bottom: 0; }
          .signature { height: 80px; }
          .bendahara-name { font-weight: bold; border-top: 1px solid #000; display: block; padding: 4px 32px 0; }
          @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
        </style>
      </head>
      <body>
        <div class="kop">
          ${schoolProfile?.logo_url ? `<img src="${schoolProfile.logo_url}" class="kop-logo" />` : `<div class="kop-logo-placeholder"></div>`}
          <div class="kop-text">
            ${schoolProfile?.naungan ? `<div class="sekolah" style="font-size:13px;font-weight:bold;color:#666;margin:0 0 2px;">${schoolProfile.naungan}</div>` : ''}
            <div class="sekolah">${schoolProfile?.nama_sekolah || 'SMP ADZ DZAKIRIN'}</div>
            <div class="alamat">${schoolProfile?.jalan || ''}${schoolProfile?.kode_pos ? ', Kode Pos: ' + schoolProfile.kode_pos : ''}</div>
            <div class="alamat">${[schoolProfile?.kontak ? 'Telp: ' + schoolProfile.kontak : '', schoolProfile?.email ? 'Email: ' + schoolProfile.email : ''].filter(Boolean).join(' | ')}</div>
            <div class="alamat">${[schoolProfile?.kelurahan, schoolProfile?.kecamatan, schoolProfile?.kabupaten, schoolProfile?.provinsi].filter(Boolean).join(', ')}</div>
          </div>
          ${schoolProfile?.logo_kanan_url ? `<img src="${schoolProfile.logo_kanan_url}" class="kop-logo" />` : `<div class="kop-logo-placeholder"></div>`}
        </div>
        <hr class="garis-kop" />
        <hr class="garis-kop2" />
        <div class="kwitansi-title">KWITANSI</div>
        <div class="content">
          <div class="row">
            <span class="label">No. Kwitansi</span>
            <span class="value">: ${selectedPayment.nomor_kwitansi}</span>
          </div>
          <div class="row">
            <span class="label">Diterima dari</span>
            <span class="value">: ${student?.nama || '-'}</span>
          </div>
          <div class="row">
            <span class="label">NIS</span>
            <span class="value">: ${student?.nis || '-'}</span>
          </div>
          <div class="row">
            <span class="label">${classWord}</span>
            <span class="value">: ${cls?.nama_kelas || '-'}</span>
          </div>
          <div class="row">
            <span class="label">Pembayaran</span>
            <span class="value">: ${selectedPayment.jenis_pembayaran}${selectedPayment.bulan ? ' - ' + selectedPayment.bulan : ''}</span>
          </div>
          <div class="row">
            <span class="label">Keterangan</span>
            <span class="value">: ${selectedPayment.keterangan || '-'}</span>
          </div>
          ${selectedPayment.jumlah_tagihan ? `
          <div class="row">
            <span class="label">Jumlah Tagihan</span>
            <span class="value">: Rp ${selectedPayment.jumlah_tagihan?.toLocaleString('id-ID')}</span>
          </div>` : ''}
        </div>
        <div class="amount-box">
          <div style="text-align:center;font-size:13px;margin-bottom:4px;">
            Pembayaran ke-1: <strong>Rp ${selectedPayment.nominal?.toLocaleString('id-ID')}</strong>
            <span style="color:#555;font-size:11px;"> (${selectedPayment.tanggal_pembayaran})</span>
          </div>
          ${cicilanList.map((c, i) => `
          <div style="text-align:center;font-size:13px;margin-bottom:4px;">
            Pembayaran ke-${i+2}: <strong>Rp ${(c.nominal||0).toLocaleString('id-ID')}</strong>
            <span style="color:#555;font-size:11px;"> (${c.tanggal || '-'})</span>
          </div>`).join('')}
          <div style="border-top:1px dashed #999;margin:10px 0 8px;"></div>
          <div class="amount">Total: Rp ${totalDibayar.toLocaleString('id-ID')}</div>
          <div class="terbilang"># ${terbilang} rupiah #</div>
          ${lunasStatus ? `<div style="margin-top:10px;text-align:center;font-size:16px;font-weight:bold;color:${lunasStatus==='lunas'?'#16a34a':'#dc2626'};">
            ${lunasStatus==='lunas'?'✓ LUNAS':'⚠ BELUM LUNAS'}
          </div>` : ''}
        </div>
        <div class="footer">
          <div class="footer-inner">
            <div class="footer-date">${format(new Date(selectedPayment.tanggal_pembayaran), 'dd MMMM yyyy', { locale: id })}</div>
            <div class="footer-role">Bendahara</div>
            <div class="signature"></div>
            <div class="bendahara-name">${bendahara}</div>
          </div>
        </div>
      </body>
      </html>
    `);
    printWindow.document.close();
    if (schoolProfile?.logo_url) {
      const img = printWindow.document.querySelector('.kop-logo');
      if (img) {
        img.onload = () => printWindow.print();
        img.onerror = () => printWindow.print();
        if (img.complete) printWindow.print();
      } else {
        printWindow.print();
      }
    } else {
      printWindow.print();
    }
  };

  const getStudentName = (studentId) => students.find(s => s.id === studentId)?.nama || '-';
  const getClassName = (classId) => classes.find(c => c.id === classId)?.nama_kelas || '-';

  const filteredPayments = payments.filter(p => {
    if (filterRegion !== 'all') {
      const student = students.find(s => s.id === p.siswa_id);
      const cls = student ? classes.find(c => c.id === student.kelas_id) : null;
      if (!cls || cls.region_id !== filterRegion) return false;
    }
    if (filterClass && filterClass !== 'all' && p.kelas_id !== filterClass) return false;
    if (filterType && filterType !== 'all' && p.jenis_pembayaran !== filterType) return false;
    if (filterPeriodMode === 'tahunan' && filterTahun) {
      const tahunBayar = p.tahun
        || (p.tanggal_pembayaran ? new Date(p.tanggal_pembayaran).getFullYear().toString() : '');
      if (tahunBayar !== filterTahun) return false;
    }
    if (filterPeriodMode === 'bulanan') {
      // Filter tahun: gunakan field tahun atau fallback ke tanggal_pembayaran
      if (filterTahun) {
        const tahunBayar = p.tahun
          || (p.tanggal_pembayaran ? new Date(p.tanggal_pembayaran).getFullYear().toString() : '');
        if (tahunBayar !== filterTahun) return false;
      }
      // Filter bulan: gunakan field bulan atau fallback ke tanggal_pembayaran
      if (filterBulan) {
        const bulanDariTanggal = p.tanggal_pembayaran
          ? MONTHS[new Date(p.tanggal_pembayaran).getMonth()]
          : '';
        const bulanBayar = p.bulan || bulanDariTanggal;
        if (bulanBayar !== filterBulan) return false;
      }
    }
    return true;
  });

  const studentPaymentHistory = selectedStudentHistory 
    ? payments.filter(p => p.siswa_id === selectedStudentHistory)
    : [];

  const printToPDF = () => {
    const headers = [`Nama ${studentWord}`, classWord, 'Jenis', 'Bulan', 'Nominal', 'Tanggal', 'No. Kwitansi'];
    const rows = filteredPayments.map(p => [
      getStudentName(p.siswa_id),
      getClassName(p.kelas_id),
      p.jenis_pembayaran,
      p.bulan || '-',
      'Rp ' + getTotalDibayar(p).toLocaleString('id-ID'),
      format(new Date(p.tanggal_pembayaran), 'dd/MM/yyyy'),
      p.nomor_kwitansi || '-'
    ]);
    
    exportTableToPDF('Data Pembayaran', headers, rows, '', '', schoolProfiles[0]);
  };


  return (
      <div>
        <PageHeader 
        title={`💰 Pembayaran ${studentWord}`} 
        description={`Kelola pembayaran ${studentWord.toLowerCase()}`}
        actions={
          <>
            <Button variant="outline" onClick={openBankSettings}>
              <Building2 className="w-4 h-4 mr-2" />
              Pembayaran Online
            </Button>
            {canCreate && (
              <Button variant="outline" onClick={() => setCategoryManagerOpen(true)}>
                <Settings className="w-4 h-4 mr-2" />
                Jenis Pembayaran
              </Button>
            )}
            <Button variant="outline" onClick={printToPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={handleAdd} className="bg-emerald-600 hover:bg-emerald-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Pembayaran
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-4 mb-6" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
        {paymentTypes.map((type) => {
          const typePayments = filteredPayments.filter(p => p.jenis_pembayaran === type);
          const total = typePayments.reduce((sum, p) => sum + getTotalDibayar(p), 0);
          const isActive = filterType === type;
          return (
            <Card key={type} className={`cursor-pointer transition-all ${isActive ? 'ring-2 ring-emerald-500' : 'hover:shadow-md'}`} onClick={() => setFilterType(isActive ? '' : type)}>
              <CardHeader className="pb-2 pt-3 px-3">
                <CardTitle className="text-xs font-medium text-gray-500">{type}</CardTitle>
              </CardHeader>
              <CardContent className="px-3 pb-3">
                <div className="text-lg font-bold" style={{ color: getTypeColor(type) }}>
                  Rp {total.toLocaleString('id-ID')}
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{typePayments.length} transaksi</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-end">
            <RegionFilter value={filterRegion} onChange={setFilterRegion} label="Wilayah" className="" />
            <div>
              <p className="text-xs text-gray-500 mb-1">{classWord}</p>
              <Select value={filterClass} onValueChange={setFilterClass}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder={`Semua ${classWord}`} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua {classWord}</SelectItem>
                  {classes.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>{cls.nama_kelas}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Jenis Pembayaran</p>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Semua Jenis" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Jenis</SelectItem>
                  {paymentTypes.map((type) => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Periode</p>
              <Select value={filterPeriodMode} onValueChange={v => { setFilterPeriodMode(v === 'all' ? '' : v); }}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="Semua Periode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Periode</SelectItem>
                  <SelectItem value="bulanan">Bulanan</SelectItem>
                  <SelectItem value="tahunan">Tahunan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {filterPeriodMode === 'bulanan' && (
              <div>
                <p className="text-xs text-gray-500 mb-1">Bulan</p>
                <Select value={filterBulan} onValueChange={setFilterBulan}>
                 <SelectTrigger className="w-36">
                   <SelectValue placeholder="Pilih Bulan" />
                 </SelectTrigger>
                 <SelectContent style={{maxHeight: '180px', overflowY: 'auto'}}>
                   {MONTHS.map((m) => (
                     <SelectItem key={m} value={m}>{m}</SelectItem>
                   ))}
                 </SelectContent>
                </Select>
              </div>
            )}
            {(filterPeriodMode === 'bulanan' || filterPeriodMode === 'tahunan') && (
              <div>
                <p className="text-xs text-gray-500 mb-1">Tahun</p>
                <Select value={filterTahun} onValueChange={setFilterTahun}>
                  <SelectTrigger className="w-28">
                    <SelectValue placeholder="Tahun" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({length: 5}, (_, i) => new Date().getFullYear() - 2 + i).map(y => (
                      <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            {(filterClass || filterType || filterPeriodMode) && (
              <button
                onClick={() => { setFilterClass(''); setFilterType(''); setFilterPeriodMode(''); setFilterBulan(''); setFilterRegion('all'); }}
                className="text-xs text-red-500 hover:text-red-700 underline mt-4"
              >
                Reset Filter
              </button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="font-semibold">No</TableHead>
                  <TableHead className="font-semibold">Nama {studentWord}</TableHead>
                  <TableHead className="font-semibold">{classWord}</TableHead>
                  <TableHead className="font-semibold">Jenis</TableHead>
                  <TableHead className="font-semibold">Nominal</TableHead>
                  <TableHead className="font-semibold">Tanggal</TableHead>
                  <TableHead className="font-semibold text-center">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-gray-500">
                      Belum ada data pembayaran
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPayments.map((payment, idx) => (
                    <TableRow key={payment.id} className="hover:bg-gray-50">
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell className="font-medium">{getStudentName(payment.siswa_id)}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{getClassName(payment.kelas_id)}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge style={colorStyle(getTypeColor(payment.jenis_pembayaran))}>
                          {payment.jenis_pembayaran}
                          {payment.bulan && ` - ${payment.bulan}`}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">
                        Rp {getTotalDibayar(payment).toLocaleString('id-ID')}
                        {payment.jumlah_tagihan ? (
                          <span className={`ml-1 text-xs font-semibold ${getLunasStatus(payment) === 'lunas' ? 'text-green-600' : 'text-red-500'}`}>
                            ({getLunasStatus(payment) === 'lunas' ? 'Lunas' : 'Belum Lunas'})
                          </span>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        {format(new Date(payment.tanggal_pembayaran), 'dd MMM yyyy', { locale: id })}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-center gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handlePrintReceipt(payment)} 
                            className="h-8 w-8"
                            title="Cetak Kwitansi"
                          >
                            <Printer className="h-4 w-4 text-emerald-600" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleViewHistory(payment.siswa_id)} 
                            className="h-8 w-8"
                            title="Riwayat Pembayaran"
                          >
                            <History className="h-4 w-4 text-purple-600" />
                          </Button>
                          {canEdit && (
                            <Button variant="ghost" size="icon" onClick={() => handleEdit(payment)} className="h-8 w-8">
                              <Pencil className="h-4 w-4 text-blue-600" />
                            </Button>
                          )}
                          {canDelete && (
                            <Button variant="ghost" size="icon" onClick={() => handleDelete(payment)} className="h-8 w-8">
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Payment Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Pembayaran' : 'Tambah Pembayaran'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto flex-1 pr-1">
            <div>
              <Label>Filter {classWord}</Label>
              <Select value={formFilterKelas || 'all'} onValueChange={(v) => setFormFilterKelas(v === 'all' ? '' : v)}>
                <SelectTrigger><SelectValue placeholder={`Semua ${classWord}`} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua {classWord}</SelectItem>
                  {classes.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>{cls.nama_kelas}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{studentWord} *</Label>
              <Select value={formData.siswa_id} onValueChange={(v) => setFormData({...formData, siswa_id: v})}>
                <SelectTrigger><SelectValue placeholder={`Pilih ${studentWord}`} /></SelectTrigger>
                <SelectContent>
                  {students
                    .filter(s => (!formFilterKelas || s.kelas_id === formFilterKelas) && !s.tanggal_keluar && !s.alasan_keluar)
                    .map((student) => (
                      <SelectItem key={student.id} value={student.id}>
                        {student.nama} - {getClassName(student.kelas_id)}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Jenis Pembayaran *</Label>
              <Select value={formData.jenis_pembayaran} onValueChange={(v) => setFormData({...formData, jenis_pembayaran: v})}>
                <SelectTrigger><SelectValue placeholder="Pilih Jenis" /></SelectTrigger>
                <SelectContent>
                  {paymentTypes.map((type) => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {formData.jenis_pembayaran === 'SPP' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Bulan</Label>
                  <Select value={formData.bulan} onValueChange={(v) => setFormData({...formData, bulan: v})}>
                    <SelectTrigger><SelectValue placeholder="Pilih Bulan" /></SelectTrigger>
                    <SelectContent>
                      {MONTHS.map((month) => (
                        <SelectItem key={month} value={month}>{month}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Tahun</Label>
                  <Input
                    value={formData.tahun}
                    onChange={(e) => setFormData({...formData, tahun: e.target.value})}
                  />
                </div>
              </div>
            )}
            <div>
              <Label>Jumlah Tagihan (Rp)</Label>
              <Input
                type="number"
                min="0"
                placeholder="Kosongkan jika tidak ada tagihan tetap"
                value={formData.jumlah_tagihan}
                onChange={(e) => setFormData({...formData, jumlah_tagihan: e.target.value})}
              />
            </div>
            <div>
              <Label>Pembayaran ke-1 (Rp) *</Label>
              <Input
                type="number"
                min="0"
                value={formData.nominal}
                onChange={(e) => setFormData({...formData, nominal: e.target.value})}
                required
              />
            </div>
            <div>
              <Label>Tanggal Pembayaran ke-1 *</Label>
              <Input
                type="date"
                value={formData.tanggal_pembayaran}
                onChange={(e) => setFormData({...formData, tanggal_pembayaran: e.target.value})}
                required
              />
            </div>
            {/* Cicilan Section */}
            {(formData.cicilan || []).map((cicil, idx) => (
              <div key={idx} className="border rounded-lg p-3 bg-gray-50 space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-semibold">Pembayaran ke-{idx + 2}</Label>
                  <button
                    type="button"
                    onClick={() => {
                      const newCicilan = [...(formData.cicilan || [])];
                      newCicilan.splice(idx, 1);
                      setFormData({ ...formData, cicilan: newCicilan });
                    }}
                    className="text-red-500 hover:text-red-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <Input
                  type="number"
                  min="0"
                  placeholder="Nominal (Rp)"
                  value={cicil.nominal}
                  onChange={(e) => {
                    const newCicilan = [...(formData.cicilan || [])];
                    newCicilan[idx] = { ...newCicilan[idx], nominal: e.target.value };
                    setFormData({ ...formData, cicilan: newCicilan });
                  }}
                />
                <Input
                  type="date"
                  value={cicil.tanggal || ''}
                  onChange={(e) => {
                    const newCicilan = [...(formData.cicilan || [])];
                    newCicilan[idx] = { ...newCicilan[idx], tanggal: e.target.value };
                    setFormData({ ...formData, cicilan: newCicilan });
                  }}
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => setFormData({ ...formData, cicilan: [...(formData.cicilan || []), { nominal: '', tanggal: format(new Date(), 'yyyy-MM-dd') }] })}
              className="flex items-center gap-2 text-sm text-emerald-600 hover:text-emerald-700 font-medium"
            >
              <Plus className="w-4 h-4" />
              Tambah Cicilan
            </button>
            <div>
              <Label>Keterangan</Label>
              <Textarea
                value={formData.keterangan}
                onChange={(e) => setFormData({...formData, keterangan: e.target.value})}
                rows={2}
              />
            </div>
            <div>
              <Label>No. Kwitansi</Label>
              <Input
                value={formData.nomor_kwitansi}
                onChange={(e) => setFormData({...formData, nomor_kwitansi: e.target.value})}
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>Batal</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={isProcessing}>
                {editingId ? 'Simpan Perubahan' : 'Simpan Pembayaran'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Receipt Dialog */}
      <Dialog open={receiptDialogOpen} onOpenChange={setReceiptDialogOpen}>
        <DialogContent className="max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Kwitansi Pembayaran</DialogTitle>
          </DialogHeader>
          {selectedPayment && (
            <div className="space-y-4 overflow-y-auto flex-1 pr-1">
              <div className="border rounded-lg p-4 bg-gray-50">
                <div className="flex items-center gap-3 pb-2 mb-1 border-b-2 border-black">
                  {schoolProfile?.logo_url && (
                    <img src={schoolProfile.logo_url} alt="Logo" className="w-14 h-14 object-contain flex-shrink-0" />
                  )}
                  <div className="flex-1 text-center">
                    <h3 className="font-bold text-base uppercase">{schoolProfile?.nama_sekolah || 'SMP ADZ DZAKIRIN'}</h3>
                    <p className="text-xs text-gray-600">{schoolProfile?.jalan}{schoolProfile?.kode_pos ? `, Kode Pos: ${schoolProfile.kode_pos}` : ''}</p>
                    <p className="text-xs text-gray-600">
                      {schoolProfile?.kontak ? `Telp: ${schoolProfile.kontak}` : ''}
                      {schoolProfile?.kontak && schoolProfile?.email ? ' | ' : ''}
                      {schoolProfile?.email ? `Email: ${schoolProfile.email}` : ''}
                    </p>
                    <p className="text-xs text-gray-600">{[schoolProfile?.kelurahan, schoolProfile?.kecamatan, schoolProfile?.kabupaten, schoolProfile?.provinsi].filter(Boolean).join(', ')}</p>
                  </div>
                </div>
                <div className="border-t border-black mb-3"></div>
                <p className="text-right font-mono text-sm mb-3">No: {selectedPayment.nomor_kwitansi}</p>
                <div className="space-y-2 text-sm">
                  <div className="flex"><span className="w-32">Diterima dari</span><span>: {getStudentName(selectedPayment.siswa_id)}</span></div>
                  <div className="flex"><span className="w-32">{classWord}</span><span>: {getClassName(selectedPayment.kelas_id)}</span></div>
                  <div className="flex"><span className="w-32">Pembayaran</span><span>: {selectedPayment.jenis_pembayaran}{selectedPayment.bulan && ` - ${selectedPayment.bulan}`}</span></div>
                  <div className="flex"><span className="w-32">Tanggal</span><span>: {format(new Date(selectedPayment.tanggal_pembayaran), 'dd MMMM yyyy', { locale: id })}</span></div>
                </div>
                {/* Cicilan breakdown + total + status — semua ditengah */}
                <div className="mt-4 p-3 border-2 border-dashed text-center space-y-1">
                  <div className="text-sm text-gray-600">
                    Pembayaran ke-1: <span className="font-medium">Rp {selectedPayment.nominal?.toLocaleString('id-ID')}</span>
                  </div>
                  {(selectedPayment.cicilan || []).map((c, i) => (
                    <div key={i} className="text-sm text-gray-600">
                      Pembayaran ke-{i+2}{c.tanggal ? ` (${c.tanggal})` : ''}: <span className="font-medium">Rp {(c.nominal||0).toLocaleString('id-ID')}</span>
                    </div>
                  ))}
                  <div className="border-t border-gray-300 pt-2 mt-1">
                    <span className="text-xl font-bold">Rp {getTotalDibayar(selectedPayment).toLocaleString('id-ID')}</span>
                    {selectedPayment.jumlah_tagihan && (
                      <p className="text-xs text-gray-500 mt-1">dari tagihan Rp {selectedPayment.jumlah_tagihan?.toLocaleString('id-ID')}</p>
                    )}
                  </div>
                  {getLunasStatus(selectedPayment) && (
                    <div className={`font-bold text-sm pt-1 ${getLunasStatus(selectedPayment) === 'lunas' ? 'text-green-700' : 'text-red-700'}`}>
                      {getLunasStatus(selectedPayment) === 'lunas' ? '✓ LUNAS' : '⚠ BELUM LUNAS'}
                    </div>
                  )}
                </div>
                <div className="text-center text-sm italic text-gray-600 mt-2">
                  # {numberToWords(getTotalDibayar(selectedPayment))} rupiah #
                </div>
                <div className="mt-6 text-right text-sm">
                  <p>Bendahara</p>
                  <br/><br/><br/><br/>
                  <p className="font-bold border-t border-gray-400 inline-block px-8 pt-1">{getBendahara()}</p>
                </div>
              </div>
              <Button onClick={printReceipt} className="w-full bg-emerald-600 hover:bg-emerald-700">
                <Printer className="w-4 h-4 mr-2" />
                Cetak Kwitansi
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* History Dialog */}
      <Dialog open={historyDialogOpen} onOpenChange={setHistoryDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Riwayat Pembayaran - {getStudentName(selectedStudentHistory)}</DialogTitle>
          </DialogHeader>
          <div className="max-h-96 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Jenis</TableHead>
                  <TableHead>Nominal</TableHead>
                  <TableHead>No. Kwitansi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {studentPaymentHistory.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>{format(new Date(payment.tanggal_pembayaran), 'dd MMM yyyy', { locale: id })}</TableCell>
                    <TableCell>
                      <Badge style={colorStyle(getTypeColor(payment.jenis_pembayaran))}>
                        {payment.jenis_pembayaran}{payment.bulan && ` - ${payment.bulan}`}
                      </Badge>
                    </TableCell>
                    <TableCell>Rp {payment.nominal?.toLocaleString('id-ID')}</TableCell>
                    <TableCell className="font-mono text-sm">{payment.nomor_kwitansi}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Pembayaran?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda yakin ingin menghapus data pembayaran ini? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDeletePayment(selectedPayment?.id)}
              className="bg-red-600 hover:bg-red-700"
              disabled={isProcessing}
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* Bank Settings Dialog */}
      <Dialog open={bankSettingsOpen} onOpenChange={setBankSettingsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-emerald-600" />
              Pengaturan Pembayaran Online
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-500">Informasi rekening bank akan ditampilkan di halaman pembayaran {studentWord.toLowerCase()}.</p>
            <div>
              <Label>Nama Bank</Label>
              <Input
                placeholder="Contoh: Bank BRI"
                value={bankForm.nama_bank}
                onChange={e => setBankForm({ ...bankForm, nama_bank: e.target.value })}
              />
            </div>
            <div>
              <Label>Nomor Rekening</Label>
              <Input
                placeholder="Contoh: 1234567890"
                value={bankForm.nomor_rekening}
                onChange={e => setBankForm({ ...bankForm, nomor_rekening: e.target.value })}
              />
            </div>
            <div>
              <Label>Nama Pemilik Rekening</Label>
              <Input
                placeholder="Contoh: Bendahara Sekolah"
                value={bankForm.nama_rekening}
                onChange={e => setBankForm({ ...bankForm, nama_rekening: e.target.value })}
              />
            </div>
            <div>
              <Label>No. Handphone (untuk konfirmasi)</Label>
              <Input
                placeholder="Contoh: 081234567890"
                value={bankForm.no_hp}
                onChange={e => setBankForm({ ...bankForm, no_hp: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setBankSettingsOpen(false)}>Batal</Button>
              <Button onClick={saveBankSettings} className="bg-emerald-600 hover:bg-emerald-700">
                Simpan
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <PaymentCategoryManager open={categoryManagerOpen} onClose={setCategoryManagerOpen} />

      <LoadingOverlay {...loadingState} />
      </div>
  );
}