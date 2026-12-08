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

export default function SuratRekomendasiModal({ open, onClose, schoolProfile, students, classes }) {
  const [form, setForm] = useState({ nomor: '', tanggal: format(new Date(), 'yyyy-MM-dd'), siswaId: '', kota: '', keperluan: '', isi: '' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const siswa = students.find(s => s.id === form.siswaId);
  const kelas = siswa ? classes.find(c => c.id === siswa.kelas_id) : null;

  const handlePrint = () => {
    const school = schoolProfile || {};
    const namaSekolah = school.nama_sekolah || '';
    const kepalaSekolah = school.kepala_sekolah || '';
    const nipKepala = school.nip_kepala || '';
    const html = `<!DOCTYPE html><html><head><title>Surat Rekomendasi</title><style>${BASE_CSS}</style></head><body>
    ${buildKopHtml(school)}
    <div class="judul"><h2>SURAT REKOMENDASI</h2></div>
    <div class="nomor">Nomor : ${form.nomor}</div>
    <div class="body">Yang bertanda tangan di bawah ini :</div>
    <div class="data-row"><span>Nama</span><span>:</span><span>${kepalaSekolah}</span></div>
    <div class="data-row"><span>Jabatan</span><span>:</span><span>Kepala ${namaSekolah}</span></div>
    <div class="body" style="margin-top:10px;">Dengan ini merekomendasikan siswa :</div>
    <div class="data-row"><span>Nama</span><span>:</span><span>${siswa?.nama || ''}</span></div>
    <div class="data-row"><span>NIS/NISN</span><span>:</span><span>${siswa?.nis || '-'} / ${siswa?.nisn || '-'}</span></div>
    <div class="data-row"><span>Kelas</span><span>:</span><span>${kelas?.nama_kelas || '-'}</span></div>
    <div class="body" style="margin-top:12px;">Untuk <strong>${form.keperluan}</strong>.</div>
    ${form.isi ? `<div class="body">${form.isi}</div>` : ''}
    <div class="body">Demikian surat rekomendasi ini diberikan atas pertimbangan yang matang dan dapat dipertanggungjawabkan kebenarannya.</div>
    ${buildTtdHtml({ kota: form.kota || school.kabupaten || '', tanggal: form.tanggal, namaKepala: kepalaSekolah, nipKepala, school, qrData: `Rekomendasi | No: ${form.nomor} | Siswa: ${siswa?.nama || ''} | NIS: ${siswa?.nis || '-'} | Keperluan: ${form.keperluan} | Sekolah: ${namaSekolah} | Tanggal: ${formatTanggal(form.tanggal)}` })}
    <script>window.onload=function(){window.print();}<\/script>
    </body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>⭐ Surat Rekomendasi Siswa</DialogTitle></DialogHeader>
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
          <div><Label className="text-xs">Keperluan Rekomendasi</Label><Input value={form.keperluan} onChange={e => set('keperluan', e.target.value)} placeholder="mis. seleksi lomba, beasiswa, magang..." /></div>
          <div><Label className="text-xs">Keterangan Tambahan (opsional)</Label><Textarea value={form.isi} onChange={e => set('isi', e.target.value)} rows={3} placeholder="Deskripsi prestasi / alasan rekomendasi..." /></div>
          <div><Label className="text-xs">Kota</Label><Input value={form.kota} onChange={e => set('kota', e.target.value)} placeholder="Nama kota..." /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handlePrint} disabled={!form.siswaId} className="bg-blue-600 hover:bg-blue-700"><Printer className="w-4 h-4 mr-2" />Cetak</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}