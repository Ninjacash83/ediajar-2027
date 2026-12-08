import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Printer, Search, Plus, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import usePageLock from '@/components/utils/usePageLock';

const KELAS_NAMA = {
  'VII': 'Tujuh',
  'VIII': 'Delapan',
  'IX': 'Sembilan',
};

function terbilangKelas(kelas = '') {
  const match = kelas.match(/^(VII|VIII|IX|X|XI|XII)/);
  if (!match) return kelas;
  return KELAS_NAMA[match[1]] || kelas;
}

export default function SuratKeteranganAktif() {
  const { canCreate } = usePageLock('surat_keterangan_aktif');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [search, setSearch] = useState('');
  const [filterKelas, setFilterKelas] = useState('all');
  const [nomorSurat, setNomorSurat] = useState('');
  const [tanggalSurat, setTanggalSurat] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [kota, setKota] = useState('');
  const [keperluan, setKeperluan] = useState('');
  const [extraFields, setExtraFields] = useState([]);

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list(),
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const p = await base44.entities.SchoolProfile.list();
      return p[0] || null;
    },
  });

  // Prioritas: dari kolom kepala_sekolah profil sekolah, fallback ke data guru
  const namaKepalaSekolah = schoolProfile?.kepala_sekolah ||
    teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nama || '';
  const nipKepalaSekolah = teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nip || '';

  const getClass = (kelasId) => classes.find(c => c.id === kelasId);

  const filteredStudents = students
    .filter(s => {
      const matchSearch = s.nama.toLowerCase().includes(search.toLowerCase()) || (s.nis || '').includes(search);
      const matchKelas = filterKelas === 'all' || s.kelas_id === filterKelas;
      return matchSearch && matchKelas;
    })
    .sort((a, b) => a.nama.localeCompare(b.nama));

  const selectedStudent = students.find(s => s.id === selectedStudentId);
  const selectedClass = selectedStudent ? getClass(selectedStudent.kelas_id) : null;

  const formatTanggal = (dateStr) => {
    if (!dateStr) return '';
    try {
      return format(new Date(dateStr), 'd MMMM yyyy', { locale: idLocale });
    } catch { return dateStr; }
  };

  const handlePrint = () => {
    if (!selectedStudent) return;

    const school = schoolProfile || {};
    const kelasNama = selectedClass?.nama_kelas || '';
    const tingkat = selectedClass?.tingkat || '';
    const keteranganKelas = `${tingkat} (${terbilangKelas(tingkat)})`;
    const tahunAjaran = school.tahun_ajaran || '2025/2026';

    const logoHtml = school.logo_url
      ? `<img src="${school.logo_url}" alt="Logo" style="width:80px;height:80px;object-fit:contain;" />`
      : `<div style="width:80px;height:80px;border:2px solid #047857;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;color:#047857;">🏫</div>`;

    const alamatLine1 = [school.jalan ? school.jalan : '', school.kode_pos ? `Kode Pos: ${school.kode_pos}` : ''].filter(Boolean).join(', ');
    const wilayah = [school.kelurahan, school.kecamatan, school.kabupaten, school.provinsi].filter(Boolean).join(', ');
    const kontakLine = [school.kontak ? `Telp: ${school.kontak}` : '', school.email ? `Email: ${school.email}` : ''].filter(Boolean).join('  |  ');

    const html = `<!DOCTYPE html>
<html><head><title>Surat Keterangan Aktif</title>
<style>
  @page { size: A4; margin: 20mm 20mm 20mm 25mm; }
  body { font-family: Arial, sans-serif; font-size: 12pt; color: #000; margin: 0; }
  .kop-surat { display: flex; align-items: center; gap: 10px; padding-bottom: 12px; border-bottom: 4px double #047857; margin-bottom: 16px; }
  .kop-logo { flex-shrink: 0; }
  .kop-info { flex: 1; text-align: center; }
  .kop-info .school-name { font-size: 20px; font-weight: bold; color: #047857; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 2px 0; }
  .kop-info .school-address { font-size: 13px; color: #555; margin: 0 0 2px 0; }
  .judul { text-align: center; margin: 20px 0 6px; }
  .judul h2 { font-size: 14pt; font-weight: bold; text-decoration: underline; text-transform: uppercase; margin: 0; letter-spacing: 1px; }
  .nomor { text-align: center; font-size: 11pt; margin: 0 0 18px; }
  .opening { margin-bottom: 12px; }
  .pejabat { display: grid; grid-template-columns: 140px 10px 1fr; gap: 4px 4px; margin-bottom: 12px; }
  .siswa-info { display: grid; grid-template-columns: 140px 10px 1fr; gap: 4px 4px; margin: 10px 0 14px; padding: 0; }
  .closing { line-height: 1.8; text-align: justify; margin-bottom: 14px; }
  .ttd { display: flex; justify-content: flex-end; margin-top: 10px; }
  .ttd-box { text-align: center; }
  .ttd-box .space { height: 70px; }
  .ttd-box .nama { font-weight: bold; text-decoration: underline; }
  @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
</style>
</head>
<body>
<div class="kop-surat">
  <div class="kop-logo">${logoHtml}</div>
  <div class="kop-info">
    <p class="school-name">${school.nama_sekolah || 'Nama Sekolah'}</p>
    ${alamatLine1 ? `<p class="school-address">${alamatLine1}</p>` : ''}
    ${kontakLine ? `<p class="school-address">${kontakLine}</p>` : ''}
    ${wilayah ? `<p class="school-address">${wilayah}</p>` : ''}
    
  </div>
</div>

<div class="judul">
  <h2>SURAT KETERANGAN AKTIF</h2>
</div>
<div class="nomor">Nomor : ${nomorSurat}</div>

<div class="opening">Yang bertandatangan dibawah ini :</div>

<div class="pejabat">
  <span>Nama</span><span>:</span><span>${namaKepalaSekolah || '____________________'}</span>
  <span>Jabatan</span><span>:</span><span>Kepala Sekolah</span>
  <span>Instansi</span><span>:</span><span>${school.nama_sekolah || 'Nama Sekolah'}</span>
</div>

<div class="opening">Menerangkan Bahwa :</div>

<div class="siswa-info">
  <span>Nama</span><span>:</span><span>${selectedStudent.nama || ''}</span>
  <span>Nomor Induk</span><span>:</span><span>${selectedStudent.nis || ''}</span>
  <span>NISN</span><span>:</span><span>${selectedStudent.nisn || ''}</span>
  <span>Alamat</span><span>:</span><span>${selectedStudent.alamat || ''}</span>
  <span>Kecamatan</span><span>:</span><span>${selectedStudent.kecamatan || ''}</span>
  <span>Kabupaten</span><span>:</span><span>${selectedStudent.kabupaten || ''}</span>
  <span>Prov</span><span>:</span><span>${selectedStudent.provinsi || ''}</span>
  ${extraFields.map(f => `<span>${f.label}</span><span>:</span><span>${f.value}</span>`).join('\n  ')}
</div>

<div class="closing">
  Adalah benar-benar Siswa ${school.nama_sekolah || 'Nama Sekolah'} Kelas ${kelasNama} (${terbilangKelas(tingkat)}) Tahun Pelajaran ${tahunAjaran}
  ${keperluan ? `<br/>Surat ini dibuat untuk keperluan <b>${keperluan}</b>.` : ''}
</div>

<div class="closing">
  Demikian surat keterangan ini kami buat dengan sebenar-benarnya, dan bagi pihak yang berkepentingan agar dipergunakan sebagaimana mestinya.
</div>

<div class="ttd">
  <div class="ttd-box">
    <div>${kota}, ${formatTanggal(tanggalSurat)}</div>
    <div>Kepala Sekolah</div>
    <div class="space"></div>
    <div class="nama">${namaKepalaSekolah || '____________________'}</div>
    ${nipKepalaSekolah ? `<div style="font-size:10pt">NIP. ${nipKepalaSekolah}</div>` : ''}
  </div>
</div>
</body></html>`;

    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
    w.onload = () => w.print();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <PageHeader
          title="📄 Surat Keterangan Aktif"
          description="Cetak surat keterangan aktif siswa"
          actions={
            selectedStudent && canCreate && (
              <Button onClick={handlePrint} className="bg-blue-700 hover:bg-blue-800">
                <Printer className="w-4 h-4 mr-2" /> Cetak Surat
              </Button>
            )
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Kiri: Pilih Siswa */}
          <Card className="shadow border-0">
            <CardContent className="p-5 space-y-4">
              <h3 className="font-semibold text-gray-700">Pilih Siswa</h3>
              <Select value={filterKelas} onValueChange={v => { setFilterKelas(v); setSelectedStudentId(''); }}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter Kelas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Kelas</SelectItem>
                  {classes.sort((a, b) => a.nama_kelas.localeCompare(b.nama_kelas)).map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  className="pl-9"
                  placeholder="Cari nama atau NIS siswa..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <div className="max-h-80 overflow-y-auto border rounded-lg divide-y">
                {filteredStudents.length === 0 ? (
                  <div className="p-4 text-center text-gray-400 text-sm">Tidak ada siswa ditemukan</div>
                ) : filteredStudents.map(s => {
                  const kls = getClass(s.kelas_id);
                  const isSelected = s.id === selectedStudentId;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setSelectedStudentId(s.id)}
                      className={`w-full text-left px-4 py-3 flex items-center gap-3 transition-colors ${isSelected ? 'bg-blue-50 border-l-4 border-l-blue-600' : 'hover:bg-gray-50'}`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${isSelected ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
                        {s.nama.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-sm text-gray-800">{s.nama}</p>
                        <p className="text-xs text-gray-500">NIS: {s.nis || '-'} · {kls?.nama_kelas || '-'}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Kanan: Pengaturan Surat */}
          <Card className="shadow border-0">
            <CardContent className="p-5 space-y-4">
              <h3 className="font-semibold text-gray-700">Pengaturan Surat</h3>

              {selectedStudent ? (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm space-y-1">
                  <p className="font-semibold text-blue-800">{selectedStudent.nama}</p>
                  <p className="text-blue-600">NIS: {selectedStudent.nis || '-'} · NISN: {selectedStudent.nisn || '-'}</p>
                  <p className="text-blue-600">Kelas: {selectedClass?.nama_kelas || '-'}</p>
                  {selectedStudent.alamat && <p className="text-blue-600">Alamat: {selectedStudent.alamat}</p>}
                </div>
              ) : (
                <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-4 text-center text-sm text-gray-400">
                  Belum ada siswa dipilih
                </div>
              )}

              {canCreate ? (
                <>
                  <div>
                    <Label className="text-xs font-medium text-gray-600 mb-1 block">Nomor Surat</Label>
                    <Input
                      value={nomorSurat}
                      onChange={e => setNomorSurat(e.target.value)}
                      placeholder=""
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs font-medium text-gray-600 mb-1 block">Tanggal Surat</Label>
                      <Input
                        type="date"
                        value={tanggalSurat}
                        onChange={e => setTanggalSurat(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-600 mb-1 block">Kota</Label>
                      <Input
                        value={kota}
                        onChange={e => setKota(e.target.value)}
                        placeholder=""
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="text-xs font-medium text-gray-600">Keterangan Tambahan Identitas</Label>
                      <button
                        onClick={() => setExtraFields([...extraFields, { label: '', value: '' }])}
                        className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium border border-blue-300 rounded px-2 py-0.5"
                      >
                        <Plus className="w-3 h-3" /> Tambah
                      </button>
                    </div>
                    {extraFields.map((f, i) => (
                      <div key={i} className="flex gap-2 mb-2">
                        <Input
                          className="text-xs"
                          placeholder="Label (mis. Agama)"
                          value={f.label}
                          onChange={e => {
                            const arr = [...extraFields];
                            arr[i] = { ...arr[i], label: e.target.value };
                            setExtraFields(arr);
                          }}
                        />
                        <Input
                          className="text-xs"
                          placeholder="Isi keterangan"
                          value={f.value}
                          onChange={e => {
                            const arr = [...extraFields];
                            arr[i] = { ...arr[i], value: e.target.value };
                            setExtraFields(arr);
                          }}
                        />
                        <button
                          onClick={() => setExtraFields(extraFields.filter((_, j) => j !== i))}
                          className="text-red-400 hover:text-red-600 flex-shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div>
                    <Label className="text-xs font-medium text-gray-600 mb-1 block">Keperluan (opsional)</Label>
                    <Input
                      value={keperluan}
                      onChange={e => setKeperluan(e.target.value)}
                      placeholder="mis. melanjutkan studi, melamar beasiswa, dll"
                    />
                  </div>

                  <Button
                    onClick={handlePrint}
                    disabled={!selectedStudent}
                    className="w-full bg-blue-700 hover:bg-blue-800"
                  >
                    <Printer className="w-4 h-4 mr-2" />
                    {selectedStudent ? `Cetak Surat untuk ${selectedStudent.nama}` : 'Pilih siswa terlebih dahulu'}
                  </Button>
                </>
              ) : (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 text-center text-sm text-orange-600">
                  Halaman ini dalam mode hanya lihat. Fitur cetak dinonaktifkan.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}