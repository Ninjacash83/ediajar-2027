import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Printer } from 'lucide-react';
import { format } from 'date-fns';
import { buildKopHtml, BASE_CSS, formatTanggal, printHtml, buildTtdHtml } from './printUtils';

export default function SuratEdaranModal({ open, onClose, schoolProfile, teachers }) {
  const [form, setForm] = useState({ nomor: '', tanggal: format(new Date(), 'yyyy-MM-dd'), kota: '', kepada: 'Seluruh Warga Sekolah', perihal: '', isi: '' });

  useEffect(() => {
    if (open) setForm(f => ({ ...f, kota: schoolProfile?.kabupaten || '', tanggal: format(new Date(), 'yyyy-MM-dd') }));
  }, [open, schoolProfile]);

  const namaKepala = schoolProfile?.kepala_sekolah || teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nama || '';
  const nipKepala = teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nip || '';
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handlePrint = () => {
    const school = schoolProfile || {};
    const html = `<!DOCTYPE html><html><head><title>Surat Edaran</title><style>${BASE_CSS}</style></head><body>
${buildKopHtml(school)}
<div class="judul"><h2>SURAT EDARAN</h2></div>
<div class="nomor">Nomor : ${form.nomor}</div>
<div class="data-row" style="margin-bottom:14px"><span>Kepada Yth.</span><span>:</span><span>${form.kepada}</span></div>
<div class="data-row" style="margin-bottom:14px"><span>Perihal</span><span>:</span><span>${form.perihal}</span></div>
<div class="body">Assalamu'alaikum Wr. Wb.</div>
<div class="body">Dengan hormat, bersama surat edaran ini kami sampaikan kepada seluruh pihak yang bersangkutan sebagai berikut:</div>
<div class="body" style="white-space:pre-wrap;padding-left:20px">${form.isi}</div>
<div class="body">Demikian surat edaran ini kami sampaikan. Atas perhatian dan kerjasamanya, kami ucapkan terima kasih.</div>
<div class="body">Wassalamu'alaikum Wr. Wb.</div>
${buildTtdHtml({ kota: form.kota, tanggal: form.tanggal, namaKepala, nipKepala, school, qrData: `Surat Edaran | No: ${form.nomor} | Perihal: ${form.perihal} | Kepada: ${form.kepada} | Sekolah: ${school.nama_sekolah || ''} | Tanggal: ${formatTanggal(form.tanggal)}` })}
</body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><Printer className="w-5 h-5 text-purple-600" />Surat Edaran</DialogTitle></DialogHeader>
        <div className="space-y-3 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs text-gray-600 mb-1 block">Nomor Surat</Label><Input value={form.nomor} onChange={e => set('nomor', e.target.value)} /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Tanggal</Label><Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Kota</Label><Input value={form.kota} onChange={e => set('kota', e.target.value)} /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Kepada Yth.</Label><Input value={form.kepada} onChange={e => set('kepada', e.target.value)} /></div>
          </div>
          <div><Label className="text-xs text-gray-600 mb-1 block">Perihal</Label><Input value={form.perihal} onChange={e => set('perihal', e.target.value)} placeholder="Perihal surat edaran..." /></div>
          <div><Label className="text-xs text-gray-600 mb-1 block">Isi Surat Edaran</Label><Textarea rows={8} value={form.isi} onChange={e => set('isi', e.target.value)} placeholder="Tulis isi surat edaran di sini..." /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handlePrint} className="bg-purple-600 hover:bg-purple-700"><Printer className="w-4 h-4 mr-2" />Cetak Surat</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}