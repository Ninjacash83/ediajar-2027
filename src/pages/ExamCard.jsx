import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Printer, CreditCard, Users, Filter, DoorOpen } from 'lucide-react';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import { subjectsForClass } from '@/lib/examCardSchedule';
import { printExamCards, CARDS_PER_PAGE } from '@/lib/examCardPrint';

export default function ExamCard() {
  const { isViewOnly } = usePageLock('exam_card');
  const { classWord, studentWord } = useSchoolTerminology();
  const [selectedExamId, setSelectedExamId] = useState('');
  const [filterSesi, setFilterSesi] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [showClassPrint, setShowClassPrint] = useState(false);
  const [showRoomPrint, setShowRoomPrint] = useState(false);

  const { data: examNames = [] } = useQuery({
    queryKey: ['examNames'],
    queryFn: () => base44.entities.ExamName.list(),
  });

  const { data: examSchedules = [] } = useQuery({
    queryKey: ['examSchedules'],
    queryFn: () => base44.entities.ExamSchedule.list(),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const p = await base44.entities.SchoolProfile.list();
      return p[0] || null;
    },
  });

  const selectedExamName = examNames.find(e => e.id === selectedExamId);

  const matchedScheduleIds = examSchedules
    .filter(s => s.nama_ujian === selectedExamName?.nama_ujian)
    .map(s => s.id);

  const { data: participants = [], isLoading } = useQuery({
    queryKey: ['examParticipants', selectedExamId],
    queryFn: async () => {
      if (!selectedExamId || matchedScheduleIds.length === 0) return [];
      const all = await Promise.all(
        matchedScheduleIds.map(id => base44.entities.ExamParticipant.filter({ exam_schedule_id: id }))
      );
      return all.flat();
    },
    enabled: !!selectedExamId,
  });

  const getClassName = (classId) => classes.find(c => c.id === classId)?.nama_kelas || '-';
  const getStudent = (id) => students.find(s => s.id === id);

  // Get schedule details for a participant
  const getScheduleDetails = (examScheduleId) => {
    const schedule = examSchedules.find(s => s.id === examScheduleId);
    if (!schedule) return null;
    return schedule;
  };

  const HARI_ORDER = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

  // Get all schedules for the selected exam, sorted by day starting Monday
  const examScheduleList = examSchedules
    .filter(s => s.nama_ujian === selectedExamName?.nama_ujian)
    .sort((a, b) => {
      const ai = HARI_ORDER.indexOf(a.hari);
      const bi = HARI_ORDER.indexOf(b.hari);
      if (ai !== bi) return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      // same day: sort by date
      return (a.tanggal || '').localeCompare(b.tanggal || '');
    });

  const school = schoolProfile || {};
  const jabatanKepala = school.jenis_sekolah === 'Madrasah'
    ? 'Kepala Madrasah'
    : school.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah';
  const tanggalCetak = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const kotaTanggal = [school.kabupaten, tanggalCetak].filter(Boolean).join(', ');

  // Susun baris jadwal untuk satu peserta — hanya mapel kelas peserta yang ditampilkan
  const buildScheduleRows = (student, sesi) => {
    const className = student ? getClassName(student.kelas_id) : '';
    const sn = (sesi || 'Sesi 1').replace('Sesi ', '');
    return examScheduleList
      .map((s) => {
        const j1m = s[`sesi${sn}_jam1_mulai`];
        const j1s = s[`sesi${sn}_jam1_selesai`];
        const j2m = s[`sesi${sn}_jam2_mulai`];
        const j2s = s[`sesi${sn}_jam2_selesai`];
        const j3m = s[`sesi${sn}_jam3_mulai`];
        const j3s = s[`sesi${sn}_jam3_selesai`];
        const waktuJam1 = j1m && j1s ? `${j1m.replace(':', '.')}-${j1s.replace(':', '.')}` : '';
        const waktuJam2 = j2m && j2s ? `${j2m.replace(':', '.')}-${j2s.replace(':', '.')}` : '';
        const waktuJam3 = j3m && j3s ? `${j3m.replace(':', '.')}-${j3s.replace(':', '.')}` : '';
        return {
          id: s.id,
          hari: s.hari,
          tanggal: s.tanggal ? new Date(s.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' }) : '-',
          mapel: subjectsForClass(s.mata_pelajaran, className, classes),
          waktu: [waktuJam1, waktuJam2, waktuJam3].filter(Boolean).join(' / ') || '-',
        };
      })
      .filter((r) => r.mapel.length > 0);
  };

  const allSesi = [...new Set(participants.map(p => p.sesi).filter(Boolean))].sort();
  const allKelasIds = [...new Set(participants.map(p => {
    const st = getStudent(p.student_id);
    return st?.kelas_id;
  }).filter(Boolean))];

  // Deduplikasi: ambil satu record per student_id
  const uniqueParticipantMap = new Map();
  for (const p of participants) {
    if (!uniqueParticipantMap.has(p.student_id)) {
      uniqueParticipantMap.set(p.student_id, p);
    }
  }
  const uniqueParticipants = [...uniqueParticipantMap.values()];

  const filteredParticipants = uniqueParticipants.filter(p => {
    const st = getStudent(p.student_id);
    const sesiMatch = !filterSesi || p.sesi === filterSesi;
    const kelasMatch = !filterKelas || st?.kelas_id === filterKelas;
    return sesiMatch && kelasMatch;
  }).sort((a, b) => {
    if (a.sesi !== b.sesi) return (a.sesi || '').localeCompare(b.sesi || '');
    return (a.nomor_peserta || '').localeCompare(b.nomor_peserta || '');
  });

  const sortParticipants = (list) => [...list].sort((a, b) => {
    if (a.sesi !== b.sesi) return (a.sesi || '').localeCompare(b.sesi || '');
    return (a.nomor_peserta || '').localeCompare(b.nomor_peserta || '');
  });

  const printCards = (list) => {
    printExamCards({
      participants: sortParticipants(list),
      getStudent,
      getClassName,
      school,
      examName: selectedExamName,
      studentWord,
      classWord,
    });
  };

  const classPrintOptions = allKelasIds
    .map(id => ({
      id,
      nama: getClassName(id),
      jumlah: uniqueParticipants.filter(p => getStudent(p.student_id)?.kelas_id === id).length,
    }))
    .sort((a, b) => a.nama.localeCompare(b.nama));

  const roomPrintOptions = [...new Set(uniqueParticipants.map(p => p.ruangan).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'id', { numeric: true }))
    .map(ruang => ({
      ruang,
      jumlah: uniqueParticipants.filter(p => p.ruangan === ruang).length,
    }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title="🪪 Kartu Peserta Ujian"
          description="Generate dan cetak kartu peserta ujian untuk setiap siswa"
          actions={
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() => printCards(uniqueParticipants)}
                disabled={!selectedExamId || uniqueParticipants.length === 0}
                className="bg-gradient-to-r from-blue-700 to-blue-800 hover:from-blue-800 hover:to-blue-900 shadow-md"
              >
                <Printer className="w-4 h-4 mr-2" />
                Cetak Semua{uniqueParticipants.length > 0 ? ` (${uniqueParticipants.length})` : ''}
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowClassPrint(true)}
                disabled={!selectedExamId || uniqueParticipants.length === 0}
                className="border-blue-300 text-blue-800 hover:bg-blue-50"
              >
                <Users className="w-4 h-4 mr-2" />
                Cetak Per {classWord}
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowRoomPrint(true)}
                disabled={!selectedExamId || uniqueParticipants.length === 0}
                className="border-purple-300 text-purple-800 hover:bg-purple-50"
              >
                <DoorOpen className="w-4 h-4 mr-2" />
                Cetak Per Ruang
              </Button>
            </div>
          }
        />

        {/* Filter Panel */}
        <div className="bg-white rounded-2xl border-2 shadow p-4 mb-5 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[220px]">
            <Label className="text-sm font-semibold text-gray-700 mb-1 block">Pilih Ujian</Label>
            <Select value={selectedExamId} onValueChange={v => { setSelectedExamId(v); setFilterSesi(''); setFilterKelas(''); }}>
              <SelectTrigger>
                <SelectValue placeholder="-- Pilih nama ujian --" />
              </SelectTrigger>
              <SelectContent>
                {examNames.map(e => (
                  <SelectItem key={e.id} value={e.id}>{e.nama_ujian}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedExamId && (
            <>
              <div className="min-w-[150px]">
                <Label className="text-sm font-semibold text-gray-700 mb-1 block">Filter Sesi</Label>
                <Select value={filterSesi} onValueChange={setFilterSesi}>
                  <SelectTrigger>
                    <SelectValue placeholder="Semua Sesi" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={null}>Semua Sesi</SelectItem>
                    {allSesi.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="min-w-[160px]">
                <Label className="text-sm font-semibold text-gray-700 mb-1 block">Cetak Per {classWord}</Label>
                <Select value={filterKelas} onValueChange={setFilterKelas}>
                  <SelectTrigger>
                    <SelectValue placeholder={`Semua ${classWord}`} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={null}>Semua {classWord}</SelectItem>
                    {allKelasIds.map(id => (
                      <SelectItem key={id} value={id}>{getClassName(id)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-500 pb-1">
                <Users className="w-4 h-4" />
                <span className="font-semibold text-blue-700">{filteredParticipants.length}</span> kartu siap dicetak
              </div>
            </>
          )}
        </div>

        {/* Empty State */}
        {!selectedExamId ? (
          <div className="bg-white rounded-2xl border-2 shadow p-16 text-center text-gray-400">
            <CreditCard className="w-14 h-14 mx-auto mb-3 opacity-20" />
            <p className="text-lg font-medium">Pilih nama ujian untuk melihat kartu peserta</p>
          </div>
        ) : isLoading ? (
          <div className="bg-white rounded-2xl border-2 shadow p-16 text-center text-gray-400">Memuat data...</div>
        ) : filteredParticipants.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 shadow p-16 text-center text-gray-400">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>Belum ada peserta untuk ujian ini</p>
          </div>
        ) : (
          <>
            {/* Preview Info */}
            <div className="flex items-center gap-2 mb-4 text-sm text-gray-500">
              <Filter className="w-4 h-4" />
              <span>Pratinjau kartu — cetak A4, {CARDS_PER_PAGE} kartu per halaman (2 kolom × 4 baris)</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredParticipants.map((p) => {
                const student = getStudent(p.student_id);

                return (
                  <div key={p.id} className="bg-white rounded-xl border-2 border-blue-900 shadow-md overflow-hidden">
                    {/* Card Header */}
                    <div className="bg-blue-900 text-white px-4 py-2 flex items-center gap-3">
                      {school.logo_url ? (
                        <img src={school.logo_url} className="w-10 h-10 object-contain bg-white rounded p-0.5" alt="logo" />
                      ) : (
                        <CreditCard className="w-8 h-8 opacity-60" />
                      )}
                      <div className="flex-1 text-center">
                        <div className="font-bold text-xs uppercase tracking-wide">{school.nama_sekolah || 'NAMA SEKOLAH'}</div>
                        {school.jalan && <div className="text-xs opacity-70">{school.jalan}</div>}
                      </div>
                    </div>

                    {/* Kartu Label */}
                    <div className="bg-blue-700 text-white text-center text-xs font-bold tracking-widest py-1 uppercase">
                      Kartu Peserta Ujian
                    </div>

                    <div className="p-4 flex gap-3">
                      {/* Info */}
                      <div className="flex-1 space-y-1 text-xs">
                        <div className="flex gap-1">
                          <span className="w-24 font-bold text-gray-600 flex-shrink-0">No. Peserta</span>
                          <span className="font-bold text-blue-900 text-base leading-none">{p.nomor_peserta || '-'}</span>
                        </div>
                        <div className="flex gap-1">
                          <span className="w-24 font-bold text-gray-600 flex-shrink-0">Nama {studentWord}</span>
                          <span className="font-semibold">{student?.nama || '-'}</span>
                        </div>
                        <div className="flex gap-1">
                          <span className="w-24 font-bold text-gray-600 flex-shrink-0">NIS / NISN</span>
                          <span>{student?.nis || '-'} / {student?.nisn || '-'}</span>
                        </div>
                        <div className="flex gap-1">
                          <span className="w-24 font-bold text-gray-600 flex-shrink-0">{classWord}</span>
                          <span>{student ? getClassName(student.kelas_id) : '-'}</span>
                        </div>
                        <div className="flex gap-1">
                          <span className="w-24 font-bold text-gray-600 flex-shrink-0">Sesi</span>
                          <span className="font-bold text-purple-700">{p.sesi || '-'}</span>
                        </div>
                        <div className="flex gap-1">
                          <span className="w-24 font-bold text-gray-600 flex-shrink-0">Ruangan</span>
                          <span className="font-semibold">{p.ruangan || '-'}</span>
                        </div>
                        {p.username && (
                          <div className="flex gap-1">
                            <span className="w-24 font-bold text-gray-600 flex-shrink-0">Username</span>
                            <span>{p.username}</span>
                          </div>
                        )}
                        <div className="flex gap-1">
                          <span className="w-24 font-bold text-gray-600 flex-shrink-0">Password</span>
                          <span className="font-mono font-bold text-blue-800">{p.password || '-'}</span>
                        </div>
                      </div>
                      {/* Photo Box */}
                      <div className="w-14 h-16 border border-gray-300 flex items-center justify-center text-xs text-gray-400 text-center flex-shrink-0 rounded overflow-hidden bg-gray-50">
                        {student?.foto_url
                          ? <img src={student.foto_url} alt="foto" className="w-full h-full object-cover" />
                          : <span>3x4</span>
                        }
                      </div>
                    </div>

                    {/* Exam Name Bar */}
                    <div className="mx-4 mb-2 text-center text-xs font-bold text-blue-900 bg-blue-50 border border-blue-200 rounded py-1 px-2">
                      {selectedExamName?.nama_ujian || '-'}
                      {selectedExamName?.tahun_ajaran && <span className="font-normal ml-2">TA {selectedExamName.tahun_ajaran}</span>}
                    </div>

                    {/* Footer */}
                    <div className="px-4 pb-3 flex justify-between items-end text-xs text-gray-500">
                      <div className="space-y-0.5">
                        <div className="font-semibold text-gray-600">Tata Tertib:</div>
                        <div>• Hadir 15 menit sebelum ujian</div>
                        <div>• Bawa kartu ini saat ujian</div>
                        <div>• Dilarang bekerja sama</div>
                      </div>
                      <div className="text-center leading-relaxed">
                        <div>{kotaTanggal}</div>
                        <div>{jabatanKepala}</div>
                        <div className="h-9" />
                        <div className="font-semibold text-gray-800">{school.kepala_sekolah || '(Nama)'}</div>
                        {school.nip_kepala_sekolah && (
                          <div>{(school.nip_type_kepala_sekolah || 'NIP')}. {school.nip_kepala_sekolah}</div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <Dialog open={showClassPrint} onOpenChange={setShowClassPrint}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Cetak Kartu Per {classWord}</DialogTitle>
            <DialogDescription>
              Pilih {classWord.toLowerCase()} yang ingin dicetak. Setiap halaman A4 memuat {CARDS_PER_PAGE} kartu.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 max-h-[60vh] overflow-y-auto">
            {classPrintOptions.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">Belum ada {classWord.toLowerCase()} pada ujian ini</p>
            ) : classPrintOptions.map(c => (
              <div key={c.id} className="flex items-center justify-between gap-3 border rounded-lg px-3 py-2">
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-gray-800 truncate">{c.nama}</div>
                  <div className="text-xs text-gray-500">{c.jumlah} kartu</div>
                </div>
                <Button
                  size="sm"
                  className="bg-blue-700 hover:bg-blue-800"
                  onClick={() => {
                    setShowClassPrint(false);
                    printCards(uniqueParticipants.filter(p => getStudent(p.student_id)?.kelas_id === c.id));
                  }}
                >
                  <Printer className="w-4 h-4 mr-1" />
                  Cetak
                </Button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showRoomPrint} onOpenChange={setShowRoomPrint}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Cetak Kartu Per Ruang</DialogTitle>
            <DialogDescription>
              Pilih ruang ujian yang ingin dicetak. Setiap halaman A4 memuat {CARDS_PER_PAGE} kartu.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 max-h-[60vh] overflow-y-auto">
            {roomPrintOptions.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">Belum ada data ruang pada ujian ini</p>
            ) : roomPrintOptions.map(r => (
              <div key={r.ruang} className="flex items-center justify-between gap-3 border rounded-lg px-3 py-2">
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-gray-800 truncate">{r.ruang}</div>
                  <div className="text-xs text-gray-500">{r.jumlah} kartu</div>
                </div>
                <Button
                  size="sm"
                  className="bg-purple-700 hover:bg-purple-800"
                  onClick={() => {
                    setShowRoomPrint(false);
                    printCards(uniqueParticipants.filter(p => p.ruangan === r.ruang));
                  }}
                >
                  <Printer className="w-4 h-4 mr-1" />
                  Cetak
                </Button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}