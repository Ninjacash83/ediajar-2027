import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Printer, Search, Plus, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { buildKopHtml, BASE_CSS, formatTanggal, printHtml, buildTtdHtml } from './printUtils';

const KELAS_NAMA = { 'VII': 'Tujuh', 'VIII': 'Delapan', 'IX': 'Sembilan' };

export default function SuratKeteranganAktifModal({ open, onClose, schoolProfile, teachers, students, classes }) {
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [search, setSearch] = useState('');
  const [filterKelas, setFilterKelas] = useState('all');
  const [nomorSurat, setNomorSurat] = useState('');
  const [tanggalSurat, setTanggalSurat] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [kota, setKota] = useState('');
  const [keperluan, setKeperluan] = useState('');
  const [extraFields, setExtraFields] = useState([]);

  useEffect(() => {
    if (open) { setKota(schoolProfile?.kabupaten || ''); setSelectedStudentId(''); setSearch(''); setFilterKelas('all'); setExtraFields([]); setKeperluan(''); setNomorSurat(''); }
  }, [open, schoolProfile]);

  const namaKepala = schoolProfile?.kepala_sekolah || teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nama || '';
  const nipKepala = teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nip || '';
  const getClass = (id) => classes.find(c => c.id === id);

  const filtered = students.filter(s => {
    const ms = s.nama.toLowerCase().includes(search.toLowerCase()) || (s.nis || '').includes(search);
    const mk = filterKelas === 'all' || s.kelas_id === filterKelas;
    return ms && mk;
  }).sort((a, b) => a.nama.localeCompare(b.nama));

  const stu = students.find(s => s.id === selectedStudentId);
  const kls = stu ? getClass(stu.kelas_id) : null;
  const tingkat = kls?.tingkat || '';

  const handlePrint = () => {
    if (!stu) return;
    const school = schoolProfile || {};
    const tahunAjaran = school.tahun_ajaran || '2025/2026';
    const html = `<!DOCTYPE html><html><head><title>Surat Keterangan Aktif</title><style>${BASE_CSS}</style></head><body>
${buildKopHtml(school)}
<div class="judul"><h2>SURAT KETERANGAN AKTIF</h2></div>
<div class="nomor">Nomor : ${nomorSurat}</div>
<div class="body">Yang bertandatangan dibawah ini :</div>
<div class="data-row"><span>Nama</span><span>:</span><span>${namaKepala}</span></div>
<div class="data-row"><span>Jabatan</span><span>:</span><span>${school.jenis_sekolah === 'Madrasah' ? 'Kepala Madrasah' : school.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah'}</span></div>
<div class="data-row" style="margin-bottom:14px"><span>Instansi</span><span>:</span><span>${school.nama_sekolah || ''}</span></div>
<div class="body">Menerangkan Bahwa :</div>
<div class="data-row"><span>Nama</span><span>:</span><span>${stu.nama}</span></div>
<div class="data-row"><span>Nomor Induk</span><span>:</span><span>${stu.nis || ''}</span></div>
<div class="data-row"><span>NISN</span><span>:</span><span>${stu.nisn || ''}</span></div>
<div class="data-row"><span>Alamat</span><span>:</span><span>${stu.alamat || ''}</span></div>
<div class="data-row"><span>Kecamatan</span><span>:</span><span>${stu.kecamatan || ''}</span></div>
<div class="data-row"><span>Kabupaten</span><span>:</span><span>${stu.kabupaten || ''}</span></div>
<div class="data-row" style="margin-bottom:14px"><span>Provinsi</span><span>:</span><span>${stu.provinsi || ''}</span></div>
${extraFields.map(f => `<div class="data-row"><span>${f.label}</span><span>:</span><span>${f.value}</span></div>`).join('')}
<div class="body">Adalah benar-benar Siswa ${school.nama_sekolah || ''} Kelas ${kls?.nama_kelas || ''} (${KELAS_NAMA[tingkat] || tingkat}) Tahun Pelajaran ${tahunAjaran}${keperluan ? `<br/>Surat ini dibuat untuk keperluan <b>${keperluan}</b>.` : ''}</div>
<div class="body">Demikian surat keterangan ini kami buat dengan sebenar-benarnya, agar dapat dipergunakan sebagaimana mestinya.</div>
${buildTtdHtml({ kota, tanggal: tanggalSurat, namaKepala, nipKepala, school, qrData: `Surat Keterangan Aktif | No: ${nomorSurat} | Siswa: ${stu.nama} | NIS: ${stu.nis || '-'} | Kelas: ${kls?.nama_kelas || '-'} | Sekolah: ${school.nama_sekolah || ''} | Tanggal: ${formatTanggal(tanggalSurat)}` })}
</body></html>`;
    printHtml(html, school);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><Printer className="w-5 h-5 text-blue-600" />Surat Keterangan Aktif</DialogTitle></DialogHeader>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 py-2">
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-700 text-sm">Pilih Siswa</h3>
            <Select value={filterKelas} onValueChange={v => { setFilterKelas(v); setSelectedStudentId(''); }}>
              <SelectTrigger><SelectValue placeholder="Filter Kelas" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Kelas</SelectItem>
                {classes.sort((a, b) => a.nama_kelas.localeCompare(b.nama_kelas)).map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input className="pl-9" placeholder="Cari nama atau NIS..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="max-h-72 overflow-y-auto border rounded-lg divide-y">
              {filtered.length === 0 ? <div className="p-4 text-center text-gray-400 text-sm">Tidak ada siswa</div>
                : filtered.map(s => {
                  const c = getClass(s.kelas_id);
                  const sel = s.id === selectedStudentId;
                  return (
                    <button key={s.id} onClick={() => setSelectedStudentId(s.id)} className={`w-full text-left px-4 py-2.5 flex items-center gap-3 transition-colors ${sel ? 'bg-blue-50 border-l-4 border-l-blue-600' : 'hover:bg-gray-50'}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${sel ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`}>{s.nama.charAt(0)}</div>
                      <div><p className="font-medium text-sm text-gray-800">{s.nama}</p><p className="text-xs text-gray-500">NIS: {s.nis || '-'} · {c?.nama_kelas || '-'}</p></div>
                    </button>
                  );
                })}
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-700 text-sm">Pengaturan Surat</h3>
            {stu ? <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm"><p className="font-semibold text-blue-800">{stu.nama}</p><p className="text-blue-600">Kelas: {kls?.nama_kelas || '-'}</p></div>
              : <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-4 text-center text-sm text-gray-400">Belum ada siswa dipilih</div>}
            <div><Label className="text-xs text-gray-600 mb-1 block">Nomor Surat</Label><Input value={nomorSurat} onChange={e => setNomorSurat(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs text-gray-600 mb-1 block">Tanggal Surat</Label><Input type="date" value={tanggalSurat} onChange={e => setTanggalSurat(e.target.value)} /></div>
              <div><Label className="text-xs text-gray-600 mb-1 block">Kota</Label><Input value={kota} onChange={e => setKota(e.target.value)} /></div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <Label className="text-xs text-gray-600">Keterangan Tambahan</Label>
                <button onClick={() => setExtraFields([...extraFields, { label: '', value: '' }])} className="flex items-center gap-1 text-xs text-blue-600 border border-blue-300 rounded px-2 py-0.5"><Plus className="w-3 h-3" /> Tambah</button>
              </div>
              {extraFields.map((f, i) => (
                <div key={i} className="flex gap-2 mb-1.5">
                  <Input className="text-xs" placeholder="Label" value={f.label} onChange={e => { const a = [...extraFields]; a[i] = { ...a[i], label: e.target.value }; setExtraFields(a); }} />
                  <Input className="text-xs" placeholder="Isi" value={f.value} onChange={e => { const a = [...extraFields]; a[i] = { ...a[i], value: e.target.value }; setExtraFields(a); }} />
                  <button onClick={() => setExtraFields(extraFields.filter((_, j) => j !== i))} className="text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
            <div><Label className="text-xs text-gray-600 mb-1 block">Keperluan (opsional)</Label><Input value={keperluan} onChange={e => setKeperluan(e.target.value)} placeholder="mis. melanjutkan studi, beasiswa..." /></div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handlePrint} disabled={!stu} className="bg-blue-700 hover:bg-blue-800"><Printer className="w-4 h-4 mr-2" />{stu ? `Cetak untuk ${stu.nama}` : 'Pilih siswa dulu'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}