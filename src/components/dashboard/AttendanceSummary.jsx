import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ClipboardCheck, UserCheck, CheckCircle2, Clock, HeartPulse, AlertCircle } from 'lucide-react';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

function AttendanceCard({ title, icon: HeaderIcon, headerColor, stats, recorded, total, unitLabel }) {
  const hadirPct = total > 0 ? Math.round((stats.hadir / total) * 100) : 0;
  const recordedPct = total > 0 ? Math.min(100, Math.round((recorded / total) * 100)) : 0;

  const tiles = [
    {
      label: 'Hadir',
      value: stats.hadir,
      icon: CheckCircle2,
      bg: 'bg-emerald-50/90 border-emerald-200/70',
      text: 'text-emerald-700',
      iconColor: 'text-emerald-500',
    },
    {
      label: 'Izin',
      value: stats.izin,
      icon: Clock,
      bg: 'bg-blue-50/90 border-blue-200/70',
      text: 'text-blue-700',
      iconColor: 'text-blue-500',
    },
    {
      label: 'Sakit',
      value: stats.sakit,
      icon: HeartPulse,
      bg: 'bg-amber-50/90 border-amber-200/70',
      text: 'text-amber-700',
      iconColor: 'text-amber-500',
    },
    {
      label: 'Alpa',
      value: stats.alpa,
      icon: AlertCircle,
      bg: 'bg-rose-50/90 border-rose-200/70',
      text: 'text-rose-700',
      iconColor: 'text-rose-500',
    },
  ];

  return (
    <Card className="border border-slate-200/80 bg-white/95 backdrop-blur rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden">
      <CardHeader className="pb-3 border-b border-slate-100">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2.5 text-base font-bold text-slate-800">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${headerColor}`}>
              <HeaderIcon className="w-4 h-4 text-white" />
            </div>
            <span>{title}</span>
          </CardTitle>
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80 tabular-nums">
            {hadirPct}% Hadir
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {tiles.map((tile) => (
            <div
              key={tile.label}
              className={`rounded-xl border p-3.5 text-center transition-transform duration-200 hover:-translate-y-0.5 ${tile.bg}`}
            >
              <div className="flex items-center justify-center mb-1">
                <tile.icon className={`w-4 h-4 ${tile.iconColor}`} />
              </div>
              <p className={`text-2xl font-extrabold tabular-nums ${tile.text}`}>{tile.value}</p>
              <p className="text-xs font-semibold text-slate-600 mt-0.5">{tile.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span>
              Tercatat <strong className="text-slate-700">{recorded}</strong> dari{' '}
              <strong className="text-slate-700">{total}</strong> {unitLabel}
            </span>
            <span className="font-semibold text-slate-700 tabular-nums">{recordedPct}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 transition-all duration-500"
              style={{ width: `${recordedPct}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AttendanceSummary({
  studentStats,
  teacherStats,
  uniqueStudentCount,
  totalStudents,
  totalTeachers,
  teacherAttendanceCount,
}) {
  const { studentWord, teacherWord } = useSchoolTerminology();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      <AttendanceCard
        title={`Rekap Kehadiran ${studentWord} Hari Ini`}
        icon={ClipboardCheck}
        headerColor="bg-gradient-to-br from-emerald-500 to-teal-600 shadow-md shadow-emerald-500/20"
        stats={studentStats}
        recorded={uniqueStudentCount}
        total={totalStudents}
        unitLabel={studentWord.toLowerCase()}
      />
      <AttendanceCard
        title={`Rekap Kehadiran ${teacherWord} Hari Ini`}
        icon={UserCheck}
        headerColor="bg-gradient-to-br from-purple-500 to-indigo-600 shadow-md shadow-purple-500/20"
        stats={teacherStats}
        recorded={teacherAttendanceCount}
        total={totalTeachers}
        unitLabel={teacherWord.toLowerCase()}
      />
    </div>
  );
}
