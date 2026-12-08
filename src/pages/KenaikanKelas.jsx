import React, { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, GraduationCap, CheckCircle2, XCircle, AlertCircle, Users, TrendingUp, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import ProcessProgressOverlay from '@/components/ui/ProcessProgressOverlay';

// Urutan tingkat kelas
const TINGKAT_ORDER = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];

function getTingkatNext(tingkat) {
  const idx = TINGKAT_ORDER.indexOf(tingkat);
  if (idx === -1 || idx === TINGKAT_ORDER.length - 1) return null;
  return TINGKAT_ORDER[idx + 1];
}

// Hitung nilai akhir per 1 record grade (1 mapel) — sama persis dengan calculateFinalGrade di Nilai Siswa (tanpa katrol)
function calcFinalGrade(grade) {
  const all = [];
  ['tugas', 'uh', 'praktek'].forEach(type => {
    for (let i = 1; i <= 10; i++) { const v = grade[`${type}${i}`]; if (v && v > 0) all.push(v); }
  });
  ['nilai_asts', 'nilai_asas', 'nilai_asat', 'nilai_asaj'].forEach(k => { if (grade[k] && grade[k] > 0) all.push(grade[k]); });
  if (!all.length) return null;
  return all.reduce((a, b) => a + b, 0) / all.length;
}

// Rata-rata dari nilai akhir per mapel — sama persis dengan GradeRekapTab (Rekap Nilai Asli)
// grades: semua StudentGrade milik 1 siswa (sudah difilter siswa_id & tahun_ajaran)
// Logika: kelompokkan per mapel_id, hitung finalGrade tiap record, lalu rata-ratakan antar mapel
function calcAvgGrade(grades) {
  if (!grades || grades.length === 0) return null;
  // Kelompokkan per mapel, tiap mapel bisa punya beberapa record (mis. Ganjil & Genap)
  const byMapel = {};
  grades.forEach(g => {
    if (!byMapel[g.mapel_id]) byMapel[g.mapel_id] = [];
    byMapel[g.mapel_id].push(g);
  });
  // Per mapel: rata-rata dari semua record mapel itu
  const mapelAvgs = Object.values(byMapel).map(mapelGrades => {
    const vals = mapelGrades.map(g => calcFinalGrade(g)).filter(v => v != null);
    if (vals.length === 0) return null;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  }).filter(v => v != null);
  if (mapelAvgs.length === 0) return null;
  return mapelAvgs.reduce((a, b) => a + b, 0) / mapelAvgs.length;
}

