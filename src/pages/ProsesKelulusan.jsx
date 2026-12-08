import React, { useState, useMemo, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { CheckCircle2, XCircle, AlertCircle, Users, GraduationCap, Printer, ArrowRight, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import ProcessProgressOverlay from '@/components/ui/ProcessProgressOverlay';

const FINAL_TINGKAT = ['VI', 'IX', 'XII'];

// Hitung nilai akhir 1 mapel (prioritas nilai_katrol, jika tidak ada hitung dari semua komponen)
function calcFinalGrade(g) {
  if (g.nilai_katrol != null) return g.nilai_katrol;
  const all = [];
  ['tugas', 'uh', 'praktek'].forEach(type => {
    for (let i = 1; i <= 10; i++) { const v = g[`${type}${i}`]; if (v && v > 0) all.push(v); }
  });
  ['nilai_asts', 'nilai_asas', 'nilai_asat', 'nilai_asaj'].forEach(k => { if (g[k] && g[k] > 0) all.push(g[k]); });
  if (!all.length) return null;
  return all.reduce((a, b) => a + b, 0) / all.length;
}

// Rata-rata nilai akhir per mapel (sama dengan "Nilai Asli" di halaman Nilai Siswa)
function calcAvgGrade(grades) {
  if (!grades || grades.length === 0) return null;
  const vals = grades.map(g => calcFinalGrade(g)).filter(v => v != null);
  if (vals.length === 0) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

function SuratKelulusanPrint({ siswa, schoolProfile, tahunLulus, tahunAjaran, nomorAwal, onClose }) {
  const tahunPelajaran = tahunAjaran || `${tahunLulus}/${parseInt(tahunLulus) + 1}`;
  const handlePrint = () => window.print();

  return (
    <div className="fixed inset-0 z-50 bg-white overflow-auto">
      {/* Toolbar (tidak ikut cetak) */}
      <div className="no-print flex items-center justify-between px-6 py-3 bg-gray-100 border-b sticky top-0">
        <span className="font-semibold text-gray-700">Preview Surat Kelulusan Massal ({siswa.length} siswa)</span>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose}>Tutup</Button>
          <Button onClick={handlePrint} className="bg-blue-600 hover:bg-blue-700">
            <Printer className="w-4 h-4 mr-2" /> Cetak Semua
          </Button>
        </div>
      </div>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          .page-break { page-break-after: always; }
        }
      `}</style>

      {siswa.map((s, idx) => {
        const nomorSurat = `${String(nomorAwal + idx).padStart(3, '0')}/SKL/${tahunLulus}`;
        const tanggalLahirStr = s.tanggal_lahir
          ? format(new Date(s.tanggal_lahir), 'dd MMMM yyyy').replace(/(\d+) (\w+) (\d+)/, (_, d, m, y) => {
              const bulan = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
              return `${d} ${bulan[new Date(s.tanggal_lahir).getMonth()]} ${y}`;
            })
          : '-';
        const tglSekarang = format(new Date(), 'dd MMMM yyyy').replace(/(\d+) (\w+) (\d+)/, (_, d, m, y) => {
          const bulan = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
          return `${d} ${bulan[new Date().getMonth()]} ${y}`;
        });

        return (
          <div key={s.id} className={`max-w-3xl mx-auto px-12 py-10 ${idx < siswa.length - 1 ? 'page-break' : ''}`}>
            {/* Kop Surat */}
            <div className="flex items-center border-b-4 border-gray-800 pb-3 mb-6 gap-4">
              {schoolProfile?.logo_url && (
                <img src={schoolProfile.logo_url} alt="logo" className="w-16 h-16 object-contain" />
              )}
              <div className="flex-1 text-center">
                {schoolProfile?.pemerintah && <p className="text-sm">{schoolProfile.pemerintah}</p>}
                {schoolProfile?.naungan && <p className="text-sm">{schoolProfile.naungan}</p>}
                <h1 className="text-xl font-bold uppercase">{schoolProfile?.nama_sekolah || 'SEKOLAH'}</h1>
                <p className="text-xs text-gray-600">
                  {[schoolProfile?.jalan, schoolProfile?.kelurahan, schoolProfile?.kecamatan, schoolProfile?.kabupaten].filter(Boolean).join(', ')}
                  {schoolProfile?.kontak ? ` Telp. ${schoolProfile.kontak}` : ''}
                </p>
              </div>
              {schoolProfile?.logo_kanan_url && (
                <img src={schoolProfile.logo_kanan_url} alt="logo kanan" className="w-16 h-16 object-contain" />
              )}
            </div>

            {/* Judul */}
            <div className="text-center mb-6">
              <h2 className="text-lg font-bold uppercase underline">Surat Keterangan Lulus</h2>
              <p className="text-sm">Nomor: {nomorSurat}</p>
            </div>

            {/* Isi */}
            <p className="text-sm mb-4 leading-relaxed">
              Yang bertanda tangan di bawah ini, Kepala {schoolProfile?.nama_sekolah || 'Sekolah'}, menerangkan bahwa:
            </p>

            <table className="w-full text-sm mb-4">
              <tbody>
                {[
                  ['Nama', s.nama],
                  ['NIS / NISN', `${s.nis || '-'} / ${s.nisn || '-'}`],
                  ['Tempat, Tanggal Lahir', `${s.tempat_lahir || '-'}, ${tanggalLahirStr}`],
                  ['Jenis Kelamin', s.jenis_kelamin || '-'],
                  ['Kelas', s._kelas_nama || '-'],
                  ['Orang Tua/Wali', s.nama_ayah || s.nama_wali || '-'],
                ].map(([k, v]) => (
                  <tr key={k}>
                    <td className="py-0.5 w-44 align-top">{k}</td>
                    <td className="py-0.5 w-4">:</td>
                    <td className="py-0.5 font-medium">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="text-sm leading-relaxed mb-6">
              Telah menyelesaikan seluruh program pembelajaran dan dinyatakan <strong>LULUS</strong> dari{' '}
              {schoolProfile?.nama_sekolah || 'sekolah ini'} pada Tahun Pelajaran{' '}
              <strong>{tahunPelajaran}</strong>.
            </p>

            <p className="text-sm leading-relaxed mb-10">
              Surat keterangan ini dibuat untuk digunakan sebagaimana mestinya.
            </p>

            {/* Tanda Tangan */}
            <div className="flex justify-end">
              <div className="text-center text-sm">
                <p>{schoolProfile?.kabupaten || '...'}, {tglSekarang}</p>
                <p>Kepala Sekolah,</p>
                <div className="h-16" />
                <p className="font-bold underline">{schoolProfile?.kepala_sekolah || '...'}</p>
                <p>NIP. {schoolProfile?.nip_kepala_sekolah || '-'}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function ProsesKelulusan() {
  const queryClient = useQueryClient();
  const { studentWord, classWord } = useSchoolTerminology();
  const { isViewOnly } = usePageLock('proses_kelulusan');

  const [filterKelas, setFilterKelas] = useState('');
  const [tahunLulus, setTahunLulus] = useState(String(new Date().getFullYear()));
  const [nilaiMinimal, setNilaiMinimal] = useState(65);
  const [tahunAjaran, setTahunAjaran] = useState('');
  const [modeManual, setModeManual] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [step, setStep] = useState(1); // 1=kriteria, 2=selesai
  const [nomorAwal, setNomorAwal] = useState(1);
  const [showPrint, setShowPrint] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, label: '' });

  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: grades = [] } = useQuery({ queryKey: ['grades'], queryFn: () => base44.entities.StudentGrade.list() });
  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const r = await base44.entities.SchoolProfile.list(); return r[0] || null; }
  });

  // Hanya kelas tingkat akhir
  const finalClasses = classes.filter(c => FINAL_TINGKAT.includes(c.tingkat));
  const currentClass = classes.find(c => c.id === filterKelas);

  const tahunAjaranOptions = [...new Set(grades.map(g => g.tahun_ajaran).filter(Boolean))].sort().reverse();

  const studentsInClass = useMemo(() =>
    students.filter(s => s.kelas_id === filterKelas),
    [students, filterKelas]
  );

  const studentResults = useMemo(() => {
    return studentsInClass.map(s => {
      const siswaGrades = grades.filter(g =>
        g.siswa_id === s.id && (!tahunAjaran || g.tahun_ajaran === tahunAjaran)
      );
      const avg = calcAvgGrade(siswaGrades);
      const lulus = avg != null ? avg >= nilaiMinimal : null;
      return { ...s, avg, lulus, _kelas_nama: currentClass?.nama_kelas };
    });
  }, [studentsInClass, grades, tahunAjaran, nilaiMinimal, currentClass]);

  const lulusList = studentResults.filter(s => s.lulus === true);
  const tidakLulusList = studentResults.filter(s => s.lulus === false);
  const belumAdaNilai = studentResults.filter(s => s.lulus === null);

  const selectableList = modeManual ? studentResults : lulusList;
  const allSelected = selectedIds.length === selectableList.length && selectableList.length > 0;

  const toggleSelect = (id) => setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const toggleAll = () => allSelected ? setSelectedIds([]) : setSelectedIds(selectableList.map(s => s.id));

  const selectedStudentData = studentResults.filter(s => selectedIds.includes(s.id));

  const doProcess = async () => {
    setConfirmOpen(false);
    setProcessing(true);
    setProgress({ current: 0, total: selectedStudentData.length, label: '' });
    try {
      let idx = 0;
      for (const s of selectedStudentData) {
        idx++;
        setProgress({ current: idx, total: selectedStudentData.length, label: s.nama });
        const tanggalLulus = format(new Date(), 'yyyy-MM-dd');
        const tahunAjaranKelulusan = `${parseInt(tahunLulus) - 1}/${tahunLulus}`;
        const predikat = s.avg != null
          ? s.avg >= 85 ? 'Sangat Baik' : s.avg >= 70 ? 'Baik' : 'Cukup'
          : 'Baik';

        // 1. Tambah ke Alumni
        await base44.entities.Alumni.create({
          nama: s.nama,
          nis: s.nis,
          jenis_kelamin: s.jenis_kelamin === 'Laki-laki' ? 'L' : 'P',
          tahun_lulus: tahunLulus,
          kelas_terakhir: s._kelas_nama || '',
          tempat_lahir: s.tempat_lahir || '',
          tanggal_lahir: s.tanggal_lahir || '',
          alamat: s.alamat || '',
          no_telepon: s.no_telepon || '',
          foto_url: s.foto_url || '',
          keterangan: `Lulus ${tahunLulus}`
        });

        // 2. Tambah ke Buku Kelulusan Siswa
        await base44.entities.StudentGraduation.create({
          siswa_id: s.id,
          tahun_ajaran: tahunAjaranKelulusan,
          tanggal_lulus: tanggalLulus,
          status_kelulusan: 'LULUS',
          rata_rata_nilai: s.avg != null ? Math.round(s.avg * 10) / 10 : null,
          predikat: predikat,
          keterangan: `Lulus ${tahunLulus} - ${s._kelas_nama || ''}`
        });

        // 3. Tandai siswa sebagai tidak aktif (soft delete) agar riwayat tetap terbaca
        await base44.entities.Student.update(s.id, {
          tanggal_keluar: tanggalLulus,
          alasan_keluar: `Lulus ${tahunLulus}`
        });
      }
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success(`${selectedStudentData.length} ${studentWord.toLowerCase()} berhasil diproses sebagai alumni`);
      setStep(2);
      setSelectedIds([]);
    } catch (e) {
      toast.error('Terjadi kesalahan saat memproses kelulusan');
    } finally {
      setProcessing(false);
      setProgress({ current: 0, total: 0, label: '' });
    }
  };

  const reset = () => {
    setStep(1);
    setFilterKelas('');
    setSelectedIds([]);
    setTahunAjaran('');
    setShowPrint(false);
  };

  if (showPrint) {
    return (
      <SuratKelulusanPrint
        siswa={selectedStudentData}
        schoolProfile={schoolProfile}
        tahunLulus={tahunLulus}
        tahunAjaran={tahunAjaran}
        nomorAwal={nomorAwal}
        onClose={() => setShowPrint(false)}
      />
    );
  }

  return (
    <div>
      <PageHeader
        title={`Proses Kelulusan ${studentWord}`}
        description={`Kelulusan ${studentWord.toLowerCase()} tingkat akhir — pindah ke data alumni dan cetak surat keterangan lulus`}
        actions={step === 2 && (
          <Button variant="outline" onClick={reset}>
            <RefreshCw className="w-4 h-4 mr-2" /> Proses Baru
          </Button>
        )}
      />

      {/* Step 2 — Selesai */}
      {step === 2 && (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
            <GraduationCap className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Kelulusan Berhasil Diproses!</h2>
          <p className="text-gray-500 text-center max-w-md">Data {studentWord.toLowerCase()} telah dipindahkan ke database alumni. Klik "Proses Baru" untuk memulai lagi.</p>
          <Button onClick={reset} className="bg-green-600 hover:bg-green-700 mt-2">
            <RefreshCw className="w-4 h-4 mr-2" /> Proses Baru
          </Button>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-6">
          {/* Kriteria */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-green-600" />
                Kriteria Kelulusan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label className="text-xs text-gray-600 mb-1 block">{classWord} Tingkat Akhir *</Label>
                  <Select value={filterKelas} onValueChange={v => { setFilterKelas(v); setSelectedIds([]); }}>
                    <SelectTrigger>
                      <SelectValue placeholder={`Pilih ${classWord.toLowerCase()}`} />
                    </SelectTrigger>
                    <SelectContent>
                      {finalClasses.length === 0 && <SelectItem value="_none" disabled>Tidak ada {classWord.toLowerCase()} tingkat akhir</SelectItem>}
                      {finalClasses.map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.nama_kelas} (Tingkat {c.tingkat})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs text-gray-600 mb-1 block">Tahun Ajaran Nilai</Label>
                  <Select value={tahunAjaran} onValueChange={setTahunAjaran}>
                    <SelectTrigger>
                      <SelectValue placeholder="Semua" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>Semua Tahun Ajaran</SelectItem>
                      {tahunAjaranOptions.map(t => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs text-gray-600 mb-1 block">Nilai Minimal Lulus</Label>
                  <Input type="number" min={0} max={100} value={nilaiMinimal}
                    onChange={e => setNilaiMinimal(Number(e.target.value))} />
                </div>
                <div>
                  <Label className="text-xs text-gray-600 mb-1 block">Tahun Lulus (untuk surat)</Label>
                  <Input type="text" value={tahunLulus} onChange={e => setTahunLulus(e.target.value)} placeholder="2025" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Ringkasan */}
          {filterKelas && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="border-blue-100 bg-blue-50">
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-3">
                      <Users className="w-8 h-8 text-blue-500" />
                      <div>
                        <p className="text-2xl font-bold text-blue-700">{studentsInClass.length}</p>
                        <p className="text-xs text-blue-500">Total {studentWord}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-green-100 bg-green-50">
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-8 h-8 text-green-500" />
                      <div>
                        <p className="text-2xl font-bold text-green-700">{lulusList.length}</p>
                        <p className="text-xs text-green-500">Lulus (Nilai ≥ {nilaiMinimal})</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-red-100 bg-red-50">
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-3">
                      <XCircle className="w-8 h-8 text-red-400" />
                      <div>
                        <p className="text-2xl font-bold text-red-600">{tidakLulusList.length}</p>
                        <p className="text-xs text-red-400">Tidak Lulus</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-yellow-100 bg-yellow-50">
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-3">
                      <AlertCircle className="w-8 h-8 text-yellow-500" />
                      <div>
                        <p className="text-2xl font-bold text-yellow-600">{belumAdaNilai.length}</p>
                        <p className="text-xs text-yellow-500">Belum Ada Nilai</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Tabel siswa */}
              <Card>
                <CardHeader>
                  <div className="flex flex-col md:flex-row md:items-center gap-3 justify-between">
                    <CardTitle className="text-base flex items-center gap-2">
                      <GraduationCap className="w-5 h-5 text-purple-600" />
                      Daftar {studentWord} — {currentClass?.nama_kelas}
                    </CardTitle>
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Mode toggle */}
                      <button type="button" onClick={() => { setModeManual(false); setSelectedIds([]); }}
                        className={`px-3 py-1 rounded-full border text-xs font-medium transition-colors ${!modeManual ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-500 border-gray-300 hover:bg-gray-50'}`}>
                        Otomatis
                      </button>
                      <button type="button" onClick={() => { setModeManual(true); setSelectedIds([]); }}
                        className={`px-3 py-1 rounded-full border text-xs font-medium transition-colors ${modeManual ? 'bg-purple-600 text-white border-purple-600' : 'bg-white text-gray-500 border-gray-300 hover:bg-gray-50'}`}>
                        Pilih Manual
                      </button>

                      {/* Nomor awal surat */}
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-500">No. Surat mulai dari:</span>
                        <Input type="number" min={1} value={nomorAwal} onChange={e => setNomorAwal(Number(e.target.value))}
                          className="w-16 h-7 text-xs px-2" />
                      </div>

                      {/* Tombol cetak surat */}
                      <Button
                        variant="outline"
                        disabled={selectedIds.length === 0}
                        onClick={() => setShowPrint(true)}
                        className="text-blue-600 border-blue-300 hover:bg-blue-50"
                      >
                        <Printer className="w-4 h-4 mr-1" />
                        Cetak Surat ({selectedIds.length})
                      </Button>

                      {/* Tombol proses alumni */}
                      <Button
                        onClick={() => setConfirmOpen(true)}
                        disabled={isViewOnly || processing || selectedIds.length === 0}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <ArrowRight className="w-4 h-4 mr-1" />
                        Proses Alumni ({selectedIds.length})
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50 border-b">
                          <th className="px-4 py-3 text-left">
                            <input type="checkbox" checked={allSelected} onChange={toggleAll} className="rounded"
                              disabled={selectableList.length === 0} />
                          </th>
                          <th className="px-4 py-3 text-left font-semibold text-gray-600">Nama {studentWord}</th>
                          <th className="px-4 py-3 text-left font-semibold text-gray-600">NIS / NISN</th>
                          <th className="px-4 py-3 text-center font-semibold text-gray-600">L/P</th>
                          <th className="px-4 py-3 text-center font-semibold text-gray-600">Rata-rata Nilai</th>
                          <th className="px-4 py-3 text-center font-semibold text-gray-600">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {studentResults.length === 0 && (
                          <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">Tidak ada {studentWord.toLowerCase()} di {classWord.toLowerCase()} ini</td></tr>
                        )}
                        {studentResults.map(s => (
                          <tr key={s.id} className={`hover:bg-gray-50 transition-colors ${selectedIds.includes(s.id) ? 'bg-green-50' : ''}`}>
                            <td className="px-4 py-3">
                              {(modeManual || s.lulus === true) && (
                                <input type="checkbox" checked={selectedIds.includes(s.id)}
                                  onChange={() => toggleSelect(s.id)} className="rounded" />
                              )}
                            </td>
                            <td className="px-4 py-3 font-medium text-gray-800">{s.nama}</td>
                            <td className="px-4 py-3 text-gray-500 font-mono text-xs">{s.nis || '-'} / {s.nisn || '-'}</td>
                            <td className="px-4 py-3 text-center">
                              <Badge variant="outline" className={s.jenis_kelamin === 'Laki-laki' ? 'bg-blue-50 text-blue-700' : 'bg-pink-50 text-pink-700'}>
                                {s.jenis_kelamin === 'Laki-laki' ? 'L' : 'P'}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-center">
                              {s.avg != null
                                ? <span className={`font-bold text-base ${s.avg >= nilaiMinimal ? 'text-green-600' : 'text-red-500'}`}>{s.avg.toFixed(1)}</span>
                                : <span className="text-gray-400 text-xs">Belum ada nilai</span>}
                            </td>
                            <td className="px-4 py-3 text-center">
                              {s.lulus === true && <Badge className="bg-green-100 text-green-700 border-0">Lulus</Badge>}
                              {s.lulus === false && <Badge className="bg-red-100 text-red-600 border-0">Tidak Lulus</Badge>}
                              {s.lulus === null && <Badge className="bg-yellow-100 text-yellow-700 border-0">Belum Ada Nilai</Badge>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-700 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Perhatian:</strong> Tombol <em>"Proses Alumni"</em> akan <strong>menghapus permanen</strong> data {studentWord.toLowerCase()} terpilih dari daftar {studentWord.toLowerCase()} aktif dan memindahkannya ke database Alumni. Pastikan Anda sudah mencetak surat keterangan lulus sebelum memproses.
                </span>
              </div>
            </>
          )}

          {!filterKelas && (
            <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-400">
              <GraduationCap className="w-16 h-16 text-gray-200" />
              <p className="text-sm">Pilih {classWord.toLowerCase()} tingkat akhir untuk memulai proses kelulusan</p>
              <p className="text-xs text-gray-300">Hanya kelas VI, IX, dan XII yang ditampilkan</p>
            </div>
          )}
        </div>
      )}

      <ProcessProgressOverlay
        open={processing}
        title={`Kelulusan ${studentWord}`}
        current={progress.current}
        total={progress.total}
        currentLabel={progress.label}
        statusLabel="Memproses kelulusan dan memindahkan ke data alumni"
      />

      {/* Dialog Konfirmasi */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Konfirmasi Proses Kelulusan</AlertDialogTitle>
            <AlertDialogDescription>
              Anda akan memproses <strong>{selectedIds.length} {studentWord.toLowerCase()}</strong> dari <strong>{currentClass?.nama_kelas}</strong> sebagai <strong>alumni tahun {tahunLulus}</strong>.<br /><br />
              Data {studentWord.toLowerCase()} akan <strong>dihapus permanen</strong> dari daftar aktif dan dipindahkan ke database alumni. Tindakan ini tidak dapat dibatalkan. Lanjutkan?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={doProcess} className="bg-green-600 hover:bg-green-700">
              Ya, Proses Kelulusan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}