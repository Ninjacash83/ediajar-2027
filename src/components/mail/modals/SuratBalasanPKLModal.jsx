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

export default function SuratBalasanPKLModal({ open, onClose, schoolProfile }) {
  const [form, setForm] = useState({ nomor: '', tanggal: format(new Date(), 'yyyy-MM-dd'), kota: '', nomorRef: '', asalInstansi: '', namaKegiatan: 'Praktik Kerja Lapangan (PKL)', tanggalMulai: format(new Date(), 'yyyy-MM-dd'), tanggalSelesai: format(new Date(), 'yyyy-MM-dd'), status: 'diterima', keterangan: '' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handlePrint = () => {
    const school = schoolProfile || {};
    const namaSekolah = school.nama_sekolah || '';
    const kepalaSekolah = school.kepala_sekolah || '';
    const nipKepala = school.nip_kepala || '';
    const html = `<!DOCTYPE html><html><head><title>Balasan PKL</title><style>${BASE_CSS}</style></head><body>
    ${buildKopHtml(school)}
    <div class="judul"><h2>SURAT BALASAN PERMOHONAN ${form.namaKegiatan.toUpperCase()}</h2></div>
    <div class="nomor">Nomor : ${form.nomor}</div>
    <div class="body">Kepada Yth.<br>Kepala / Pimpinan<br>${form.asalInstansi}<br>di tempat</div>
    <div class="body" style="margin-top:14px;">Menanggapi surat permohonan ${form.namaKegiatan} dari ${form.asalInstansi} Nomor <strong>${form.nomorRef}</strong>, dengan ini kami menyatakan :</div>
    <div class="body" style="text-align:center;font-size:14pt;font-weight:bold;margin:18px 0;">${form.status === 'diterima' ? '✅ MENERIMA / MENYETUJUI' : '❌ MENOLAK'}</div>
    <div class="body">permohonan ${form.namaKegiatan} dengan ketentuan :</div>
    <div class="data-row"><span>Tanggal Pelaksanaan</span><span>:</span><span>${formatTanggal(form.tanggalMulai)} s.d. ${formatTanggal(form.tanggalSelesai)}</span></div>
    <div class="data-row"><span>Tempat</span><span>:</span><span>${namaSekolah}</span></div>
    ${form.keterangan ? `<div class="body" style="margin-top:10px;">${form.keterangan}</div>` : ''}
    <div class="body">Demikian surat balasan ini kami sampaikan. Atas perhatiannya kami ucapkan terima kasih.</div>
    ${buildTtdHtml({ kota: form.kota || school.kabupaten || '', tanggal: form.tanggal, namaKepala: kepalaSekolah, nipKepala, school, qrData: `Balasan PKL | No: ${form.nomor} | Instansi: ${form.asalInstansi} | Status: ${form.status} | Sekolah: ${namaSekolah} | Tanggal: ${formatTanggal(form.tanggal)}` })}
    <script>window.onload=function(){window.print();}<\/script>
    </body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>🤝 Surat Balasan PKL/Magang</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">Nomor Surat</Label><Input value={form.nomor} onChange={e => set('nomor', e.target.value)} placeholder="422/xxx/..." /></div>
            <div><Label className="text-xs">Tanggal</Label><Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} /></div>
          </div>
          <div><Label className="text-xs">Asal Instansi/Sekolah</Label><Input value={form.asalInstansi} onChange={e => set('asalInstansi', e.target.value)} placeholder="Nama instansi pemohon..." /></div>
          <div><Label className="text-xs">Nomor Surat Referensi</Label><Input value={form.nomorRef} onChange={e => set('nomorRef', e.target.value)} placeholder="Nomor surat permohonan..." /></div>
          <div><Label className="text-xs">Nama Kegiatan</Label><Input value={form.namaKegiatan} onChange={e => set('namaKegiatan', e.target.value)} /></div>
          <div>
            <Label className="text-xs">Status</Label>
            <Select value={form.status} onValueChange={v => set('status', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="diterima">Diterima / Disetujui</SelectItem>
                <SelectItem value="ditolak">Ditolak</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">Tanggal Mulai</Label><Input type="date" value={form.tanggalMulai} onChange={e => set('tanggalMulai', e.target.value)} /></div>
            <div><Label className="text-xs">Tanggal Selesai</Label><Input type="date" value={form.tanggalSelesai} onChange={e => set('tanggalSelesai', e.target.value)} /></div>
          </div>
          <div><Label className="text-xs">Keterangan</Label><Textarea value={form.keterangan} onChange={e => set('keterangan', e.target.value)} rows={2} /></div>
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