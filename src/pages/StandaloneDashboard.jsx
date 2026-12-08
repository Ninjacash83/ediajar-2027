import React, { useMemo, useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import StudentBackButton from '@/components/student/StudentBackButton';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import DigitalClockCalendar from '@/components/dashboard/DigitalClockCalendar';
import DashboardStats from '@/components/dashboard/DashboardStats';
import OngoingLessons from '@/components/dashboard/OngoingLessons';
import AttendanceSummary from '@/components/dashboard/AttendanceSummary';
import TopStudents from '@/components/dashboard/TopStudents';

// Skip layout for this standalone page
StandaloneDashboard.skipLayout = true;

export default function StandaloneDashboard() {
  const { schoolWord } = useSchoolTerminology();
  const currentMonth = new Date().getMonth() + 1;
  const activeSemester = (currentMonth >= 7 && currentMonth <= 12) ? 'Ganjil' : 'Genap';
  const [selectedSemester, setSelectedSemester] = React.useState(activeSemester);

  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: () => base44.entities.Teacher.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: subjects = [] } = useQuery({ queryKey: ['subjects'], queryFn: () => base44.entities.Subject.list() });
  const { data: incomingMails = [] } = useQuery({ queryKey: ['incomingMails'], queryFn: () => base44.entities.IncomingMail.list() });
  const { data: outgoingMails = [] } = useQuery({ queryKey: ['outgoingMails'], queryFn: () => base44.entities.OutgoingMail.list() });

  const today = format(new Date(), 'yyyy-MM-dd');
  const { data: studentAttendanceToday = [] } = useQuery({ queryKey: ['studentAttendanceToday', today], queryFn: () => base44.entities.StudentAttendance.filter({ tanggal: today }) });
  const { data: teacherAttendanceToday = [] } = useQuery({ queryKey: ['teacherAttendanceToday', today], queryFn: () => base44.entities.TeacherAttendance.filter({ tanggal: today }) });
  const { data: grades = [] } = useQuery({ queryKey: ['studentGrades'], queryFn: () => base44.entities.StudentGrade.list() });
  const { data: allStudentAttendance = [] } = useQuery({ queryKey: ['allStudentAttendance'], queryFn: () => base44.entities.StudentAttendance.list() });
  const { data: schedules = [] } = useQuery({ queryKey: ['schedules'], queryFn: () => base44.entities.Schedule.list() });
  const { data: schoolProfile } = useQuery({ queryKey: ['schoolProfile'], queryFn: async () => { const profiles = await base44.entities.SchoolProfile.list(); return profiles[0]; } });

  const queryClient = useQueryClient();
  const [tick, setTick] = useState(0);

  // Timer agar card "Pelajaran Sedang Berlangsung" update tiap menit
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 60000);
    return () => clearInterval(interval);
  }, []);

  // ── Realtime subscriptions: invalidate query cache on any entity change ──
  useEffect(() => {
    const entities = [
      'Student', 'Teacher', 'Class', 'Subject',
      'IncomingMail', 'OutgoingMail', 'StudentAttendance',
      'TeacherAttendance', 'StudentGrade', 'Schedule', 'SchoolProfile'
    ];
    const unsubscribers = entities.map(name =>
      base44.entities[name].subscribe(() => {
        queryClient.invalidateQueries({ queryKey: ['students'] });
        queryClient.invalidateQueries({ queryKey: ['teachers'] });
        queryClient.invalidateQueries({ queryKey: ['classes'] });
        queryClient.invalidateQueries({ queryKey: ['subjects'] });
        queryClient.invalidateQueries({ queryKey: ['incomingMails'] });
        queryClient.invalidateQueries({ queryKey: ['outgoingMails'] });
        queryClient.invalidateQueries({ queryKey: ['studentAttendanceToday'] });
        queryClient.invalidateQueries({ queryKey: ['teacherAttendanceToday'] });
        queryClient.invalidateQueries({ queryKey: ['studentGrades'] });
        queryClient.invalidateQueries({ queryKey: ['allStudentAttendance'] });
        queryClient.invalidateQueries({ queryKey: ['schedules'] });
        queryClient.invalidateQueries({ queryKey: ['schoolProfile'] });
      })
    );
    return () => unsubscribers.forEach(fn => fn && fn());
  }, [queryClient]);

  // Hanya siswa & guru aktif
  const activeStudents = students.filter(s => !s.tanggal_keluar && !s.alasan_keluar);
  const activeTeachers = teachers.filter(t => t.status_aktif !== false);
  const maleStudents = activeStudents.filter(s => s.jenis_kelamin === 'Laki-laki').length;
  const femaleStudents = activeStudents.filter(s => s.jenis_kelamin === 'Perempuan').length;
  const maleTeachers = activeTeachers.filter(t => t.jenis_kelamin === 'Laki-laki').length;
  const femaleTeachers = activeTeachers.filter(t => t.jenis_kelamin === 'Perempuan').length;

  const malePerClass = classes.map(cls => ({
    className: cls.nama_kelas,
    count: activeStudents.filter(s => s.kelas_id === cls.id && s.jenis_kelamin === 'Laki-laki').length
  })).filter(i => i.count > 0);

  const femalePerClass = classes.map(cls => ({
    className: cls.nama_kelas,
    count: activeStudents.filter(s => s.kelas_id === cls.id && s.jenis_kelamin === 'Perempuan').length
  })).filter(i => i.count > 0);

  const uniqueStudentAttendance = studentAttendanceToday.reduce((acc, curr) => {
    if (!acc.find(a => a.siswa_id === curr.siswa_id && a.kelas_id === curr.kelas_id)) acc.push(curr);
    return acc;
  }, []);

  const studentAttendanceStats = {
    hadir: uniqueStudentAttendance.filter(a => a.status === 'Hadir').length,
    izin: uniqueStudentAttendance.filter(a => a.status === 'Izin').length,
    sakit: uniqueStudentAttendance.filter(a => a.status === 'Sakit').length,
    alpa: uniqueStudentAttendance.filter(a => a.status === 'Alpa').length
  };

  const teacherAttendanceStats = {
    hadir: teacherAttendanceToday.filter(a => a.status === 'Hadir').length,
    izin: teacherAttendanceToday.filter(a => a.status === 'Izin').length,
    sakit: teacherAttendanceToday.filter(a => a.status === 'Sakit').length,
    alpa: teacherAttendanceToday.filter(a => a.status === 'Alpa').length
  };

  const calculateFinalGrade = (grade) => {
    const components = [];
    const tugasVals = [];
    const uhVals = [];
    const praktekVals = [];
    for (let i = 1; i <= 10; i++) {
      if (grade[`tugas${i}`] && grade[`tugas${i}`] > 0) tugasVals.push(grade[`tugas${i}`]);
      if (grade[`uh${i}`] && grade[`uh${i}`] > 0) uhVals.push(grade[`uh${i}`]);
      if (grade[`praktek${i}`] && grade[`praktek${i}`] > 0) praktekVals.push(grade[`praktek${i}`]);
    }
    if (tugasVals.length) components.push(tugasVals.reduce((a,b) => a+b,0) / tugasVals.length);
    if (uhVals.length) components.push(uhVals.reduce((a,b) => a+b,0) / uhVals.length);
    if (praktekVals.length) components.push(praktekVals.reduce((a,b) => a+b,0) / praktekVals.length);
    ['nilai_asts','nilai_asas','nilai_asat','nilai_asaj'].forEach(k => { if (grade[k] && grade[k] > 0) components.push(grade[k]); });
    if (!components.length) return 0;
    return (components.reduce((a,b) => a+b,0) / components.length).toFixed(1);
  };

  const topStudents = useMemo(() => {
    const result = {};
    classes.forEach(cls => {
      const classStudents = students.filter(s => s.kelas_id === cls.id);
      const activeTahunAjaran = schoolProfile?.tahun_ajaran;
      const filteredGrades = grades.filter(g =>
        g.kelas_id === cls.id &&
        g.semester === selectedSemester &&
        (!activeTahunAjaran || g.tahun_ajaran === activeTahunAjaran)
      );
      const mergedMap = {};
      filteredGrades.forEach(g => {
        const key = `${g.siswa_id}_${g.mapel_id}_${g.semester}_${g.tahun_ajaran || ''}`;
        if (!mergedMap[key]) {
          mergedMap[key] = { ...g };
        } else {
          Object.keys(g).forEach(field => {
            if ((g[field] !== null && g[field] !== undefined && g[field] !== 0 && g[field] !== '') &&
                (mergedMap[key][field] === null || mergedMap[key][field] === undefined || mergedMap[key][field] === 0 || mergedMap[key][field] === '')) {
              mergedMap[key][field] = g[field];
            }
          });
        }
      });
      const mergedGrades = Object.values(mergedMap);
      const studentAverages = classStudents.map(student => {
        const studentGrades = mergedGrades.filter(g => g.siswa_id === student.id);
        if (studentGrades.length === 0) return null;
        const subjectScores = subjects.map(subject => {
          const grade = studentGrades.find(g => g.mapel_id === subject.id);
          return grade ? parseFloat(calculateFinalGrade(grade)) : null;
        }).filter(s => s !== null && s > 0);
        if (subjectScores.length === 0) return null;
        return { student, average: subjectScores.reduce((a, b) => a + b, 0) / subjectScores.length };
      }).filter(Boolean);
      result[cls.id] = studentAverages.sort((a, b) => b.average - a.average).slice(0, 3);
    });
    return result;
  }, [classes, students, grades, subjects, selectedSemester, schoolProfile]);

  const topAbsentStudents = useMemo(() => {
    let startDate = null;
    let endDate = null;
    const activeTahunAjaran = schoolProfile?.tahun_ajaran;
    if (activeTahunAjaran) {
      const parts = activeTahunAjaran.split('/');
      const tahun1 = parseInt(parts[0]);
      const tahun2 = parseInt(parts[1]);
      if (!isNaN(tahun1) && !isNaN(tahun2)) {
        startDate = `${tahun1}-07-01`;
        endDate = `${tahun2}-06-30`;
      }
    }
    const result = {};
    classes.forEach(cls => {
      const classStudents = students.filter(s => s.kelas_id === cls.id);
      const studentAbsences = classStudents.map(student => {
        const alpaCount = allStudentAttendance.filter(a =>
          a.siswa_id === student.id &&
          a.status === 'Alpa' &&
          (!startDate || !endDate || (a.tanggal >= startDate && a.tanggal <= endDate))
        ).length;
        return alpaCount > 0 ? { student, alpaCount } : null;
      }).filter(Boolean);
      result[cls.id] = studentAbsences.sort((a, b) => b.alpaCount - a.alpaCount).slice(0, 3);
    });
    return result;
  }, [classes, students, allStudentAttendance, schoolProfile]);

  const ongoingLessons = useMemo(() => {
    const now = new Date();
    const currentDay = format(now, 'EEEE', { locale: id });
    const currentTime = format(now, 'HH:mm');
    return schedules.filter(s => {
      if (s.hari !== currentDay) return false;
      const start = s.jam_mulai?.trim();
      const end = s.jam_selesai?.trim();
      return start && end && currentTime >= start && currentTime <= end;
    });
  }, [schedules]);

  return (
    <div className="min-h-screen bg-slate-50">
      <StudentBackButton />
      <div className="p-4 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
              Dashboard {schoolProfile?.nama_sekolah || schoolWord}
            </h1>
            <p className="text-gray-600 text-sm lg:text-base mt-1">
              Selamat datang! Hari ini {format(new Date(), 'EEEE, dd MMMM yyyy', { locale: id })}
            </p>
          </div>
          <DigitalClockCalendar compact />
        </div>

        <DashboardStats
          students={activeStudents} teachers={activeTeachers} classes={classes}
          subjects={subjects} incomingMails={incomingMails} outgoingMails={outgoingMails}
          maleStudents={maleStudents} femaleStudents={femaleStudents}
          maleTeachers={maleTeachers} femaleTeachers={femaleTeachers}
          malePerClass={malePerClass} femalePerClass={femalePerClass}
        />

        <OngoingLessons
          ongoingLessons={ongoingLessons}
          subjects={subjects} teachers={teachers} classes={classes}
        />

        <AttendanceSummary
          studentStats={studentAttendanceStats}
          teacherStats={teacherAttendanceStats}
          uniqueStudentCount={uniqueStudentAttendance.length}
          totalStudents={students.length}
          totalTeachers={teachers.length}
          teacherAttendanceCount={teacherAttendanceToday.length}
        />

        <TopStudents
          classes={classes}
          topStudents={topStudents}
          topAbsentStudents={topAbsentStudents}
          selectedSemester={selectedSemester}
          setSelectedSemester={setSelectedSemester}
        />
      </div>
    </div>
  );
}