import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Plus, Pencil, Trash2, Printer, Download, Upload, Search,
  BookOpen, FileText, X, ChevronDown, ChevronUp
} from 'lucide-react';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const MAPEL_DEFAULT = [
  'Pendidikan Agama', 'PKn', 'Bahasa Indonesia', 'Matematika',
  'IPA', 'IPS', 'Bahasa Inggris', 'Seni Budaya',
  'PJOK', 'Prakarya'
];

const PREDIKAT_COLOR = { A: 'bg-green-100 text-green-700', B: 'bg-blue-100 text-blue-700', C: 'bg-yellow-100 text-yellow-700', D: 'bg-red-100 text-red-700' };

const emptyForm = {
  nama_siswa: '', nis: '', nisn: '', kelas: '', semester: 'Ganjil',
  tahun_ajaran: '', predikat: 'B', deskripsi: '', wali_kelas: '', catatan_wali: '',
  kehadiran_hadir: '', kehadiran_sakit: '', kehadiran_izin: '', kehadiran_alpa: '',
  nilai_mapel: MAPEL_DEFAULT.map(m => ({ mapel: m, nilai: '', predikat: '', deskripsi: '' }))
};

function NilaiMapelTable({ rows, onChange }) {
  const updateRow = (i, field, val) => {
    const next = [...rows];
    next[i] = { ...next[i], [field]: val };
    onChange(next);
  };
  const addRow = () => onChange([...rows, { mapel: '', nilai: '', predikat: '', deskripsi: '' }]);
  const removeRow = (i) => onChange(rows.filter((_, idx) => idx !== i));

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="border px-2 py-1 text-left w-8">No</th>
              <th className="border px-2 py-1 text-left min-w-[140px]">Mata Pelajaran</th>
              <th className="border px-2 py-1 text-center w-16">Nilai</th>
              <th className="border px-2 py-1 text-center w-16">Predikat</th>
              <th className="border px-2 py-1 text-left min-w-[180px]">Deskripsi</th>
              <th className="border px-2 py-1 w-8"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="border px-2 py-1 text-center">{i + 1}</td>
                <td className="border px-1 py-1">
                  <Input value={r.mapel} onChange={e => updateRow(i, 'mapel', e.target.value)} className="h-7 text-xs" />
                </td>
                <td className="border px-1 py-1">
                  <Input type="number" min="0" max="100" value={r.nilai} onChange={e => updateRow(i, 'nilai', e.target.value)} className="h-7 text-xs text-center" />
                </td>
                <td className="border px-1 py-1">
                  <Select value={r.predikat} onValueChange={v => updateRow(i, 'predikat', v)}>
                    <SelectTrigger className="h-7 text-xs"><SelectValue placeholder="-" /></SelectTrigger>
                    <SelectContent>
                      {['A', 'B', 'C', 'D'].map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </td>
                <td className="border px-1 py-1">
                  <Input value={r.deskripsi} onChange={e => updateRow(i, 'deskripsi', e.target.value)} className="h-7 text-xs" placeholder="Deskripsi capaian..." />
                </td>
                <td className="border px-1 py-1 text-center">
                  <button onClick={() => removeRow(i)} className="text-red-400 hover:text-red-600"><X className="w-3.5 h-3.5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Button type="button" variant="outline" size="sm" onClick={addRow}>
        <Plus className="w-3.5 h-3.5 mr-1" />Tambah Mata Pelajaran
      </Button>
    </div>
  );
}

