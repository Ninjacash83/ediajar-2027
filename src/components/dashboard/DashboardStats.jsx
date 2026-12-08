import React from 'react';
import { motion } from 'framer-motion';
import {
  GraduationCap,
  Users,
  School,
  BookOpen,
  Mail,
  MailOpen,
  TrendingUp,
  User,
} from 'lucide-react';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

function BentoStatCard({ title, value, icon: Icon, accent, subtitle, progress, delay = 0 }) {
  const styles = {
    emerald: {
      bar: 'from-emerald-400 to-teal-500',
      iconBg: 'bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/20',
      badge: 'bg-emerald-50 text-emerald-700',
    },
    blue: {
      bar: 'from-blue-500 to-indigo-500',
      iconBg: 'bg-blue-500/10 text-blue-600 ring-1 ring-blue-500/20',
      badge: 'bg-blue-50 text-blue-700',
    },
    pink: {
      bar: 'from-pink-500 to-rose-500',
      iconBg: 'bg-pink-500/10 text-pink-600 ring-1 ring-pink-500/20',
      badge: 'bg-pink-50 text-pink-700',
    },
    purple: {
      bar: 'from-purple-500 to-violet-600',
      iconBg: 'bg-purple-500/10 text-purple-600 ring-1 ring-purple-500/20',
      badge: 'bg-purple-50 text-purple-700',
    },
    orange: {
      bar: 'from-orange-400 to-amber-500',
      iconBg: 'bg-orange-500/10 text-orange-600 ring-1 ring-orange-500/20',
      badge: 'bg-orange-50 text-orange-700',
    },
    cyan: {
      bar: 'from-cyan-400 to-sky-500',
      iconBg: 'bg-cyan-500/10 text-cyan-600 ring-1 ring-cyan-500/20',
      badge: 'bg-cyan-50 text-cyan-700',
    },
    teal: {
      bar: 'from-teal-400 to-emerald-500',
      iconBg: 'bg-teal-500/10 text-teal-600 ring-1 ring-teal-500/20',
      badge: 'bg-teal-50 text-teal-700',
    },
    amber: {
      bar: 'from-amber-400 to-yellow-500',
      iconBg: 'bg-amber-500/10 text-amber-600 ring-1 ring-amber-500/20',
      badge: 'bg-amber-50 text-amber-700',
    },
  };
  const s = styles[accent] || styles.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="group relative overflow-hidden rounded-2xl bg-white/95 backdrop-blur border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
    >
      <div className={`h-1 w-full bg-gradient-to-r ${s.bar}`} />
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate">
              {title}
            </p>
            <p className="mt-1.5 text-3xl font-extrabold text-slate-900 tabular-nums tracking-tight">
              {Number(value || 0).toLocaleString('id-ID')}
            </p>
          </div>
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110 ${s.iconBg}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>

        {progress && (
          <div className="mt-3.5">
            <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 mb-1">
              <span>{progress.leftLabel}</span>
              <span>{progress.rightLabel}</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden flex">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
                style={{ width: `${progress.leftPct}%` }}
              />
              <div
                className="h-full bg-gradient-to-r from-pink-400 to-rose-500 transition-all duration-500"
                style={{ width: `${progress.rightPct}%` }}
              />
            </div>
          </div>
        )}

        {subtitle && !progress && (
          <p className="mt-3 text-xs text-slate-500 line-clamp-2 leading-relaxed" title={subtitle}>
            {subtitle}
          </p>
        )}
      </div>
    </motion.div>
  );
}

export default function DashboardStats({
  students,
  teachers,
  classes,
  subjects,
  incomingMails,
  outgoingMails,
  maleStudents,
  femaleStudents,
  maleTeachers,
  femaleTeachers,
  malePerClass,
  femalePerClass,
}) {
  const { studentWord, teacherWord, classWord } = useSchoolTerminology();

  const totalStudents = students.length || 0;
  const studentMalePct = totalStudents > 0 ? Math.round((maleStudents / totalStudents) * 100) : 50;
  const studentFemalePct = totalStudents > 0 ? 100 - studentMalePct : 50;

  const totalTeachers = teachers.length || 0;
  const teacherMalePct = totalTeachers > 0 ? Math.round((maleTeachers / totalTeachers) * 100) : 50;
  const teacherFemalePct = totalTeachers > 0 ? 100 - teacherMalePct : 50;

  const uniqueSubjectsCount = [...new Set(subjects.map((s) => s.nama_mapel))].length;

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-md shadow-blue-500/20">
            <TrendingUp className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800 leading-tight">Statistik Sekolah</h2>
            <p className="text-xs text-slate-500">Ringkasan data akademik & administrasi aktif</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <BentoStatCard
          title={`Total ${studentWord}`}
          value={totalStudents}
          icon={GraduationCap}
          accent="emerald"
          delay={0.02}
          progress={{
            leftLabel: `L: ${maleStudents} (${studentMalePct}%)`,
            rightLabel: `P: ${femaleStudents} (${studentFemalePct}%)`,
            leftPct: studentMalePct,
            rightPct: studentFemalePct,
          }}
        />
        <BentoStatCard
          title={`${studentWord} Laki-laki`}
          value={maleStudents}
          icon={User}
          accent="blue"
          delay={0.05}
          subtitle={malePerClass.length > 0 ? malePerClass.map((i) => `${i.className}: ${i.count}`).join(' • ') : 'Belum ada sebaran kelas'}
        />
        <BentoStatCard
          title={`${studentWord} Perempuan`}
          value={femaleStudents}
          icon={User}
          accent="pink"
          delay={0.08}
          subtitle={femalePerClass.length > 0 ? femalePerClass.map((i) => `${i.className}: ${i.count}`).join(' • ') : 'Belum ada sebaran kelas'}
        />
        <BentoStatCard
          title={`Total ${teacherWord}`}
          value={totalTeachers}
          icon={Users}
          accent="purple"
          delay={0.11}
          progress={{
            leftLabel: `L: ${maleTeachers} (${teacherMalePct}%)`,
            rightLabel: `P: ${femaleTeachers} (${teacherFemalePct}%)`,
            leftPct: teacherMalePct,
            rightPct: teacherFemalePct,
          }}
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
        <BentoStatCard
          title={`Jumlah ${classWord}`}
          value={classes.length}
          icon={School}
          accent="orange"
          delay={0.14}
          subtitle="Rombongan belajar aktif"
        />
        <BentoStatCard
          title="Mata Pelajaran"
          value={uniqueSubjectsCount}
          icon={BookOpen}
          accent="cyan"
          delay={0.17}
          subtitle="Mapel unik terdaftar"
        />
        <BentoStatCard
          title="Surat Masuk"
          value={incomingMails.length}
          icon={Mail}
          accent="teal"
          delay={0.2}
          subtitle="Arsip korespondensi masuk"
        />
        <BentoStatCard
          title="Surat Keluar"
          value={outgoingMails.length}
          icon={MailOpen}
          accent="amber"
          delay={0.23}
          subtitle="Arsip korespondensi keluar"
        />
      </div>
    </div>
  );
}
