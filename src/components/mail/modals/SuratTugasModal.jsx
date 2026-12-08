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

export default function SuratTugasModal({ open, onClose, schoolProfile, teachers }) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [form, setForm] = useState({
    nomor: '',
    tanggal: format(new Date(), 'yyyy-MM-dd'),
    kota: '',
    tujuan: '',
    tanggalMulai: '',
    tanggalSelesai: '',
    agenda: '',
  });

  useEffect(() => {
    if (open) {
      setForm(f => ({ ...f, kota: schoolProfile?.kabupaten || '', tanggal: format(new Date(), 'yyyy-MM-dd') }));
      setSelectedId('');
      setSearch('');
    }
  }, [open, schoolProfile]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const namaKepala = schoolProfile?.kepala_sekolah || teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nama || '';
  const nipKepala = teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nip || '';

  const filtered = teachers
    .filter(t => t.nama?.toLowerCase().includes(search.toLowerCase()) || (t.nip || '').includes(search))
    .sort((a, b) => a.nama?.localeCompare(b.nama));

  const guru = teachers.find(t => t.id === selectedId);

  const handlePrint = () => {
    if (!guru) return;
    const school = schoolProfile || {};
    const tanggalRange = form.tanggalMulai === form.tanggalSelesai || !form.tanggalSelesai
      ? formatTanggal(form.tanggalMulai)
      : `${formatTanggal(form.tanggalMulai)} s.d. ${formatTanggal(form.tanggalSelesai)}`;

    const html = `<!DOCTYPE html><html><head><title>Surat Tugas</title><style>${BASE_CSS}</style></head><body>
${buildKopHtml(school)}
<div class="judul"><h2>SURAT TUGAS</h2></div>
<div class="nomor">Nomor : ${form.nomor}</div>
<div class="body">Yang bertandatangan di bawah ini, Kepala ${school.nama_sekolah || ''} menugaskan kepada:</div>
<div class="data-row"><span>Nama</span><span>:</span><span>${guru.nama}</span></div>
<div class="data-row"><span>NIP</span><span>:</span><span>${guru.nip || '-'}</span></div>
<div class="data-row"><span>NIK</span><span>:</span><span>${guru.nik || '-'}</span></div>
<div class="data-row" style="margin-bottom:14px"><span>Jabatan</span><span>:</span><span>${guru.jabatan || 'Guru'}</span></div>
<div class="body">Untuk melaksanakan tugas dengan rincian sebagai berikut:</div>
<div class="data-row"><span>Tujuan Perjalanan</span><span>:</span><span>${form.tujuan}</span></div>
<div class="data-row" style="margin-bottom:${form.agenda ? '6px' : '14px'}"><span>Tanggal Pelaksanaan</span><span>:</span><span>${tanggalRange}</span></div>
${form.agenda ? `<div class="data-row" style="margin-bottom:14px"><span>Agenda Kegiatan</span><span>:</span><span><div style="white-space:pre-wrap;">${form.agenda}</div></span></div>` : ''}
<div class="body">Demikian surat tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab dan melaporkan hasilnya kepada pimpinan.</div>
<div class="body">Atas perhatian dan pelaksanaannya, kami ucapkan terima kasih.</div>
${buildTtdHtml({ kota: form.kota, tanggal: form.tanggal, namaKepala, nipKepala, school, qrData: `Surat Tugas | No: ${form.nomor} | Nama: ${guru.nama} | NIP: ${guru.nip || '-'} | Jabatan: ${guru.jabatan || 'Guru'} | Tujuan: ${form.tujuan} | Tanggal: ${tanggalRange} | Sekolah: ${school.nama_sekolah || ''} | Dibuat: ${formatTanggal(form.tanggal)}` })}
</body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-indigo-600" />
            Surat Tugas Guru / Staf
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-2">
          {/* Pilih Guru */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-gray-700">Pilih Guru / Staf</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input className="pl-9" placeholder="Cari nama atau NIP..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="max-h-72 overflow-y-auto border rounded-lg divide-y">
              {filtered.length === 0
                ? <div className="p-4 text-center text-gray-400 text-sm">Tidak ada data guru</div>
                : filtered.map(t => {
                  const sel = t.id === selectedId;
                  return (
                    <button key={t.id} onClick={() => setSelectedId(t.id)} className={`w-full text-left px-4 py-2.5 flex items-center gap-3 transition-colors ${sel ? 'bg-indigo-50 border-l-4 border-l-indigo-600' : 'hover:bg-gray-50'}`}>
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${sel ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-600'}`}>{t.nama?.charAt(0)}</div>
                      <div>
                        <p className="font-medium text-sm">{t.nama}</p>
                        <p className="text-xs text-gray-500">{t.jabatan || 'Guru'} {t.nip ? `· NIP: ${t.nip}` : ''}</p>
                      </div>
                    </button>
                  );
                })
              }
            </div>
          </div>

          {/* Detail Surat */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-gray-700">Detail Surat Tugas</h3>

            {guru
              ? <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 text-sm">
                  <p className="font-semibold text-indigo-800">{guru.nama}</p>
                  <p className="text-indigo-600">{guru.jabatan || 'Guru'}{guru.nip ? ` · NIP: ${guru.nip}` : ''}</p>
                </div>
              : <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-4 text-center text-sm text-gray-400">Belum ada guru/staf dipilih</div>
            }

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs text-gray-600 mb-1 block">Nomor Surat</Label>
                <Input value={form.nomor} onChange={e => set('nomor', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-gray-600 mb-1 block">Tanggal Surat</Label>
                <Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-gray-600 mb-1 block">Kota</Label>
                <Input value={form.kota} onChange={e => set('kota', e.target.value)} />
              </div>
            </div>

            <div>
              <Label className="text-xs text-gray-600 mb-1 block">Tujuan Perjalanan Dinas</Label>
              <Input value={form.tujuan} onChange={e => set('tujuan', e.target.value)} placeholder="mis. Dinas Pendidikan Kab. ..., LPMP, Universitas..." />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs text-gray-600 mb-1 block">Tanggal Mulai</Label>
                <Input type="date" value={form.tanggalMulai} onChange={e => set('tanggalMulai', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs text-gray-600 mb-1 block">Tanggal Selesai</Label>
                <Input type="date" value={form.tanggalSelesai} onChange={e => set('tanggalSelesai', e.target.value)} />
              </div>
            </div>

            <div>
              <Label className="text-xs text-gray-600 mb-1 block">Agenda Kegiatan (opsional)</Label>
              <Textarea rows={4} value={form.agenda} onChange={e => set('agenda', e.target.value)} placeholder={"1. Menghadiri rapat koordinasi\n2. Menyampaikan laporan kegiatan\n3. ..."} />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handlePrint} disabled={!guru} className="bg-indigo-600 hover:bg-indigo-700">
            <Printer className="w-4 h-4 mr-2" />
            {guru ? `Cetak untuk ${guru.nama}` : 'Pilih guru/staf dulu'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}