import React, { useState } from 'react';
import usePageLock from '@/components/utils/usePageLock';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, Printer } from 'lucide-react';
import { toast } from 'sonner';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

function getTahunAjaranOptions(tahunAjaran) {
  const base = tahunAjaran || '2025/2026';
  const [y1] = base.split('/');
  const y = parseInt(y1);
  return [`${y - 1}/${y}`, `${y}/${y + 1}`, `${y + 1}/${y + 2}`];
}

const DIMENSI = [
  { key: 'pencapaian_target_kurikulum', label: '1. Pencapaian Target Kurikulum' },
  { key: 'kualitas_rencana_pembelajaran', label: '2. Kualitas Rencana Pembelajaran' },
  { key: 'pelaksanaan_pembelajaran', label: '3. Pelaksanaan Pembelajaran' },
  { key: 'hasil_belajar_siswa', label: '4. Hasil Belajar Siswa' },
  { key: 'pengembangan_diri', label: '5. Pengembangan Diri & Profesionalisme' },
  { key: 'kontribusi_sekolah', label: '6. Kontribusi terhadap Sekolah' },
  { key: 'kerjasama_tim', label: '7. Kerja Sama Tim' },
  { key: 'komunikasi_ortu', label: '8. Komunikasi dengan Orang Tua Siswa' },
];

const INIT = {
  guru_id: '', evaluator_id: '', semester: '', tahun_ajaran: '', tanggal_evaluasi: '',
  pencapaian_target_kurikulum: '', kualitas_rencana_pembelajaran: '', pelaksanaan_pembelajaran: '',
  hasil_belajar_siswa: '', pengembangan_diri: '', kontribusi_sekolah: '', kerjasama_tim: '', komunikasi_ortu: '',
  kekuatan: '', kelemahan: '', program_tindak_lanjut: '', kesimpulan: '', status: 'Draft'
};

