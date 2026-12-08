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

const KOMPETENSI = [
  {
    key: 'kompetensi_pedagogik', label: 'Kompetensi Pedagogik', bobot: 35,
    desc: 'Kemampuan merencanakan dan melaksanakan pembelajaran',
    indikator: [
      { range: '91–100', label: 'Amat Baik', ket: 'Merancang & melaksanakan pembelajaran inovatif, diferensiasi, dan berbasis data asesmen secara konsisten.' },
      { range: '76–90', label: 'Baik', ket: 'Merancang RPP/Modul Ajar sesuai kurikulum, melaksanakan pembelajaran aktif dan melakukan asesmen.' },
      { range: '61–75', label: 'Cukup', ket: 'Merancang perangkat pembelajaran namun pelaksanaan belum sepenuhnya sesuai dan asesmen kurang optimal.' },
      { range: '<61', label: 'Kurang', ket: 'Perangkat pembelajaran tidak lengkap, pelaksanaan monoton, asesmen jarang dilakukan.' },
    ]
  },
  {
    key: 'kompetensi_kepribadian', label: 'Kompetensi Kepribadian', bobot: 25,
    desc: 'Integritas, kedisiplinan, dan keteladanan',
    indikator: [
      { range: '91–100', label: 'Amat Baik', ket: 'Selalu hadir tepat waktu, jujur, berwibawa, menjadi teladan nyata bagi siswa dan rekan.' },
      { range: '76–90', label: 'Baik', ket: 'Disiplin, bertanggung jawab, bersikap dewasa dan berwibawa dalam keseharian.' },
      { range: '61–75', label: 'Cukup', ket: 'Cukup disiplin namun masih perlu peningkatan dalam hal keteladanan dan tanggung jawab.' },
      { range: '<61', label: 'Kurang', ket: 'Sering terlambat/tidak hadir, kurang bertanggung jawab, sikap kurang mencerminkan keteladanan.' },
    ]
  },
  {
    key: 'kompetensi_sosial', label: 'Kompetensi Sosial', bobot: 20,
    desc: 'Hubungan dengan siswa, rekan, dan orang tua',
    indikator: [
      { range: '91–100', label: 'Amat Baik', ket: 'Aktif berkomunikasi dengan semua pihak, kolaboratif, dan berkontribusi positif di komunitas sekolah.' },
      { range: '76–90', label: 'Baik', ket: 'Berkomunikasi dengan baik dengan siswa, rekan guru, dan orang tua, serta bekerja sama dalam tim.' },
      { range: '61–75', label: 'Cukup', ket: 'Komunikasi cukup baik namun interaksi dengan orang tua atau kolaborasi tim perlu ditingkatkan.' },
      { range: '<61', label: 'Kurang', ket: 'Komunikasi terbatas, jarang berkolaborasi, hubungan dengan orang tua siswa kurang terjalin.' },
    ]
  },
  {
    key: 'kompetensi_profesional', label: 'Kompetensi Profesional', bobot: 20,
    desc: 'Penguasaan materi dan pengembangan diri',
    indikator: [
      { range: '91–100', label: 'Amat Baik', ket: 'Menguasai materi secara mendalam, aktif mengikuti pelatihan/seminar, dan menghasilkan karya inovatif.' },
      { range: '76–90', label: 'Baik', ket: 'Menguasai materi pelajaran dengan baik dan rutin mengikuti pengembangan profesional.' },
      { range: '61–75', label: 'Cukup', ket: 'Penguasaan materi cukup namun pengembangan diri masih perlu ditingkatkan.' },
      { range: '<61', label: 'Kurang', ket: 'Penguasaan materi kurang, jarang mengikuti pelatihan, minim pengembangan profesional.' },
    ]
  },
];

