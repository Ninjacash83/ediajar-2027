import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Printer } from 'lucide-react';
import { format } from 'date-fns';
import { buildKopHtml, BASE_CSS, formatTanggal, printHtml, buildTtdHtml } from './printUtils';

export default function SuratBalasanKunjunganModal({ open, onClose, schoolProfile, teachers }) {
  const [form, setForm] = useState({ nomor: '', nomorSuratAsal: '', tanggal: format(new Date(), 'yyyy-MM-dd'), kota: '', namaInstansi: '', namaPIC: '', nomorTelepon: '', tujuanKunjungan: '', tanggalKunjungan: '', waktuMulai: '', waktuSelesai: '' });

  useEffect(() => {
    if (open) setForm(f => ({ ...f, kota: schoolProfile?.kabupaten || '', tanggal: format(new Date(), 'yyyy-MM-dd') }));
  }, [open, schoolProfile]);

  const namaKepala = schoolProfile?.kepala_sekolah || teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nama || '';
  const nipKepala = teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nip || '';
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handlePrint = () => {
    const school = schoolProfile || {};
    const html = `<!DOCTYPE html><html><head><title>Surat Balasan Kunjungan</title><style>${BASE_CSS}</style></head><body>
${buildKopHtml(school)}
<div class="judul"><h2>SURAT BALASAN KUNJUNGAN / PENELITIAN</h2></div>
<div class="nomor">Nomor : ${form.nomor}</div>
<div class="data-row"><span>Kepada Yth.</span><span>:</span><span>${form.namaPIC || form.namaInstansi}</span></div>
<div class="data-row"><span>di-</span><span>:</span><span>${form.namaInstansi}</span></div>
${form.nomorSuratAsal ? `<div class="data-row" style="margin-bottom:14px"><span>Membalas surat</span><span>:</span><span>Nomor ${form.nomorSuratAsal}</span></div>` : ''}
<div class="body">Assalamu'alaikum Wr. Wb.</div>
<div class="body">Sehubungan dengan surat permohonan kunjungan / penelitian dari <strong>${form.namaInstansi}</strong>, dengan hormat kami menyampaikan bahwa:</div>
<div class="body">Pihak ${school.nama_sekolah || ''} menyambut baik dan <strong>mengizinkan</strong> pihak ${form.namaInstansi} untuk melakukan kunjungan / penelitian dengan ketentuan:</div>
<div class="data-row"><span>Tujuan Kunjungan</span><span>:</span><span>${form.tujuanKunjungan}</span></div>
<div class="data-row"><span>Tanggal</span><span>:</span><span>${formatTanggal(form.tanggalKunjungan)}</span></div>
<div class="data-row" style="margin-bottom:14px"><span>Waktu</span><span>:</span><span>${form.waktuMulai} – ${form.waktuSelesai} WIB</span></div>
<div class="body">Kami berharap agar kegiatan kunjungan / penelitian ini dapat berjalan dengan lancar dan memberikan manfaat bagi semua pihak.</div>
<div class="body">Demikian surat balasan ini kami sampaikan. Atas perhatian Bapak/Ibu, kami ucapkan terima kasih.</div>
<div class="body">Wassalamu'alaikum Wr. Wb.</div>
${buildTtdHtml({ kota: form.kota, tanggal: form.tanggal, namaKepala, nipKepala, school, qrData: `Surat Balasan Kunjungan | No: ${form.nomor} | Instansi: ${form.namaInstansi} | Tujuan: ${form.tujuanKunjungan} | Tanggal Kunjungan: ${formatTanggal(form.tanggalKunjungan)} | Sekolah: ${school.nama_sekolah || ''} | Tanggal: ${formatTanggal(form.tanggal)}` })}
</body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><Printer className="w-5 h-5 text-cyan-600" />Surat Balasan Kunjungan/Penelitian</DialogTitle></DialogHeader>
        <div className="space-y-3 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs text-gray-600 mb-1 block">Nomor Surat Balasan</Label><Input value={form.nomor} onChange={e => set('nomor', e.target.value)} /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Tanggal Surat</Label><Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Kota</Label><Input value={form.kota} onChange={e => set('kota', e.target.value)} /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">No. Surat Permohonan Asal</Label><Input value={form.nomorSuratAsal} onChange={e => set('nomorSuratAsal', e.target.value)} placeholder="(opsional)" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs text-gray-600 mb-1 block">Nama Instansi/Lembaga</Label><Input value={form.namaInstansi} onChange={e => set('namaInstansi', e.target.value)} placeholder="Universitas / Sekolah / Lembaga" /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Nama PIC / Ketua Tim</Label><Input value={form.namaPIC} onChange={e => set('namaPIC', e.target.value)} placeholder="Nama penanggung jawab kunjungan" /></div>
          </div>
          <div><Label className="text-xs text-gray-600 mb-1 block">Tujuan Kunjungan/Penelitian</Label><Textarea rows={3} value={form.tujuanKunjungan} onChange={e => set('tujuanKunjungan', e.target.value)} placeholder="Mendeskripsikan tujuan kunjungan..." /></div>
          <div className="grid grid-cols-3 gap-3">
            <div><Label className="text-xs text-gray-600 mb-1 block">Tanggal Kunjungan</Label><Input type="date" value={form.tanggalKunjungan} onChange={e => set('tanggalKunjungan', e.target.value)} /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Waktu Mulai</Label><Input value={form.waktuMulai} onChange={e => set('waktuMulai', e.target.value)} placeholder="08.00" /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Waktu Selesai</Label><Input value={form.waktuSelesai} onChange={e => set('waktuSelesai', e.target.value)} placeholder="12.00" /></div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handlePrint} className="bg-cyan-600 hover:bg-cyan-700"><Printer className="w-4 h-4 mr-2" />Cetak Surat</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}