import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Printer } from 'lucide-react';
import { buildTtdHtml } from '@/components/mail/modals/printUtils';

const Field = ({ label, k, type = 'text', placeholder = '', form, onChange }) => (
  <div>
    <Label className="text-xs font-medium text-gray-600 mb-1 block">{label}</Label>
    <Input type={type} value={form[k]} onChange={e => onChange(k, e.target.value)} placeholder={placeholder} className="text-sm" />
  </div>
);
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const DEFAULT_SYARAT_DIKNAS = (kabupaten = 'Bondowoso', jenjang = 'SMP') => [
  'Surat Keterangan Mutasi Keluar dari Sekolah Asal;',
  `Surat Permohonan Rekomendasi Pindah Mutasi Dari Dinas Pendidikan Kabupaten ${kabupaten};`,
  `Rekom Pengawas ${jenjang} Kabupaten setempat; dan`,
  'Surat Keterangan Telah dikeluarkan dari data Dapodik Sekolah asal.',
];

const DEFAULT_SYARAT_KEMENAG = (kabupaten = 'Bondowoso', jenjang = 'MTs') => [
  'Surat Keterangan Mutasi Keluar dari Sekolah Asal;',
  `Surat Permohonan Rekomendasi Pindah Mutasi dari Departemen Agama Kabupaten ${kabupaten};`,
  `Rekomendasi Pengawas ${jenjang} Kabupaten ${kabupaten};`,
  'Surat Keterangan Telah dikeluarkan dari Data EMIS Sekolah asal; dan',
  'Rapor Semester 1 sampai dengan Semester 3.',
];

