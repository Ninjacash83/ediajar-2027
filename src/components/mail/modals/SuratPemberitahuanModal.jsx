import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Printer } from 'lucide-react';
import { format } from 'date-fns';
import { buildKopHtml, BASE_CSS, formatTanggal, printHtml, buildTtdHtml } from './printUtils';

export default function SuratPemberitahuanModal({ open, onClose, schoolProfile, teachers }) {
  const [form, setForm] = useState({ nomor: '', tanggal: format(new Date(), 'yyyy-MM-dd'), kota: '', kepada: 'Seluruh Orang Tua / Wali Siswa', perihal: '', isi: '' });

  useEffect(() => {
    if (open) setForm(f => ({ ...f, kota: schoolProfile?.kabupaten || '', tanggal: format(new Date(), 'yyyy-MM-dd') }));
  }, [open, schoolProfile]);

  const namaKepala = schoolProfile?.kepala_sekolah || teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nama || '';
  const nipKepala = teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nip || '';
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handlePrint = () => {
    const school = schoolProfile || {};
    const html = `<!DOCTYPE html><html><head><title>Surat Pemberitahuan</title><style>${BASE_CSS}</style></head><body>
${buildKopHtml(school)}
<div class="judul"><h2>SURAT PEMBERITAHUAN</h2></div>
<div class="nomor">Nomor : ${form.nomor}</div>
<div class="data-row"><span>Kepada Yth.</span><span>:</span><span>${form.kepada}</span></div>
<div class="data-row" style="margin-bottom:14px"><span>Perihal</span><span>:</span><span>${form.perihal}</span></div>
<div class="body">Assalamu'alaikum Wr. Wb.</div>
<div class="body">Dengan hormat, bersama surat ini kami sampaikan pemberitahuan kepada seluruh pihak yang bersangkutan:</div>
<div class="body" style="white-space:pre-wrap">${form.isi}</div>
<div class="body">Demikian surat pemberitahuan ini kami sampaikan. Atas perhatian Bapak/Ibu, kami ucapkan terima kasih.</div>
<div class="body">Wassalamu'alaikum Wr. Wb.</div>
${buildTtdHtml({ kota: form.kota, tanggal: form.tanggal, namaKepala, nipKepala, school, qrData: `Surat Pemberitahuan | No: ${form.nomor} | Perihal: ${form.perihal} | Kepada: ${form.kepada} | Sekolah: ${school.nama_sekolah || ''} | Tanggal: ${formatTanggal(form.tanggal)}` })}
</body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><Printer className="w-5 h-5 text-orange-500" />Surat Pemberitahuan</DialogTitle></DialogHeader>
        <div className="space-y-3 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs text-gray-600 mb-1 block">Nomor Surat</Label><Input value={form.nomor} onChange={e => set('nomor', e.target.value)} /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Tanggal</Label><Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Kota</Label><Input value={form.kota} onChange={e => set('kota', e.target.value)} /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Kepada Yth.</Label><Input value={form.kepada} onChange={e => set('kepada', e.target.value)} /></div>
          </div>
          <div><Label className="text-xs text-gray-600 mb-1 block">Perihal</Label><Input value={form.perihal} onChange={e => set('perihal', e.target.value)} placeholder="mis. Libur Idul Fitri, Kegiatan MPLS..." /></div>
          <div><Label className="text-xs text-gray-600 mb-1 block">Isi Surat</Label><Textarea rows={8} value={form.isi} onChange={e => set('isi', e.target.value)} placeholder="Tulis isi pemberitahuan di sini..." /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handlePrint} className="bg-orange-500 hover:bg-orange-600"><Printer className="w-4 h-4 mr-2" />Cetak Surat</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}