const ASPEK_TAMBAHAN = [
  {
    key: 'kehadiran_persen', label: 'Kehadiran (%)', satuan: '%',
    desc: 'Persentase kehadiran guru selama satu semester',
    indikator: [
      { range: '96–100%', label: 'Amat Baik', ket: 'Hadir hampir sempurna, tidak pernah alpa tanpa keterangan.' },
      { range: '85–95%', label: 'Baik', ket: 'Kehadiran sangat baik, izin/sakit dengan pemberitahuan.' },
      { range: '75–84%', label: 'Cukup', ket: 'Kehadiran cukup, beberapa kali absen perlu diperhatikan.' },
      { range: '<75%', label: 'Kurang', ket: 'Kehadiran rendah, sering tidak hadir tanpa keterangan jelas.' },
    ]
  },
  {
    key: 'administrasi_guru', label: 'Kelengkapan Administrasi Guru', satuan: '',
    desc: 'Kelengkapan perangkat administrasi: RPP/MA, daftar nilai, jurnal mengajar',
    indikator: [
      { range: '91–100', label: 'Amat Baik', ket: 'Semua administrasi lengkap, rapi, dan dikumpulkan tepat waktu.' },
      { range: '76–90', label: 'Baik', ket: 'Administrasi lengkap meski ada beberapa item yang dikumpulkan terlambat.' },
      { range: '61–75', label: 'Cukup', ket: 'Administrasi ada namun kurang lengkap atau kerapiannya perlu ditingkatkan.' },
      { range: '<61', label: 'Kurang', ket: 'Administrasi tidak lengkap, banyak item yang tidak dikumpulkan.' },
    ]
  },
  {
    key: 'ketepatan_waktu', label: 'Ketepatan Waktu Mengajar', satuan: '',
    desc: 'Konsistensi guru masuk dan keluar kelas sesuai jadwal',
    indikator: [
      { range: '91–100', label: 'Amat Baik', ket: 'Selalu masuk dan keluar tepat waktu sesuai jadwal tanpa pengecualian.' },
      { range: '76–90', label: 'Baik', ket: 'Umumnya tepat waktu, sangat jarang terlambat atau meninggalkan kelas lebih awal.' },
      { range: '61–75', label: 'Cukup', ket: 'Kadang terlambat masuk atau meninggalkan kelas sebelum waktu selesai.' },
      { range: '<61', label: 'Kurang', ket: 'Sering terlambat atau meninggalkan kelas sebelum jam pelajaran berakhir.' },
    ]
  },
  {
    key: 'inovasi_pembelajaran', label: 'Inovasi & Kreativitas Pembelajaran', satuan: '',
    desc: 'Penggunaan metode, media, dan teknologi yang kreatif dalam pembelajaran',
    indikator: [
      { range: '91–100', label: 'Amat Baik', ket: 'Aktif mengembangkan metode baru, memanfaatkan teknologi, dan menciptakan media belajar inovatif.' },
      { range: '76–90', label: 'Baik', ket: 'Menggunakan variasi metode dan media yang menarik dan sesuai materi.' },
      { range: '61–75', label: 'Cukup', ket: 'Sesekali menggunakan metode bervariasi namun belum konsisten.' },
      { range: '<61', label: 'Kurang', ket: 'Pembelajaran monoton, metode dan media jarang divariasikan.' },
    ]
  },
];

const INIT = {
  guru_id: '', penilai_id: '', semester: '', tahun_ajaran: '', tanggal_penilaian: '',
  kompetensi_pedagogik: '', kompetensi_kepribadian: '', kompetensi_sosial: '', kompetensi_profesional: '',
  kehadiran_persen: '', administrasi_guru: '', ketepatan_waktu: '', inovasi_pembelajaran: '',
  catatan: '', predikat: ''
};

function calcNilaiAkhir(form) {
  const k = [
    Number(form.kompetensi_pedagogik) || 0,
    Number(form.kompetensi_kepribadian) || 0,
    Number(form.kompetensi_sosial) || 0,
    Number(form.kompetensi_profesional) || 0,
  ];
  const bobot = [0.35, 0.25, 0.2, 0.2];
  const total = k.reduce((acc, val, i) => acc + val * bobot[i], 0);
  return total.toFixed(1);
}

