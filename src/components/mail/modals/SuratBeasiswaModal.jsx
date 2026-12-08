import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Printer } from 'lucide-react';
import { format } from 'date-fns';
import { buildKopHtml, BASE_CSS, formatTanggal, printHtml, buildTtdHtml } from './printUtils';

export default function SuratBeasiswaModal({ open, onClose, schoolProfile, students, classes }) {
  const [form, setForm] = useState({ nomor: '', tanggal: format(new Date(), 'yyyy-MM-dd'), siswaId: '', kota: '', namaBeasiswa: '', penyelenggara: '' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const siswa = students.find(s => s.id === form.siswaId);
  const kelas = siswa ? classes.find(c => c.id === siswa.kelas_id) : null;

  const handlePrint = () => {
    const school = schoolProfile || {};
    const namaSekolah = school.nama_sekolah || '';
    const kepalaSekolah = school.kepala_sekolah || '';
    const nipKepala = school.nip_kepala || '';
    const html = `<!DOCTYPE html><html><head><title>Pengantar Beasiswa</title><style>${BASE_CSS}</style></head><body>
    ${buildKopHtml(school)}
    <div class="judul"><h2>SURAT PENGANTAR BEASISWA</h2></div>
    <div class="nomor">Nomor : ${form.nomor}</div>
    <div class="body">Yang bertanda tangan di bawah ini Kepala ${namaSekolah} dengan ini menerangkan bahwa :</div>
    <div class="data-row"><span>Nama</span><span>:</span><span>${siswa?.nama || ''}</span></div>
    <div class="data-row"><span>NIS/NISN</span><span>:</span><span>${siswa?.nis || '-'} / ${siswa?.nisn || '-'}</span></div>
    <div class="data-row"><span>Kelas</span><span>:</span><span>${kelas?.nama_kelas || '-'}</span></div>
    <div class="data-row"><span>Nama Ayah/Ibu</span><span>:</span><span>${siswa?.nama_ayah || siswa?.nama_ibu || '-'}</span></div>
    <div class="body" style="margin-top:12px;">Adalah benar peserta didik di ${namaSekolah} yang bersangkutan mengajukan permohonan <strong>${form.namaBeasiswa}</strong> yang diselenggarakan oleh <strong>${form.penyelenggara}</strong>.</div>
    <div class="body">Siswa tersebut memiliki prestasi dan kelakuan yang baik serta layak untuk mendapatkan beasiswa dimaksud.</div>
    <div class="body">Demikian surat pengantar ini dibuat untuk dapat dipergunakan sebagaimana mestinya.</div>
    ${buildTtdHtml({ kota: form.kota || school.kabupaten || '', tanggal: form.tanggal, namaKepala: kepalaSekolah, nipKepala, school, qrData: `Pengantar Beasiswa | No: ${form.nomor} | Siswa: ${siswa?.nama || ''} | NIS: ${siswa?.nis || '-'} | Beasiswa: ${form.namaBeasiswa} | Sekolah: ${namaSekolah} | Tanggal: ${formatTanggal(form.tanggal)}` })}
    <script>window.onload=function(){window.print();}<\/script>
    </body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>🎓 Surat Pengantar Beasiswa</DialogTitle></DialogHeader>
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
          <div><Label className="text-xs">Nama Beasiswa</Label><Input value={form.namaBeasiswa} onChange={e => set('namaBeasiswa', e.target.value)} placeholder="mis. Beasiswa Prestasi, KIP..." /></div>
          <div><Label className="text-xs">Penyelenggara</Label><Input value={form.penyelenggara} onChange={e => set('penyelenggara', e.target.value)} placeholder="mis. Dinas Pendidikan, Yayasan..." /></div>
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