export default function KenaikanKelas() {
  const queryClient = useQueryClient();
  const { classWord, studentWord } = useSchoolTerminology();
  const { isViewOnly } = usePageLock('kenaikan_kelas');
  const [filterKelas, setFilterKelas] = useState('');
  const [tahunAjaran, setTahunAjaran] = useState('');
  const [nilaiMinimal, setNilaiMinimal] = useState(65);
  const [kelasNaikId, setKelasNaikId] = useState('');
  const [processing, setProcessing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState([]); // id[]
  const [step, setStep] = useState(1); // 1=kriteria, 2=review, 3=done
  const [progress, setProgress] = useState({ current: 0, total: 0, label: '' });

  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: grades = [] } = useQuery({ queryKey: ['grades'], queryFn: () => base44.entities.StudentGrade.list() });

  const currentClass = classes.find(c => c.id === filterKelas);
  const nextTingkat = currentClass ? getTingkatNext(currentClass.tingkat) : null;
  const nextClasses = classes.filter(c => c.tingkat === nextTingkat);

  // Siswa di kelas yang dipilih
  const studentsInClass = useMemo(() =>
    students.filter(s => s.kelas_id === filterKelas && !s.tanggal_keluar && !s.alasan_keluar),
    [students, filterKelas]
  );

  // Hitung rata-rata nilai per siswa
  const studentResults = useMemo(() => {
    return studentsInClass.map(s => {
      const siswaGrades = grades.filter(g =>
        g.siswa_id === s.id &&
        (!tahunAjaran || g.tahun_ajaran === tahunAjaran)
      );
      const avg = calcAvgGrade(siswaGrades);
      const lulus = avg != null ? avg >= nilaiMinimal : null;
      return { ...s, avg, lulus };
    });
  }, [studentsInClass, grades, tahunAjaran, nilaiMinimal]);

  const lulusList = studentResults.filter(s => s.lulus === true);
  const tidakLulusList = studentResults.filter(s => s.lulus === false);
  const belumAdaNilai = studentResults.filter(s => s.lulus === null);

  const [modeManual, setModeManual] = useState(false);

  const selectableList = modeManual ? studentResults : lulusList;
  const allSelected = selectedStudents.length === selectableList.length && selectableList.length > 0;

  const toggleSelect = (id) => {
    setSelectedStudents(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };
  const toggleAll = () => {
    if (allSelected) setSelectedStudents([]);
    else setSelectedStudents(selectableList.map(s => s.id));
  };

  const handleProsesKenaikan = async () => {
    if (!kelasNaikId) { toast.error(`Pilih ${classWord.toLowerCase()} tujuan terlebih dahulu`); return; }
    if (selectedStudents.length === 0) { toast.error(`Pilih minimal 1 ${studentWord.toLowerCase()}`); return; }
    setConfirmOpen(true);
  };

  const doProcess = async () => {
    setConfirmOpen(false);
    setProcessing(true);
    setProgress({ current: 0, total: selectedStudents.length, label: '' });
    try {
      let success = 0;
      for (const id of selectedStudents) {
        const s = students.find(st => st.id === id);
        setProgress({ current: success + 1, total: selectedStudents.length, label: s?.nama || id });
        await base44.entities.Student.update(id, { kelas_id: kelasNaikId });
        success++;
      }
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success(`${success} ${studentWord.toLowerCase()} berhasil dinaikkan ke ${classWord.toLowerCase()} ${classes.find(c => c.id === kelasNaikId)?.nama_kelas}`);
      setStep(3);
      setSelectedStudents([]);
    } catch (e) {
      toast.error(`Terjadi kesalahan saat memproses kenaikan ${classWord.toLowerCase()}`);
    } finally {
      setProcessing(false);
      setProgress({ current: 0, total: 0, label: '' });
    }
  };

  const reset = () => {
    setStep(1);
    setFilterKelas('');
    setKelasNaikId('');
    setSelectedStudents([]);
    setTahunAjaran('');
    setNilaiMinimal(65);
  };

  // Tahun ajaran unik dari data nilai
  const tahunAjaranOptions = [...new Set(grades.map(g => g.tahun_ajaran).filter(Boolean))].sort().reverse();

  return (
    <div>
      <PageHeader
        title={`Kenaikan ${classWord}`}
        description={`Proses kenaikan ${classWord.toLowerCase()} ${studentWord.toLowerCase()} secara massal berdasarkan nilai akhir`}
        actions={step === 3 && (
          <Button onClick={reset} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Proses Baru
          </Button>
        )}
      />

      {/* Step 3 — Selesai */}
      {step === 3 && (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Kenaikan {classWord} Berhasil!</h2>
          <p className="text-gray-500 text-center max-w-md">Data {classWord.toLowerCase()} {studentWord.toLowerCase()} telah diperbarui secara otomatis. Klik "Proses Baru" untuk melakukan kenaikan {classWord.toLowerCase()} berikutnya.</p>
          <Button onClick={reset} className="bg-blue-600 hover:bg-blue-700 mt-2">
            <RefreshCw className="w-4 h-4 mr-2" />
            Proses Baru
          </Button>
        </div>
      )}

      {step !== 3 && (
        <div className="space-y-6">
          {/* Panel Kriteria */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                Kriteria Kenaikan {classWord}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-xs text-gray-600 mb-1 block">{classWord} Asal *</Label>
                  <Select value={filterKelas} onValueChange={v => { setFilterKelas(v); setSelectedStudents([]); setKelasNaikId(''); }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih kelas asal" />
                    </SelectTrigger>
                    <SelectContent>
                      {classes.map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs text-gray-600 mb-1 block">Tahun Ajaran</Label>
                  <Select value={tahunAjaran} onValueChange={setTahunAjaran}>
                    <SelectTrigger>
                      <SelectValue placeholder="Semua tahun ajaran" />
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
                  <Label className="text-xs text-gray-600 mb-1 block">Nilai Minimal Naik {classWord}</Label>
                  <Input
                    type="number"
                    min={0} max={100}
                    value={nilaiMinimal}
                    onChange={e => setNilaiMinimal(Number(e.target.value))}
                  />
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
                        <p className="text-xs text-green-500">Naik {classWord}</p>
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
                        <p className="text-xs text-red-400">Tidak Naik</p>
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

              {/* Daftar Siswa */}
              <Card>
                <CardHeader>
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <GraduationCap className="w-5 h-5 text-purple-600" />
                      Daftar {studentWord} — {currentClass?.nama_kelas}
                    </CardTitle>
                    <div className="flex items-center gap-2 text-sm ml-auto md:ml-0">
                      <button
                        type="button"
                        onClick={() => { setModeManual(false); setSelectedStudents([]); }}
                        className={`px-3 py-1 rounded-full border text-xs font-medium transition-colors ${!modeManual ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-500 border-gray-300 hover:bg-gray-50'}`}
                      >
                        Otomatis
                      </button>
                      <button
                        type="button"
                        onClick={() => { setModeManual(true); setSelectedStudents([]); }}
                        className={`px-3 py-1 rounded-full border text-xs font-medium transition-colors ${modeManual ? 'bg-purple-600 text-white border-purple-600' : 'bg-white text-gray-500 border-gray-300 hover:bg-gray-50'}`}
                      >
                        Pilih Manual
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      {nextClasses.length > 0 ? (
                        <Select value={kelasNaikId} onValueChange={setKelasNaikId}>
                          <SelectTrigger className="w-52">
                            <SelectValue placeholder={`${classWord} tujuan naik...`} />
                          </SelectTrigger>
                          <SelectContent>
                            {nextClasses.map(c => (
                              <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <span className="text-xs text-gray-400 italic">
                          {nextTingkat ? `Tidak ada kelas tingkat ${nextTingkat}` : 'Kelas tertinggi / tidak ada tingkat berikutnya'}
                        </span>
                      )}
                      <Button
                        onClick={handleProsesKenaikan}
                        disabled={isViewOnly || processing || selectedStudents.length === 0 || !kelasNaikId}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <ArrowRight className="w-4 h-4 mr-2" />
                        Naikkan {selectedStudents.length > 0 ? `(${selectedStudents.length})` : ''} {studentWord}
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
                            <input
                              type="checkbox"
                              checked={allSelected}
                              onChange={toggleAll}
                              className="rounded"
                              disabled={lulusList.length === 0}
                            />
                          </th>
                          <th className="px-4 py-3 text-left font-semibold text-gray-600">Nama {studentWord}</th>
                          <th className="px-4 py-3 text-left font-semibold text-gray-600">NIS</th>
                          <th className="px-4 py-3 text-center font-semibold text-gray-600">Rata-rata Nilai</th>
                          <th className="px-4 py-3 text-center font-semibold text-gray-600">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {studentResults.length === 0 && (
                          <tr>
                            <td colSpan={5} className="px-4 py-8 text-center text-gray-400">Tidak ada {studentWord.toLowerCase()} di {classWord.toLowerCase()} ini</td>
                          </tr>
                        )}
                        {studentResults.map(s => (
                          <tr key={s.id} className={`hover:bg-gray-50 transition-colors ${selectedStudents.includes(s.id) ? 'bg-green-50' : ''}`}>
                            <td className="px-4 py-3">
                              {(modeManual || s.lulus === true) && (
                                <input
                                  type="checkbox"
                                  checked={selectedStudents.includes(s.id)}
                                  onChange={() => toggleSelect(s.id)}
                                  className="rounded"
                                />
                              )}
                            </td>
                            <td className="px-4 py-3 font-medium text-gray-800">{s.nama}</td>
                            <td className="px-4 py-3 text-gray-500 font-mono">{s.nis || '-'}</td>
                            <td className="px-4 py-3 text-center">
                              {s.avg != null ? (
                                <span className={`font-bold text-base ${s.avg >= nilaiMinimal ? 'text-green-600' : 'text-red-500'}`}>
                                  {s.avg.toFixed(1)}
                                </span>
                              ) : (
                                <span className="text-gray-400 text-xs">Belum ada nilai</span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-center">
                              {s.lulus === true && <Badge className="bg-green-100 text-green-700 border-0">Naik {classWord}</Badge>}
                              {s.lulus === false && <Badge className="bg-red-100 text-red-600 border-0">Tidak Naik</Badge>}
                              {s.lulus === null && <Badge className="bg-yellow-100 text-yellow-700 border-0">Belum Ada Nilai</Badge>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {nextClasses.length === 0 && nextTingkat === null && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-700 flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span>{classWord} ini merupakan tingkat tertinggi. Gunakan modul <strong>Kelulusan {studentWord}</strong> untuk memproses {studentWord.toLowerCase()} lulus/keluar.</span>
                </div>
              )}
            </>
          )}

          {!filterKelas && (
            <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-400">
              <GraduationCap className="w-16 h-16 text-gray-200" />
              <p className="text-sm">Pilih {classWord.toLowerCase()} asal untuk memulai proses kenaikan {classWord.toLowerCase()}</p>
            </div>
          )}
        </div>
      )}

      <ProcessProgressOverlay
        open={processing}
        title={`Kenaikan ${classWord}`}
        current={progress.current}
        total={progress.total}
        currentLabel={progress.label}
        statusLabel={`Menaikkan ${studentWord.toLowerCase()} ke ${classWord.toLowerCase()} tujuan`}
      />

      {/* Konfirmasi */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Konfirmasi Kenaikan {classWord}</AlertDialogTitle>
            <AlertDialogDescription>
              Anda akan menaikkan <strong>{selectedStudents.length} {studentWord.toLowerCase()}</strong> dari <strong>{currentClass?.nama_kelas}</strong> ke <strong>{classes.find(c => c.id === kelasNaikId)?.nama_kelas}</strong>. Data {classWord.toLowerCase()} {studentWord.toLowerCase()} akan diperbarui secara otomatis. Lanjutkan?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={doProcess} className="bg-green-600 hover:bg-green-700">
              Ya, Proses Kenaikan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}