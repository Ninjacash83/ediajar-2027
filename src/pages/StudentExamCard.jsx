import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ArrowLeft, CreditCard, Printer, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const STORAGE_KEY = 'app_identity';

export default function StudentExamCard() {
  const navigate = useNavigate();
  const [identity, setIdentity] = useState(null);
  const [selectedExamId, setSelectedExamId] = useState('');
  const printRef = useRef(null);
  const { studentWord, headWord } = useSchoolTerminology();

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const id = saved ? JSON.parse(saved) : null;
      if (!id || id.type === 'Siswa') {
        // Kebijakan pengelolaan ujian: Kartu Ujian tidak tersedia untuk siswa
        navigate(id?.type === 'Siswa' ? '/StudentDashboard' : '/FakeLogin', { replace: true });
        return;
      }
      setIdentity(id);
    } catch {
      navigate('/FakeLogin', { replace: true });
    }
  }, [navigate]);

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
    enabled: !!identity,
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });

  const studentData = students.find(s => s.id === identity?.id);

  const selectedExamName = examNames.find(e => e.id === selectedExamId);
  const matchedScheduleIds = examSchedules
    .filter(s => s.nama_ujian === selectedExamName?.nama_ujian)
    .map(s => s.id);

  const { data: participants = [], isLoading } = useQuery({
    queryKey: ['examParticipantsStudent', selectedExamId, identity?.id],
    queryFn: async () => {
      if (!selectedExamId || matchedScheduleIds.length === 0 || !identity?.id) return [];
      const all = await Promise.all(
        matchedScheduleIds.map(id => base44.entities.ExamParticipant.filter({ exam_schedule_id: id, student_id: identity.id }))
      );
      return all.flat();
    },
    enabled: !!selectedExamId && !!identity?.id,
  });

  const HARI_ORDER = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  const examScheduleList = examSchedules
    .filter(s => s.nama_ujian === selectedExamName?.nama_ujian)
    .sort((a, b) => {
      const ai = HARI_ORDER.indexOf(a.hari);
      const bi = HARI_ORDER.indexOf(b.hari);
      if (ai !== bi) return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      return (a.tanggal || '').localeCompare(b.tanggal || '');
    });

  // Ambil satu record peserta (deduplikasi)
  const myCard = participants[0] || null;

  const getClassName = (classId) => classes.find(c => c.id === classId)?.nama_kelas || '-';
  const school = schoolProfile || {};

  const handlePrint = () => {
    if (!printRef.current) return;
    const printContents = printRef.current.innerHTML;
    const html = `<!DOCTYPE html>
<html><head><title>Kartu Ujian</title>
<style>
  @page { size: A5; margin: 10mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, sans-serif; font-size: 10px; background: white; }
  .card { border: 2px solid #1e3a5f; border-radius: 6px; padding: 10px; background: white; }
  .card-header { display: flex; align-items: center; gap: 6px; border-bottom: 2px solid #1e3a5f; padding-bottom: 6px; margin-bottom: 6px; }
  .card-header img { flex-shrink: 0; }
  .card-header-info { flex: 1; text-align: center; }
  .school-name { font-size: 9px; font-weight: bold; text-transform: uppercase; color: #1e3a5f; line-height: 1.2; }
  .card-title { text-align: center; background: #1e3a5f; color: white; font-weight: bold; font-size: 9px; padding: 3px 0; border-radius: 3px; margin-bottom: 6px; letter-spacing: 1px; text-transform: uppercase; }
  .info-row { display: flex; margin-bottom: 3px; font-size: 9px; }
  .info-label { width: 90px; font-weight: bold; color: #333; flex-shrink: 0; }
  .info-colon { width: 10px; flex-shrink: 0; }
  .info-value { flex: 1; border-bottom: 1px dotted #aaa; color: #111; }
  .info-value.highlight { font-weight: bold; color: #1e3a5f; font-size: 11px; }
  .schedule-section { margin-top: 5px; border: 1px solid #ccc; border-radius: 3px; overflow: hidden; }
  .schedule-header { background: #e8f0fe; font-size: 8px; font-weight: bold; padding: 2px 5px; color: #1e3a5f; text-align: center; }
  .schedule-table { width: 100%; border-collapse: collapse; }
  .schedule-table th { background: #1e3a5f; color: white; font-size: 7.5px; padding: 2px 3px; text-align: center; border: 1px solid #2e4a6f; }
  .schedule-table td { font-size: 7.5px; padding: 2px 3px; border: 1px solid #ccc; text-align: center; }
  .schedule-table tr:nth-child(even) td { background: #f5f8ff; }
  .card-footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 6px; padding-top: 5px; border-top: 1px solid #ccc; }
  .sig-box { text-align: center; font-size: 7.5px; }
  .sig-line { border-top: 1px solid #333; width: 90px; margin-top: 18px; padding-top: 2px; }
  .photo-box { width: 45px; height: 55px; border: 1px solid #aaa; display: flex; align-items: center; justify-content: center; font-size: 7px; color: #888; flex-shrink: 0; text-align: center; background: #f9f9f9; }
  @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
</style></head>
<body>${printContents}</body></html>`;
    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
    w.onload = () => w.print();
  };

  if (!identity) return null;

  return (
    <div className="min-h-screen bg-[#111b21]">
      {/* Header */}
      <div className="bg-[#202c33] px-4 py-4 flex items-center gap-3 sticky top-0 z-10 shadow-lg">
        <button onClick={() => navigate('/StudentDashboard')} className="text-[#8696a0] hover:text-white p-1">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <CreditCard className="w-5 h-5 text-[#25d366]" />
        <p className="text-white font-bold text-base">Kartu Ujian Saya</p>
      </div>

      <div className="p-4 space-y-4">
        {/* Pilih Ujian */}
        <div className="bg-[#1f2c34] rounded-2xl p-4">
          <Label className="text-[#8696a0] text-xs uppercase tracking-wider mb-2 block">Pilih Nama Ujian</Label>
          <Select value={selectedExamId} onValueChange={setSelectedExamId}>
            <SelectTrigger className="bg-[#2a3942] border-[#3a4a52] text-white">
              <SelectValue placeholder="-- Pilih ujian --" />
            </SelectTrigger>
            <SelectContent>
              {examNames.map(e => (
                <SelectItem key={e.id} value={e.id}>{e.nama_ujian}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Kartu */}
        {selectedExamId && (
          isLoading ? (
            <div className="bg-[#1f2c34] rounded-2xl p-8 text-center text-[#8696a0]">Memuat kartu...</div>
          ) : !myCard ? (
            <div className="bg-[#1f2c34] rounded-2xl p-8 text-center">
              <Users className="w-12 h-12 text-[#8696a0] mx-auto mb-3 opacity-40" />
              <p className="text-[#8696a0]">Kamu belum terdaftar sebagai peserta ujian ini</p>
            </div>
          ) : (
            <>
              {/* Tombol Cetak */}
              <Button onClick={handlePrint} className="w-full bg-blue-700 hover:bg-blue-800">
                <Printer className="w-4 h-4 mr-2" />
                Cetak Kartu Ujian
              </Button>

              {/* Preview Kartu */}
              <div className="bg-white rounded-xl border-2 border-blue-900 shadow-md overflow-hidden">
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
                <div className="bg-blue-700 text-white text-center text-xs font-bold tracking-widest py-1 uppercase">
                  Kartu Peserta Ujian
                </div>
                <div className="p-4 flex gap-3">
                  <div className="flex-1 space-y-1 text-xs">
                    <div className="flex gap-1"><span className="w-24 font-bold text-gray-600 flex-shrink-0">No. Peserta</span><span className="font-bold text-blue-900 text-base leading-none">{myCard.nomor_peserta || '-'}</span></div>
                    <div className="flex gap-1"><span className="w-24 font-bold text-gray-600 flex-shrink-0">Nama {studentWord}</span><span className="font-semibold">{studentData?.nama || identity.name}</span></div>
                    <div className="flex gap-1"><span className="w-24 font-bold text-gray-600 flex-shrink-0">NIS / NISN</span><span>{studentData?.nis || '-'} / {studentData?.nisn || '-'}</span></div>
                    <div className="flex gap-1"><span className="w-24 font-bold text-gray-600 flex-shrink-0">Kelas</span><span>{studentData ? getClassName(studentData.kelas_id) : '-'}</span></div>
                    <div className="flex gap-1"><span className="w-24 font-bold text-gray-600 flex-shrink-0">Sesi</span><span className="font-bold text-purple-700">{myCard.sesi || '-'}</span></div>
                    <div className="flex gap-1"><span className="w-24 font-bold text-gray-600 flex-shrink-0">Ruangan</span><span className="font-semibold">{myCard.ruangan || '-'}</span></div>
                    {myCard.username && <div className="flex gap-1"><span className="w-24 font-bold text-gray-600 flex-shrink-0">Username</span><span>{myCard.username}</span></div>}
                    <div className="flex gap-1"><span className="w-24 font-bold text-gray-600 flex-shrink-0">Password</span><span className="font-mono font-bold text-blue-800">{myCard.password || '-'}</span></div>
                  </div>
                  <div className="w-14 h-16 border-2 border-gray-300 flex items-center justify-center text-xs text-gray-400 text-center flex-shrink-0 rounded overflow-hidden bg-gray-50">
                    {studentData?.foto_url ? (
                      <img src={studentData.foto_url} alt="Foto" className="w-full h-full object-cover" />
                    ) : (
                      <span>3x4</span>
                    )}
                  </div>
                </div>
                <div className="mx-4 mb-2 text-center text-xs font-bold text-blue-900 bg-blue-50 border border-blue-200 rounded py-1 px-2">
                  {selectedExamName?.nama_ujian || '-'}
                  {selectedExamName?.tahun_ajaran && <span className="font-normal ml-2">TA {selectedExamName.tahun_ajaran}</span>}
                </div>
                {examScheduleList.length > 0 && (
                  <div className="mx-4 mb-3 rounded overflow-hidden border border-gray-200 text-xs">
                    <div className="bg-blue-100 text-blue-900 font-bold text-center py-1 text-xs">JADWAL UJIAN</div>
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-blue-800 text-white">
                          <th className="px-2 py-1 border border-blue-600 text-center">No</th>
                          <th className="px-2 py-1 border border-blue-600 text-center">Hari/Tgl</th>
                          <th className="px-2 py-1 border border-blue-600 text-left">Mata Pelajaran</th>
                          <th className="px-2 py-1 border border-blue-600 text-center whitespace-nowrap">Waktu</th>
                        </tr>
                      </thead>
                      <tbody>
                        {examScheduleList.map((s, i) => {
                          const sn = (myCard.sesi || 'Sesi 1').replace('Sesi ', '');
                          const j1m = s[`sesi${sn}_jam1_mulai`]; const j1s = s[`sesi${sn}_jam1_selesai`];
                          const j2m = s[`sesi${sn}_jam2_mulai`]; const j2s = s[`sesi${sn}_jam2_selesai`];
                          const j3m = s[`sesi${sn}_jam3_mulai`]; const j3s = s[`sesi${sn}_jam3_selesai`];
                          const w1 = j1m && j1s ? `${j1m.replace(':', '.')}-${j1s.replace(':', '.')}` : '';
                          const w2 = j2m && j2s ? `${j2m.replace(':', '.')}-${j2s.replace(':', '.')}` : '';
                          const w3 = j3m && j3s ? `${j3m.replace(':', '.')}-${j3s.replace(':', '.')}` : '';
                          const waktu = [w1, w2, w3].filter(Boolean).join(' / ') || '-';
                          const tgl = s.tanggal ? new Date(s.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' }) : '-';
                          return (
                            <tr key={s.id} className={i % 2 === 0 ? 'bg-white' : 'bg-blue-50'}>
                              <td className="px-2 py-1 border border-gray-200 text-center">{i + 1}</td>
                              <td className="px-2 py-1 border border-gray-200 text-center whitespace-nowrap"><div className="font-semibold">{s.hari}</div><div className="text-gray-500">{tgl}</div></td>
                              <td className="px-2 py-1 border border-gray-200">{(s.mata_pelajaran || '-').split('\n').join(', ')}</td>
                              <td className="px-2 py-1 border border-gray-200 text-center whitespace-nowrap">{waktu}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
                <div className="px-4 pb-3 flex justify-between items-end text-xs text-gray-500">
                  <div className="space-y-0.5">
                    <div className="font-semibold text-gray-600">Tata Tertib:</div>
                    <div>• Hadir 15 menit sebelum ujian</div>
                    <div>• Bawa kartu ini saat ujian</div>
                    <div>• Dilarang bekerja sama</div>
                  </div>
                  <div className="text-center">
                    <div>{school.kabupaten || '________'}</div>
                    <div className="mt-8 border-t border-gray-400 pt-1 font-semibold text-gray-700 w-28 text-center">
                      {school.kepala_sekolah || headWord}
                    </div>
                  </div>
                </div>
              </div>

              {/* Hidden print content */}
              <div style={{ display: 'none' }}>
                <div ref={printRef}>
                  <div className="card">
                    <div className="card-header">
                      {school.logo_url ? <img src={school.logo_url} style={{ width: 55, height: 55, objectFit: 'contain' }} alt="logo" /> : ''}
                      <div className="card-header-info">
                        <div className="school-name">{school.nama_sekolah || 'NAMA SEKOLAH'}</div>
                        {school.jalan && <div style={{ fontSize: 8, color: '#555' }}>{school.jalan}</div>}
                        <div style={{ fontSize: 7.5, color: '#777' }}>{[school.kecamatan, school.kabupaten, school.provinsi].filter(Boolean).join(', ')}</div>
                      </div>
                    </div>
                    <div className="card-title">KARTU PESERTA UJIAN</div>
                    <div style={{ display: 'flex', gap: 6, marginBottom: 4 }}>
                      <div style={{ flex: 1 }}>
                        <div className="info-row"><span className="info-label">No. Peserta</span><span className="info-colon">:</span><span className="info-value highlight">{myCard.nomor_peserta || '-'}</span></div>
                        <div className="info-row"><span className="info-label">Nama {studentWord}</span><span className="info-colon">:</span><span className="info-value" style={{ fontWeight: 'bold' }}>{studentData?.nama || identity.name}</span></div>
                        <div className="info-row"><span className="info-label">NIS / NISN</span><span className="info-colon">:</span><span className="info-value">{studentData?.nis || '-'} / {studentData?.nisn || '-'}</span></div>
                        <div className="info-row"><span className="info-label">Kelas</span><span className="info-colon">:</span><span className="info-value">{studentData ? getClassName(studentData.kelas_id) : '-'}</span></div>
                        <div className="info-row"><span className="info-label">Sesi</span><span className="info-colon">:</span><span className="info-value" style={{ fontWeight: 'bold', color: '#7c3aed' }}>{myCard.sesi || '-'}</span></div>
                        <div className="info-row"><span className="info-label">Ruangan</span><span className="info-colon">:</span><span className="info-value" style={{ fontWeight: 'bold' }}>{myCard.ruangan || '-'}</span></div>
                        {myCard.username && <div className="info-row"><span className="info-label">Username</span><span className="info-colon">:</span><span className="info-value">{myCard.username}</span></div>}
                        <div className="info-row"><span className="info-label">Password</span><span className="info-colon">:</span><span className="info-value" style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{myCard.password || '-'}</span></div>
                      </div>
                      <div className="photo-box" style={{ padding: 0, overflow: 'hidden' }}>
                        {studentData?.foto_url
                          ? <img src={studentData.foto_url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt={`Foto ${studentWord}`} />
                          : <span>3x4</span>
                        }
                      </div>
                    </div>
                    <div style={{ textAlign: 'center', fontSize: 8.5, fontWeight: 'bold', color: '#1e3a5f', background: '#e8f0fe', padding: '3px 6px', borderRadius: 3, marginBottom: 4 }}>
                      {selectedExamName?.nama_ujian || '-'}{selectedExamName?.tahun_ajaran && ` TA ${selectedExamName.tahun_ajaran}`}
                    </div>
                    {examScheduleList.length > 0 && (
                      <div className="schedule-section">
                        <div className="schedule-header">JADWAL UJIAN</div>
                        <table className="schedule-table">
                          <thead><tr><th>No</th><th>Hari/Tgl</th><th>Mata Pelajaran</th><th>Waktu</th><th>Paraf</th></tr></thead>
                          <tbody>
                            {examScheduleList.map((s, i) => {
                              const sn = (myCard.sesi || 'Sesi 1').replace('Sesi ', '');
                              const j1m = s[`sesi${sn}_jam1_mulai`]; const j1s = s[`sesi${sn}_jam1_selesai`];
                              const j2m = s[`sesi${sn}_jam2_mulai`]; const j2s = s[`sesi${sn}_jam2_selesai`];
                              const w1 = j1m && j1s ? `${j1m.replace(':', '.')}-${j1s.replace(':', '.')}` : '';
                              const w2 = j2m && j2s ? `${j2m.replace(':', '.')}-${j2s.replace(':', '.')}` : '';
                              const waktu = [w1, w2].filter(Boolean).join(' / ') || '-';
                              const tgl = s.tanggal ? new Date(s.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' }) : '-';
                              return (
                                <tr key={s.id}>
                                  <td>{i + 1}</td>
                                  <td style={{ whiteSpace: 'nowrap' }}>{s.hari}<br />{tgl}</td>
                                  <td style={{ textAlign: 'left', paddingLeft: 3 }}>{(s.mata_pelajaran || '-').split('\n').join(', ')}</td>
                                  <td style={{ whiteSpace: 'nowrap' }}>{waktu}</td>
                                  <td style={{ width: 28 }}></td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                    <div className="card-footer">
                      <div style={{ fontSize: 7.5, color: '#555', maxWidth: 140 }}>
                        <div style={{ fontStyle: 'italic' }}>Tata Tertib:</div>
                        <div>1. Hadir 15 menit sebelum ujian</div>
                        <div>2. Bawa kartu ini saat ujian</div>
                        <div>3. Dilarang bekerja sama</div>
                      </div>
                      <div className="sig-box">
                        <div style={{ fontSize: 7.5 }}>{school.kabupaten || '_______'}, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                        <div style={{ fontSize: 7.5 }}>Kepala Sekolah</div>
                        <div className="sig-line">{school.kepala_sekolah || '(________________)'}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )
        )}
      </div>
    </div>
  );
}