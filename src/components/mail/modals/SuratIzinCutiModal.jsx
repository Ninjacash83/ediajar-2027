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

const JENIS_CUTI = [
  { value: 'Cuti Tahunan', label: 'Cuti Tahunan', dasar: 'PP No. 11 Tahun 2017 Pasal 310 tentang Cuti Tahunan PNS' },
  { value: 'Cuti Sakit', label: 'Cuti Sakit', dasar: 'PP No. 11 Tahun 2017 Pasal 311 tentang Cuti Sakit PNS' },
  { value: 'Cuti Melahirkan', label: 'Cuti Melahirkan', dasar: 'PP No. 11 Tahun 2017 Pasal 313 tentang Cuti Melahirkan PNS' },
  { value: 'Cuti Besar', label: 'Cuti Besar', dasar: 'PP No. 11 Tahun 2017 Pasal 312 tentang Cuti Besar PNS' },
  { value: 'Cuti Karena Alasan Penting', label: 'Cuti Karena Alasan Penting', dasar: 'PP No. 11 Tahun 2017 Pasal 314 tentang Cuti Karena Alasan Penting' },
  { value: 'Cuti Bersama', label: 'Cuti Bersama', dasar: 'Keputusan Bersama Menteri tentang Cuti Bersama' },
  { value: 'Cuti di Luar Tanggungan Negara', label: 'Cuti di Luar Tanggungan Negara', dasar: 'PP No. 11 Tahun 2017 Pasal 315 tentang Cuti di Luar Tanggungan Negara' },
];

