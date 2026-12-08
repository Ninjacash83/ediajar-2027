import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Printer } from 'lucide-react';
import { format } from 'date-fns';
import { buildKopHtml, BASE_CSS, formatTanggal, printHtml, buildTtdHtml } from './printUtils';

export default function SuratPanggilanOrtuModal({ open, onClose, schoolProfile, students, classes }) {
  const [form, setForm] = useState({ nomor: '', tanggal: format(new Date(), 'yyyy-MM-dd'), siswaId: '', kota: '', perihal: '', hariPertemuan: '', tanggalPertemuan: format(new Date(), 'yyyy-MM-dd'), jam: '08.00', tempat: '', keterangan: '' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const siswa = students.find(s => s.id === form.siswaId);
  const kelas = siswa ? classes.find(c => c.id === siswa.kelas_id) : null;

  const handlePrint = () => {
    const school = schoolProfile || {};
    const namaSekolah = school.nama_sekolah || '';
    const kepalaSekolah = school.kepala_sekolah || '';
    const nipKepala = school.nip_kepala || '';
    const html = `<!DOCTYPE html><html><head><title>Surat Panggilan Orang Tua</title><style>${BASE_CSS}</style></head><body>
    ${buildKopHtml(school)}
    <div class="judul"><h2>SURAT PANGGILAN ORANG TUA/WALI SISWA</h2></div>
    <div class="nomor">Nomor : ${form.nomor}</div>
    <div class="body">Kepada Yth.<br>Bapak/Ibu Orang Tua/Wali Siswa :<br><strong>${siswa?.nama || ''}</strong><br>Kelas : ${kelas?.nama_kelas || '-'}<br>di tempat</div>
    <div class="body" style="margin-top:14px;">Dengan hormat,<br>Sehubungan dengan ${form.perihal}, kami mengundang Bapak/Ibu untuk hadir di sekolah :</div>
    <div class="data-row"><span>Hari</span><span>:</span><span>${form.hariPertemuan}</span></div>
    <div class="data-row"><span>Tanggal</span><span>:</span><span>${formatTanggal(form.tanggalPertemuan)}</span></div>
    <div class="data-row"><span>Pukul</span><span>:</span><span>${form.jam} WIB</span></div>
    <div class="data-row"><span>Tempat</span><span>:</span><span>${form.tempat || namaSekolah}</span></div>
    ${form.keterangan ? `<div class="body" style="margin-top:10px;">${form.keterangan}</div>` : ''}
    <div class="body">Atas kehadiran Bapak/Ibu kami ucapkan terima kasih.</div>
    ${buildTtdHtml({ kota: form.kota || school.kabupaten || '', tanggal: form.tanggal, namaKepala: kepalaSekolah, nipKepala, school, qrData: `Panggilan Orang Tua | No: ${form.nomor} | Siswa: ${siswa?.nama || ''} | NIS: ${siswa?.nis || '-'} | Perihal: ${form.perihal} | Sekolah: ${namaSekolah} | Tanggal: ${formatTanggal(form.tanggal)}` })}
    <script>window.onload=function(){window.print();}<\/script>
    </body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>📞 Surat Panggilan Orang Tua/Wali</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">Nomor Surat</Label><Input value={form.nomor} onChange={e => set('nomor', e.target.value)} placeholder="422/xxx/..." /></div>
            <div><Label className="text-xs">Tanggal Surat</Label><Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} /></div>
          </div>
          <div>
            <Label className="text-xs">Pilih Siswa</Label>
            <Select value={form.siswaId} onValueChange={v => set('siswaId', v)}>
              <SelectTrigger><SelectValue placeholder="Pilih siswa..." /></SelectTrigger>
              <SelectContent>{students.sort((a,b)=>a.nama?.localeCompare(b.nama)).map(s => <SelectItem key={s.id} value={s.id}>{s.nama}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label className="text-xs">Perihal Panggilan</Label><Input value={form.perihal} onChange={e => set('perihal', e.target.value)} placeholder="mis. kenakalan siswa, prestasi belajar..." /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">Hari Pertemuan</Label><Input value={form.hariPertemuan} onChange={e => set('hariPertemuan', e.target.value)} placeholder="mis. Senin" /></div>
            <div><Label className="text-xs">Tanggal Pertemuan</Label><Input type="date" value={form.tanggalPertemuan} onChange={e => set('tanggalPertemuan', e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">Pukul</Label><Input value={form.jam} onChange={e => set('jam', e.target.value)} placeholder="08.00" /></div>
            <div><Label className="text-xs">Tempat</Label><Input value={form.tempat} onChange={e => set('tempat', e.target.value)} placeholder="Ruang Kepala Sekolah..." /></div>
          </div>
          <div><Label className="text-xs">Keterangan Tambahan</Label><Textarea value={form.keterangan} onChange={e => set('keterangan', e.target.value)} rows={2} /></div>
          <div><Label className="text-xs">Kota</Label><Input value={form.kota} onChange={e => set('kota', e.target.value)} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handlePrint} disabled={!form.siswaId} className="bg-blue-600 hover:bg-blue-700"><Printer className="w-4 h-4 mr-2" />Cetak</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}