function getPredikat(nilai) {
  const n = Number(nilai);
  if (n >= 91) return 'Amat Baik';
  if (n >= 76) return 'Baik';
  if (n >= 61) return 'Cukup';
  return 'Kurang';
}

function getBadgeVariant(predikat) {
  if (predikat === 'Amat Baik') return 'default';
  if (predikat === 'Baik') return 'secondary';
  return 'outline';
}

export default function TeacherPerformanceAssessment() {
  const { canCreate, canEdit, canDelete } = usePageLock('teacher_performance_assessment');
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
    queryKey: ['teacherPerformanceAssessments'],
    queryFn: () => base44.entities.TeacherPerformanceAssessment.list('-tanggal_penilaian'),
  });
  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: async () => { const d = await base44.entities.Teacher.list(); return d.filter(t => t.status_aktif !== false).sort((a,b)=>a.nama.localeCompare(b.nama)); } });

  const getTeacher = (id) => teachers.find(t => t.id === id);

  const handleClose = () => { setIsOpen(false); setFormData(INIT); setEditingId(null); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nilaiAkhir = calcNilaiAkhir(formData);
    const predikat = getPredikat(nilaiAkhir);
    const data = { ...formData, predikat };
    if (editingId) {
      await base44.entities.TeacherPerformanceAssessment.update(editingId, data);
      toast.success('Data penilaian diperbarui');
    } else {
      await base44.entities.TeacherPerformanceAssessment.create(data);
      toast.success('Data penilaian disimpan');
    }
    queryClient.invalidateQueries({ queryKey: ['teacherPerformanceAssessments'] });
    handleClose();
  };

  const handleDelete = async () => {
    await base44.entities.TeacherPerformanceAssessment.delete(deleteItem.id);
    toast.success('Data dihapus');
    queryClient.invalidateQueries({ queryKey: ['teacherPerformanceAssessments'] });
    setDeleteItem(null);
  };

  const nilaiAkhir = calcNilaiAkhir(formData);
  const predikatPreview = getPredikat(nilaiAkhir);

  const printToPDF = () => {
    const school = schoolProfile || {};
    const logoKiriHtml = school.logo_url ? `<img src="${school.logo_url}" style="width:70px;height:70px;object-fit:contain;"/>` : '';
    const logoKananHtml = school.logo_kanan_url ? `<img src="${school.logo_kanan_url}" style="width:70px;height:70px;object-fit:contain;"/>` : '';
    const rows = records.map((r, i) => {
      const na = calcNilaiAkhir(r);
      const guru = getTeacher(r.guru_id)?.nama || '-';
      return `<tr style="background:${i%2===0?'#fff':'#fffbeb'}">
        <td>${i+1}</td><td>${guru}</td><td>${r.semester||'-'}</td><td>${r.tahun_ajaran||'-'}</td><td>${r.tanggal_penilaian||'-'}</td>
        <td style="text-align:center">${r.kompetensi_pedagogik||'-'}</td>
        <td style="text-align:center">${r.kompetensi_kepribadian||'-'}</td>
        <td style="text-align:center">${r.kompetensi_sosial||'-'}</td>
        <td style="text-align:center">${r.kompetensi_profesional||'-'}</td>
        <td style="text-align:center;font-weight:bold">${na}</td>
        <td style="text-align:center">${r.predikat||'-'}</td>
        <td style="font-size:9px">${r.catatan||'-'}</td>
      </tr>`;
    }).join('');
    const w = window.open('','_blank');
    w.document.write(`<!DOCTYPE html><html><head><title>PKG</title><style>
      @page{margin:12mm 15mm;} body{font-family:Arial,sans-serif;font-size:10px;margin:0;padding:0;}
      .kop{display:flex;align-items:center;gap:10px;padding-bottom:8px;border-bottom:4px double #d97706;margin-bottom:6px;}
      .kop-logo{flex-shrink:0;}
      .kop-info{flex:1;text-align:center;} .naungan{font-size:11px;font-weight:bold;color:#d97706;margin:0 0 2px 0;} .sn{font-size:15px;font-weight:bold;color:#d97706;text-transform:uppercase;margin:0 0 2px 0;}
      .addr{font-size:9px;color:#444;margin:1px 0;} .title{text-align:center;margin:6px 0 8px;}
      .title h2{margin:0;font-size:13px;font-weight:bold;text-decoration:underline;text-transform:uppercase;}
      table{width:100%;border-collapse:collapse;} th{background:#d97706;color:#fff;padding:5px;border:1px solid #fbbf24;font-size:9px;}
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
    <div class="title"><h2>Laporan Penilaian Kinerja ${teacherWord} (PKG)</h2></div>
    <table><thead><tr>
      <th>No</th><th>${teacherWord}</th><th>Semester</th><th>Tahun Ajaran</th><th>Tanggal</th>
      <th>Pedagogik</th><th>Kepribadian</th><th>Sosial</th><th>Profesional</th><th>Nilai Akhir</th><th>Predikat</th><th>Catatan</th>
    </tr></thead><tbody>${rows||'<tr><td colspan="12" style="text-align:center">Belum ada data</td></tr>'}</tbody></table>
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
        title={`⭐ Penilaian Kinerja ${teacherWord}`}
        description={`Instrumen PKG (Penilaian Kinerja ${teacherWord}) berdasarkan 4 kompetensi utama`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={printToPDF} className="border-2">
              <Printer className="w-4 h-4 mr-2" /> Cetak PDF
            </Button>
            <Button onClick={() => setIsOpen(true)} className="bg-gradient-to-r from-amber-500 to-orange-500" disabled={!canCreate}>
              <Plus className="w-4 h-4 mr-2" /> Tambah Penilaian
            </Button>
          </div>
        }
      />

      {isLoading ? <div className="text-center py-12 text-gray-400">Memuat data...</div> : (
        <div className="bg-white rounded-2xl shadow border overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead className="bg-amber-500 text-white">
              <tr>
                <th className="p-3 text-left">{teacherWord}</th>
                <th className="p-3 text-left">Semester</th>
                <th className="p-3 text-left">Tahun Ajaran</th>
                <th className="p-3 text-left">Pedagogik</th>
                <th className="p-3 text-left">Profesional</th>
                <th className="p-3 text-left">Nilai Akhir</th>
                <th className="p-3 text-left">Predikat</th>
                <th className="p-3 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 && <tr><td colSpan={8} className="text-center py-8 text-gray-400">Belum ada data penilaian</td></tr>}
              {records.map((r, i) => {
                const na = calcNilaiAkhir(r);
                return (
                  <tr key={r.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="p-3 font-medium">{getTeacher(r.guru_id)?.nama || '-'}</td>
                    <td className="p-3">{r.semester}</td>
                    <td className="p-3">{r.tahun_ajaran}</td>
                    <td className="p-3">{r.kompetensi_pedagogik || '-'}</td>
                    <td className="p-3">{r.kompetensi_profesional || '-'}</td>
                    <td className="p-3 font-bold text-amber-700">{na}</td>
                    <td className="p-3"><Badge variant={getBadgeVariant(r.predikat)}>{r.predikat || '-'}</Badge></td>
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
            <DialogTitle className="text-amber-700">{editingId ? '✏️ Edit Penilaian Kinerja' : '➕ Instrumen PKG'}</DialogTitle>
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
                <Label>Tanggal Penilaian *</Label>
                <Input type="date" value={formData.tanggal_penilaian} onChange={e => setFormData(p => ({ ...p, tanggal_penilaian: e.target.value }))} required />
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

            <div className="border rounded-xl p-4 bg-amber-50/50 space-y-4">
              <p className="font-semibold text-amber-700 text-sm">🎯 Penilaian 4 Kompetensi Guru (Skor 0–100)</p>
              <div className="text-xs text-gray-500">Bobot: Pedagogik 35% · Kepribadian 25% · Sosial 20% · Profesional 20%</div>
              {KOMPETENSI.map(k => (
                <div key={k.key} className="border border-amber-200 rounded-xl bg-white p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <Label className="text-sm font-semibold text-amber-800">{t(k.label)} <span className="font-normal text-amber-600 text-xs">(Bobot {k.bobot}%)</span></Label>
                      <p className="text-xs text-gray-400">{t(k.desc)}</p>
                    </div>
                    <Input type="number" min="0" max="100"
                      value={formData[k.key]}
                      onChange={e => setFormData(p => ({ ...p, [k.key]: e.target.value }))}
                      placeholder="0–100"
                      className="w-20 text-center font-bold text-base border-amber-300" />
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="bg-amber-50">
                          <th className="border border-amber-200 px-2 py-1 text-left w-14">Skor</th>
                          <th className="border border-amber-200 px-2 py-1 text-left w-20">Predikat</th>
                          <th className="border border-amber-200 px-2 py-1 text-left">Indikator</th>
                        </tr>
                      </thead>
                      <tbody>
                        {k.indikator.map((ind, i) => {
                          const val = Number(formData[k.key]) || 0;
                          const isActive = i === 0 ? val >= 91 : i === 1 ? val >= 76 && val <= 90 : i === 2 ? val >= 61 && val <= 75 : val > 0 && val < 61;
                          return (
                            <tr key={i} className={isActive ? 'bg-amber-100' : ''}>
                              <td className="border border-amber-200 px-2 py-1 font-semibold">{ind.range}</td>
                              <td className="border border-amber-200 px-2 py-1 font-semibold">{ind.label}</td>
                              <td className="border border-amber-200 px-2 py-1 text-gray-600">{t(ind.ket)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>

            <div className="border rounded-xl p-4 bg-gray-50 space-y-4">
              <p className="font-semibold text-gray-700 text-sm">📌 Aspek Pendukung</p>
              {ASPEK_TAMBAHAN.map(a => (
                <div key={a.key} className="border border-gray-200 rounded-xl bg-white p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <Label className="text-sm font-semibold text-gray-700">{t(a.label)}</Label>
                      <p className="text-xs text-gray-400">{t(a.desc)}</p>
                    </div>
                    <Input type="number" min="0" max="100"
                      value={formData[a.key]}
                      onChange={e => setFormData(p => ({ ...p, [a.key]: e.target.value }))}
                      placeholder="0–100"
                      className="w-20 text-center font-bold text-base border-gray-300" />
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="border border-gray-200 px-2 py-1 text-left w-16">Skor</th>
                          <th className="border border-gray-200 px-2 py-1 text-left w-20">Predikat</th>
                          <th className="border border-gray-200 px-2 py-1 text-left">Indikator</th>
                        </tr>
                      </thead>
                      <tbody>
                        {a.indikator.map((ind, i) => {
                          const val = Number(formData[a.key]) || 0;
                          const isActive = a.key === 'kehadiran_persen'
                            ? (i === 0 ? val >= 96 : i === 1 ? val >= 85 && val <= 95 : i === 2 ? val >= 75 && val <= 84 : val > 0 && val < 75)
                            : (i === 0 ? val >= 91 : i === 1 ? val >= 76 && val <= 90 : i === 2 ? val >= 61 && val <= 75 : val > 0 && val < 61);
                          return (
                            <tr key={i} className={isActive ? 'bg-gray-100' : ''}>
                              <td className="border border-gray-200 px-2 py-1 font-semibold">{ind.range}</td>
                              <td className="border border-gray-200 px-2 py-1 font-semibold">{ind.label}</td>
                              <td className="border border-gray-200 px-2 py-1 text-gray-600">{t(ind.ket)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <Label>Catatan</Label>
              <textarea value={formData.catatan} onChange={e => setFormData(p => ({ ...p, catatan: e.target.value }))}
                className="w-full border rounded-lg p-2 text-sm h-20 resize-none" placeholder="Catatan hasil penilaian..." />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={handleClose}>Batal</Button>
              <Button type="submit" className="bg-amber-500 hover:bg-amber-600">{editingId ? 'Simpan' : 'Tambah'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus data penilaian?</AlertDialogTitle>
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