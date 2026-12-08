import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Printer } from 'lucide-react';
import { format } from 'date-fns';
import { buildKopHtml, BASE_CSS, formatTanggal, printHtml, buildTtdHtml } from './printUtils';

export default function SuratIzinKegiatanModal({ open, onClose, schoolProfile }) {
  const [form, setForm] = useState({ nomor: '', tanggal: format(new Date(), 'yyyy-MM-dd'), kota: '', kepada: '', namaKegiatan: '', tanggalMulai: format(new Date(), 'yyyy-MM-dd'), tanggalSelesai: format(new Date(), 'yyyy-MM-dd'), tempat: '', peserta: '', keterangan: '' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handlePrint = () => {
    const school = schoolProfile || {};
    const namaSekolah = school.nama_sekolah || '';
    const kepalaSekolah = school.kepala_sekolah || '';
    const nipKepala = school.nip_kepala || '';
    const html = `<!DOCTYPE html><html><head><title>Surat Izin Kegiatan</title><style>${BASE_CSS}</style></head><body>
    ${buildKopHtml(school)}
    <div class="judul"><h2>SURAT PERMOHONAN IZIN KEGIATAN</h2></div>
    <div class="nomor">Nomor : ${form.nomor}</div>
    <div class="body">Kepada Yth.<br>${form.kepada}<br>di tempat</div>
    <div class="body" style="margin-top:14px;">Dengan hormat,<br>Dalam rangka meningkatkan kualitas pendidikan, kami bermaksud menyelenggarakan kegiatan :</div>
    <div class="data-row"><span>Nama Kegiatan</span><span>:</span><span>${form.namaKegiatan}</span></div>
    <div class="data-row"><span>Tanggal</span><span>:</span><span>${form.tanggalMulai === form.tanggalSelesai ? formatTanggal(form.tanggalMulai) : `${formatTanggal(form.tanggalMulai)} s.d. ${formatTanggal(form.tanggalSelesai)}`}</span></div>
    <div class="data-row"><span>Tempat</span><span>:</span><span>${form.tempat}</span></div>
    <div class="data-row"><span>Peserta</span><span>:</span><span>${form.peserta}</span></div>
    ${form.keterangan ? `<div class="body" style="margin-top:10px;">${form.keterangan}</div>` : ''}
    <div class="body">Besar harapan kami untuk mendapat izin dan dukungan dari Bapak/Ibu. Atas perhatian dan kerja samanya kami ucapkan terima kasih.</div>
    ${buildTtdHtml({ kota: form.kota || school.kabupaten || '', tanggal: form.tanggal, namaKepala: kepalaSekolah, nipKepala, school, qrData: `Izin Kegiatan | No: ${form.nomor} | Kegiatan: ${form.namaKegiatan} | Sekolah: ${namaSekolah} | Tanggal: ${formatTanggal(form.tanggal)}` })}
    <script>window.onload=function(){window.print();}<\/script>
    </body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>📝 Surat Permohonan Izin Kegiatan</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">Nomor Surat</Label><Input value={form.nomor} onChange={e => set('nomor', e.target.value)} placeholder="422/xxx/..." /></div>
            <div><Label className="text-xs">Tanggal</Label><Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} /></div>
          </div>
          <div><Label className="text-xs">Kepada (Tujuan Surat)</Label><Input value={form.kepada} onChange={e => set('kepada', e.target.value)} placeholder="Kepala Dinas Pendidikan..." /></div>
          <div><Label className="text-xs">Nama Kegiatan</Label><Input value={form.namaKegiatan} onChange={e => set('namaKegiatan', e.target.value)} placeholder="mis. Study Tour, Perkemahan..." /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">Tanggal Mulai</Label><Input type="date" value={form.tanggalMulai} onChange={e => set('tanggalMulai', e.target.value)} /></div>
            <div><Label className="text-xs">Tanggal Selesai</Label><Input type="date" value={form.tanggalSelesai} onChange={e => set('tanggalSelesai', e.target.value)} /></div>
          </div>
          <div><Label className="text-xs">Tempat Kegiatan</Label><Input value={form.tempat} onChange={e => set('tempat', e.target.value)} /></div>
          <div><Label className="text-xs">Peserta</Label><Input value={form.peserta} onChange={e => set('peserta', e.target.value)} placeholder="mis. Siswa Kelas IX, Seluruh Guru..." /></div>
          <div><Label className="text-xs">Keterangan</Label><Textarea value={form.keterangan} onChange={e => set('keterangan', e.target.value)} rows={2} /></div>
          <div><Label className="text-xs">Kota</Label><Input value={form.kota} onChange={e => set('kota', e.target.value)} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handlePrint} className="bg-blue-600 hover:bg-blue-700"><Printer className="w-4 h-4 mr-2" />Cetak</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}