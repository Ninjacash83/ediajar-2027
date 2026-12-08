import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Printer, Search } from 'lucide-react';
import { format } from 'date-fns';
import { buildKopHtml, BASE_CSS, formatTanggal, printHtml, buildTtdHtml } from './printUtils';

export default function SuratPeringatanModal({ open, onClose, schoolProfile, teachers, students, classes }) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [form, setForm] = useState({ nomor: '', tanggal: format(new Date(), 'yyyy-MM-dd'), kota: '', nomorSP: '1', uraianPelanggaran: '', sanksiBila: '' });

  useEffect(() => {
    if (open) { setForm(f => ({ ...f, kota: schoolProfile?.kabupaten || '', tanggal: format(new Date(), 'yyyy-MM-dd') })); setSelectedId(''); setSearch(''); }
  }, [open, schoolProfile]);

  const namaKepala = schoolProfile?.kepala_sekolah || teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nama || '';
  const nipKepala = teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nip || '';
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const getClass = (id) => classes.find(c => c.id === id);
  const filtered = students.filter(s => s.nama.toLowerCase().includes(search.toLowerCase()) || (s.nis || '').includes(search)).sort((a, b) => a.nama.localeCompare(b.nama));
  const stu = students.find(s => s.id === selectedId);
  const kls = stu ? getClass(stu.kelas_id) : null;
  const spText = { '1': 'PERTAMA (SP-1)', '2': 'KEDUA (SP-2)', '3': 'KETIGA (SP-3)' };

  const handlePrint = () => {
    if (!stu) return;
    const school = schoolProfile || {};
    const html = `<!DOCTYPE html><html><head><title>Surat Peringatan</title><style>${BASE_CSS}.border-box{border:2px solid #000;padding:12px;margin:14px 0;}</style></head><body>
${buildKopHtml(school)}
<div class="judul"><h2>SURAT PERINGATAN ${spText[form.nomorSP] || form.nomorSP}</h2></div>
<div class="nomor">Nomor : ${form.nomor}</div>
<div class="body">Yang bertandatangan di bawah ini, Kepala ${school.nama_sekolah || ''} memberikan peringatan kepada siswa:</div>
<div class="data-row"><span>Nama Siswa</span><span>:</span><span>${stu.nama}</span></div>
<div class="data-row"><span>NIS</span><span>:</span><span>${stu.nis || ''}</span></div>
<div class="data-row"><span>Kelas</span><span>:</span><span>${kls?.nama_kelas || ''}</span></div>
<div class="data-row" style="margin-bottom:14px"><span>Orang Tua / Wali</span><span>:</span><span></span></div>
<div class="body">Karena yang bersangkutan telah melakukan pelanggaran sebagai berikut:</div>
<div class="border-box" style="white-space:pre-wrap">${form.uraianPelanggaran}</div>
<div class="body">Maka dengan ini kami memberikan <strong>SURAT PERINGATAN ${spText[form.nomorSP] || form.nomorSP}</strong> kepada yang bersangkutan.</div>
${form.sanksiBila ? `<div class="body"><strong>Apabila pelanggaran ini terulang kembali</strong>, maka ${form.sanksiBila}.</div>` : ''}
<div class="body">Kami berharap agar siswa yang bersangkutan beserta Orang Tua / Wali dapat memperhatikan dengan sungguh-sungguh surat peringatan ini.</div>
<div class="body">Demikian surat peringatan ini kami buat untuk dipergunakan sebagaimana mestinya.</div>
<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:30px">
  <div style="display:flex;flex-direction:column;align-items:center;gap:4px">
    <div style="font-size:9pt;color:#555;text-align:center;max-width:90px;line-height:1.3;margin-bottom:4px">Scan untuk verifikasi keaslian surat</div>
    <canvas id="qr-sp-${Math.random().toString(36).substr(2,6)}" width="90" height="90" data-qr="${`Surat Peringatan ${spText[form.nomorSP]} | No: ${form.nomor} | Siswa: ${stu.nama} | NIS: ${stu.nis || '-'} | Kelas: ${kls?.nama_kelas || '-'} | Sekolah: ${school.nama_sekolah || ''} | Tanggal: ${formatTanggal(form.tanggal)}`}"></canvas>
  </div>
  <div style="text-align:center">
    <div>Mengetahui,</div>
    <div>Orang Tua / Wali</div>
    <div style="height:70px"></div>
    <div>________________</div>
  </div>
  <div style="text-align:center">
    <div>${form.kota}, ${formatTanggal(form.tanggal)}</div>
    <div>${school.jenis_sekolah === 'Madrasah' ? 'Kepala Madrasah' : school.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah'}</div>
    <div style="height:70px"></div>
    <div style="font-weight:bold;text-decoration:underline">${namaKepala}</div>
    ${nipKepala ? `<div>NIP. ${nipKepala}</div>` : ''}
  </div>
</div>
<script>
(function() {
  var canvases = document.querySelectorAll('canvas[data-qr]');
  canvases.forEach(function(canvas) {
    var text = canvas.getAttribute('data-qr');
    var img = new Image();
    img.onload = function() { canvas.getContext('2d').drawImage(img, 0, 0, 90, 90); };
    img.src = 'https://api.qrserver.com/v1/create-qr-code/?size=90x90&data=' + encodeURIComponent(text);
  });
})();
<\/script>
</body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><Printer className="w-5 h-5 text-red-600" />Surat Peringatan Siswa/Orang Tua</DialogTitle></DialogHeader>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-2">
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-gray-700">Pilih Siswa</h3>
            <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><Input className="pl-9" placeholder="Cari siswa..." value={search} onChange={e => setSearch(e.target.value)} /></div>
            <div className="max-h-72 overflow-y-auto border rounded-lg divide-y">
              {filtered.map(s => { const c = getClass(s.kelas_id); const sel = s.id === selectedId; return (<button key={s.id} onClick={() => setSelectedId(s.id)} className={`w-full text-left px-4 py-2.5 flex items-center gap-3 ${sel ? 'bg-red-50 border-l-4 border-l-red-600' : 'hover:bg-gray-50'}`}><div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${sel ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-600'}`}>{s.nama.charAt(0)}</div><div><p className="font-medium text-sm">{s.nama}</p><p className="text-xs text-gray-500">{c?.nama_kelas}</p></div></button>); })}
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-gray-700">Detail Surat</h3>
            {stu ? <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm"><p className="font-semibold text-red-800">{stu.nama}</p><p className="text-red-600">Kelas: {kls?.nama_kelas}</p></div> : <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-4 text-center text-sm text-gray-400">Belum ada siswa dipilih</div>}
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs text-gray-600 mb-1 block">Nomor Surat</Label><Input value={form.nomor} onChange={e => set('nomor', e.target.value)} /></div>
              <div><Label className="text-xs text-gray-600 mb-1 block">Tanggal</Label><Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} /></div>
              <div><Label className="text-xs text-gray-600 mb-1 block">Kota</Label><Input value={form.kota} onChange={e => set('kota', e.target.value)} /></div>
              <div><Label className="text-xs text-gray-600 mb-1 block">Nomor SP</Label>
                <Select value={form.nomorSP} onValueChange={v => set('nomorSP', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="1">SP-1 (Pertama)</SelectItem><SelectItem value="2">SP-2 (Kedua)</SelectItem><SelectItem value="3">SP-3 (Ketiga)</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Uraian Pelanggaran</Label><Textarea rows={4} value={form.uraianPelanggaran} onChange={e => set('uraianPelanggaran', e.target.value)} placeholder="Uraikan pelanggaran yang dilakukan siswa..." /></div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Sanksi bila terulang (opsional)</Label><Input value={form.sanksiBila} onChange={e => set('sanksiBila', e.target.value)} placeholder="akan dilakukan tindakan skorsing/dikeluarkan..." /></div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handlePrint} disabled={!stu} className="bg-red-600 hover:bg-red-700"><Printer className="w-4 h-4 mr-2" />{stu ? `Cetak untuk ${stu.nama}` : 'Pilih siswa dulu'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}