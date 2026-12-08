import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Printer } from 'lucide-react';
import { format } from 'date-fns';
import { buildKopHtml, BASE_CSS, formatTanggal, printHtml, buildTtdHtml } from './printUtils';

export default function SuratUndanganRapatModal({ open, onClose, schoolProfile, teachers }) {
  const [form, setForm] = useState({ nomor: '', tanggal: format(new Date(), 'yyyy-MM-dd'), kota: '', kepada: '', perihal: 'Undangan Rapat', hari: '', tanggalRapat: '', waktu: '', tempat: '', agenda: '' });

  useEffect(() => {
    if (open) setForm(f => ({ ...f, kota: schoolProfile?.kabupaten || '', tanggal: format(new Date(), 'yyyy-MM-dd') }));
  }, [open, schoolProfile]);

  const namaKepala = schoolProfile?.kepala_sekolah || teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nama || '';
  const nipKepala = teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nip || '';
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handlePrint = () => {
    const school = schoolProfile || {};
    const html = `<!DOCTYPE html><html><head><title>Surat Undangan Rapat</title><style>${BASE_CSS}</style></head><body>
${buildKopHtml(school)}
<div class="judul"><h2>SURAT UNDANGAN</h2></div>
<div class="nomor">Nomor : ${form.nomor}</div>
<div class="data-row"><span>Kepada Yth.</span><span>:</span><span>${form.kepada}</span></div>
<div class="data-row" style="margin-bottom:14px"><span>Perihal</span><span>:</span><span>${form.perihal}</span></div>
<div class="body">Assalamu'alaikum Wr. Wb.</div>
<div class="body">Dengan hormat, bersama surat undangan ini kami mengharapkan kehadiran Bapak/Ibu pada acara rapat yang akan dilaksanakan pada:</div>
<div class="data-row"><span>Hari/Tanggal</span><span>:</span><span>${form.hari}, ${formatTanggal(form.tanggalRapat)}</span></div>
<div class="data-row"><span>Waktu</span><span>:</span><span>${form.waktu}</span></div>
<div class="data-row" style="margin-bottom:14px"><span>Tempat</span><span>:</span><span>${form.tempat}</span></div>
      ${form.agenda ? `<div class="data-row" style="margin-bottom:14px"><span>Agenda Rapat</span><span>:</span><span style="white-space:pre-wrap">${form.agenda}</span></div>` : ''}
<div class="body">Mengingat pentingnya acara ini, kami mohon kehadiran Bapak/Ibu tepat pada waktunya.</div>
<div class="body">Demikian undangan ini kami sampaikan, atas perhatian dan kehadiran Bapak/Ibu kami ucapkan terima kasih.</div>
<div class="body">Wassalamu'alaikum Wr. Wb.</div>
${buildTtdHtml({ kota: form.kota, tanggal: form.tanggal, namaKepala, nipKepala, school, qrData: `Surat Undangan Rapat | No: ${form.nomor} | Perihal: ${form.perihal} | Kepada: ${form.kepada} | Rapat: ${form.hari} ${formatTanggal(form.tanggalRapat)} ${form.waktu} | Tempat: ${form.tempat} | Sekolah: ${school.nama_sekolah || ''} | Tanggal: ${formatTanggal(form.tanggal)}` })}
</body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><Printer className="w-5 h-5 text-indigo-600" />Surat Undangan Rapat</DialogTitle></DialogHeader>
        <div className="space-y-3 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs text-gray-600 mb-1 block">Nomor Surat</Label><Input value={form.nomor} onChange={e => set('nomor', e.target.value)} /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Tanggal Surat</Label><Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Kota</Label><Input value={form.kota} onChange={e => set('kota', e.target.value)} /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Kepada Yth.</Label><Input value={form.kepada} onChange={e => set('kepada', e.target.value)} placeholder="Bapak/Ibu Guru..." /></div>
          </div>
          <div><Label className="text-xs text-gray-600 mb-1 block">Perihal</Label><Input value={form.perihal} onChange={e => set('perihal', e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs text-gray-600 mb-1 block">Hari</Label><Input value={form.hari} onChange={e => set('hari', e.target.value)} placeholder="Senin" /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Tanggal Rapat</Label><Input type="date" value={form.tanggalRapat} onChange={e => set('tanggalRapat', e.target.value)} /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Waktu</Label><Input value={form.waktu} onChange={e => set('waktu', e.target.value)} placeholder="08.00 WIB - selesai" /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Tempat</Label><Input value={form.tempat} onChange={e => set('tempat', e.target.value)} placeholder="Ruang Guru" /></div>
          </div>
          <div><Label className="text-xs text-gray-600 mb-1 block">Agenda Rapat (opsional)</Label><Textarea rows={4} value={form.agenda} onChange={e => set('agenda', e.target.value)} placeholder="1. Pembukaan&#10;2. Pembahasan..." /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handlePrint} className="bg-indigo-600 hover:bg-indigo-700"><Printer className="w-4 h-4 mr-2" />Cetak Surat</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}