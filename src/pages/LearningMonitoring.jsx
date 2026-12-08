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
import { Plus, Pencil, Trash2, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { formatSubjectLabel } from '@/hooks/useSubjectLabel';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const CURRENT_YEAR = '2025/2026';

const ASPEK = [
  { key: 'kesesuaian_rpp', label: 'Kesesuaian dengan RPP/Modul Ajar' },
  { key: 'keaktifan_siswa', label: 'Tingkat Keaktifan Siswa' },
  { key: 'ketuntasan_materi', label: 'Ketuntasan Penyampaian Materi' },
  { key: 'penggunaan_metode', label: 'Variasi Metode Pembelajaran' },
  { key: 'penggunaan_media', label: 'Penggunaan Media Pembelajaran' },
  { key: 'penilaian_harian', label: 'Pelaksanaan Penilaian Harian' },
  { key: 'tindak_lanjut', label: 'Tindak Lanjut Hasil Penilaian' },
];

const INIT = {
  guru_id: '', kelas_id: '', mata_pelajaran: '', tanggal: '', semester: '', tahun_ajaran: CURRENT_YEAR,
  kesesuaian_rpp: '', kehadiran_siswa_persen: '', ketuntasan_materi: '', keaktifan_siswa: '',
  penggunaan_metode: '', penggunaan_media: '', penilaian_harian: '', tindak_lanjut: '',
  kendala: '', solusi: '', catatan_monitor: ''
};

function calcAvg(form) {
  const vals = ASPEK.map(a => Number(form[a.key]) || 0);
  const filled = vals.filter(v => v > 0);
  return filled.length > 0 ? (filled.reduce((a, b) => a + b, 0) / filled.length).toFixed(2) : '-';
}

function getColor(v) {
  if (v >= 3.5) return 'text-green-600 bg-green-100';
  if (v >= 2.5) return 'text-blue-600 bg-blue-100';
  if (v >= 1.5) return 'text-yellow-600 bg-yellow-100';
  return 'text-red-600 bg-red-100';
}

export default function LearningMonitoring() {
  const { canCreate, canEdit, canDelete } = usePageLock('learning_monitoring');
  const { isAdmin } = useTeacherIdentity();
  const { teacherWord, classWord, studentWord, headWord, t } = useSchoolTerminology();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(INIT);
  const [deleteItem, setDeleteItem] = useState(null);

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });

  const { data: records = [], isLoading } = useQuery({
    queryKey: ['learningMonitoring'],
    queryFn: () => base44.entities.LearningMonitoring.list('-tanggal'),
  });
  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: async () => { const d = await base44.entities.Teacher.list(); return d.filter(t => t.status_aktif !== false).sort((a,b)=>a.nama.localeCompare(b.nama)); } });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: subjects = [] } = useQuery({ queryKey: ['subjects'], queryFn: () => base44.entities.Subject.list() });

  const getTeacher = (id) => teachers.find(t => t.id === id);
  const getClass = (id) => classes.find(c => c.id === id);

  const handleClose = () => { setIsOpen(false); setFormData(INIT); setEditingId(null); };

  const printToPDF = () => {
    const school = schoolProfile || {};
    const logoKiriHtml = school.logo_url ? `<img src="${school.logo_url}" style="width:70px;height:70px;object-fit:contain;"/>` : '';
    const logoKananHtml = school.logo_kanan_url ? `<img src="${school.logo_kanan_url}" style="width:70px;height:70px;object-fit:contain;"/>` : '';
    const rows = records.map((r, i) => {
      const avg = calcAvg(r);
      const guru = getTeacher(r.guru_id)?.nama || '-';
      const kelas = getClass(r.kelas_id)?.nama_kelas || '-';
      return `<tr style="background:${i%2===0?'#fff':'#f3f4f6'}">
        <td>${i+1}</td><td>${guru}</td><td>${r.mata_pelajaran||'-'}</td><td>${kelas}</td><td>${r.tanggal||'-'}</td>
        <td>${r.semester||'-'}</td><td>${r.kehadiran_siswa_persen?r.kehadiran_siswa_persen+'%':'-'}</td>
        <td style="text-align:center;font-weight:bold">${avg}</td>
        <td style="font-size:9px">${r.kendala||'-'}</td><td style="font-size:9px">${r.solusi||'-'}</td>
      </tr>`;
    }).join('');
    const w = window.open('','_blank');
    w.document.write(`<!DOCTYPE html><html><head><title>Monitoring Pembelajaran</title><style>
      @page{margin:12mm 15mm;} body{font-family:Arial,sans-serif;font-size:10px;margin:0;padding:0;}
      .kop{display:flex;align-items:center;gap:10px;padding-bottom:8px;border-bottom:4px double #059669;margin-bottom:6px;}
      .kop-logo{flex-shrink:0;}
      .kop-info{flex:1;text-align:center;} .naungan{font-size:11px;font-weight:bold;color:#059669;margin:0 0 2px 0;} .sn{font-size:15px;font-weight:bold;color:#059669;text-transform:uppercase;margin:0 0 2px 0;}
      .addr{font-size:9px;color:#444;margin:1px 0;} .title{text-align:center;margin:6px 0 8px;}
      .title h2{margin:0;font-size:13px;font-weight:bold;text-decoration:underline;text-transform:uppercase;}
      table{width:100%;border-collapse:collapse;} th{background:#059669;color:#fff;padding:5px;border:1px solid #34d399;font-size:9px;}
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
    <div class="title"><h2>Laporan Monitoring Pembelajaran</h2></div>
    <table><thead><tr>
      <th>No</th><th>${teacherWord}</th><th>Mata Pelajaran</th><th>${classWord}</th><th>Tanggal</th>
      <th>Semester</th><th>Kehadiran</th><th>Rata-rata</th><th>Kendala</th><th>Solusi</th>
    </tr></thead><tbody>${rows||'<tr><td colspan="10" style="text-align:center">Belum ada data</td></tr>'}</tbody></table>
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await base44.entities.LearningMonitoring.update(editingId, formData);
      toast.success('Data monitoring diperbarui');
    } else {
      await base44.entities.LearningMonitoring.create(formData);
      toast.success('Data monitoring disimpan');
    }
    queryClient.invalidateQueries({ queryKey: ['learningMonitoring'] });
    handleClose();
  };

  const handleDelete = async () => {
    await base44.entities.LearningMonitoring.delete(deleteItem.id);
    toast.success('Data dihapus');
    queryClient.invalidateQueries({ queryKey: ['learningMonitoring'] });
    setDeleteItem(null);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PageHeader
        title="📊 Monitoring Pembelajaran"
        description={`Instrumen monitoring pelaksanaan pembelajaran di ${classWord.toLowerCase()} secara berkala`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={printToPDF} className="border-2">
              <Printer className="w-4 h-4 mr-2" /> Cetak PDF
            </Button>
            <Button onClick={() => setIsOpen(true)} className="bg-gradient-to-r from-emerald-600 to-emerald-700" disabled={!canCreate}>
              <Plus className="w-4 h-4 mr-2" /> Tambah Monitoring
            </Button>
          </div>
        }
      />

      {isLoading ? <div className="text-center py-12 text-gray-400">Memuat data...</div> : (
        <div className="bg-white rounded-2xl shadow border overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead className="bg-emerald-600 text-white">
              <tr>
                <th className="p-3 text-left">{teacherWord}</th>
                <th className="p-3 text-left">Mata Pelajaran</th>
                <th className="p-3 text-left">{classWord}</th>
                <th className="p-3 text-left">Tanggal</th>
                <th className="p-3 text-left">{`Kehadiran ${studentWord}`}</th>
                <th className="p-3 text-left">Rata-rata</th>
                <th className="p-3 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 && <tr><td colSpan={7} className="text-center py-8 text-gray-400">Belum ada data monitoring</td></tr>}
              {records.map((r, i) => {
                const avg = calcAvg(r);
                return (
                  <tr key={r.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="p-3 font-medium">{getTeacher(r.guru_id)?.nama || '-'}</td>
                    <td className="p-3">{r.mata_pelajaran}</td>
                    <td className="p-3">{getClass(r.kelas_id)?.nama_kelas || '-'}</td>
                    <td className="p-3">{r.tanggal}</td>
                    <td className="p-3">{r.kehadiran_siswa_persen ? `${r.kehadiran_siswa_persen}%` : '-'}</td>
                    <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs font-bold ${getColor(Number(avg))}`}>{avg}</span></td>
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
            <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="text-emerald-700">{editingId ? '✏️ Edit Monitoring' : '➕ Instrumen Monitoring Pembelajaran'}</DialogTitle>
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
                <Label>{classWord} *</Label>
                <Select value={formData.kelas_id} onValueChange={v => setFormData(p => ({ ...p, kelas_id: v }))}>
                  <SelectTrigger><SelectValue placeholder={`Pilih ${classWord}`} /></SelectTrigger>
                  <SelectContent>{classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Mata Pelajaran *</Label>
                <Select value={formData.mata_pelajaran} onValueChange={v => setFormData(p => ({ ...p, mata_pelajaran: v }))}>
                  <SelectTrigger><SelectValue placeholder="Pilih Mapel" /></SelectTrigger>
                  <SelectContent>{subjects.map(s => <SelectItem key={s.id} value={s.nama_mapel}>{formatSubjectLabel(s, teachers, isAdmin)}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tanggal *</Label>
                <Input type="date" value={formData.tanggal} onChange={e => setFormData(p => ({ ...p, tanggal: e.target.value }))} required />
              </div>
              <div>
                <Label>Semester *</Label>
                <Select value={formData.semester} onValueChange={v => setFormData(p => ({ ...p, semester: v }))}>
                  <SelectTrigger><SelectValue placeholder="Pilih" /></SelectTrigger>
                  <SelectContent><SelectItem value="Ganjil">Ganjil</SelectItem><SelectItem value="Genap">Genap</SelectItem></SelectContent>
                </Select>
              </div>
              <div>
                <Label>{`Kehadiran ${studentWord} (%)`}</Label>
                <Input type="number" min="0" max="100" value={formData.kehadiran_siswa_persen} onChange={e => setFormData(p => ({ ...p, kehadiran_siswa_persen: e.target.value }))} placeholder="Contoh: 90" />
              </div>
            </div>

            <div className="border rounded-xl p-4 bg-emerald-50/50 space-y-3">
              <p className="font-semibold text-emerald-700 text-sm">📋 Instrumen Monitoring (Skor 1–4)</p>
              <div className="text-xs text-gray-500 mb-2">1=Kurang · 2=Cukup · 3=Baik · 4=Sangat Baik</div>
              {ASPEK.map(a => (
                <div key={a.key} className="flex items-center justify-between gap-3">
                  <Label className="text-xs flex-1">{t(a.label)}</Label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map(n => (
                      <button key={n} type="button"
                        onClick={() => setFormData(p => ({ ...p, [a.key]: n }))}
                        className={`w-8 h-8 rounded-lg text-sm font-bold border-2 transition-all ${formData[a.key] === n ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white border-gray-300 text-gray-600 hover:border-emerald-400'}`}
                      >{n}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Kendala</Label>
                <textarea value={formData.kendala} onChange={e => setFormData(p => ({ ...p, kendala: e.target.value }))} className="w-full border rounded-lg p-2 text-sm h-20 resize-none" placeholder="Kendala yang dihadapi..." />
              </div>
              <div>
                <Label>Solusi</Label>
                <textarea value={formData.solusi} onChange={e => setFormData(p => ({ ...p, solusi: e.target.value }))} className="w-full border rounded-lg p-2 text-sm h-20 resize-none" placeholder="Solusi yang ditawarkan..." />
              </div>
            </div>
            <div>
              <Label>Catatan Monitor</Label>
              <textarea value={formData.catatan_monitor} onChange={e => setFormData(p => ({ ...p, catatan_monitor: e.target.value }))} className="w-full border rounded-lg p-2 text-sm h-16 resize-none" placeholder="Catatan tambahan..." />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={handleClose}>Batal</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">{editingId ? 'Simpan' : 'Tambah'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus data monitoring?</AlertDialogTitle>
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