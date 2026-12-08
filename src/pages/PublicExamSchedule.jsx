import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import { formatRange, getJamRows, getSesiNumber, jamMapelText } from '@/lib/examScheduleUtils';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

export default function PublicExamSchedule() {
  const navigate = useNavigate();
  const { schoolWord, classWord } = useSchoolTerminology();

  let studentKelasId = null;
  try {
    const saved = localStorage.getItem('app_identity');
    const identity = saved ? JSON.parse(saved) : null;
    if (identity?.type === 'Siswa') studentKelasId = identity.kelas_id || null;
  } catch {}

  const { data: schedules = [], isLoading } = useQuery({
    queryKey: ['examSchedules'],
    queryFn: () => base44.entities.ExamSchedule.list(),
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });

  const filteredSchedules = schedules.filter(s => {
    if (!studentKelasId) return true;
    if (!s.kelas_ids || s.kelas_ids.length === 0) return true;
    return s.kelas_ids.includes(studentKelasId);
  });

  const getSchedulesForDay = (day) =>
    filteredSchedules.filter(s => s.hari === day).sort((a, b) => (a.sesi1_jam1_mulai || '').localeCompare(b.sesi1_jam1_mulai || ''));

  const allItems = DAYS.flatMap(day => getSchedulesForDay(day));

  if (isLoading) return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-gray-100 flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-4 py-4 sticky top-0 z-10 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors flex-shrink-0"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div>
            <h1 className="text-white font-bold text-lg">📋 Jadwal Ujian</h1>
            <p className="text-purple-200 text-xs">{`Jadwal ujian yang berlaku untuk ${classWord.toLowerCase()} Anda`}</p>
          </div>
        </div>
      </div>

      <div className="p-4 max-w-7xl mx-auto">
        {filteredSchedules.length > 0 && (
        <div className="text-center mb-4">
          <p className="text-xl font-extrabold uppercase tracking-wide text-gray-800 underline">
            {schedules[0]?.nama_ujian || `JADWAL UJIAN ${schoolWord.toUpperCase()}`}
          </p>
          {schoolProfile?.tahun_ajaran && (
            <p className="text-lg font-bold uppercase text-gray-700">TAHUN {schoolProfile.tahun_ajaran}</p>
          )}
        </div>
        )}

        {filteredSchedules.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📋</div>
            <p className="text-gray-500 font-semibold text-lg">Belum ada jadwal ujian</p>
            <p className="text-gray-400 text-sm mt-1">Jadwal ujian akan muncul di sini</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border-2 shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-purple-700 text-white">
                    <th className="border border-purple-500 px-3 py-2 font-bold text-center whitespace-nowrap">NO</th>
                    <th className="border border-purple-500 px-3 py-2 font-bold text-center whitespace-nowrap">HARI/TANGGAL</th>
                    <th className="border border-purple-500 px-3 py-2 font-bold text-center whitespace-nowrap">SESI</th>
                    <th className="border border-purple-500 px-3 py-2 font-bold text-center whitespace-nowrap">RUANG</th>
                    <th className="border border-purple-500 px-3 py-2 font-bold text-center whitespace-nowrap">JAM</th>
                    <th className="border border-purple-500 px-3 py-2 font-bold text-center whitespace-nowrap">WAKTU</th>
                    <th className="border border-purple-500 px-3 py-2 font-bold text-center">MATA PELAJARAN</th>
                    <th className="border border-purple-500 px-3 py-2 font-bold text-center whitespace-nowrap">PENGAWAS</th>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    const ROW_COLORS = ['bg-white','bg-blue-50','bg-orange-50','bg-green-50','bg-yellow-50','bg-pink-50','bg-teal-50'];
                    const rows = [];
                    allItems.forEach((item, index) => {
                      const jamRows = getJamRows(item);
                      const span = jamRows.length;
                      const bgColor = ROW_COLORS[(index + 1) % ROW_COLORS.length];
                      const tanggalStr = item.tanggal
                        ? new Date(item.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                        : '';

                      jamRows.forEach((jam, i) => {
                        rows.push(
                          <tr key={`${item.id}-jam-${i}`} className={bgColor}>
                            {i === 0 && (
                              <>
                                <td rowSpan={span} className="border border-gray-300 px-3 py-2 text-center font-bold align-middle">{index + 1}</td>
                                <td rowSpan={span} className="border border-gray-300 px-3 py-2 text-center align-middle">
                                  <div className="font-bold">{item.hari}</div>
                                  {tanggalStr && <div className="text-xs text-gray-600">{tanggalStr}</div>}
                                </td>
                                <td rowSpan={span} className="border border-gray-300 px-3 py-2 text-center font-bold align-middle">{getSesiNumber(item)}</td>
                                <td rowSpan={span} className="border border-gray-300 px-3 py-2 text-center font-semibold align-middle">{item.ruangan || '-'}</td>
                              </>
                            )}
                            <td className="border border-gray-300 px-3 py-2 text-center font-semibold">{jam.label}</td>
                            <td className="border border-gray-300 px-3 py-2 text-center">{formatRange(jam.mulai, jam.selesai)}</td>
                            <td className="border border-gray-300 px-3 py-2 text-center align-middle whitespace-pre-line">
                              {jamMapelText(jam, [], studentKelasId ? [studentKelasId] : [])}
                            </td>
                            {i === 0 && (
                              <td rowSpan={span} className="border border-gray-300 px-3 py-2 text-center align-middle whitespace-pre-line">{item.pengawas || '-'}</td>
                            )}
                          </tr>
                        );
                      });
                    });
                    return rows;
                  })()}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}