export default function SuratTerimaMutasi({ open, onClose, schoolProfile, teachers }) {
  const { studentWord } = useSchoolTerminology();
  const kepalaSekolah = schoolProfile?.kepala_sekolah ||
    teachers?.find(t => t.jabatan === 'Kepala Sekolah')?.nama || '';
  const nipKepalaSekolah = teachers?.find(t => t.jabatan === 'Kepala Sekolah')?.nip || '-';

  const kabupaten = schoolProfile?.kabupaten || 'Bondowoso';
  const jenjangSekolah = schoolProfile?.jenjang || 'SMP';

  const [jenis, setJenis] = useState('diknas'); // 'diknas' | 'kemenag'
  const [syaratDiknas, setSyaratDiknas] = useState(DEFAULT_SYARAT_DIKNAS(kabupaten, jenjangSekolah));
  const [syaratKemenag, setSyaratKemenag] = useState(DEFAULT_SYARAT_KEMENAG(kabupaten, jenjangSekolah));
  const [form, setForm] = useState({
    nomor_surat: '',
    nama_siswa: '',
    kelas: '',
    nisn: '-',
    tempat_lahir: '',
    tanggal_lahir: '',
    jenis_kelamin: '',
    alamat: '',
    sekolah_asal: '',
    nama_ortu: '',
    pekerjaan_ortu: '',
    tanggal_surat: format(new Date(), 'yyyy-MM-dd'),
    kota: schoolProfile?.kabupaten || '',
  });

  const f = (k) => form[k];
  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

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
    const wilayah = [school.kecamatan, school.kabupaten].filter(Boolean).join(', ');
    const kontak = [school.kontak ? `Telp. ${school.kontak}` : '', school.email || ''].filter(Boolean).join('  |  ');
    const syarat = jenis === 'diknas' ? syaratDiknas : syaratKemenag;
    const syaratHtml = syarat.map((s, i) => `<li>${s}</li>`).join('');
    const isDiknas = jenis === 'diknas';

    const wilayahLengkap = [school.kelurahan, school.kecamatan, school.kabupaten, school.provinsi].filter(Boolean).join(', ');

    const html = `<!DOCTYPE html><html><head><title>Surat Keterangan Terima Mutasi</title>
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
  .judul { text-align: center; margin: 18px 0 4px; }
  .judul h2 { font-size: 13pt; font-weight: bold; text-decoration: underline; margin: 0; }
  .nomor { text-align: center; font-size: 11pt; margin: 0 0 14px; }
  .opening { margin-bottom: 12px; line-height: 1.8; }
  .data-row { display: grid; grid-template-columns: 140px 10px 1fr; gap: 3px 4px; margin-bottom: 4px; }
  .syarat-title { margin: 16px 0 6px; }
  ol { margin: 0; padding-left: 24px; line-height: 1.9; }
  .closing { margin-top: 14px; line-height: 1.9; }
  .ttd-wrap { display: flex; justify-content: flex-end; margin-top: 24px; }
  .ttd-box { text-align: center; }
  .ttd-box .space { height: 65px; }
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

<div class="judul"><h2>SURAT KETERANGAN</h2></div>
<div class="nomor">Nomor : ${f('nomor_surat')}</div>

<div class="opening">
  Yang bertanda tangan dibawah ini, Kepala ${school.nama_sekolah || ''} ${wilayah} menerangkan :
</div>

<div class="data-row"><span>Nama ${studentWord}</span><span>:</span><span>${f('nama_siswa')}</span></div>
<div class="data-row"><span>Kelas</span><span>:</span><span>${f('kelas')}</span></div>
<div class="data-row"><span>NISN</span><span>:</span><span>${f('nisn')}</span></div>
<div class="data-row"><span>Tempat Lahir</span><span>:</span><span>${f('tempat_lahir')}</span></div>
<div class="data-row"><span>Tanggal Lahir</span><span>:</span><span>${formatTgl(f('tanggal_lahir'))}</span></div>
<div class="data-row"><span>Jenis Kelamin</span><span>:</span><span>${f('jenis_kelamin')}</span></div>
<div class="data-row"><span>Alamat</span><span>:</span><span>${f('alamat')}</span></div>
<div class="data-row"><span>Sekolah Asal</span><span>:</span><span>${f('sekolah_asal')}</span></div>
<div class="data-row"><span>Nama Orang Tua</span><span>:</span><span>${f('nama_ortu')}</span></div>
<div class="data-row"><span>Pekerjaan Orang Tua</span><span>:</span><span>${f('pekerjaan_ortu')}</span></div>

<div class="syarat-title">
  Berdasarkan data sekolah (Jumlah ${studentWord.toLowerCase()}/i, Kelas dan Rombel) yang ada, kami bersedia menerima ${studentWord.toLowerCase()}/i diatas setelah adanya :
</div>
<ol>${syaratHtml}</ol>

<div class="closing">
  Demikian Surat Keterangan ini untuk dipergunakan sebagaimana mestinya.
</div>

${buildTtdHtml({ kota: f('kota'), tanggal: f('tanggal_surat'), namaKepala: kepalaSekolah, nipKepala: nipKepalaSekolah, school, qrData: `Surat Keterangan Terima Mutasi | No: ${f('nomor_surat')} | ${studentWord}: ${f('nama_siswa')} | Sekolah: ${school.nama_sekolah || ''} | Tanggal: ${formatTgl(f('tanggal_surat'))}` })}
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
            <Printer className="w-5 h-5 text-green-600" />
            Surat Keterangan Terima Mutasi
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          {/* Pilih jenis naungan */}
          <div>
            <Label className="text-xs font-medium text-gray-600 mb-1 block">Jenis Naungan Sekolah Asal</Label>
            <Select value={jenis} onValueChange={setJenis}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="diknas">Dinas Pendidikan (SD / SMP / SMA / SMK)</SelectItem>
                <SelectItem value="kemenag">Kementerian Agama (MI / MTs / MA)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-400 mt-1">
              {jenis === 'diknas'
                ? 'Syarat: Dapodik, Rekom Pengawas SMP, Surat Dinas Pendidikan'
                : 'Syarat: EMIS, Rekom Pengawas MTs, Surat Kemenag'}
            </p>
          </div>

          <p className="text-xs text-gray-500 bg-yellow-50 border border-yellow-200 rounded p-2">
            Surat terima mutasi diisi manual seluruhnya. Syarat administratif sudah otomatis disesuaikan dengan jenis naungan.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Nomor Surat" k="nomor_surat" placeholder="" form={form} onChange={set} />
            <Field label="Tanggal Surat" k="tanggal_surat" type="date" form={form} onChange={set} />
            <Field label={`Nama ${studentWord}`} k="nama_siswa" placeholder="" form={form} onChange={set} />
            <Field label="Kelas" k="kelas" placeholder="" form={form} onChange={set} />
            <Field label="NISN" k="nisn" placeholder="" form={form} onChange={set} />
            <Field label="Jenis Kelamin" k="jenis_kelamin" placeholder="" form={form} onChange={set} />
            <Field label="Tempat Lahir" k="tempat_lahir" placeholder="" form={form} onChange={set} />
            <Field label="Tanggal Lahir" k="tanggal_lahir" type="date" form={form} onChange={set} />
            <Field label="Nama Orang Tua" k="nama_ortu" placeholder="" form={form} onChange={set} />
            <Field label="Pekerjaan Orang Tua" k="pekerjaan_ortu" placeholder="" form={form} onChange={set} />
            <Field label="Sekolah Asal" k="sekolah_asal" placeholder="" form={form} onChange={set} />
            <Field label="Kota/Kabupaten (Tanda Tangan)" k="kota" placeholder="" form={form} onChange={set} />
          </div>
          <div>
            <Label className="text-xs font-medium text-gray-600 mb-1 block">Alamat Lengkap</Label>
            <Input value={form.alamat} onChange={e => set('alamat', e.target.value)} placeholder="" className="text-sm" />
          </div>

          {/* Preview & Edit syarat */}
          <div className="bg-gray-50 border rounded p-3 text-xs text-gray-600">
            <p className="font-semibold mb-2">Syarat yang akan tercetak ({jenis === 'diknas' ? 'Dinas Pendidikan' : 'Kemenag'}) — bisa diedit:</p>
            <ol className="list-decimal pl-4 space-y-1.5">
              {(jenis === 'diknas' ? syaratDiknas : syaratKemenag).map((s, i) => (
                <li key={i} className="flex gap-1 items-center">
                  <input
                    type="text"
                    value={s}
                    onChange={e => {
                      if (jenis === 'diknas') {
                        const arr = [...syaratDiknas];
                        arr[i] = e.target.value;
                        setSyaratDiknas(arr);
                      } else {
                        const arr = [...syaratKemenag];
                        arr[i] = e.target.value;
                        setSyaratKemenag(arr);
                      }
                    }}
                    className="flex-1 border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-400 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (jenis === 'diknas') {
                        const arr = [...syaratDiknas];
                        arr.splice(i, 1);
                        setSyaratDiknas(arr);
                      } else {
                        const arr = [...syaratKemenag];
                        arr.splice(i, 1);
                        setSyaratKemenag(arr);
                      }
                    }}
                    className="text-red-400 hover:text-red-600 font-bold px-1 flex-shrink-0"
                    title="Hapus"
                  >×</button>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => {
                if (jenis === 'diknas') setSyaratDiknas([...syaratDiknas, '']);
                else setSyaratKemenag([...syaratKemenag, '']);
              }}
              className="mt-2 flex items-center gap-1 text-blue-600 hover:text-blue-800 font-semibold text-xs"
            >
              <span className="text-base leading-none">+</span> Tambah Syarat
            </button>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose}>Batal</Button>
            <Button onClick={handlePrint} className="bg-green-600 hover:bg-green-700">
              <Printer className="w-4 h-4 mr-2" /> Cetak Surat
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}