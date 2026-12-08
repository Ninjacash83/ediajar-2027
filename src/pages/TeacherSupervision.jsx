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
import { Plus, Pencil, Trash2, ClipboardCheck, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { formatSubjectLabel } from '@/hooks/useSubjectLabel';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const SKOR_OPTIONS = [1, 2, 3, 4];
const SKOR_LABEL = { 1: 'Kurang', 2: 'Cukup', 3: 'Baik', 4: 'Sangat Baik' };

function getTahunAjaranOptions(tahunAjaran) {
  const base = tahunAjaran || '2025/2026';
  const [y1] = base.split('/');
  const y = parseInt(y1);
  return [
    `${y - 1}/${y}`,
    `${y}/${y + 1}`,
    `${y + 1}/${y + 2}`,
  ];
}

const ASPEK = [
  { key: 'perencanaan_pembelajaran', label: 'A. Perencanaan Pembelajaran (RPP/Modul Ajar)' },
  { key: 'pelaksanaan_pembukaan', label: 'B1. Pelaksanaan – Kegiatan Pembukaan' },
  { key: 'pelaksanaan_inti', label: 'B2. Pelaksanaan – Kegiatan Inti' },
  { key: 'pelaksanaan_penutup', label: 'B3. Pelaksanaan – Kegiatan Penutup' },
  { key: 'pengelolaan_kelas', label: 'C. Pengelolaan Kelas' },
  { key: 'penggunaan_media', label: 'D. Penggunaan Media & Sumber Belajar' },
  { key: 'penilaian_pembelajaran', label: 'E. Penilaian / Asesmen Pembelajaran' },
  { key: 'penguasaan_materi', label: 'F. Penguasaan Materi' },
  { key: 'interaksi_siswa', label: 'G. Interaksi dengan Siswa' },
];

const INIT = {
  guru_id: '', kelas_id: '', mata_pelajaran: '', tanggal: '', semester: '', tahun_ajaran: '',
  perencanaan_pembelajaran: '', pelaksanaan_pembukaan: '', pelaksanaan_inti: '',
  pelaksanaan_penutup: '', pengelolaan_kelas: '', penggunaan_media: '',
  penilaian_pembelajaran: '', penguasaan_materi: '', interaksi_siswa: '',
  catatan: '', rekomendasi: '', status: 'Draft'
};

function getSkorColor(skor) {
  if (skor >= 4) return 'bg-green-100 text-green-700';
  if (skor >= 3) return 'bg-blue-100 text-blue-700';
  if (skor >= 2) return 'bg-yellow-100 text-yellow-700';
  return 'bg-red-100 text-red-700';
}

function calcTotal(form) {
  const vals = ASPEK.map(a => Number(form[a.key]) || 0);
  const sum = vals.reduce((a, b) => a + b, 0);
  return vals.filter(v => v > 0).length > 0 ? (sum / vals.filter(v => v > 0).length).toFixed(2) : '-';
}

export default function TeacherSupervision() {
  const { canCreate, canEdit, canDelete } = usePageLock('teacher_supervision');
  const { teacherWord, classWord, studentWord, headWord, t } = useSchoolTerminology();
  const { isAdmin } = useTeacherIdentity();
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

  const { data: supervisions = [], isLoading } = useQuery({
    queryKey: ['teacherSupervisions'],
    queryFn: () => base44.entities.TeacherSupervision.list('-tanggal'),
  });
  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: async () => {
      const data = await base44.entities.Teacher.list();
      return data.filter(t => t.status_aktif !== false).sort((a, b) => a.nama.localeCompare(b.nama));
    },
  });
  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });
  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list(),
  });

  const getTeacher = (id) => teachers.find(t => t.id === id);
  const getClass = (id) => classes.find(c => c.id === id);

  const handleClose = () => { setIsOpen(false); setFormData(INIT); setEditingId(null); };

  const buildPayload = () => {
    const payload = { ...formData };
    // Skor disimpan sebagai angka; skor yang belum diisi tidak dikirim
    ASPEK.forEach(a => {
      const raw = payload[a.key];
      const num = Number(raw);
      if (raw === '' || raw === null || raw === undefined || Number.isNaN(num)) delete payload[a.key];
      else payload[a.key] = num;
    });
    return payload;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await base44.entities.TeacherSupervision.update(editingId, buildPayload());
      toast.success('Data supervisi berhasil diperbarui');
    } else {
      await base44.entities.TeacherSupervision.create(buildPayload());
      toast.success('Data supervisi berhasil disimpan');
    }
    queryClient.invalidateQueries({ queryKey: ['teacherSupervisions'] });
    handleClose();
  };

  const handleDelete = async () => {
    await base44.entities.TeacherSupervision.delete(deleteItem.id);
    toast.success('Data supervisi dihapus');
    queryClient.invalidateQueries({ queryKey: ['teacherSupervisions'] });
    setDeleteItem(null);
  };

  const printToPDF = () => {
    const school = schoolProfile || {};
    const logoKiriHtml = school.logo_url ? `<img src="${school.logo_url}" style="width:70px;height:70px;object-fit:contain;"/>` : '';
    const logoKananHtml = school.logo_kanan_url ? `<img src="${school.logo_kanan_url}" style="width:70px;height:70px;object-fit:contain;"/>` : '';
    const rows = supervisions.map((s, i) => {
      const avg = calcTotal(s);
      const guru = getTeacher(s.guru_id)?.nama || '-';
      const kelas = getClass(s.kelas_id)?.nama_kelas || '-';
      return `<tr style="background:${i%2===0?'#fff':'#f3f4f6'}">
        <td>${i+1}</td><td>${guru}</td><td>${s.mata_pelajaran||'-'}</td><td>${kelas}</td><td>${s.tanggal||'-'}</td>
        <td>${s.semester||'-'}</td><td>${s.tahun_ajaran||'-'}</td><td style="text-align:center;font-weight:bold">${avg}</td>
        <td>${s.status||'-'}</td><td style="font-size:9px">${s.catatan||'-'}</td><td style="font-size:9px">${s.rekomendasi||'-'}</td>
      </tr>`;
    }).join('');
    const w = window.open('','_blank');
    w.document.write(`<!DOCTYPE html><html><head><title>Supervisi ${teacherWord}</title><style>
      @page{margin:12mm 15mm;} body{font-family:Arial,sans-serif;font-size:10px;margin:0;padding:0;}
      .kop{display:flex;align-items:center;gap:10px;padding-bottom:8px;border-bottom:4px double #1d4ed8;margin-bottom:6px;}
      .kop-logo{flex-shrink:0;}
      .kop-info{flex:1;text-align:center;} .naungan{font-size:11px;font-weight:bold;color:#1d4ed8;margin:0 0 2px 0;} .sn{font-size:15px;font-weight:bold;color:#1d4ed8;text-transform:uppercase;margin:0 0 2px 0;}
      .addr{font-size:9px;color:#444;margin:1px 0;} .title{text-align:center;margin:6px 0 8px;}
      .title h2{margin:0;font-size:13px;font-weight:bold;text-decoration:underline;text-transform:uppercase;}
      table{width:100%;border-collapse:collapse;} th{background:#1d4ed8;color:#fff;padding:5px;border:1px solid #3b82f6;font-size:9px;}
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
    <div class="title"><h2>Laporan Supervisi ${teacherWord}</h2></div>
    <table><thead><tr>
      <th>No</th><th>${teacherWord}</th><th>Mata Pelajaran</th><th>${classWord}</th><th>Tanggal</th>
      <th>Semester</th><th>Tahun Ajaran</th><th>Rata-rata</th><th>Status</th><th>Catatan</th><th>Rekomendasi</th>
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
        title={`🔍 Supervisi ${teacherWord}`}
        description={`Instrumen supervisi kunjungan ${classWord.toLowerCase()} untuk pemantauan kualitas pembelajaran`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={printToPDF} className="border-2">
              <Printer className="w-4 h-4 mr-2" /> Cetak PDF
            </Button>
            <Button onClick={() => setIsOpen(true)} className="bg-gradient-to-r from-blue-600 to-blue-700" disabled={!canCreate}>
              <Plus className="w-4 h-4 mr-2" /> Tambah Supervisi
            </Button>
          </div>
        }
      />

      {isLoading ? (
        <div className="text-center py-12 text-gray-400">Memuat data...</div>
      ) : (
        <div className="bg-white rounded-2xl shadow border overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead className="bg-blue-600 text-white">
              <tr>
                <th className="p-3 text-left">{teacherWord}</th>
                <th className="p-3 text-left">Mata Pelajaran</th>
                <th className="p-3 text-left">{classWord}</th>
                <th className="p-3 text-left">Tanggal</th>
                <th className="p-3 text-left">Rata-rata Skor</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {supervisions.length === 0 && (
                <tr><td colSpan={7} className="text-center py-8 text-gray-400">Belum ada data supervisi</td></tr>
              )}
              {supervisions.map((s, i) => {
                const avg = calcTotal(s);
                return (
                  <tr key={s.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="p-3 font-medium">{getTeacher(s.guru_id)?.nama || '-'}</td>
                    <td className="p-3">{s.mata_pelajaran}</td>
                    <td className="p-3">{getClass(s.kelas_id)?.nama_kelas || '-'}</td>
                    <td className="p-3">{s.tanggal}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${getSkorColor(Number(avg))}`}>{avg}</span>
                    </td>
                    <td className="p-3">
                      <Badge variant={s.status === 'Selesai' ? 'default' : 'secondary'}>{s.status}</Badge>
                    </td>
                    <td className="p-3 flex gap-2">
                      <Button variant="ghost" size="icon" onClick={() => { setFormData(s); setEditingId(s.id); setIsOpen(true); }} disabled={!canEdit}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-red-500" onClick={() => setDeleteItem(s)} disabled={!canDelete}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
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
        <DialogContent className="sm:max-w-[640px]">
          <DialogHeader>
            <DialogTitle className="text-blue-700">{editingId ? '✏️ Edit Supervisi' : `➕ Instrumen Supervisi ${teacherWord}`}</DialogTitle>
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
                <Label>{classWord}</Label>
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
                  <SelectTrigger><SelectValue placeholder="Pilih Semester" /></SelectTrigger>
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

            <div className="border rounded-xl p-4 bg-blue-50/50 space-y-3">
              <p className="font-semibold text-blue-700 text-sm">📋 Instrumen Penilaian (Skor 1–4)</p>
              <div className="text-xs text-gray-500 mb-2">1=Kurang · 2=Cukup · 3=Baik · 4=Sangat Baik</div>
              {ASPEK.map(a => (
                <div key={a.key} className="flex items-center justify-between gap-3">
                  <Label className="text-xs flex-1">{t(a.label)}</Label>
                  <div className="flex gap-1">
                    {SKOR_OPTIONS.map(n => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, [a.key]: n }))}
                        className={`w-8 h-8 rounded-lg text-sm font-bold border-2 transition-all ${formData[a.key] === n ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-gray-300 text-gray-600 hover:border-blue-400'}`}
                      >{n}</button>
                    ))}
                  </div>
                </div>
              ))}
              {ASPEK.filter(a => formData[a.key]).length > 0 && (
                <div className="text-right text-sm font-bold text-blue-700">Rata-rata: {calcTotal(formData)}</div>
              )}
            </div>

            <div>
              <Label>Catatan Supervisor</Label>
              <textarea value={formData.catatan} onChange={e => setFormData(p => ({ ...p, catatan: e.target.value }))}
                className="w-full border rounded-lg p-2 text-sm h-20 resize-none" placeholder="Catatan temuan supervisi..." />
            </div>
            <div>
              <Label>Rekomendasi Tindak Lanjut</Label>
              <textarea value={formData.rekomendasi} onChange={e => setFormData(p => ({ ...p, rekomendasi: e.target.value }))}
                className="w-full border rounded-lg p-2 text-sm h-20 resize-none" placeholder="Rekomendasi perbaikan..." />
            </div>
            <div>
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={v => setFormData(p => ({ ...p, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="Draft">Draft</SelectItem><SelectItem value="Selesai">Selesai</SelectItem></SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={handleClose}>Batal</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">{editingId ? 'Simpan' : 'Tambah'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus data supervisi?</AlertDialogTitle>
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