import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Printer, Plus, X } from 'lucide-react';
import { format } from 'date-fns';
import { buildKopHtml, BASE_CSS, formatTanggal, printHtml, buildTtdHtml } from './printUtils';

export default function SuratTugasPanitiaModal({ open, onClose, schoolProfile, teachers }) {
  const [form, setForm] = useState({ nomor: '', tanggal: format(new Date(), 'yyyy-MM-dd'), kota: '', namaKegiatan: '', tanggalKegiatan: format(new Date(), 'yyyy-MM-dd'), tempat: '' });
  const [anggota, setAnggota] = useState([{ jabatan: 'Ketua', guruId: '' }]);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const addAnggota = () => setAnggota(a => [...a, { jabatan: '', guruId: '' }]);
  const removeAnggota = (i) => setAnggota(a => a.filter((_, idx) => idx !== i));
  const updateAnggota = (i, k, v) => setAnggota(a => a.map((x, idx) => idx === i ? { ...x, [k]: v } : x));

  const handlePrint = () => {
    const school = schoolProfile || {};
    const namaSekolah = school.nama_sekolah || '';
    const kepalaSekolah = school.kepala_sekolah || '';
    const nipKepala = school.nip_kepala || '';
    const anggotaRows = anggota.map((a, i) => {
      const g = teachers.find(t => t.id === a.guruId);
      return `<div style="display:flex;gap:4px;margin-bottom:4px;"><span style="min-width:20px;">${i+1}.</span><span style="min-width:140px;">${a.jabatan}</span><span>:</span><span style="margin-left:8px;">${g ? g.nama : '-'}${g?.nip ? ` (NIP. ${g.nip})` : ''}</span></div>`;
    }).join('');
    const html = `<!DOCTYPE html><html><head><title>Surat Tugas Panitia</title><style>${BASE_CSS}</style></head><body>
    ${buildKopHtml(school)}
    <div class="judul"><h2>SURAT TUGAS PANITIA</h2></div>
    <div class="nomor">Nomor : ${form.nomor}</div>
    <div class="body">Yang bertanda tangan di bawah ini Kepala ${namaSekolah} menugaskan guru/staf berikut sebagai Panitia <strong>${form.namaKegiatan}</strong> :</div>
    <div style="margin:10px 0;">${anggotaRows}</div>
    <div class="body">Kegiatan dilaksanakan pada :</div>
    <div class="data-row"><span>Hari/Tanggal</span><span>:</span><span>${formatTanggal(form.tanggalKegiatan)}</span></div>
    <div class="data-row"><span>Tempat</span><span>:</span><span>${form.tempat}</span></div>
    <div class="body" style="margin-top:12px;">Panitia diharapkan melaksanakan tugas dengan penuh tanggung jawab.</div>
    ${buildTtdHtml({ kota: form.kota || school.kabupaten || '', tanggal: form.tanggal, namaKepala: kepalaSekolah, nipKepala, qrData: `Tugas Panitia | No: ${form.nomor} | Kegiatan: ${form.namaKegiatan} | Sekolah: ${namaSekolah} | Tanggal: ${formatTanggal(form.tanggal)}` })}
    <script>window.onload=function(){window.print();}<\/script>
    </body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>📋 Surat Tugas Panitia Ujian/Kegiatan</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">Nomor Surat</Label><Input value={form.nomor} onChange={e => set('nomor', e.target.value)} placeholder="422/xxx/..." /></div>
            <div><Label className="text-xs">Tanggal Surat</Label><Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} /></div>
          </div>
          <div><Label className="text-xs">Nama Kegiatan</Label><Input value={form.namaKegiatan} onChange={e => set('namaKegiatan', e.target.value)} placeholder="mis. Ujian Akhir Semester Ganjil..." /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">Tanggal Kegiatan</Label><Input type="date" value={form.tanggalKegiatan} onChange={e => set('tanggalKegiatan', e.target.value)} /></div>
            <div><Label className="text-xs">Tempat</Label><Input value={form.tempat} onChange={e => set('tempat', e.target.value)} /></div>
          </div>
          <div>
            <Label className="text-xs">Susunan Panitia</Label>
            <div className="space-y-2 mt-1">
              {anggota.map((a, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <Input className="w-32 text-xs" value={a.jabatan} onChange={e => updateAnggota(i, 'jabatan', e.target.value)} placeholder="Jabatan" />
                  <Select value={a.guruId} onValueChange={v => updateAnggota(i, 'guruId', v)}>
                    <SelectTrigger className="flex-1"><SelectValue placeholder="Pilih guru..." /></SelectTrigger>
                    <SelectContent>{teachers.sort((a,b)=>a.nama?.localeCompare(b.nama)).map(t => <SelectItem key={t.id} value={t.id}>{t.nama}</SelectItem>)}</SelectContent>
                  </Select>
                  {anggota.length > 1 && <button onClick={() => removeAnggota(i)} className="text-red-500"><X className="w-4 h-4" /></button>}
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={addAnggota}><Plus className="w-3 h-3 mr-1" />Tambah</Button>
            </div>
          </div>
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