import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import StudentBackButton from '@/components/student/StudentBackButton';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

const SLOT_ICONS = {
  'Pelajaran': '📚',
  'Upacara': '🚩',
  'Istirahat': '☕',
  'Ekstrakurikuler': '🎯',
  'Olahraga': '⚽',
  'Kegiatan Khusus': '⭐',
  'Lainnya': '📌',
};

const SLOT_COLORS = {
  'Upacara': 'from-red-50 to-red-100 border-red-200 text-red-800',
  'Istirahat': 'from-yellow-50 to-yellow-100 border-yellow-200 text-yellow-800',
  'Ekstrakurikuler': 'from-green-50 to-green-100 border-green-200 text-green-800',
  'Olahraga': 'from-orange-50 to-orange-100 border-orange-200 text-orange-800',
  'Kegiatan Khusus': 'from-violet-50 to-violet-100 border-violet-200 text-violet-800',
  'Lainnya': 'from-gray-50 to-gray-100 border-gray-200 text-gray-800',
};

const SUBJECT_COLORS = [
  'from-blue-50 to-blue-100 border-blue-200 text-blue-800',
  'from-purple-50 to-purple-100 border-purple-200 text-purple-800',
  'from-pink-50 to-pink-100 border-pink-200 text-pink-800',
  'from-teal-50 to-teal-100 border-teal-200 text-teal-800',
  'from-indigo-50 to-indigo-100 border-indigo-200 text-indigo-800',
  'from-rose-50 to-rose-100 border-rose-200 text-rose-800',
  'from-cyan-50 to-cyan-100 border-cyan-200 text-cyan-800',
  'from-amber-50 to-amber-100 border-amber-200 text-amber-800',
  'from-emerald-50 to-emerald-100 border-emerald-200 text-emerald-800',
];

