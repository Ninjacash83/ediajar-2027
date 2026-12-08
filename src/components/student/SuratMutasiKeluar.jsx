import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Printer, X } from 'lucide-react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const KELAS_TERBILANG = {
  'VII': 'Tujuh', 'VIII': 'Delapan', 'IX': 'Sembilan',
  'X': 'Sepuluh', 'XI': 'Sebelas', 'XII': 'Dua Belas',
};

function terbilangKelas(tingkat = '') {
  return KELAS_TERBILANG[tingkat] || tingkat;
}

const Field = ({ label, value, onChange, type = 'text', placeholder = '' }) => (
  <div>
    <Label className="text-xs font-medium text-gray-600 mb-1 block">{label}</Label>
    <Input type={type} value={value} onChange={onChange} placeholder={placeholder} className="text-sm" />
  </div>
);

export default function SuratMutasiKeluar({ open, onClose, transfer, student, kelas, schoolProfile, teachers }) {
  const { studentWord } = useSchoolTerminology();
  const kepalaSekolah = schoolProfile?.kepala_sekolah ||
    teachers?.find(t => t.jabatan === 'Kepala Sekolah')?.nama || '';
  const nipKepalaSekolah = teachers?.find(t => t.jabatan === 'Kepala Sekolah')?.nip || '-';

  const tingkat = kelas?.tingkat || '';
  const namaKelas = kelas?.nama_kelas || '';

  const [form, setForm] = useState({
    nomor_surat: transfer?.nomor_surat || '',
    nis: student?.nis || '',
    nisn: student?.nisn || '',
    nama_siswa: student?.nama || '',
    jenis_kelamin: student?.jenis_kelamin || '',
    kelas: namaKelas ? `${tingkat} (${terbilangKelas(tingkat)})` : '',
    agama: '',
    tempat_lahir: student?.tempat_lahir || '',
    tanggal_lahir: student?.tanggal_lahir || '',
    nama_ortu: '',
    pekerjaan_ortu: '',
    alamat: student?.alamat || '',
    mulai_masuk: '',
    berasal_dari: transfer?.asal_sekolah || schoolProfile?.nama_sekolah || '',
    diterima_di_kelas: '',
    tanggal_pindah: transfer?.tanggal_mutasi || format(new Date(), 'yyyy-MM-dd'),
    alasan_pindah: transfer?.alasan || '',
    sekolah_tujuan: transfer?.tujuan_sekolah || '',
    kota: schoolProfile?.kabupaten || '',
    kepala_sekolah_tujuan: '',
    nama_sekolah_tujuan: transfer?.tujuan_sekolah || '',
    nip_kepala_sekolah_tujuan: '-',
  });

  const f = (k) => form[k];
  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const formatTgl = (d) => {
    if (!d) return '';
    try { return format(new Date(d), 'd MMMM yyyy', { locale: idLocale }); } catch { return d; }
  };

  const handlePrint = () => {
    const school = schoolProfile || {};
    const logoHtml = school.logo_url
      ? `<img src="${school.logo_url}" alt="Logo" style="width:75px;height:75px;object-fit:contain;">`
      : '';
    const alamatLine = [school.jalan, school.kode_pos ? `Kode Pos: ${school.kode_pos}` : ''].filter(Boolean).join(', ');
    const wilayah = [school.kecamatan, school.kabupaten].filter(Boolean).join(', ');
    const kontak = [school.kontak ? `Telp. ${school.kontak}` : '', school.email || ''].filter(Boolean).join('  |  ');

    const wilayahLengkap = [school.kelurahan, school.kecamatan, school.kabupaten, school.provinsi].filter(Boolean).join(', ');

    const html = `<!DOCTYPE html><html><head><title>Surat Keterangan Pindah/Mutasi ${studentWord}</title>
<style>
  @page { size: A4; margin: 20mm 20mm 20mm 25mm; }
  body { font-family: Arial, sans-serif; font-size: 11pt; color: #000; margin: 0; }
  .kop { display: flex; align-items: center; gap: 14px; padding-bottom: 12px; border-bottom: 4px double #047857; margin-bottom: 16px; }
  .kop-logo { flex-shrink: 0; }
  .kop-info { flex: 1; text-align: center; }
  .kop-info .yayasan { font-size: 11pt; font-weight: bold; margin: 0 0 2px; }
  .kop-info .sekolah { font-size: 17pt; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 2px; }
  .kop-info .sub { font-size: 10pt; color: #333; margin: 0 0 1px; }
  .judul { text-align: center; margin: 18px 0 4px; }
  .judul h2 { font-size: 13pt; font-weight: bold; text-decoration: underline; text-transform: uppercase; margin: 0; }
  .nomor { text-align: center; font-size: 11pt; margin: 0 0 20px; }
  .data-row { display: grid; grid-template-columns: 170px 10px 1fr; gap: 3px 4px; margin-bottom: 4px; }
  .catatan { margin: 18px 0 10px; }
  .catatan p { margin: 0 0 4px; }
  .ttd-wrap { display: flex; justify-content: space-between; margin-top: 24px; }
  .ttd-box { text-align: center; }
  .ttd-box .space { height: 65px; }
  .ttd-box .nama { font-weight: bold; text-decoration: underline; }
  @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
</style></head><body>
<div class="kop">
  ${logoHtml ? `<div class="kop-logo">${logoHtml}</div>` : ''}
  <div class="kop-info">
    ${school.nama_yayasan ? `<div class="yayasan">${school.nama_yayasan}</div>` : ''}
    <div class="sekolah">${school.nama_sekolah || ''}</div>
    ${alamatLine ? `<div class="sub">${alamatLine}</div>` : ''}
    ${kontak ? `<div class="sub">${kontak}</div>` : ''}
    ${wilayahLengkap ? `<div class="sub">${wilayahLengkap}</div>` : ''}
  </div>
</div>

<div class="judul"><h2>SURAT KETERANGAN PINDAH/MUTASI ${studentWord.toUpperCase()}</h2></div>
<div class="nomor">Nomor : ${f('nomor_surat')}</div>

<div class="data-row"><span>NIS</span><span>:</span><span>${f('nis')}</span></div>
<div class="data-row"><span>NISN</span><span>:</span><span>${f('nisn')}</span></div>
<div class="data-row"><span>Nama ${studentWord}</span><span>:</span><span>${f('nama_siswa')}</span></div>
<div class="data-row"><span>Jenis Kelamin</span><span>:</span><span>${f('jenis_kelamin')}</span></div>
<div class="data-row"><span>Kelas</span><span>:</span><span>${f('kelas')}</span></div>
<div class="data-row"><span>Agama</span><span>:</span><span>${f('agama')}</span></div>
<div class="data-row"><span>Tempat, Tanggal Lahir</span><span>:</span><span>${f('tempat_lahir')}, ${formatTgl(f('tanggal_lahir'))}</span></div>
<div class="data-row"><span>Nama Orang Tua/Wali</span><span>:</span><span>${f('nama_ortu')}</span></div>
<div class="data-row"><span>Pekerjaan Orang Tua/Wali</span><span>:</span><span>${f('pekerjaan_ortu')}</span></div>
<div class="data-row"><span>Alamat</span><span>:</span><span>${f('alamat')}</span></div>
<div class="data-row"><span>Mulai masuk sekolah ini</span><span>:</span><span>${formatTgl(f('mulai_masuk'))}</span></div>
<div class="data-row"><span>Berasal dari sekolah</span><span>:</span><span>${f('berasal_dari')}</span></div>
<div class="data-row"><span>Diterima di kelas</span><span>:</span><span>${f('diterima_di_kelas')}</span></div>
<div class="data-row"><span>Tanggal pindah/keluar</span><span>:</span><span>${formatTgl(f('tanggal_pindah'))}</span></div>
<div class="data-row"><span>Pindah/keluar karena</span><span>:</span><span>${f('alasan_pindah')}</span></div>

<div class="catatan">
  <p><b>Catatan</b></p>
  <p>Setelah keluar yang bersangkutan tidak dapat diterima kembali disekolah ini; dan</p>
  <p>Yang bersangkutan pindah ke ${f('sekolah_tujuan')}</p>
</div>

<div class="ttd-wrap">
  <div class="ttd-box">
    <div>Mengetahui/Menyetujui</div>
    <div>Kepala ${f('nama_sekolah_tujuan')}</div>
    <div class="space"></div>
    <div class="nama">${f('kepala_sekolah_tujuan')}</div>
    <div>NIP. ${f('nip_kepala_sekolah_tujuan')}</div>
  </div>
  <div class="ttd-box">
    <div>${f('kota')}, ${formatTgl(f('tanggal_pindah'))}</div>
    <div>Kepala ${school.nama_sekolah || ''}</div>
    <div class="space"></div>
    <div class="nama">${kepalaSekolah}</div>
    <div>NIP. ${nipKepalaSekolah}</div>
  </div>
</div>
</body></html>`;

    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
    w.onload = () => w.print();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-orange-600" />
            Surat Keterangan Pindah/Mutasi Keluar
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <p className="text-xs text-gray-500 bg-blue-50 border border-blue-200 rounded p-2">
            Data {studentWord.toLowerCase()} sudah diisi otomatis. Lengkapi data yang belum terisi sebelum mencetak.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Nomor Surat" value={f('nomor_surat')} onChange={e => set('nomor_surat', e.target.value)} placeholder="422.2/..." />
            <Field label="NIS" value={f('nis')} onChange={e => set('nis', e.target.value)} />
            <Field label="NISN" value={f('nisn')} onChange={e => set('nisn', e.target.value)} />
            <Field label={`Nama ${studentWord}`} value={f('nama_siswa')} onChange={e => set('nama_siswa', e.target.value)} />
            <Field label="Jenis Kelamin" value={f('jenis_kelamin')} onChange={e => set('jenis_kelamin', e.target.value)} placeholder="Laki-laki / Perempuan" />
            <Field label="Kelas" value={f('kelas')} onChange={e => set('kelas', e.target.value)} placeholder="IX (Sembilan)" />
            <Field label="Agama" value={f('agama')} onChange={e => set('agama', e.target.value)} placeholder="Islam" />
            <Field label="Tempat Lahir" value={f('tempat_lahir')} onChange={e => set('tempat_lahir', e.target.value)} />
            <Field label="Tanggal Lahir" value={f('tanggal_lahir')} onChange={e => set('tanggal_lahir', e.target.value)} type="date" />
            <Field label="Nama Orang Tua/Wali" value={f('nama_ortu')} onChange={e => set('nama_ortu', e.target.value)} />
            <Field label="Pekerjaan Orang Tua/Wali" value={f('pekerjaan_ortu')} onChange={e => set('pekerjaan_ortu', e.target.value)} placeholder="Petani" />
            <Field label="Mulai Masuk Sekolah Ini" value={f('mulai_masuk')} onChange={e => set('mulai_masuk', e.target.value)} type="date" />
            <Field label="Berasal dari Sekolah" value={f('berasal_dari')} onChange={e => set('berasal_dari', e.target.value)} />
            <Field label="Diterima di Kelas" value={f('diterima_di_kelas')} onChange={e => set('diterima_di_kelas', e.target.value)} placeholder="VII (Tujuh)" />
            <Field label="Tanggal Pindah/Keluar" value={f('tanggal_pindah')} onChange={e => set('tanggal_pindah', e.target.value)} type="date" />
            <Field label="Alasan Pindah/Keluar" value={f('alasan_pindah')} onChange={e => set('alasan_pindah', e.target.value)} placeholder="Permintaan Orang Tua" />
          </div>

          <div>
            <Label className="text-xs font-medium text-gray-600 mb-1 block">Alamat Lengkap</Label>
            <Input value={f('alamat')} onChange={e => set('alamat', e.target.value)} placeholder="Dusun ... RT ... RW ..." className="text-sm" />
          </div>

          <hr className="my-2" />
          <p className="text-xs font-semibold text-gray-700">Data Sekolah Tujuan</p>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Nama Sekolah Tujuan" value={f('nama_sekolah_tujuan')} onChange={e => set('nama_sekolah_tujuan', e.target.value)} placeholder="SMP Al Barokah" />
            <Field label="Nama Kepala Sekolah Tujuan" value={f('kepala_sekolah_tujuan')} onChange={e => set('kepala_sekolah_tujuan', e.target.value)} placeholder="FUAD SYARIF, M.Pd." />
            <Field label="NIP Kepala Sekolah Tujuan" value={f('nip_kepala_sekolah_tujuan')} onChange={e => set('nip_kepala_sekolah_tujuan', e.target.value)} placeholder="-" />
            <Field label="Kota/Kabupaten (Tanda Tangan)" value={f('kota')} onChange={e => set('kota', e.target.value)} />
          </div>
          <Field label="Pindah ke (Nama Sekolah Tujuan untuk Catatan)" value={f('sekolah_tujuan')} onChange={e => set('sekolah_tujuan', e.target.value)} placeholder="SMP Al Barokah" />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose}>Batal</Button>
            <Button onClick={handlePrint} className="bg-orange-600 hover:bg-orange-700">
              <Printer className="w-4 h-4 mr-2" /> Cetak Surat
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}