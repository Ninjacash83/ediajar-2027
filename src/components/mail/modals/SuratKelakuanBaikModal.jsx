import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Printer, Search } from 'lucide-react';
import { format } from 'date-fns';
import { buildKopHtml, BASE_CSS, formatTanggal, printHtml, buildTtdHtml } from './printUtils';
import { TTE_CSS } from '@/components/utils/tteUtils.jsx';

export default function SuratKelakuanBaikModal({ open, onClose, schoolProfile, teachers, students, classes }) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [filterKelas, setFilterKelas] = useState('all');
  const [form, setForm] = useState({ nomor: '', tanggal: format(new Date(), 'yyyy-MM-dd'), kota: '', keperluan: '' });

  useEffect(() => {
    if (open) { setForm(f => ({ ...f, kota: schoolProfile?.kabupaten || '', tanggal: format(new Date(), 'yyyy-MM-dd') })); setSelectedId(''); setSearch(''); setFilterKelas('all'); }
  }, [open, schoolProfile]);

  const namaKepala = schoolProfile?.kepala_sekolah || teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nama || '';
  const nipKepala = teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nip || schoolProfile?.nip_kepala_sekolah || '';
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const getClass = (id) => classes.find(c => c.id === id);

  const filtered = students.filter(s => {
    const ms = s.nama.toLowerCase().includes(search.toLowerCase()) || (s.nis || '').includes(search);
    const mk = filterKelas === 'all' || s.kelas_id === filterKelas;
    return ms && mk;
  }).sort((a, b) => a.nama.localeCompare(b.nama));

  const stu = students.find(s => s.id === selectedId);
  const kls = stu ? getClass(stu.kelas_id) : null;

  const handlePrint = () => {
    if (!stu) return;
    const school = schoolProfile || {};
    const html = `<!DOCTYPE html><html><head><title>Surat Kelakuan Baik</title><style>${BASE_CSS}${TTE_CSS}</style></head><body>
${buildKopHtml(school)}
<div class="judul"><h2>SURAT KETERANGAN KELAKUAN BAIK</h2></div>
<div class="nomor">Nomor : ${form.nomor}</div>
<div class="body">Yang bertandatangan di bawah ini, Kepala ${school.nama_sekolah || ''} menerangkan bahwa:</div>
<div class="data-row"><span>Nama Lengkap</span><span>:</span><span>${stu.nama}</span></div>
<div class="data-row"><span>Nomor Induk (NIS)</span><span>:</span><span>${stu.nis || ''}</span></div>
<div class="data-row"><span>NISN</span><span>:</span><span>${stu.nisn || ''}</span></div>
<div class="data-row"><span>Tempat, Tgl Lahir</span><span>:</span><span>${stu.tempat_lahir || ''}, ${formatTanggal(stu.tanggal_lahir)}</span></div>
<div class="data-row"><span>Jenis Kelamin</span><span>:</span><span>${stu.jenis_kelamin || ''}</span></div>
<div class="data-row"><span>Kelas</span><span>:</span><span>${kls?.nama_kelas || ''}</span></div>
<div class="data-row" style="margin-bottom:14px"><span>Alamat</span><span>:</span><span>${stu.alamat || ''}</span></div>
<div class="body">Adalah benar-benar siswa ${school.nama_sekolah || ''} yang selama dalam masa studinya, yang bersangkutan <strong>berkelakuan BAIK</strong>, tidak pernah terlibat dalam tindakan kekerasan, melanggar hukum, maupun tindakan tercela lainnya di lingkungan sekolah.</div>
${form.keperluan ? `<div class="body">Surat keterangan ini dibuat untuk keperluan <strong>${form.keperluan}</strong>.</div>` : ''}
<div class="body">Demikian surat keterangan ini kami buat dengan sebenar-benarnya untuk dipergunakan sebagaimana mestinya.</div>
${buildTtdHtml({ kota: form.kota, tanggal: form.tanggal, namaKepala, nipKepala, school, qrData: `Surat Kelakuan Baik | No: ${form.nomor} | Siswa: ${stu.nama} | NIS: ${stu.nis || '-'} | Kelas: ${kls?.nama_kelas || '-'} | Sekolah: ${school.nama_sekolah || ''} | Tanggal: ${formatTanggal(form.tanggal)}` })}
<script>window.onload=function(){window.print();}<\/script>
</body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><Printer className="w-5 h-5 text-teal-600" />Surat Keterangan Kelakuan Baik</DialogTitle></DialogHeader>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-2">
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-gray-700">Pilih Siswa</h3>
            <Select value={filterKelas} onValueChange={v => { setFilterKelas(v); setSelectedId(''); }}>
              <SelectTrigger><SelectValue placeholder="Filter Kelas" /></SelectTrigger>
              <SelectContent><SelectItem value="all">Semua Kelas</SelectItem>{classes.sort((a, b) => a.nama_kelas.localeCompare(b.nama_kelas)).map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}</SelectContent>
            </Select>
            <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><Input className="pl-9" placeholder="Cari siswa..." value={search} onChange={e => setSearch(e.target.value)} /></div>
            <div className="max-h-72 overflow-y-auto border rounded-lg divide-y">
              {filtered.map(s => { const c = getClass(s.kelas_id); const sel = s.id === selectedId; return (<button key={s.id} onClick={() => setSelectedId(s.id)} className={`w-full text-left px-4 py-2.5 flex items-center gap-3 ${sel ? 'bg-teal-50 border-l-4 border-l-teal-600' : 'hover:bg-gray-50'}`}><div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${sel ? 'bg-teal-600 text-white' : 'bg-gray-200 text-gray-600'}`}>{s.nama.charAt(0)}</div><div><p className="font-medium text-sm">{s.nama}</p><p className="text-xs text-gray-500">{c?.nama_kelas}</p></div></button>); })}
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-gray-700">Pengaturan Surat</h3>
            {stu ? <div className="bg-teal-50 border border-teal-200 rounded-lg p-3 text-sm"><p className="font-semibold text-teal-800">{stu.nama}</p><p className="text-teal-600">Kelas: {kls?.nama_kelas}</p></div> : <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-4 text-center text-sm text-gray-400">Belum ada siswa dipilih</div>}
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs text-gray-600 mb-1 block">Nomor Surat</Label><Input value={form.nomor} onChange={e => set('nomor', e.target.value)} /></div>
              <div><Label className="text-xs text-gray-600 mb-1 block">Tanggal</Label><Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} /></div>
              <div><Label className="text-xs text-gray-600 mb-1 block">Kota</Label><Input value={form.kota} onChange={e => set('kota', e.target.value)} /></div>
            </div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Keperluan (opsional)</Label><Input value={form.keperluan} onChange={e => set('keperluan', e.target.value)} placeholder="mis. melamar kerja, beasiswa..." /></div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handlePrint} disabled={!stu} className="bg-teal-600 hover:bg-teal-700"><Printer className="w-4 h-4 mr-2" />{stu ? `Cetak untuk ${stu.nama}` : 'Pilih siswa dulu'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}