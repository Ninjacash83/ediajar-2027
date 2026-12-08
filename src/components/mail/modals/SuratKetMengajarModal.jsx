import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Printer } from 'lucide-react';
import { format } from 'date-fns';
import { buildKopHtml, BASE_CSS, formatTanggal, printHtml, buildTtdHtml } from './printUtils';

export default function SuratKetMengajarModal({ open, onClose, schoolProfile, teachers }) {
  const [form, setForm] = useState({ nomor: '', tanggal: format(new Date(), 'yyyy-MM-dd'), guruId: '', kota: '', keperluan: '', mulaiTugas: '', mataPelajaran: '' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const guru = teachers.find(t => t.id === form.guruId);

  const handlePrint = () => {
    const school = schoolProfile || {};
    const namaSekolah = school.nama_sekolah || '';
    const kepalaSekolah = school.kepala_sekolah || '';
    const nipKepala = school.nip_kepala || '';
    const html = `<!DOCTYPE html><html><head><title>Surat Ket Mengajar</title><style>${BASE_CSS}</style></head><body>
    ${buildKopHtml(school)}
    <div class="judul"><h2>SURAT KETERANGAN MENGAJAR</h2></div>
    <div class="nomor">Nomor : ${form.nomor}</div>
    <div class="body">Yang bertanda tangan di bawah ini Kepala ${namaSekolah} menerangkan bahwa :</div>
    <div class="data-row"><span>Nama</span><span>:</span><span>${guru?.nama || ''}</span></div>
    <div class="data-row"><span>NIP</span><span>:</span><span>${guru?.nip || '-'}</span></div>
    <div class="data-row"><span>Pangkat/Gol.</span><span>:</span><span>${guru?.golongan || '-'}</span></div>
    <div class="data-row"><span>Jabatan</span><span>:</span><span>${guru?.jabatan || 'Guru'}</span></div>
    <div class="data-row"><span>Mata Pelajaran</span><span>:</span><span>${form.mataPelajaran}</span></div>
    ${form.mulaiTugas ? `<div class="data-row"><span>Mulai Bertugas</span><span>:</span><span>${formatTanggal(form.mulaiTugas)}</span></div>` : ''}
    <div class="body" style="margin-top:12px;">Adalah benar sebagai tenaga pengajar / guru di ${namaSekolah} hingga saat ini. Surat keterangan ini diberikan untuk keperluan <strong>${form.keperluan}</strong>.</div>
    <div class="body">Demikian surat keterangan ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.</div>
    ${buildTtdHtml({ kota: form.kota || school.kabupaten || '', tanggal: form.tanggal, namaKepala: kepalaSekolah, nipKepala, school, qrData: `Ket Mengajar | No: ${form.nomor} | Guru: ${guru?.nama || ''} | NIP: ${guru?.nip || '-'} | Sekolah: ${namaSekolah} | Tanggal: ${formatTanggal(form.tanggal)}` })}
    <script>window.onload=function(){window.print();}<\/script>
    </body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>👩‍🏫 Surat Keterangan Mengajar (Guru)</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">Nomor Surat</Label><Input value={form.nomor} onChange={e => set('nomor', e.target.value)} placeholder="422/xxx/..." /></div>
            <div><Label className="text-xs">Tanggal</Label><Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} /></div>
          </div>
          <div>
            <Label className="text-xs">Pilih Guru</Label>
            <Select value={form.guruId} onValueChange={v => set('guruId', v)}>
              <SelectTrigger><SelectValue placeholder="Pilih guru..." /></SelectTrigger>
              <SelectContent>{teachers.sort((a,b)=>a.nama?.localeCompare(b.nama)).map(t => <SelectItem key={t.id} value={t.id}>{t.nama}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label className="text-xs">Mata Pelajaran yang Diampu</Label><Input value={form.mataPelajaran} onChange={e => set('mataPelajaran', e.target.value)} placeholder="mis. Matematika, Bahasa Indonesia..." /></div>
          <div><Label className="text-xs">Mulai Bertugas (opsional)</Label><Input type="date" value={form.mulaiTugas} onChange={e => set('mulaiTugas', e.target.value)} /></div>
          <div><Label className="text-xs">Keperluan</Label><Input value={form.keperluan} onChange={e => set('keperluan', e.target.value)} placeholder="mis. sertifikasi guru, CPNS, dll..." /></div>
          <div><Label className="text-xs">Kota</Label><Input value={form.kota} onChange={e => set('kota', e.target.value)} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handlePrint} disabled={!form.guruId} className="bg-blue-600 hover:bg-blue-700"><Printer className="w-4 h-4 mr-2" />Cetak</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}