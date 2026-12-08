import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Printer } from 'lucide-react';
import { format } from 'date-fns';
import { buildKopHtml, BASE_CSS, formatTanggal, printHtml, buildTtdHtml } from './printUtils';

export default function SuratSKLModal({ open, onClose, schoolProfile, students, classes }) {
  const [form, setForm] = useState({ nomor: '', tanggal: format(new Date(), 'yyyy-MM-dd'), siswaId: '', kota: '', tahunAjaran: '', keperluan: '' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const siswa = students.find(s => s.id === form.siswaId);

  const handlePrint = () => {
    const school = schoolProfile || {};
    const namaSekolah = school.nama_sekolah || '';
    const kepalaSekolah = school.kepala_sekolah || '';
    const nipKepala = school.nip_kepala || '';
    const html = `<!DOCTYPE html><html><head><title>SKL</title><style>${BASE_CSS}</style></head><body>
    ${buildKopHtml(school)}
    <div class="judul"><h2>SURAT KETERANGAN LULUS SEMENTARA</h2></div>
    <div class="nomor">Nomor : ${form.nomor}</div>
    <div class="body">Yang bertanda tangan di bawah ini Kepala ${namaSekolah} menerangkan bahwa :</div>
    <div class="data-row"><span>Nama</span><span>:</span><span>${siswa?.nama || ''}</span></div>
    <div class="data-row"><span>NIS/NISN</span><span>:</span><span>${siswa?.nis || '-'} / ${siswa?.nisn || '-'}</span></div>
    <div class="data-row"><span>Tempat/Tgl Lahir</span><span>:</span><span>${siswa?.tempat_lahir || '-'}, ${siswa?.tanggal_lahir ? formatTanggal(siswa.tanggal_lahir) : '-'}</span></div>
    <div class="data-row"><span>Nama Orang Tua</span><span>:</span><span>${siswa?.nama_ayah || siswa?.nama_ibu || '-'}</span></div>
    <div class="body" style="margin-top:12px;">Yang bersangkutan <strong>DINYATAKAN LULUS</strong> dari ${namaSekolah} pada Tahun Pelajaran <strong>${form.tahunAjaran}</strong>.</div>
    <div class="body">Surat Keterangan Lulus (SKL) Sementara ini diberikan untuk keperluan <strong>${form.keperluan}</strong>, dan berlaku sampai dengan ijazah resmi diterima.</div>
    <div class="body">Demikian surat keterangan ini dibuat dengan sebenarnya.</div>
    ${buildTtdHtml({ kota: form.kota || school.kabupaten || '', tanggal: form.tanggal, namaKepala: kepalaSekolah, nipKepala, school, qrData: `SKL Sementara | No: ${form.nomor} | Siswa: ${siswa?.nama || ''} | NIS: ${siswa?.nis || '-'} | TA: ${form.tahunAjaran} | Sekolah: ${namaSekolah} | Tanggal: ${formatTanggal(form.tanggal)}` })}
    <script>window.onload=function(){window.print();}<\/script>
    </body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>🏅 Surat Keterangan Lulus (SKL) Sementara</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">Nomor Surat</Label><Input value={form.nomor} onChange={e => set('nomor', e.target.value)} placeholder="422/xxx/..." /></div>
            <div><Label className="text-xs">Tanggal</Label><Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} /></div>
          </div>
          <div>
            <Label className="text-xs">Pilih Siswa</Label>
            <Select value={form.siswaId} onValueChange={v => set('siswaId', v)}>
              <SelectTrigger><SelectValue placeholder="Pilih siswa..." /></SelectTrigger>
              <SelectContent>{students.sort((a,b)=>a.nama?.localeCompare(b.nama)).map(s => <SelectItem key={s.id} value={s.id}>{s.nama}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label className="text-xs">Tahun Pelajaran</Label><Input value={form.tahunAjaran} onChange={e => set('tahunAjaran', e.target.value)} placeholder="2025/2026" /></div>
          <div><Label className="text-xs">Keperluan</Label><Input value={form.keperluan} onChange={e => set('keperluan', e.target.value)} placeholder="mis. pendaftaran ke jenjang berikutnya..." /></div>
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