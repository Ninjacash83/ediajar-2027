import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Printer, Search } from 'lucide-react';
import { format } from 'date-fns';
import { buildKopHtml, BASE_CSS, formatTanggal, printHtml, buildTtdHtml } from './printUtils';

export default function SuratIzinOrangTuaModal({ open, onClose, schoolProfile, teachers, students, classes }) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [form, setForm] = useState({ nomor: '', tanggal: format(new Date(), 'yyyy-MM-dd'), kota: '', namaKegiatan: '', tanggalKegiatan: '', tempat: '', keterangan: '' });

  useEffect(() => {
    if (open) { setKota(); setSelectedId(''); setSearch(''); }
  }, [open]);

  const setKota = () => setForm(f => ({ ...f, kota: schoolProfile?.kabupaten || '', tanggal: format(new Date(), 'yyyy-MM-dd') }));
  const namaKepala = schoolProfile?.kepala_sekolah || teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nama || '';
  const nipKepala = teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nip || '';
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const getClass = (id) => classes.find(c => c.id === id);
  const filtered = students.filter(s => s.nama.toLowerCase().includes(search.toLowerCase()) || (s.nis || '').includes(search)).sort((a, b) => a.nama.localeCompare(b.nama));
  const stu = students.find(s => s.id === selectedId);
  const kls = stu ? getClass(stu.kelas_id) : null;

  const handlePrint = () => {
    const school = schoolProfile || {};
    const html = `<!DOCTYPE html><html><head><title>Surat Izin Orang Tua</title><style>${BASE_CSS}</style></head><body>
${buildKopHtml(school)}
<div class="judul"><h2>SURAT IZIN ORANG TUA / WALI</h2></div>
<div class="nomor">Nomor : ${form.nomor}</div>
<div class="data-row"><span>Kepada Yth.</span><span>:</span><span>Orang Tua / Wali Siswa</span></div>
<div class="data-row" style="margin-bottom:14px"><span>Perihal</span><span>:</span><span>Permohonan Izin Mengikuti Kegiatan</span></div>
<div class="body">Assalamu'alaikum Wr. Wb.</div>
<div class="body">Dengan hormat, dalam rangka ${form.namaKegiatan}, bersama surat ini kami mohon izin kepada Orang Tua / Wali dari:</div>
${stu ? `
<div class="data-row"><span>Nama Siswa</span><span>:</span><span>${stu.nama}</span></div>
<div class="data-row"><span>NIS</span><span>:</span><span>${stu.nis || ''}</span></div>
<div class="data-row" style="margin-bottom:14px"><span>Kelas</span><span>:</span><span>${kls?.nama_kelas || ''}</span></div>` : ''}
<div class="body">Untuk dapat mengikuti kegiatan sebagai berikut:</div>
<div class="data-row"><span>Nama Kegiatan</span><span>:</span><span>${form.namaKegiatan}</span></div>
<div class="data-row"><span>Tanggal</span><span>:</span><span>${formatTanggal(form.tanggalKegiatan)}</span></div>
<div class="data-row" style="margin-bottom:14px"><span>Tempat</span><span>:</span><span>${form.tempat}</span></div>
${form.keterangan ? `<div class="body">${form.keterangan}</div>` : ''}
<div class="body">Demikian surat izin ini kami sampaikan. Atas perhatian dan izin yang diberikan, kami ucapkan terima kasih.</div>
<div class="body">Wassalamu'alaikum Wr. Wb.</div>
${buildTtdHtml({ kota: form.kota, tanggal: form.tanggal, namaKepala, nipKepala, school, qrData: `Surat Izin Orang Tua | No: ${form.nomor} | Kegiatan: ${form.namaKegiatan} | Tanggal: ${formatTanggal(form.tanggalKegiatan)} | Tempat: ${form.tempat} | Sekolah: ${school.nama_sekolah || ''} | Dibuat: ${formatTanggal(form.tanggal)}` })}
</body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><Printer className="w-5 h-5 text-green-600" />Surat Izin Orang Tua/Wali</DialogTitle></DialogHeader>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-2">
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-700 text-sm">Pilih Siswa (Opsional)</h3>
            <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><Input className="pl-9" placeholder="Cari siswa..." value={search} onChange={e => setSearch(e.target.value)} /></div>
            <div className="max-h-72 overflow-y-auto border rounded-lg divide-y">
              <button onClick={() => setSelectedId('')} className={`w-full text-left px-4 py-2 text-sm ${!selectedId ? 'bg-blue-50 font-medium text-blue-700' : 'hover:bg-gray-50 text-gray-500'}`}>— Isi Manual (tanpa siswa) —</button>
              {filtered.map(s => { const c = getClass(s.kelas_id); const sel = s.id === selectedId; return (<button key={s.id} onClick={() => setSelectedId(s.id)} className={`w-full text-left px-4 py-2.5 flex items-center gap-3 transition-colors ${sel ? 'bg-blue-50 border-l-4 border-l-blue-600' : 'hover:bg-gray-50'}`}><div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${sel ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`}>{s.nama.charAt(0)}</div><div><p className="font-medium text-sm">{s.nama}</p><p className="text-xs text-gray-500">{c?.nama_kelas}</p></div></button>); })}
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-700 text-sm">Detail Kegiatan</h3>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs text-gray-600 mb-1 block">Nomor Surat</Label><Input value={form.nomor} onChange={e => set('nomor', e.target.value)} /></div>
              <div><Label className="text-xs text-gray-600 mb-1 block">Tanggal Surat</Label><Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} /></div>
            </div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Nama Kegiatan</Label><Input value={form.namaKegiatan} onChange={e => set('namaKegiatan', e.target.value)} placeholder="Studi wisata, perlombaan, dll" /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs text-gray-600 mb-1 block">Tanggal Kegiatan</Label><Input type="date" value={form.tanggalKegiatan} onChange={e => set('tanggalKegiatan', e.target.value)} /></div>
              <div><Label className="text-xs text-gray-600 mb-1 block">Tempat</Label><Input value={form.tempat} onChange={e => set('tempat', e.target.value)} /></div>
            </div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Kota</Label><Input value={form.kota} onChange={e => set('kota', e.target.value)} /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Keterangan Tambahan</Label><Textarea rows={3} value={form.keterangan} onChange={e => set('keterangan', e.target.value)} /></div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handlePrint} className="bg-green-600 hover:bg-green-700"><Printer className="w-4 h-4 mr-2" />Cetak Surat</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}