function RaporFormDialog({ open, onClose, initial, onSave, isSaving }) {
  const [form, setForm] = useState(initial || emptyForm);

  React.useEffect(() => {
    setForm(initial || { ...emptyForm, nilai_mapel: MAPEL_DEFAULT.map(m => ({ mapel: m, nilai: '', predikat: '', deskripsi: '' })) });
  }, [initial, open]);

  const set = (field, val) => setForm(prev => ({ ...prev, [field]: val }));

  const nilaiMapelRows = (() => {
    try { return typeof form.nilai_mapel === 'string' ? JSON.parse(form.nilai_mapel) : (form.nilai_mapel || []); } catch { return []; }
  })();

  const avgNilai = (() => {
    const nums = nilaiMapelRows.map(r => parseFloat(r.nilai)).filter(n => !isNaN(n));
    return nums.length ? (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1) : '';
  })();

  const handleSubmit = () => {
    if (!form.nama_siswa || !form.kelas || !form.semester || !form.tahun_ajaran) {
      toast.error('Nama siswa, kelas, semester, dan tahun ajaran wajib diisi');
      return;
    }
    onSave({ ...form, nilai_mapel: JSON.stringify(nilaiMapelRows), rata_rata: parseFloat(avgNilai) || 0 });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initial?.id ? 'Edit Rapor' : 'Tambah Rapor'}</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          {/* Identitas Siswa */}
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-3 border-b pb-1">Identitas Siswa</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div><Label>Nama Siswa *</Label><Input value={form.nama_siswa} onChange={e => set('nama_siswa', e.target.value)} placeholder="Nama lengkap siswa" /></div>
              <div><Label>Kelas *</Label><Input value={form.kelas} onChange={e => set('kelas', e.target.value)} placeholder="mis. VII A" /></div>
              <div><Label>NIS</Label><Input value={form.nis} onChange={e => set('nis', e.target.value)} placeholder="Nomor Induk Siswa" /></div>
              <div><Label>NISN</Label><Input value={form.nisn} onChange={e => set('nisn', e.target.value)} placeholder="Nomor Induk Siswa Nasional" /></div>
            </div>
          </div>

          {/* Info Rapor */}
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-3 border-b pb-1">Info Rapor</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <Label>Semester *</Label>
                <Select value={form.semester} onValueChange={v => set('semester', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ganjil">Ganjil</SelectItem>
                    <SelectItem value="Genap">Genap</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Tahun Ajaran *</Label><Input value={form.tahun_ajaran} onChange={e => set('tahun_ajaran', e.target.value)} placeholder="mis. 2024/2025" /></div>
              <div>
                <Label>Predikat Akhir</Label>
                <Select value={form.predikat} onValueChange={v => set('predikat', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['A', 'B', 'C', 'D'].map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Wali Kelas</Label><Input value={form.wali_kelas} onChange={e => set('wali_kelas', e.target.value)} placeholder="Nama wali kelas" /></div>
              <div className="md:col-span-2">
                <Label>Rata-rata Nilai (otomatis)</Label>
                <Input value={avgNilai} disabled className="bg-gray-50 font-semibold" />
              </div>
            </div>
          </div>

          {/* Kehadiran */}
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-3 border-b pb-1">Kehadiran</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div><Label>Hadir (hari)</Label><Input type="number" value={form.kehadiran_hadir} onChange={e => set('kehadiran_hadir', e.target.value)} /></div>
              <div><Label>Sakit (hari)</Label><Input type="number" value={form.kehadiran_sakit} onChange={e => set('kehadiran_sakit', e.target.value)} /></div>
              <div><Label>Izin (hari)</Label><Input type="number" value={form.kehadiran_izin} onChange={e => set('kehadiran_izin', e.target.value)} /></div>
              <div><Label>Alpa (hari)</Label><Input type="number" value={form.kehadiran_alpa} onChange={e => set('kehadiran_alpa', e.target.value)} /></div>
            </div>
          </div>

          {/* Nilai Mata Pelajaran */}
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-3 border-b pb-1">Nilai Mata Pelajaran</p>
            <NilaiMapelTable rows={nilaiMapelRows} onChange={rows => setForm(prev => ({ ...prev, nilai_mapel: rows }))} />
          </div>

          {/* Deskripsi & Catatan */}
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-3 border-b pb-1">Deskripsi & Catatan</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label>Deskripsi Umum Siswa</Label>
                <Textarea value={form.deskripsi} onChange={e => set('deskripsi', e.target.value)} placeholder="Deskripsi pencapaian umum siswa..." rows={3} />
              </div>
              <div>
                <Label>Catatan Wali Kelas</Label>
                <Textarea value={form.catatan_wali} onChange={e => set('catatan_wali', e.target.value)} placeholder="Catatan dari wali kelas..." rows={3} />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose}>Batal</Button>
            <Button onClick={handleSubmit} disabled={isSaving}>
              {isSaving ? 'Menyimpan...' : 'Simpan Rapor'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function ArsipRapor() {
  const queryClient = useQueryClient();
  const { studentWord } = useSchoolTerminology();
  const { canCreate, canEdit, canDelete } = usePageLock('arsip_rapor');
  const [search, setSearch] = useState('');
  const [filterSemester, setFilterSemester] = useState('');
  const [filterTahun, setFilterTahun] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  const { data: rapors = [], isLoading } = useQuery({
    queryKey: ['raporArchive'],
    queryFn: () => base44.entities.RaporArchive.list('-created_date'),
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });

  const saveMutation = useMutation({
    mutationFn: (data) => data.id ? base44.entities.RaporArchive.update(data.id, data) : base44.entities.RaporArchive.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['raporArchive'] });
      toast.success('Rapor berhasil disimpan');
      setDialogOpen(false);
      setEditData(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.RaporArchive.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['raporArchive'] });
      toast.success('Rapor dihapus');
    },
  });

  const tahunList = [...new Set(rapors.map(r => r.tahun_ajaran).filter(Boolean))].sort().reverse();
  const kelasList = [...new Set(rapors.map(r => r.kelas).filter(Boolean))].sort();

  const filtered = rapors.filter(r => {
    if (search && !r.nama_siswa?.toLowerCase().includes(search.toLowerCase()) && !r.nis?.includes(search)) return false;
    if (filterSemester && r.semester !== filterSemester) return false;
    if (filterTahun && r.tahun_ajaran !== filterTahun) return false;
    if (filterKelas && r.kelas !== filterKelas) return false;
    return true;
  });

  const handleDownloadTemplate = () => {
    const headers = ['nama_siswa', 'nis', 'nisn', 'kelas', 'semester', 'tahun_ajaran', 'predikat', 'rata_rata', 'deskripsi', 'wali_kelas', 'catatan_wali', 'kehadiran_hadir', 'kehadiran_sakit', 'kehadiran_izin', 'kehadiran_alpa'];
    const sample = ['Budi Santoso', '1234', '9876543210', 'VII A', 'Ganjil', '2024/2025', 'B', '80', 'Siswa berprestasi', 'Ibu Sari', 'Terus tingkatkan semangat belajar', '90', '2', '1', '0'];
    const ws = XLSX.utils.aoa_to_sheet([headers, sample]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, 'template_arsip_rapor.xlsx');
    toast.success('Template berhasil diunduh');
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      const wb = XLSX.read(evt.target.result, { type: 'binary' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws);
      if (!rows.length) { toast.error('File kosong'); return; }
      let count = 0;
      for (const row of rows) {
        if (!row.nama_siswa) continue;
        await base44.entities.RaporArchive.create({
          nama_siswa: String(row.nama_siswa || ''),
          nis: String(row.nis || ''),
          nisn: String(row.nisn || ''),
          kelas: String(row.kelas || ''),
          semester: row.semester || 'Ganjil',
          tahun_ajaran: String(row.tahun_ajaran || ''),
          predikat: row.predikat || 'B',
          rata_rata: parseFloat(row.rata_rata) || 0,
          deskripsi: String(row.deskripsi || ''),
          wali_kelas: String(row.wali_kelas || ''),
          catatan_wali: String(row.catatan_wali || ''),
          kehadiran_hadir: parseInt(row.kehadiran_hadir) || 0,
          kehadiran_sakit: parseInt(row.kehadiran_sakit) || 0,
          kehadiran_izin: parseInt(row.kehadiran_izin) || 0,
          kehadiran_alpa: parseInt(row.kehadiran_alpa) || 0,
          nilai_mapel: '[]',
        });
        count++;
      }
      queryClient.invalidateQueries({ queryKey: ['raporArchive'] });
      toast.success(`${count} data rapor berhasil diimpor`);
    };
    reader.readAsBinaryString(file);
    e.target.value = '';
  };

  const handlePrint = (rapor) => {
    const school = schoolProfile || {};
    const nilaiMapel = (() => { try { return JSON.parse(rapor.nilai_mapel || '[]'); } catch { return []; } })();
    const logoKiriHtml = school.logo_url ? `<img src="${school.logo_url}" style="width:65px;height:65px;object-fit:contain;" />` : '';
    const logoKananHtml = school.logo_kanan_url ? `<img src="${school.logo_kanan_url}" style="width:65px;height:65px;object-fit:contain;" />` : '';
    const tanggalCetak = format(new Date(), 'dd MMMM yyyy', { locale: idLocale });

    const html = `<!DOCTYPE html><html><head><title>Rapor - ${rapor.nama_siswa}</title>
<style>
  @page { size: A4; margin: 15mm 18mm; }
  body { font-family: Arial, sans-serif; font-size: 11px; margin: 0; }
  .kop { display:flex; align-items:center; gap:10px; padding-bottom:8px; border-bottom:3px double #000; margin-bottom:12px; }
  .kop-info { flex:1; text-align:center; }
  .kop-info .sn { font-size:15px; font-weight:bold; text-transform:uppercase; }
  .kop-info .addr { font-size:9px; margin:1px 0; }
  h2 { text-align:center; font-size:13px; font-weight:bold; text-transform:uppercase; text-decoration:underline; margin:8px 0 4px; }
  .subtitle { text-align:center; font-size:11px; margin:0 0 12px; }
  .biodata { width:100%; border-collapse:collapse; margin-bottom:12px; font-size:11px; }
  .biodata td { padding:3px 6px; vertical-align:top; }
  .biodata td:first-child { width:120px; }
  .biodata td:nth-child(2) { width:8px; }
  table.nilai { width:100%; border-collapse:collapse; font-size:10px; margin-bottom:12px; }
  table.nilai th { background:#333; color:white; padding:5px 6px; border:1px solid #555; text-align:center; }
  table.nilai td { border:1px solid #aaa; padding:4px 6px; }
  table.nilai tr:nth-child(even) td { background:#f5f5f5; }
  .kehadiran { display:flex; gap:12px; margin-bottom:12px; flex-wrap:wrap; }
  .kehadiran-box { border:1px solid #ccc; border-radius:6px; padding:6px 12px; text-align:center; min-width:70px; }
  .kehadiran-box .label { font-size:9px; color:#666; }
  .kehadiran-box .val { font-size:15px; font-weight:bold; }
  .deskripsi-box { border:1px solid #ccc; border-radius:6px; padding:8px; margin-bottom:12px; font-size:10px; }
  .ttd { display:flex; justify-content:space-between; margin-top:16px; }
  .ttd-box { text-align:center; width:180px; font-size:11px; }
  .ttd-box .garis { border-top:1px solid #000; margin-top:50px; padding-top:3px; font-weight:bold; }
  @media print { body { print-color-adjust:exact; -webkit-print-color-adjust:exact; } }
</style></head><body>
<div class="kop">
  <div>${logoKiriHtml}</div>
  <div class="kop-info">
    ${school.naungan ? `<div style="font-size:9px;font-weight:bold;">${school.naungan}</div>` : ''}
    <div class="sn">${school.nama_sekolah || 'NAMA SEKOLAH'}</div>
    ${school.jalan ? `<div class="addr">${school.jalan}${school.kode_pos ? ', ' + school.kode_pos : ''}</div>` : ''}
    ${[school.kecamatan, school.kabupaten, school.provinsi].filter(Boolean).join(', ') ? `<div class="addr">${[school.kecamatan, school.kabupaten, school.provinsi].filter(Boolean).join(', ')}</div>` : ''}
  </div>
  ${logoKananHtml ? `<div>${logoKananHtml}</div>` : ''}
</div>

<h2>Laporan Hasil Belajar</h2>
<div class="subtitle">Semester ${rapor.semester} &bull; Tahun Pelajaran ${rapor.tahun_ajaran}</div>

<table class="biodata">
  <tr><td>Nama Siswa</td><td>:</td><td><strong>${rapor.nama_siswa}</strong></td></tr>
  <tr><td>NIS / NISN</td><td>:</td><td>${rapor.nis || '-'} / ${rapor.nisn || '-'}</td></tr>
  <tr><td>Kelas</td><td>:</td><td>${rapor.kelas}</td></tr>
  <tr><td>Wali Kelas</td><td>:</td><td>${rapor.wali_kelas || '-'}</td></tr>
</table>

<p style="font-size:10px;font-weight:bold;margin-bottom:6px;">NILAI MATA PELAJARAN</p>
<table class="nilai">
  <tr>
    <th style="width:5%;">No</th>
    <th>Mata Pelajaran</th>
    <th style="width:10%;">Nilai</th>
    <th style="width:10%;">Predikat</th>
    <th>Deskripsi</th>
  </tr>
  ${nilaiMapel.map((m, i) => `<tr>
    <td style="text-align:center;">${i + 1}</td>
    <td>${m.mapel}</td>
    <td style="text-align:center;">${m.nilai}</td>
    <td style="text-align:center;">${m.predikat}</td>
    <td>${m.deskripsi || ''}</td>
  </tr>`).join('')}
  <tr>
    <td colspan="2" style="text-align:right;font-weight:bold;background:#f0f0f0;">Rata-rata</td>
    <td style="text-align:center;font-weight:bold;background:#f0f0f0;">${rapor.rata_rata || '-'}</td>
    <td style="text-align:center;font-weight:bold;background:#f0f0f0;">${rapor.predikat || ''}</td>
    <td style="background:#f0f0f0;"></td>
  </tr>
</table>

<p style="font-size:10px;font-weight:bold;margin-bottom:6px;">KEHADIRAN</p>
<div class="kehadiran">
  <div class="kehadiran-box"><div class="val">${rapor.kehadiran_hadir || 0}</div><div class="label">Hadir</div></div>
  <div class="kehadiran-box"><div class="val">${rapor.kehadiran_sakit || 0}</div><div class="label">Sakit</div></div>
  <div class="kehadiran-box"><div class="val">${rapor.kehadiran_izin || 0}</div><div class="label">Izin</div></div>
  <div class="kehadiran-box"><div class="val">${rapor.kehadiran_alpa || 0}</div><div class="label">Alpa</div></div>
</div>

${rapor.deskripsi ? `<p style="font-size:10px;font-weight:bold;margin-bottom:4px;">DESKRIPSI</p><div class="deskripsi-box">${rapor.deskripsi}</div>` : ''}
${rapor.catatan_wali ? `<p style="font-size:10px;font-weight:bold;margin-bottom:4px;">CATATAN WALI KELAS</p><div class="deskripsi-box">${rapor.catatan_wali}</div>` : ''}

<div class="ttd">
  <div class="ttd-box">
    <div>Orang Tua / Wali,</div>
    <div class="garis">(___________________)</div>
  </div>
  <div class="ttd-box">
    <div>${school.kabupaten || ''}, ${tanggalCetak}</div>
    <div style="margin-top:4px;">Wali Kelas,</div>
    <div class="garis">${rapor.wali_kelas || '(___________________)'}</div>
  </div>
  <div class="ttd-box">
    <div>Mengetahui,</div>
    <div>Kepala Sekolah</div>
    <div class="garis">${school.kepala_sekolah || '(___________________)'}</div>
  </div>
</div>
<script>window.onload = function() { window.print(); }<\/script>
</body></html>`;
    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <PageHeader
          title={`📋 Arsip Rapor ${studentWord}`}
          description="Kelola dan cetak arsip rapor siswa per semester dan tahun ajaran"
          actions={
            <div className="flex gap-2 flex-wrap">
              <Button variant="outline" onClick={handleDownloadTemplate}>
                <Download className="w-4 h-4 mr-2" />Template
              </Button>
              {canCreate && (
                <label className="cursor-pointer">
                  <Button variant="outline" asChild>
                    <span><Upload className="w-4 h-4 mr-2" />Impor Excel</span>
                  </Button>
                  <input type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={handleImport} />
                </label>
              )}
              {canCreate && (
                <Button onClick={() => { setEditData(null); setDialogOpen(true); }} className="bg-indigo-600 hover:bg-indigo-700">
                  <Plus className="w-4 h-4 mr-2" />Tambah Rapor
                </Button>
              )}
            </div>
          }
        />

        {/* Filter */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input className="pl-9" placeholder="Cari nama / NIS..." value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <Select value={filterSemester} onValueChange={setFilterSemester}>
                <SelectTrigger><SelectValue placeholder="Semua Semester" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Semua Semester</SelectItem>
                  <SelectItem value="Ganjil">Ganjil</SelectItem>
                  <SelectItem value="Genap">Genap</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterTahun} onValueChange={setFilterTahun}>
                <SelectTrigger><SelectValue placeholder="Semua Tahun Ajaran" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Semua Tahun</SelectItem>
                  {tahunList.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filterKelas} onValueChange={setFilterKelas}>
                <SelectTrigger><SelectValue placeholder="Semua Kelas" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Semua Kelas</SelectItem>
                  {kelasList.map(k => <SelectItem key={k} value={k}>{k}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* List */}
        {isLoading ? (
          <Card><CardContent className="p-12 text-center text-gray-400">Memuat data...</CardContent></Card>
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Belum ada data rapor</p>
              <Button className="mt-4" onClick={() => { setEditData(null); setDialogOpen(true); }}>
                <Plus className="w-4 h-4 mr-2" />Tambah Rapor Pertama
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-gray-500">{filtered.length} data rapor ditemukan</p>
            {filtered.map(rapor => {
              const isExpanded = expandedId === rapor.id;
              const nilaiMapel = (() => { try { return JSON.parse(rapor.nilai_mapel || '[]'); } catch { return []; } })();
              return (
                <Card key={rapor.id} className="overflow-hidden">
                  <div
                    className="flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50"
                    onClick={() => setExpandedId(isExpanded ? null : rapor.id)}
                  >
                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800">{rapor.nama_siswa}</p>
                      <p className="text-xs text-gray-500">
                        Kelas {rapor.kelas} &bull; {rapor.nis || 'NIS -'} &bull; Semester {rapor.semester} {rapor.tahun_ajaran}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {rapor.predikat && <Badge className={PREDIKAT_COLOR[rapor.predikat] || ''}>{rapor.predikat}</Badge>}
                      {rapor.rata_rata ? <span className="text-sm font-bold text-indigo-600">{rapor.rata_rata}</span> : null}
                      <Button size="sm" variant="ghost" onClick={e => { e.stopPropagation(); handlePrint(rapor); }} title="Cetak Rapor">
                        <Printer className="w-4 h-4" />
                      </Button>
                      {canEdit && (
                        <Button size="sm" variant="ghost" onClick={e => { e.stopPropagation(); setEditData(rapor); setDialogOpen(true); }}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                      )}
                      {canDelete && (
                        <Button size="sm" variant="ghost" onClick={e => { e.stopPropagation(); if (confirm('Hapus rapor ini?')) deleteMutation.mutate(rapor.id); }} className="text-red-500 hover:text-red-700">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t bg-gray-50 p-4">
                      {nilaiMapel.length > 0 && (
                        <div className="overflow-x-auto mb-3">
                          <table className="w-full text-xs border-collapse">
                            <thead>
                              <tr className="bg-indigo-700 text-white">
                                <th className="border border-indigo-600 px-2 py-1.5 text-center w-8">No</th>
                                <th className="border border-indigo-600 px-2 py-1.5 text-left">Mata Pelajaran</th>
                                <th className="border border-indigo-600 px-2 py-1.5 text-center">Nilai</th>
                                <th className="border border-indigo-600 px-2 py-1.5 text-center">Predikat</th>
                                <th className="border border-indigo-600 px-2 py-1.5 text-left">Deskripsi</th>
                              </tr>
                            </thead>
                            <tbody>
                              {nilaiMapel.map((m, i) => (
                                <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-indigo-50/30'}>
                                  <td className="border border-gray-200 px-2 py-1 text-center">{i + 1}</td>
                                  <td className="border border-gray-200 px-2 py-1">{m.mapel}</td>
                                  <td className="border border-gray-200 px-2 py-1 text-center font-semibold">{m.nilai}</td>
                                  <td className="border border-gray-200 px-2 py-1 text-center">{m.predikat}</td>
                                  <td className="border border-gray-200 px-2 py-1 text-gray-600">{m.deskripsi}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                      {(rapor.deskripsi || rapor.catatan_wali) && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          {rapor.deskripsi && <div className="bg-white rounded p-2 border"><p className="font-semibold mb-1">Deskripsi:</p><p className="text-gray-600">{rapor.deskripsi}</p></div>}
                          {rapor.catatan_wali && <div className="bg-white rounded p-2 border"><p className="font-semibold mb-1">Catatan Wali Kelas:</p><p className="text-gray-600">{rapor.catatan_wali}</p></div>}
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <RaporFormDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditData(null); }}
        initial={editData}
        onSave={(data) => saveMutation.mutate(data)}
        isSaving={saveMutation.isPending}
      />
    </div>
  );
}