function calcNilai(form) {
  const vals = DIMENSI.map(d => Number(form[d.key]) || 0).filter(v => v > 0);
  if (vals.length === 0) return '-';
  return (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
}

function getKategori(nilai) {
  const n = Number(nilai);
  if (n >= 3.5) return { label: 'Sangat Baik', color: 'bg-green-100 text-green-700' };
  if (n >= 2.5) return { label: 'Baik', color: 'bg-blue-100 text-blue-700' };
  if (n >= 1.5) return { label: 'Cukup', color: 'bg-yellow-100 text-yellow-700' };
  return { label: 'Kurang', color: 'bg-red-100 text-red-700' };
}

export default function TeacherEvaluation() {
  const { canCreate, canEdit, canDelete } = usePageLock('teacher_evaluation');
  const { teacherWord, studentWord, headWord, t } = useSchoolTerminology();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(INIT);
  const [deleteItem, setDeleteItem] = useState(null);

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });
  const tahunAjaranOptions = getTahunAjaranOptions(schoolProfile?.tahun_ajaran);

  const { data: records = [], isLoading } = useQuery({
    queryKey: ['teacherEvaluations'],
    queryFn: () => base44.entities.TeacherEvaluation.list('-tanggal_evaluasi'),
  });
  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: async () => { const d = await base44.entities.Teacher.list(); return d.filter(t => t.status_aktif !== false).sort((a,b)=>a.nama.localeCompare(b.nama)); } });

  const getTeacher = (id) => teachers.find(t => t.id === id);

  const handleClose = () => { setIsOpen(false); setFormData(INIT); setEditingId(null); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await base44.entities.TeacherEvaluation.update(editingId, formData);
      toast.success('Data evaluasi diperbarui');
    } else {
      await base44.entities.TeacherEvaluation.create(formData);
      toast.success('Data evaluasi disimpan');
    }
    queryClient.invalidateQueries({ queryKey: ['teacherEvaluations'] });
    handleClose();
  };

  const handleDelete = async () => {
    await base44.entities.TeacherEvaluation.delete(deleteItem.id);
    toast.success('Data dihapus');
    queryClient.invalidateQueries({ queryKey: ['teacherEvaluations'] });
    setDeleteItem(null);
  };

  const nilaiPreview = calcNilai(formData);
  const kategoriPreview = nilaiPreview !== '-' ? getKategori(nilaiPreview) : null;

  const printToPDF = () => {
    const school = schoolProfile || {};
    const logoKiriHtml = school.logo_url ? `<img src="${school.logo_url}" style="width:70px;height:70px;object-fit:contain;"/>` : '';
    const logoKananHtml = school.logo_kanan_url ? `<img src="${school.logo_kanan_url}" style="width:70px;height:70px;object-fit:contain;"/>` : '';
    const rows = records.map((r, i) => {
      const nilai = calcNilai(r);
      const kat = nilai !== '-' ? getKategori(nilai) : { label: '-' };
      const guru = getTeacher(r.guru_id)?.nama || '-';
      return `<tr style="background:${i%2===0?'#fff':'#faf5ff'}">
        <td>${i+1}</td><td>${guru}</td><td>${r.semester||'-'}</td><td>${r.tahun_ajaran||'-'}</td><td>${r.tanggal_evaluasi||'-'}</td>
        <td style="text-align:center;font-weight:bold">${nilai}</td><td style="text-align:center">${kat.label}</td>
        <td>${r.status||'-'}</td><td style="font-size:9px">${r.kekuatan||'-'}</td>
        <td style="font-size:9px">${r.kelemahan||'-'}</td><td style="font-size:9px">${r.program_tindak_lanjut||'-'}</td>
      </tr>`;
    }).join('');
    const w = window.open('','_blank');
    w.document.write(`<!DOCTYPE html><html><head><title>Evaluasi Kinerja ${teacherWord}</title><style>
      @page{margin:12mm 15mm;} body{font-family:Arial,sans-serif;font-size:10px;margin:0;padding:0;}
      .kop{display:flex;align-items:center;gap:10px;padding-bottom:8px;border-bottom:4px double #7c3aed;margin-bottom:6px;}
      .kop-logo{flex-shrink:0;}
      .kop-info{flex:1;text-align:center;} .naungan{font-size:11px;font-weight:bold;color:#7c3aed;margin:0 0 2px 0;} .sn{font-size:15px;font-weight:bold;color:#7c3aed;text-transform:uppercase;margin:0 0 2px 0;}
      .addr{font-size:9px;color:#444;margin:1px 0;} .title{text-align:center;margin:6px 0 8px;}
      .title h2{margin:0;font-size:13px;font-weight:bold;text-decoration:underline;text-transform:uppercase;}
      table{width:100%;border-collapse:collapse;} th{background:#7c3aed;color:#fff;padding:5px;border:1px solid #a78bfa;font-size:9px;}
      td{border:1px solid #ccc;padding:4px 5px;vertical-align:top;} .foot{margin-top:10px;font-size:8px;color:#888;text-align:right;}
      .sig{margin-top:20px;display:flex;justify-content:flex-end;font-size:10px;}
      .sig-box{text-align:center;width:180px;}
      @media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact;}}
    </style></head><body>
    <div class="kop"><div class="kop-logo">${logoKiriHtml}</div><div class="kop-info">
      ${school.naungan?`<div class="naungan">${school.naungan}</div>`:''}
      <div class="sn">${school.nama_sekolah||''}</div>
      ${school.jalan?`<div class="addr">${school.jalan}${school.kode_pos?', Kode Pos '+school.kode_pos:''}</div>`:''}
      ${(school.kelurahan||school.kabupaten)?`<div class="addr">${[school.kelurahan,school.kecamatan,school.kabupaten,school.provinsi].filter(Boolean).join(', ')}</div>`:''}
      ${(school.kontak||school.email)?`<div class="addr">${[school.kontak?'Telp: '+school.kontak:'',school.email?'Email: '+school.email:''].filter(Boolean).join(' | ')}</div>`:''}
    </div>${logoKananHtml?`<div class="kop-logo">${logoKananHtml}</div>`:''}
    </div>
    <div class="title"><h2>Laporan Evaluasi Kinerja ${teacherWord}</h2></div>
    <table><thead><tr>
      <th>No</th><th>${teacherWord}</th><th>Semester</th><th>Tahun Ajaran</th><th>Tanggal</th>
      <th>Nilai</th><th>Kategori</th><th>Status</th><th>Kekuatan</th><th>Kelemahan</th><th>Tindak Lanjut</th>
    </tr></thead><tbody>${rows||'<tr><td colspan="11" style="text-align:center">Belum ada data</td></tr>'}</tbody></table>
    <div class="foot">Dicetak: ${new Date().toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}</div>
    <div class="sig"><div class="sig-box">
      <p>${school.kabupaten||''}, ${new Date().toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}</p>
      <p>${headWord}</p><br/><br/><br/>
      <div style="border-top:1px solid #000;padding-top:3px;font-weight:bold">${school.kepala_sekolah||'(_____________)'}</div>
    </div></div>
    <script>window.onload=function(){window.print();}<\/script>
    </body></html>`);
    w.document.close();
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PageHeader
        title={`📝 Evaluasi Kinerja ${teacherWord}`}
        description={`Evaluasi komprehensif kinerja ${teacherWord.toLowerCase()} berdasarkan 8 dimensi penilaian`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={printToPDF} className="border-2">
              <Printer className="w-4 h-4 mr-2" /> Cetak PDF
            </Button>
            <Button onClick={() => setIsOpen(true)} className="bg-gradient-to-r from-purple-600 to-purple-700" disabled={!canCreate}>
              <Plus className="w-4 h-4 mr-2" /> Tambah Evaluasi
            </Button>
          </div>
        }
      />

      {isLoading ? <div className="text-center py-12 text-gray-400">Memuat data...</div> : (
        <div className="bg-white rounded-2xl shadow border overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead className="bg-purple-600 text-white">
              <tr>
                <th className="p-3 text-left">{teacherWord}</th>
                <th className="p-3 text-left">Semester</th>
                <th className="p-3 text-left">Tahun Ajaran</th>
                <th className="p-3 text-left">Tanggal</th>
                <th className="p-3 text-left">Nilai Rata-rata</th>
                <th className="p-3 text-left">Kategori</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 && <tr><td colSpan={8} className="text-center py-8 text-gray-400">Belum ada data evaluasi</td></tr>}
              {records.map((r, i) => {
                const nilai = calcNilai(r);
                const kat = nilai !== '-' ? getKategori(nilai) : { label: '-', color: 'bg-gray-100 text-gray-500' };
                return (
                  <tr key={r.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="p-3 font-medium">{getTeacher(r.guru_id)?.nama || '-'}</td>
                    <td className="p-3">{r.semester}</td>
                    <td className="p-3">{r.tahun_ajaran}</td>
                    <td className="p-3">{r.tanggal_evaluasi}</td>
                    <td className="p-3 font-bold text-purple-700">{nilai}</td>
                    <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs font-bold ${kat.color}`}>{kat.label}</span></td>
                    <td className="p-3"><Badge variant={r.status === 'Final' ? 'default' : 'secondary'}>{r.status}</Badge></td>
                    <td className="p-3 flex gap-2">
                      <Button variant="ghost" size="icon" onClick={() => { setFormData(r); setEditingId(r.id); setIsOpen(true); }} disabled={!canEdit}><Pencil className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-red-500" onClick={() => setDeleteItem(r)} disabled={!canDelete}><Trash2 className="w-4 h-4" /></Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </div>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[620px]">
          <DialogHeader>
            <DialogTitle className="text-purple-700">{editingId ? '✏️ Edit Evaluasi' : `➕ Instrumen Evaluasi Kinerja ${teacherWord}`}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3 max-h-[75vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>{teacherWord} *</Label>
                <Select value={formData.guru_id} onValueChange={v => setFormData(p => ({ ...p, guru_id: v }))}>
                  <SelectTrigger><SelectValue placeholder={`Pilih ${teacherWord}`} /></SelectTrigger>
                  <SelectContent>{teachers.map(t => <SelectItem key={t.id} value={t.id}>{t.nama}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tanggal Evaluasi *</Label>
                <Input type="date" value={formData.tanggal_evaluasi} onChange={e => setFormData(p => ({ ...p, tanggal_evaluasi: e.target.value }))} required />
              </div>
              <div>
                <Label>Semester *</Label>
                <Select value={formData.semester} onValueChange={v => setFormData(p => ({ ...p, semester: v }))}>
                  <SelectTrigger><SelectValue placeholder="Pilih" /></SelectTrigger>
                  <SelectContent><SelectItem value="Ganjil">Ganjil</SelectItem><SelectItem value="Genap">Genap</SelectItem></SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tahun Ajaran</Label>
                <Select value={formData.tahun_ajaran} onValueChange={v => setFormData(p => ({ ...p, tahun_ajaran: v }))}>
                  <SelectTrigger><SelectValue placeholder="Pilih Tahun Ajaran" /></SelectTrigger>
                  <SelectContent>{tahunAjaranOptions.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <div className="border rounded-xl p-4 bg-purple-50/50 space-y-3">
              <p className="font-semibold text-purple-700 text-sm">📋 Dimensi Evaluasi Kinerja (Skor 1–4)</p>
              <div className="text-xs text-gray-500 mb-2">1=Kurang · 2=Cukup · 3=Baik · 4=Sangat Baik</div>
              {DIMENSI.map(d => (
                <div key={d.key} className="flex items-center justify-between gap-3">
                  <Label className="text-xs flex-1">{t(d.label)}</Label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map(n => (
                      <button key={n} type="button"
                        onClick={() => setFormData(p => ({ ...p, [d.key]: n }))}
                        className={`w-8 h-8 rounded-lg text-sm font-bold border-2 transition-all ${formData[d.key] === n ? 'bg-purple-600 text-white border-purple-600' : 'bg-white border-gray-300 text-gray-600 hover:border-purple-400'}`}
                      >{n}</button>
                    ))}
                  </div>
                </div>
              ))}
              {nilaiPreview !== '-' && (
                <div className="mt-2 p-3 bg-white rounded-lg border flex justify-between items-center">
                  <span className="text-sm text-gray-600">Nilai Rata-rata</span>
                  <div>
                    <span className="text-lg font-bold text-purple-700">{nilaiPreview}</span>
                    {kategoriPreview && <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-bold ${kategoriPreview.color}`}>{kategoriPreview.label}</span>}
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Kekuatan</Label>
                <textarea value={formData.kekuatan} onChange={e => setFormData(p => ({ ...p, kekuatan: e.target.value }))}
                  className="w-full border rounded-lg p-2 text-sm h-20 resize-none" placeholder="Kekuatan yang dimiliki guru..." />
              </div>
              <div>
                <Label>Kelemahan</Label>
                <textarea value={formData.kelemahan} onChange={e => setFormData(p => ({ ...p, kelemahan: e.target.value }))}
                  className="w-full border rounded-lg p-2 text-sm h-20 resize-none" placeholder="Kelemahan yang perlu diperbaiki..." />
              </div>
            </div>
            <div>
              <Label>Program Tindak Lanjut</Label>
              <textarea value={formData.program_tindak_lanjut} onChange={e => setFormData(p => ({ ...p, program_tindak_lanjut: e.target.value }))}
                className="w-full border rounded-lg p-2 text-sm h-20 resize-none" placeholder="Program tindak lanjut yang direncanakan..." />
            </div>
            <div>
              <Label>Kesimpulan</Label>
              <textarea value={formData.kesimpulan} onChange={e => setFormData(p => ({ ...p, kesimpulan: e.target.value }))}
                className="w-full border rounded-lg p-2 text-sm h-16 resize-none" placeholder="Kesimpulan evaluasi..." />
            </div>
            <div>
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={v => setFormData(p => ({ ...p, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="Draft">Draft</SelectItem><SelectItem value="Final">Final</SelectItem></SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={handleClose}>Batal</Button>
              <Button type="submit" className="bg-purple-600 hover:bg-purple-700">{editingId ? 'Simpan' : 'Tambah'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus data evaluasi?</AlertDialogTitle>
            <AlertDialogDescription>Tindakan ini tidak dapat dibatalkan.</AlertDialogDescription>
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