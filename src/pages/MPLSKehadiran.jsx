import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ClipboardCheck, Check, Save, X, Printer } from 'lucide-react';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import { toast } from 'sonner';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import useInitialClass from '@/hooks/useInitialClass';
import usePageLock from '@/components/utils/usePageLock';
import ProtectedPage from '@/components/ProtectedPage';
import StudentBackButton from '@/components/student/StudentBackButton';

const STATUS_OPTIONS = ['Hadir', 'Izin', 'Sakit', 'Alpa'];
const statusColor = {
  'Hadir': 'bg-green-100 text-green-700 border-green-200',
  'Izin': 'bg-blue-100 text-blue-700 border-blue-200',
  'Sakit': 'bg-yellow-100 text-yellow-700 border-yellow-200',
  'Alpa': 'bg-red-100 text-red-700 border-red-200',
};

export default function MPLSKehadiran() {
  const { studentWord, classWord, isMadrasah } = useSchoolTerminology();
  const mplsLabel = isMadrasah ? 'MATAMUDA' : 'MPLS';
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split('T')[0];
  const [selectedKelas, setSelectedKelas] = useState('');
  const [selectedTanggal, setSelectedTanggal] = useState(today);
  const [attendance, setAttendance] = useState({});
  const [savedRecords, setSavedRecords] = useState({});
  const { isViewOnly, canCreate } = usePageLock('mpls_kehadiran');

  const studentIdentity = (() => {
    try {
      const saved = localStorage.getItem('app_identity');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  })();

  const { initialClassId, initialClasses, classes, schoolProfile } = useInitialClass();

  useEffect(() => {
    if (initialClassId && !selectedKelas) {
      setSelectedKelas(initialClassId);
    }
  }, [initialClassId]);
  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });
  const { data: existingAttendance = [] } = useQuery({
    queryKey: ['mplsAttendance', selectedKelas, selectedTanggal],
    queryFn: () => selectedKelas && selectedTanggal
      ? base44.entities.StudentAttendance.filter({ kelas_id: selectedKelas })
      : Promise.resolve([]),
    enabled: !!selectedKelas && !!selectedTanggal,
  });

  const { data: myAttendance = [] } = useQuery({
    queryKey: ['mplsMyAttendance', studentIdentity?.id],
    queryFn: () => studentIdentity?.id
      ? base44.entities.StudentAttendance.filter({ siswa_id: studentIdentity.id })
      : Promise.resolve([]),
    enabled: !!studentIdentity?.id && isViewOnly,
  });

  const myMplsAttendance = myAttendance
    .filter(a => a.keterangan?.includes('MPLS'))
    .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));

  const classStudents = students.filter(s => s.kelas_id === selectedKelas);

  useEffect(() => {
    if (!selectedKelas || !selectedTanggal) return;
    const dayRecords = existingAttendance.filter(a => a.tanggal === selectedTanggal && a.keterangan?.includes('MPLS'));
    const map = {};
    const savedMap = {};
    dayRecords.forEach(r => {
      map[r.siswa_id] = r.status || 'Hadir';
      savedMap[r.siswa_id] = r;
    });
    classStudents.forEach(s => {
      if (!map[s.id]) map[s.id] = 'Hadir';
    });
    setAttendance(map);
    setSavedRecords(savedMap);
  }, [existingAttendance, selectedKelas, selectedTanggal]);

  const handlePrint = () => {
    if (!selectedKelas || classStudents.length === 0) {
      toast.error(`Pilih ${classWord.toLowerCase()} terlebih dahulu`);
      return;
    }
    const rows = classStudents.map((s, idx) => [
      String(idx + 1),
      s.nama || '-',
      s.nis || '-',
      attendance[s.id] || 'Hadir',
    ]);
    exportTableToPDF(
      `Kehadiran ${mplsLabel}`,
      ['No', `Nama ${studentWord}`, 'NIS', 'Status Kehadiran'],
      rows,
      `${classWord}: ${classes.find(c => c.id === selectedKelas)?.nama_kelas || '-'} • Tanggal: ${new Date(selectedTanggal).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`,
      '',
      schoolProfile
    );
  };

  const setStatus = (siswaId, status) => {
    setAttendance(prev => ({ ...prev, [siswaId]: status }));
  };

  const saveAll = async () => {
    if (!selectedKelas || !selectedTanggal) {
      toast.error(`Pilih ${classWord.toLowerCase()} dan tanggal terlebih dahulu`);
      return;
    }
    try {
      const tasks = classStudents.map(s => async () => {
        const status = attendance[s.id] || 'Hadir';
        const existing = savedRecords[s.id];
        if (existing) {
          if (existing.status !== status) {
            await base44.entities.StudentAttendance.update(existing.id, { ...existing, status, tanggal: selectedTanggal });
          }
        } else {
          await base44.entities.StudentAttendance.create({
            siswa_id: s.id,
            kelas_id: selectedKelas,
            tanggal: selectedTanggal,
            status,
            keterangan: 'MPLS',
          });
        }
      });
      const batchPromises = async (ts, size = 5) => {
        for (let i = 0; i < ts.length; i += size) {
          await Promise.all(ts.slice(i, i + size).map(t => t()));
        }
      };
      await batchPromises(tasks);
      queryClient.invalidateQueries({ queryKey: ['mplsAttendance'] });
      toast.success(`Kehadiran ${classStudents.length} ${studentWord.toLowerCase()} tersimpan`);
    } catch {
      toast.error('Gagal menyimpan kehadiran');
    }
  };

  const summary = STATUS_OPTIONS.map(st => ({
    status: st,
    count: Object.values(attendance).filter(v => v === st).length,
  }));

  return (
    <ProtectedPage title="Kehadiran MPLS">
    <StudentBackButton />
    <div>
      <PageHeader
        title={`Kehadiran ${mplsLabel}`}
        description={`Pencatatan kehadiran ${studentWord.toLowerCase()} selama ${isMadrasah ? "Masa Ta'aruf Murid Madrasah" : 'Masa Pengenalan Lingkungan Sekolah'}`}
        actions={!isViewOnly && <Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-1" /> Cetak PDF</Button>}
      />

      {!isViewOnly && (
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label className="text-sm font-medium mb-1 block">{classWord} *</Label>
              <Select value={selectedKelas} onValueChange={setSelectedKelas}>
                <SelectTrigger className="w-full"><SelectValue placeholder={`Pilih ${classWord}`} /></SelectTrigger>
                <SelectContent>
                  {initialClasses.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm font-medium mb-1 block">Tanggal *</Label>
              <input type="date" value={selectedTanggal} onChange={e => setSelectedTanggal(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" />
            </div>
            <div className="flex items-end">
              <Button onClick={saveAll} disabled={!canCreate || !selectedKelas || classStudents.length === 0} className="w-full bg-blue-600 hover:bg-blue-700">
                <Save className="w-4 h-4 mr-1" /> Simpan Kehadiran
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      )}

      {isViewOnly && (
        <>
          <div className="grid grid-cols-4 gap-3 mb-4">
            {STATUS_OPTIONS.map(st => (
              <Card key={st} className={`border-2 ${statusColor[st]}`}>
                <CardContent className="pt-4 text-center">
                  <p className="text-2xl font-bold">{myMplsAttendance.filter(a => a.status === st).length}</p>
                  <p className="text-xs">{st}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardContent className="p-0">
              {myMplsAttendance.length === 0 ? (
                <div className="py-12 text-center text-gray-400">
                  <ClipboardCheck className="w-12 h-12 mx-auto mb-3 text-gray-200" />
                  <p>Belum ada catatan kehadiran {mplsLabel} Anda</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="w-12">No</TableHead>
                      <TableHead>Tanggal</TableHead>
                      <TableHead className="text-center">Status Kehadiran</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {myMplsAttendance.map((a, idx) => (
                      <TableRow key={a.id} className="hover:bg-gray-50">
                        <TableCell className="text-gray-400">{idx + 1}</TableCell>
                        <TableCell className="font-medium text-gray-800">
                          {a.tanggal ? new Date(a.tanggal).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '-'}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge className={statusColor[a.status] || 'bg-gray-100'}>{a.status || 'Hadir'}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {!isViewOnly && (
      <>
      {selectedKelas && (
        <>
          <div className="grid grid-cols-4 gap-3 mb-4">
            {summary.map(s => (
              <Card key={s.status} className={`border-2 ${statusColor[s.status]}`}>
                <CardContent className="pt-4 text-center">
                  <p className="text-2xl font-bold">{s.count}</p>
                  <p className="text-xs">{s.status}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardContent className="p-0">
              {classStudents.length === 0 ? (
                <div className="py-12 text-center text-gray-400">
                  <ClipboardCheck className="w-12 h-12 mx-auto mb-3 text-gray-200" />
                  <p>Tidak ada {studentWord.toLowerCase()} di {classWord.toLowerCase()} ini</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="w-12">No</TableHead>
                      <TableHead>Nama {studentWord}</TableHead>
                      <TableHead>NIS</TableHead>
                      <TableHead className="text-center">Status Kehadiran</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {classStudents.map((s, idx) => (
                      <TableRow key={s.id} className="hover:bg-gray-50">
                        <TableCell className="text-gray-400">{idx + 1}</TableCell>
                        <TableCell className="font-medium text-gray-800">{s.nama}</TableCell>
                        <TableCell className="text-gray-500 font-mono text-xs">{s.nis || '-'}</TableCell>
                        <TableCell>
                          <div className="flex justify-center gap-1">
                            {STATUS_OPTIONS.map(st => (
                              <button
                                key={st}
                                onClick={() => setStatus(s.id, st)}
                                disabled={isViewOnly}
                                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                                  attendance[s.id] === st
                                    ? statusColor[st]
                                    : 'bg-white text-gray-400 border-gray-200 hover:bg-gray-50'
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {!selectedKelas && (
        <Card>
          <CardContent className="py-12 text-center text-gray-400">
            <ClipboardCheck className="w-12 h-12 mx-auto mb-3 text-gray-200" />
            <p>Pilih {classWord.toLowerCase()} untuk mencatat kehadiran MPLS</p>
          </CardContent>
        </Card>
      )}
      </>
      )}
    </div>
    </ProtectedPage>
  );
}