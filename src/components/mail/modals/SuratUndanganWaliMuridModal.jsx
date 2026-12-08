import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Printer } from 'lucide-react';
import { format } from 'date-fns';
import { buildKopHtml, BASE_CSS, formatTanggal, printHtml, buildTtdHtml } from './printUtils';

export default function SuratUndanganWaliMuridModal({ open, onClose, schoolProfile, teachers, classes }) {
  const [jenis, setJenis] = useState('pertemuan');
  const [form, setForm] = useState({
    nomor: '',
    tanggal: format(new Date(), 'yyyy-MM-dd'),
    kota: '',
    kelas: '',
    hari: '',
    tanggalAcara: '',
    waktu: '',
    tempat: '',
    agenda: '',
    catatan: '',
  });

  useEffect(() => {
    if (open) {
      setForm(f => ({ ...f, kota: schoolProfile?.kabupaten || '', tanggal: format(new Date(), 'yyyy-MM-dd') }));
    }
  }, [open, schoolProfile]);

  const namaKepala = schoolProfile?.kepala_sekolah || teachers?.find(t => t.jabatan === 'Kepala Sekolah')?.nama || '';
  const nipKepala = teachers?.find(t => t.jabatan === 'Kepala Sekolah')?.nip || '';
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const isRaport = jenis === 'raport';

  const judulSurat = isRaport ? 'SURAT UNDANGAN PENGAMBILAN RAPOR' : 'SURAT UNDANGAN PERTEMUAN WALI MURID';
  const perihal = isRaport ? 'Undangan Pengambilan Rapor' : 'Undangan Pertemuan Wali Murid';

  const handlePrint = () => {
    const school = schoolProfile || {};
    const kelasText = form.kelas ? `Kelas ${form.kelas}` : 'Seluruh Kelas';
    const html = `<!DOCTYPE html><html><head><title>${judulSurat}</title><style>${BASE_CSS}</style></head><body>
${buildKopHtml(school)}
<div class="judul"><h2>${judulSurat}</h2></div>
<div class="nomor">Nomor : ${form.nomor}</div>
<div class="data-row"><span>Kepada Yth.</span><span>:</span><span>Orang Tua / Wali Murid ${kelasText}</span></div>
<div class="data-row" style="margin-bottom:14px"><span>Perihal</span><span>:</span><span>${perihal}</span></div>
<div class="body">Assalamu'alaikum Wr. Wb.</div>
<div class="body">Dengan hormat, dalam rangka ${isRaport ? 'pengambilan rapor semester' : 'pertemuan orang tua / wali murid'}, kami mengundang Bapak/Ibu untuk hadir pada acara yang akan dilaksanakan pada:</div>
<div class="data-row"><span>Hari/Tanggal</span><span>:</span><span>${form.hari}, ${formatTanggal(form.tanggalAcara)}</span></div>
<div class="data-row"><span>Waktu</span><span>:</span><span>${form.waktu}</span></div>
<div class="data-row"><span>Tempat</span><span>:</span><span>${form.tempat}</span></div>
${!isRaport && form.agenda ? `<div class="data-row" style="margin-bottom:14px"><span>Agenda</span><span>:</span><span>${form.agenda.replace(/\n/g, '<br/>')}</span></div>` : '<div style="margin-bottom:14px"></div>'}
<div class="body">Mengingat pentingnya acara ini, kami mohon kehadiran Bapak/Ibu tepat pada waktunya.</div>
<div class="body">Demikian undangan ini kami sampaikan. Atas perhatian dan kehadiran Bapak/Ibu, kami ucapkan terima kasih.</div>
<div class="body">Wassalamu'alaikum Wr. Wb.</div>
${form.catatan ? `<div class="body" style="margin-top:12px"><strong>Catatan:</strong> ${form.catatan}</div>` : ''}
${buildTtdHtml({ kota: form.kota, tanggal: form.tanggal, namaKepala, nipKepala, school, qrData: `${judulSurat} | No: ${form.nomor} | Kepada: Wali Murid ${kelasText} | Tanggal Acara: ${form.hari} ${formatTanggal(form.tanggalAcara)} | Waktu: ${form.waktu} | Tempat: ${form.tempat} | Sekolah: ${school.nama_sekolah || ''} | Tanggal: ${formatTanggal(form.tanggal)}` })}
</body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-green-600" />
            Surat Undangan Wali Murid
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 py-2">
          {/* Jenis Undangan */}
          <div>
            <Label className="text-xs text-gray-600 mb-1 block">Jenis Undangan</Label>
            <Select value={jenis} onValueChange={setJenis}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pertemuan">Pertemuan Khusus Wali Murid</SelectItem>
                <SelectItem value="raport">Pengambilan Rapor</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs text-gray-600 mb-1 block">Nomor Surat</Label><Input value={form.nomor} onChange={e => set('nomor', e.target.value)} /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Tanggal Surat</Label><Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Kota</Label><Input value={form.kota} onChange={e => set('kota', e.target.value)} /></div>
            <div>
              <Label className="text-xs text-gray-600 mb-1 block">Kelas (opsional)</Label>
              <Select value={form.kelas} onValueChange={v => set('kelas', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Semua Kelas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Semua Kelas</SelectItem>
                  {(classes || []).map(c => (
                    <SelectItem key={c.id} value={c.nama_kelas}>{c.nama_kelas}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs text-gray-600 mb-1 block">Hari</Label><Input value={form.hari} onChange={e => set('hari', e.target.value)} placeholder="Sabtu" /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Tanggal Acara</Label><Input type="date" value={form.tanggalAcara} onChange={e => set('tanggalAcara', e.target.value)} /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Waktu</Label><Input value={form.waktu} onChange={e => set('waktu', e.target.value)} placeholder="08.00 WIB - selesai" /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Tempat</Label><Input value={form.tempat} onChange={e => set('tempat', e.target.value)} placeholder="Aula Sekolah" /></div>
          </div>

          {!isRaport && (
            <div><Label className="text-xs text-gray-600 mb-1 block">Agenda Pertemuan</Label><Textarea rows={4} value={form.agenda} onChange={e => set('agenda', e.target.value)} placeholder="1. Pembukaan&#10;2. Pembahasan..." /></div>
          )}

          <div><Label className="text-xs text-gray-600 mb-1 block">Catatan Tambahan (opsional)</Label><Input value={form.catatan} onChange={e => set('catatan', e.target.value)} placeholder="mis. Harap membawa rapor semester lalu..." /></div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handlePrint} className="bg-green-600 hover:bg-green-700">
            <Printer className="w-4 h-4 mr-2" />Cetak Surat
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}