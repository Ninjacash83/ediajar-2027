import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Printer } from 'lucide-react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const KELAS_TERBILANG = {
  'VII': 'Tujuh', 'VIII': 'Delapan', 'IX': 'Sembilan',
  'X': 'Sepuluh', 'XI': 'Sebelas', 'XII': 'Dua Belas',
};

const EMPTY_FORM = {
  nomor_surat: '',
  nis: '',
  nisn: '',
  nama_siswa: '',
  jenis_kelamin: '',
  kelas: '',
  agama: '',
  tempat_lahir: '',
  tanggal_lahir: '',
  nama_ortu: '',
  pekerjaan_ortu: '',
  alamat: '',
  mulai_masuk: '',
  berasal_dari: '',
  diterima_di_kelas: '',
  tanggal_pindah: format(new Date(), 'yyyy-MM-dd'),
  alasan_pindah: '',
  sekolah_tujuan: '',
  kota: '',
  nama_sekolah_tujuan: '',
  kepala_sekolah_tujuan: '',
  nip_kepala_sekolah_tujuan: '-',
};

const Field = ({ label, value, onChange, type = 'text', placeholder = '' }) => (
  <div>
    <Label className="text-xs font-medium text-gray-600 mb-1 block">{label}</Label>
    <Input type={type} value={value} onChange={onChange} placeholder={placeholder} className="text-sm" />
  </div>
);