export default function PublicSchedule() {
  const { isViewOnly } = usePageLock('public_schedule');
  const { classWord } = useSchoolTerminology();
  const [filterClass, setFilterClass] = useState('all');
  const [passwordInput, setPasswordInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [studentKelasId, setStudentKelasId] = useState(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('app_identity');
      const identity = saved ? JSON.parse(saved) : null;
      if (identity?.type === 'Siswa' && identity?.id) {
        setStudentKelasId(identity.id); // will resolve via students query
      }
    } catch {}
  }, []);

  const { data: settings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => { const r = await base44.entities.AppSettings.list(); return r[0] || null; },
  });

  const isPasswordProtected = settings?.page_settings?.['public_schedule']?.password_protected || false;
  const correctPassword = settings?.page_passwords?.['public_schedule'] || settings?.password || '';

  const handleUnlock = () => {
    if (passwordInput === correctPassword) {
      setUnlocked(true);
      setPasswordInput('');
    } else {
      toast.error('Password salah');
      setPasswordInput('');
    }
  };

  const { data: schedules = [] } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.Schedule.list(),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list(),
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list(),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
    enabled: !!studentKelasId,
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });

  // Auto-set filter ke kelas siswa yang login
  const studentData = students.find(s => s.id === studentKelasId);
  const autoKelasId = studentData?.kelas_id || null;
  const effectiveFilter = autoKelasId || filterClass;
  const isStudentView = !!autoKelasId;

  if (isPasswordProtected && !unlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-slate-100 p-4">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
            <svg className="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Halaman Terlindungi</h2>
          <p className="text-gray-600 mt-2 mb-5">Masukkan password untuk melihat jadwal pelajaran</p>
          <input
            type="password"
            value={passwordInput}
            onChange={e => setPasswordInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleUnlock()}
            placeholder="Masukkan password..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none mb-3"
            autoFocus
          />
          <button onClick={handleUnlock}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition-colors">
            Buka Halaman
          </button>
        </div>
      </div>
    );
  }

  const getClassName = (id) => classes.find(c => c.id === id)?.nama_kelas || '-';
  const getSubjectName = (id) => subjects.find(s => s.id === id)?.nama_mapel || '-';
  const getTeacherName = (id) => teachers.find(t => t.id === id)?.nama || '-';

  const filteredSchedules = schedules.filter(s =>
    effectiveFilter === 'all' || s.kelas_id === effectiveFilter
  );

  const getSchedulesForDay = (day) =>
    filteredSchedules.filter(s => s.hari === day).sort((a, b) => a.jam_mulai.localeCompare(b.jam_mulai));

  const getSlotColor = (schedule) => {
    const jenis = schedule.jenis_slot || 'Pelajaran';
    if (jenis !== 'Pelajaran') return SLOT_COLORS[jenis] || SLOT_COLORS['Lainnya'];
    const index = subjects.findIndex(s => s.id === schedule.mapel_id);
    return SUBJECT_COLORS[index % SUBJECT_COLORS.length];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-4 md:p-6">
      <StudentBackButton />

      {/* Header */}
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          {schoolProfile?.logo_url && (
            <img src={schoolProfile.logo_url} alt="Logo" className="w-12 h-12 object-contain" />
          )}
          <div>
            <h1 className="text-2xl font-bold text-gray-800">📅 Jadwal Pelajaran</h1>
            <p className="text-gray-500 text-sm">{schoolProfile?.nama_sekolah || 'Jadwal Pelajaran Sekolah'}</p>
          </div>
        </div>

        {/* Filter — hanya tampil jika bukan siswa login */}
        {isStudentView ? (
          <div className="mb-5">
            <div className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-full text-sm font-semibold shadow">
              🎓 {classWord} {classes.find(c => c.id === autoKelasId)?.nama_kelas || ''}
            </div>
          </div>
        ) : (
          <div className="mb-5">
            <Select value={filterClass} onValueChange={setFilterClass}>
              <SelectTrigger className="w-56 bg-white shadow-sm border-2 hover:border-blue-300 transition-colors">
                <SelectValue placeholder={`🎓 Filter ${classWord}`} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{`Semua ${classWord}`}</SelectItem>
                {classes.map((cls) => (
                  <SelectItem key={cls.id} value={cls.id}>{cls.nama_kelas}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Tabel Jadwal */}
        <div className="bg-white rounded-2xl border-2 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gradient-to-r from-blue-600 to-blue-700">
                  {DAYS.map((day, idx) => (
                    <th key={day} className="border border-blue-500 p-3 font-bold text-white">
                      {['📅', '📘', '📗', '📙', '📕', '📔', '📓'][idx]} {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {DAYS.map(day => {
                    const daySchedules = getSchedulesForDay(day);
                    return (
                      <td key={day} className="border border-gray-200 p-2 align-top bg-slate-50/50 min-h-[300px]">
                        <div className="flex flex-col gap-2">
                          {daySchedules.map(schedule => (
                            <div
                              key={schedule.id}
                              className={`bg-gradient-to-br ${getSlotColor(schedule)} border-2 rounded-xl`}
                              style={{ width: '140px', height: '140px', minWidth: '140px', minHeight: '140px', flexShrink: 0, padding: '10px' }}
                            >
                              <div className="text-sm font-bold mb-1.5">
                                {SLOT_ICONS[schedule.jenis_slot || 'Pelajaran']}{' '}
                                {schedule.jenis_slot && schedule.jenis_slot !== 'Pelajaran'
                                  ? schedule.jenis_slot
                                  : getSubjectName(schedule.mapel_id)}
                              </div>
                              {schedule.keterangan && (
                                <div className="text-xs italic opacity-75 mb-1">{schedule.keterangan}</div>
                              )}
                              {(!schedule.jenis_slot || schedule.jenis_slot === 'Pelajaran') && (
                                <div className="text-xs font-medium text-gray-700 mb-1">
                                  👨‍🏫 {getTeacherName(schedule.guru_id)}
                                </div>
                              )}
                              <div className="flex items-center justify-between mt-2">
                                {!isStudentView && (
                                  <Badge variant="secondary" className="text-xs font-semibold">
                                    {getClassName(schedule.kelas_id)}
                                  </Badge>
                                )}
                                <span className="text-xs font-bold opacity-80 ml-auto">
                                  {schedule.jam_mulai}-{schedule.jam_selesai}
                                </span>
                              </div>
                            </div>
                          ))}
                          {daySchedules.length === 0 && (
                            <p className="text-gray-300 text-xs text-center py-4">-</p>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}