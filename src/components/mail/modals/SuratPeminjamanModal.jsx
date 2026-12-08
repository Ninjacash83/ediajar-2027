import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Printer } from 'lucide-react';
import { buildKopSuratHTML, KOP_CSS } from '@/components/utils/kopSuratHTML';
import { buildTtdHtml, BASE_CSS, printHtml } from '@/components/mail/modals/printUtils';
import { TTE_CSS } from '@/components/utils/tteUtils.jsx';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

export default function SuratPeminjamanModal({ open, onClose, schoolProfile }) {
  const [form, setForm] = useState({
    nomor_surat: '',
    tanggal: format(new Date(), 'yyyy-MM-dd'),
    nama_peminjam: '',
    jabatan_peminjam: '',
    tujuan: '',
    jenis_peminjaman: 'Ruangan',
    nama_barang_ruangan: '',
    tanggal_pinjam: '',
    tanggal_kembali: '',
    keterangan: '',
  });

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const formatTgl = (dateStr) => {
    if (!dateStr) return '________';
    try { return format(new Date(dateStr), 'd MMMM yyyy', { locale: idLocale }); } catch { return dateStr; }
  };

  const handlePrint = () => {
    const tgl = formatTgl(form.tanggal);
    const tglPinjam = formatTgl(form.tanggal_pinjam);
    const tglKembali = formatTgl(form.tanggal_kembali);

    const peminjamHtml = `
      <p style="margin:0 0 4px 0;">Peminjam,</p>
      <div style="height:70px;"></div>
      <p style="font-weight:bold;margin:0;">${form.nama_peminjam || '...............'}</p>
    `;

    const ttdHtml = buildTtdHtml({
      kota: schoolProfile?.kabupaten || schoolProfile?.kota || '',
      tanggal: form.tanggal,
      namaKepala: schoolProfile?.kepala_sekolah || '',
      nipKepala: schoolProfile?.nip_kepala_sekolah || '',
      school: schoolProfile,
      showLeft: true,
      leftHtml: peminjamHtml,
    });

    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"/>
    <title>Surat Peminjaman</title>
    <style>
      ${BASE_CSS}
      ${TTE_CSS}
      .judul-surat { text-align: center; text-decoration: underline; font-weight: bold; font-size: 14pt; margin: 20px 0 6px; }
      .nomor-surat { text-align: center; margin-bottom: 20px; font-size: 11pt; }
      p { margin: 4px 0; line-height: 1.7; }
      table.detail { width: 100%; border-collapse: collapse; margin: 8px 0 14px; }
      table.detail td { padding: 3px 6px; vertical-align: top; font-size: 11pt; }
      table.detail td:first-child { width: 180px; }
      table.detail td:nth-child(2) { width: 10px; }
    </style></head><body>
    ${buildKopSuratHTML(schoolProfile)}
    <div class="judul-surat">SURAT PEMINJAMAN ${form.jenis_peminjaman.toUpperCase()}</div>
    <div class="nomor-surat">Nomor: ${form.nomor_surat || '...........'}</div>
    <p>Yang bertanda tangan di bawah ini, Kepala ${schoolProfile?.nama_sekolah || 'SMP .................'}, memberikan izin peminjaman kepada:</p>
    <table class="detail">
      <tr><td>Nama</td><td>:</td><td>${form.nama_peminjam || '...............'}</td></tr>
      <tr><td>Jabatan / Kelas</td><td>:</td><td>${form.jabatan_peminjam || '...............'}</td></tr>
      <tr><td>Keperluan / Tujuan</td><td>:</td><td>${form.tujuan || '...............'}</td></tr>
    </table>
    <p>Untuk meminjam ${form.jenis_peminjaman === 'Ruangan' ? 'ruangan' : 'alat/barang'} berikut:</p>
    <table class="detail">
      <tr><td>${form.jenis_peminjaman === 'Ruangan' ? 'Nama Ruangan' : 'Nama Alat/Barang'}</td><td>:</td><td><strong>${form.nama_barang_ruangan || '...............'}</strong></td></tr>
      <tr><td>Tanggal Pinjam</td><td>:</td><td>${tglPinjam}</td></tr>
      <tr><td>Tanggal Kembali</td><td>:</td><td>${tglKembali}</td></tr>
      ${form.keterangan ? `<tr><td>Keterangan</td><td>:</td><td>${form.keterangan}</td></tr>` : ''}
    </table>
    <p>Demikian surat peminjaman ini dibuat untuk digunakan sebagaimana mestinya. Peminjam wajib menjaga dan mengembalikan dalam kondisi baik.</p>

    ${ttdHtml}

    </body></html>`;

    printHtml(html, schoolProfile);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>🏫 Surat Peminjaman Alat / Ruangan</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Nomor Surat</Label>
              <Input value={form.nomor_surat} onChange={e => set('nomor_surat', e.target.value)} placeholder="Contoh: 001/PINJAM/2026" />
            </div>
            <div>
              <Label>Tanggal Surat</Label>
              <Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Nama Peminjam</Label>
              <Input value={form.nama_peminjam} onChange={e => set('nama_peminjam', e.target.value)} placeholder="Nama lengkap peminjam" />
            </div>
            <div>
              <Label>Jabatan / Kelas</Label>
              <Input value={form.jabatan_peminjam} onChange={e => set('jabatan_peminjam', e.target.value)} placeholder="Contoh: Guru / Kelas IX A" />
            </div>
          </div>

          <div>
            <Label>Keperluan / Tujuan Peminjaman</Label>
            <Input value={form.tujuan} onChange={e => set('tujuan', e.target.value)} placeholder="Contoh: Kegiatan lomba antar kelas" />
          </div>

          <div>
            <Label>Jenis Peminjaman</Label>
            <Select value={form.jenis_peminjaman} onValueChange={v => set('jenis_peminjaman', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Ruangan">Ruangan</SelectItem>
                <SelectItem value="Alat/Barang">Alat / Barang</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>{form.jenis_peminjaman === 'Ruangan' ? 'Nama Ruangan' : 'Nama Alat / Barang'}</Label>
            <Input
              value={form.nama_barang_ruangan}
              onChange={e => set('nama_barang_ruangan', e.target.value)}
              placeholder={form.jenis_peminjaman === 'Ruangan' ? 'Contoh: Aula Sekolah / Lab Komputer' : 'Contoh: Proyektor, Sound System'}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Tanggal Pinjam</Label>
              <Input type="date" value={form.tanggal_pinjam} onChange={e => set('tanggal_pinjam', e.target.value)} />
            </div>
            <div>
              <Label>Tanggal Kembali</Label>
              <Input type="date" value={form.tanggal_kembali} onChange={e => set('tanggal_kembali', e.target.value)} />
            </div>
          </div>

          <div>
            <Label>Keterangan Tambahan</Label>
            <Textarea value={form.keterangan} onChange={e => set('keterangan', e.target.value)} rows={2} placeholder="Keterangan lainnya (opsional)" />
          </div>

          {/* Info otomatis dari profil sekolah */}
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
            <strong>Tanda tangan kepala sekolah</strong> otomatis diambil dari profil sekolah
            {schoolProfile?.kepala_sekolah && (
              <span className="block mt-1 text-blue-600">
                {schoolProfile.kepala_sekolah}
                {schoolProfile.nip_kepala_sekolah ? ` · ${schoolProfile.nip_type_kepala_sekolah || 'NIP'}. ${schoolProfile.nip_kepala_sekolah}` : ''}
                {(schoolProfile.kabupaten || schoolProfile.kota) ? ` · ${schoolProfile.kabupaten || schoolProfile.kota}` : ''}
              </span>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={onClose}>Batal</Button>
            <Button onClick={handlePrint} className="bg-blue-600 hover:bg-blue-700">
              <Printer className="w-4 h-4 mr-2" />
              Cetak Surat
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}