export default function SuratIzinCutiModal({ open, onClose, schoolProfile, teachers }) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [form, setForm] = useState({
    nomor: '',
    tanggal: format(new Date(), 'yyyy-MM-dd'),
    kota: '',
    jenisCuti: 'Cuti Tahunan',
    tanggalMulai: '',
    tanggalSelesai: '',
    lamaCuti: '',
    alasan: '',
    penggantiId: '',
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
  const pengganti = teachers.find(t => t.id === form.penggantiId);
  const jenisCutiObj = JENIS_CUTI.find(j => j.value === form.jenisCuti);

  // Hitung lama cuti otomatis jika tanggal terisi
  useEffect(() => {
    if (form.tanggalMulai && form.tanggalSelesai) {
      const start = new Date(form.tanggalMulai);
      const end = new Date(form.tanggalSelesai);
      const diff = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
      if (diff > 0) set('lamaCuti', `${diff} hari`);
    }
  }, [form.tanggalMulai, form.tanggalSelesai]);

  const handlePrint = () => {
    if (!guru) return;
    const school = schoolProfile || {};
    const tanggalRange = form.tanggalMulai === form.tanggalSelesai || !form.tanggalSelesai
      ? formatTanggal(form.tanggalMulai)
      : `${formatTanggal(form.tanggalMulai)} s.d. ${formatTanggal(form.tanggalSelesai)}`;

    const html = `<!DOCTYPE html><html><head><title>Surat Izin Cuti</title><style>${BASE_CSS}
    .data-row { grid-template-columns: 200px 10px 1fr; }
    </style></head><body>
${buildKopHtml(school)}
<div class="judul"><h2>SURAT IZIN ${form.jenisCuti.toUpperCase()}</h2></div>
<div class="nomor">Nomor : ${form.nomor}</div>
<div class="body">Yang bertandatangan di bawah ini:</div>
<div class="data-row"><span>Nama</span><span>:</span><span>${namaKepala}</span></div>
<div class="data-row"><span>NIP</span><span>:</span><span>${nipKepala || '-'}</span></div>
<div class="data-row" style="margin-bottom:14px"><span>Jabatan</span><span>:</span><span>Kepala ${school.nama_sekolah || ''}</span></div>
<div class="body">Dengan ini menyetujui dan memberikan izin ${form.jenisCuti} kepada:</div>
<div class="data-row"><span>Nama</span><span>:</span><span>${guru.nama}</span></div>
<div class="data-row"><span>NIP</span><span>:</span><span>${guru.nip || '-'}</span></div>
<div class="data-row"><span>NIK</span><span>:</span><span>${guru.nik || '-'}</span></div>
<div class="data-row"><span>Jabatan</span><span>:</span><span>${guru.jabatan || 'Guru'}</span></div>
${guru.mata_pelajaran ? `<div class="data-row"><span>Mata Pelajaran</span><span>:</span><span>${guru.mata_pelajaran}</span></div>` : ''}
<div class="data-row"><span>Jenis Cuti</span><span>:</span><span>${form.jenisCuti}</span></div>
<div class="data-row"><span>Lama Cuti</span><span>:</span><span>${form.lamaCuti}</span></div>
<div class="data-row"><span>Mulai Tanggal</span><span>:</span><span>${tanggalRange}</span></div>
${form.alasan ? `<div class="data-row" style="margin-bottom:14px"><span>Alasan</span><span>:</span><span><div style="white-space:pre-wrap;">${form.alasan}</div></span></div>` : '<div style="margin-bottom:14px"></div>'}
${pengganti ? `<div class="data-row"><span>Guru Pengganti</span><span>:</span><span>${pengganti.nama}${pengganti.nip ? ' / NIP: ' + pengganti.nip : ''}</span></div><div style="margin-bottom:14px"></div>` : ''}
<div class="body">Dasar hukum: <em>${jenisCutiObj?.dasar || ''}</em></div>
<div class="body">Demikian surat izin cuti ini diberikan untuk dapat dipergunakan sebagaimana mestinya.</div>
${buildTtdHtml({ kota: form.kota, tanggal: form.tanggal, namaKepala, nipKepala, school, qrData: `Surat Izin Cuti | No: ${form.nomor} | ${form.jenisCuti} | Nama: ${guru.nama} | NIP: ${guru.nip || '-'} | Lama: ${form.lamaCuti} | Tanggal: ${tanggalRange} | Sekolah: ${school.nama_sekolah || ''} | Dibuat: ${formatTanggal(form.tanggal)}` })}
</body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-green-600" />
            Surat Izin Cuti Guru / Staf
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-2">
          {/* Pilih Guru */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-gray-700">Pilih Guru / Staf yang Cuti</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input className="pl-9" placeholder="Cari nama atau NIP..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="max-h-64 overflow-y-auto border rounded-lg divide-y">
              {filtered.length === 0
                ? <div className="p-4 text-center text-gray-400 text-sm">Tidak ada data guru</div>
                : filtered.map(t => {
                  const sel = t.id === selectedId;
                  return (
                    <button key={t.id} onClick={() => setSelectedId(t.id)} className={`w-full text-left px-4 py-2.5 flex items-center gap-3 transition-colors ${sel ? 'bg-green-50 border-l-4 border-l-green-600' : 'hover:bg-gray-50'}`}>
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${sel ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-600'}`}>{t.nama?.charAt(0)}</div>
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
            <h3 className="font-semibold text-sm text-gray-700">Detail Surat Izin Cuti</h3>

            {guru
              ? <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm">
                  <p className="font-semibold text-green-800">{guru.nama}</p>
                  <p className="text-green-600">{guru.jabatan || 'Guru'}{guru.nip ? ` · NIP: ${guru.nip}` : ''}</p>
                </div>
              : <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-4 text-center text-sm text-gray-400">Belum ada guru/staf dipilih</div>
            }

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs text-gray-600 mb-1 block">Nomor Surat</Label>
                <Input value={form.nomor} onChange={e => set('nomor', e.target.value)} placeholder="No. surat..." />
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
              <Label className="text-xs text-gray-600 mb-1 block">Jenis Cuti</Label>
              <Select value={form.jenisCuti} onValueChange={v => set('jenisCuti', v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {JENIS_CUTI.map(j => (
                    <SelectItem key={j.value} value={j.value}>{j.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {jenisCutiObj && (
                <p className="text-xs text-gray-400 mt-1 italic">{jenisCutiObj.dasar}</p>
              )}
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
              <Label className="text-xs text-gray-600 mb-1 block">Lama Cuti</Label>
              <Input value={form.lamaCuti} onChange={e => set('lamaCuti', e.target.value)} placeholder="mis. 12 hari kerja (otomatis terhitung)" />
            </div>

            <div>
              <Label className="text-xs text-gray-600 mb-1 block">Alasan / Keperluan Cuti</Label>
              <Textarea rows={3} value={form.alasan} onChange={e => set('alasan', e.target.value)} placeholder="Tuliskan alasan atau keperluan cuti..." />
            </div>

            <div>
              <Label className="text-xs text-gray-600 mb-1 block">Guru Pengganti (opsional)</Label>
              <Select value={form.penggantiId} onValueChange={v => set('penggantiId', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih guru pengganti..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>— Tanpa guru pengganti —</SelectItem>
                  {teachers.filter(t => t.id !== selectedId).map(t => (
                    <SelectItem key={t.id} value={t.id}>{t.nama}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handlePrint} disabled={!guru || !form.tanggalMulai || !form.lamaCuti} className="bg-green-600 hover:bg-green-700">
            <Printer className="w-4 h-4 mr-2" />
            {guru ? `Cetak Surat Cuti ${guru.nama}` : 'Pilih guru/staf dulu'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}