export default function SuratMutasiKeluarTemplate({ open, onClose, schoolProfile, teachers, students = [], classes = [] }) {
  const { studentWord } = useSchoolTerminology();
  const kepalaSekolahKita = schoolProfile?.kepala_sekolah ||
    teachers?.find(t => t.jabatan === 'Kepala Sekolah')?.nama || '';
  const nipKepalaKita = teachers?.find(t => t.jabatan === 'Kepala Sekolah')?.nip || '-';

  const [selectedSiswaId, setSelectedSiswaId] = useState('');
  const [form, setForm] = useState({ ...EMPTY_FORM, kota: schoolProfile?.kabupaten || '' });

  const f = (k) => form[k];
  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSelectSiswa = (siswaId) => {
    setSelectedSiswaId(siswaId);
    if (!siswaId) return;
    const stu = students.find(s => s.id === siswaId);
    if (!stu) return;
    const kls = classes.find(c => c.id === stu.kelas_id);
    const tingkat = kls?.tingkat || '';
    const terbilang = KELAS_TERBILANG[tingkat] || tingkat;
    setForm(prev => ({
      ...prev,
      nis: stu.nis || '',
      nisn: stu.nisn || '',
      nama_siswa: stu.nama || '',
      jenis_kelamin: stu.jenis_kelamin || '',
      kelas: kls ? `${tingkat} (${terbilang})` : '',
      tempat_lahir: stu.tempat_lahir || '',
      tanggal_lahir: stu.tanggal_lahir || '',
      alamat: stu.alamat || '',
      berasal_dari: schoolProfile?.nama_sekolah || '',
    }));
  };

  const formatTgl = (d) => {
    if (!d) return '';
    try { return format(new Date(d), 'd MMMM yyyy', { locale: idLocale }); } catch { return d; }
  };

  const handlePrint = () => {
    const school = schoolProfile || {};
    const logoKiriHtml = school.logo_url
      ? `<img src="${school.logo_url}" alt="Logo" style="width:75px;height:75px;object-fit:contain;">`
      : '';
    const logoKananHtml = school.logo_kanan_url
      ? `<img src="${school.logo_kanan_url}" alt="Logo Kanan" style="width:75px;height:75px;object-fit:contain;">`
      : '';
    const alamatLine = [school.jalan, school.kode_pos ? `Kode Pos: ${school.kode_pos}` : ''].filter(Boolean).join(', ');
    const wilayah = [school.kecamatan, school.kabupaten].filter(Boolean).join(' ');
    const kontak = [school.kontak ? `Telp. ${school.kontak}` : '', school.email || ''].filter(Boolean).join('  |  ');

    const wilayahLengkap = [school.kelurahan, school.kecamatan, school.kabupaten, school.provinsi].filter(Boolean).join(', ');

    const tteMode = school?.tte_mode || 'none';
    const jabatanLabel = school?.jenis_sekolah === 'Madrasah' ? 'Kepala Madrasah' : school?.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah';
    const logoTteUrl = school?.logo_utama === 'kanan' ? (school?.logo_kanan_url || school?.logo_url || '') : (school?.logo_url || school?.logo_kanan_url || '');
    const tglTte = formatTgl(f('tanggal_pindah'));
    let tteContent = '';
    if (tteMode === 'manual' && school?.ttd_manual_url) {
      tteContent = `<img src="${school.ttd_manual_url}" alt="TTD" style="max-height:80px;max-width:150px;object-fit:contain;" />`;
    } else if (tteMode === 'barcode') {
      const qrText = `Dokumen ini telah ditandatangani secara elektronik oleh ${kepalaSekolahKita} selaku ${jabatanLabel} ${school?.nama_sekolah || 'SEKOLAH'} pada tanggal ${tglTte}`;
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&ecc=H&data=${encodeURIComponent(qrText)}`;
      tteContent = `<div style="position:relative;width:80px;height:80px;display:inline-block;">
        <img src="${qrUrl}" width="80" height="80" style="display:block;width:80px;height:80px;" />
        ${logoTteUrl ? `<img src="${logoTteUrl}" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:16px;height:16px;object-fit:contain;border-radius:2px;background:#fff;padding:1px;" />` : ''}
      </div>`;
    }

    const html = `<!DOCTYPE html><html><head><title>Surat Keterangan Pindah/Mutasi ${studentWord}</title>
<style>
  @page { size: A4; margin: 20mm 20mm 20mm 25mm; }
  body { font-family: Arial, sans-serif; font-size: 11pt; color: #000; margin: 0; }
  .kop { display: flex; align-items: center; gap: 14px; padding-bottom: 12px; border-bottom: 4px double #047857; margin-bottom: 16px; }
  .kop-logo { flex-shrink: 0; }
  .kop-info { flex: 1; text-align: center; }
  .kop-info .naungan { font-size: 11pt; font-weight: bold; color: #047857; margin: 0 0 2px; }
  .kop-info .yayasan { font-size: 11pt; font-weight: bold; color: #047857; margin: 0 0 2px; }
  .kop-info .sekolah { font-size: 17pt; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; color: #047857; margin: 0 0 2px; }
  .kop-info .sub { font-size: 10pt; color: #333; margin: 0 0 1px; }
  .judul { text-align: center; margin: 16px 0 4px; }
  .judul h2 { font-size: 13pt; font-weight: bold; text-decoration: underline; text-transform: uppercase; margin: 0; }
  .nomor { text-align: center; font-size: 11pt; margin: 0 0 18px; }
  .data-row { display: grid; grid-template-columns: 180px 10px 1fr; gap: 3px 4px; margin-bottom: 5px; }
  .catatan-title { font-weight: bold; margin: 18px 0 6px; }
  .catatan-item { margin-bottom: 4px; }
  .ttd-wrap { display: flex; justify-content: space-between; margin-top: 30px; }
  .ttd-box { text-align: center; min-width: 200px; }
  .ttd-box .space { height: 68px; }
  .ttd-box .nama { font-weight: bold; text-decoration: underline; }
  @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
</style></head><body>

<div class="kop">
  ${logoKiriHtml ? `<div class="kop-logo">${logoKiriHtml}</div>` : ''}
  <div class="kop-info">
    ${school.naungan ? `<div class="naungan">${school.naungan}</div>` : ''}
    ${school.nama_yayasan ? `<div class="yayasan">${school.nama_yayasan}</div>` : ''}
    <div class="sekolah">${school.nama_sekolah || ''}</div>
    ${alamatLine ? `<div class="sub">${alamatLine}</div>` : ''}
    ${kontak ? `<div class="sub">${kontak}</div>` : ''}
    ${wilayahLengkap ? `<div class="sub">${wilayahLengkap}</div>` : ''}
  </div>
  ${logoKananHtml ? `<div class="kop-logo">${logoKananHtml}</div>` : ''}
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

<div class="catatan-title">Catatan</div>
<div class="catatan-item">Setelah keluar yang bersangkutan tidak dapat diterima kembali disekolah ini; dan</div>
<div class="catatan-item">Yang bersangkutan pindah ke ${f('sekolah_tujuan')}</div>

<div class="ttd-wrap" style="align-items:flex-start;">
  <div class="ttd-box">
    <div>Mengetahui/Menyetujui</div>
    <div>Kepala ${f('nama_sekolah_tujuan')}</div>
    <div style="height:90px;display:flex;align-items:center;justify-content:center;"></div>
    <div class="nama">${f('kepala_sekolah_tujuan')}</div>
    <div>NIP. ${f('nip_kepala_sekolah_tujuan')}</div>
  </div>
  <div class="ttd-box">
    <div>${f('kota')}, ${tglTte}</div>
    <div>${jabatanLabel}</div>
    <div style="height:90px;display:flex;align-items:center;justify-content:center;">${tteContent}</div>
    <div class="nama">${kepalaSekolahKita}</div>
    <div>NIP. ${nipKepalaKita}</div>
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
          {/* Pilih siswa untuk isi otomatis */}
          <div>
            <Label className="text-xs font-medium text-gray-600 mb-1 block">{`Pilih ${studentWord} (Isi Otomatis)`}</Label>
            <Select value={selectedSiswaId} onValueChange={handleSelectSiswa}>
              <SelectTrigger>
                <SelectValue placeholder={`— Pilih ${studentWord.toLowerCase()} atau isi manual —`} />
              </SelectTrigger>
              <SelectContent>
                {students.sort((a, b) => a.nama.localeCompare(b.nama)).map(s => {
                  const kls = classes.find(c => c.id === s.kelas_id);
                  return (
                    <SelectItem key={s.id} value={s.id}>
                      {s.nama} {kls ? `— ${kls.nama_kelas}` : ''}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          <p className="text-xs text-gray-500 bg-blue-50 border border-blue-200 rounded p-2">
            Data {studentWord.toLowerCase()} diisi otomatis jika dipilih. Lengkapi field yang masih kosong sebelum mencetak.
          </p>

          {/* Data Siswa */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Nomor Surat" value={f('nomor_surat')} onChange={e => set('nomor_surat', e.target.value)} placeholder="422.2/429/..." />
            <Field label="NIS" value={f('nis')} onChange={e => set('nis', e.target.value)} />
            <Field label="NISN" value={f('nisn')} onChange={e => set('nisn', e.target.value)} />
            <Field label={`Nama ${studentWord}`} value={f('nama_siswa')} onChange={e => set('nama_siswa', e.target.value)} />
            <Field label="Jenis Kelamin" value={f('jenis_kelamin')} onChange={e => set('jenis_kelamin', e.target.value)} placeholder="Perempuan" />
            <Field label="Kelas" value={f('kelas')} onChange={e => set('kelas', e.target.value)} placeholder="IX (Sembilan)" />
            <Field label="Agama" value={f('agama')} onChange={e => set('agama', e.target.value)} placeholder="Islam" />
            <Field label="Tempat Lahir" value={f('tempat_lahir')} onChange={e => set('tempat_lahir', e.target.value)} />
            <Field label="Tanggal Lahir" value={f('tanggal_lahir')} onChange={e => set('tanggal_lahir', e.target.value)} type="date" />
            <Field label="Nama Orang Tua/Wali" value={f('nama_ortu')} onChange={e => set('nama_ortu', e.target.value)} />
            <Field label="Pekerjaan Orang Tua/Wali" value={f('pekerjaan_ortu')} onChange={e => set('pekerjaan_ortu', e.target.value)} placeholder="Petani" />
            <Field label="Mulai Masuk Sekolah Ini" value={f('mulai_masuk')} onChange={e => set('mulai_masuk', e.target.value)} type="date" />
            <Field label="Berasal dari Sekolah" value={f('berasal_dari')} onChange={e => set('berasal_dari', e.target.value)} />
            <Field label="Diterima di Kelas (di sekolah asal)" value={f('diterima_di_kelas')} onChange={e => set('diterima_di_kelas', e.target.value)} placeholder="VII (Tujuh)" />
            <Field label="Tanggal Pindah/Keluar" value={f('tanggal_pindah')} onChange={e => set('tanggal_pindah', e.target.value)} type="date" />
            <Field label="Alasan Pindah/Keluar" value={f('alasan_pindah')} onChange={e => set('alasan_pindah', e.target.value)} placeholder="Permintaan Orang Tua" />
          </div>

          <div>
            <Label className="text-xs font-medium text-gray-600 mb-1 block">Alamat Lengkap</Label>
            <Input value={f('alamat')} onChange={e => set('alamat', e.target.value)} placeholder="Dusun ... RT ... RW ... Desa ... Kecamatan ..." className="text-sm" />
          </div>

          <hr />
          <p className="text-xs font-semibold text-gray-700">Data Sekolah Tujuan (Mengetahui/Menyetujui)</p>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Nama Sekolah Tujuan" value={f('nama_sekolah_tujuan')} onChange={e => set('nama_sekolah_tujuan', e.target.value)} placeholder="" />
            <Field label="Pindah ke (untuk Catatan)" value={f('sekolah_tujuan')} onChange={e => set('sekolah_tujuan', e.target.value)} placeholder="" />
            <Field label="Nama Kepala Sekolah Tujuan" value={f('kepala_sekolah_tujuan')} onChange={e => set('kepala_sekolah_tujuan', e.target.value)} placeholder="" />
            <Field label="NIP Kepala Sekolah Tujuan" value={f('nip_kepala_sekolah_tujuan')} onChange={e => set('nip_kepala_sekolah_tujuan', e.target.value)} placeholder="" />
            <Field label="Kota/Kabupaten" value={f('kota')} onChange={e => set('kota', e.target.value)} placeholder="" />
          </div>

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