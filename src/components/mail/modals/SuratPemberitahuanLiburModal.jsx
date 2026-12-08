import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Printer } from 'lucide-react';
import { format } from 'date-fns';
import { buildKopHtml, BASE_CSS, formatTanggal, printHtml, buildTtdHtml } from './printUtils';

export default function SuratPemberitahuanLiburModal({ open, onClose, schoolProfile }) {
  const [form, setForm] = useState({ nomor: '', tanggal: format(new Date(), 'yyyy-MM-dd'), kota: '', alasan: '', tanggalMulai: format(new Date(), 'yyyy-MM-dd'), tanggalSelesai: format(new Date(), 'yyyy-MM-dd'), keterangan: '' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handlePrint = () => {
    const school = schoolProfile || {};
    const namaSekolah = school.nama_sekolah || '';
    const kepalaSekolah = school.kepala_sekolah || '';
    const nipKepala = school.nip_kepala || '';
    const html = `<!DOCTYPE html><html><head><title>Pemberitahuan Libur</title><style>${BASE_CSS}</style></head><body>
    ${buildKopHtml(school)}
    <div class="judul"><h2>SURAT PEMBERITAHUAN LIBUR / PENGHENTIAN KBM</h2></div>
    <div class="nomor">Nomor : ${form.nomor}</div>
    <div class="body">Kepada Yth.<br>Bapak/Ibu Orang Tua/Wali Siswa<br>${namaSekolah}<br>di tempat</div>
    <div class="body" style="margin-top:14px;">Dengan hormat,<br>Bersama ini kami memberitahukan bahwa kegiatan belajar mengajar di ${namaSekolah} akan <strong>diliburkan / dihentikan sementara</strong> dengan alasan :</div>
    <div class="body"><strong>${form.alasan}</strong></div>
    <div class="data-row"><span>Tanggal Libur</span><span>:</span><span>${form.tanggalMulai === form.tanggalSelesai ? formatTanggal(form.tanggalMulai) : `${formatTanggal(form.tanggalMulai)} s.d. ${formatTanggal(form.tanggalSelesai)}`}</span></div>
    ${form.keterangan ? `<div class="body" style="margin-top:10px;">${form.keterangan}</div>` : ''}
    <div class="body">Atas perhatian dan kerja sama Bapak/Ibu kami ucapkan terima kasih.</div>
    ${buildTtdHtml({ kota: form.kota || school.kabupaten || '', tanggal: form.tanggal, namaKepala: kepalaSekolah, nipKepala, school, qrData: `Pemberitahuan Libur | No: ${form.nomor} | Alasan: ${form.alasan} | Sekolah: ${namaSekolah} | Tanggal: ${formatTanggal(form.tanggal)}` })}
    <script>window.onload=function(){window.print();}<\/script>
    </body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>🏖️ Surat Pemberitahuan Libur/KBM</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">Nomor Surat</Label><Input value={form.nomor} onChange={e => set('nomor', e.target.value)} placeholder="422/xxx/..." /></div>
            <div><Label className="text-xs">Tanggal</Label><Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} /></div>
          </div>
          <div><Label className="text-xs">Alasan Libur</Label><Input value={form.alasan} onChange={e => set('alasan', e.target.value)} placeholder="mis. Hari Raya Idul Fitri, Ujian Nasional..." /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">Tanggal Mulai</Label><Input type="date" value={form.tanggalMulai} onChange={e => set('tanggalMulai', e.target.value)} /></div>
            <div><Label className="text-xs">Tanggal Selesai</Label><Input type="date" value={form.tanggalSelesai} onChange={e => set('tanggalSelesai', e.target.value)} /></div>
          </div>
          <div><Label className="text-xs">Keterangan Tambahan</Label><Textarea value={form.keterangan} onChange={e => set('keterangan', e.target.value)} rows={2} /></div>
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