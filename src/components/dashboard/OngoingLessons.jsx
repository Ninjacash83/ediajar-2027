import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, BookOpen, Dumbbell, Coffee, Star, Zap, HelpCircle } from 'lucide-react';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const SLOT_CONFIG = {
  'Pelajaran':       { icon: BookOpen,   bg: 'from-blue-500 to-indigo-600',     border: 'border-blue-400',   text: 'text-white',   sub: 'text-blue-100',   badge: 'bg-white/20 text-white',   iconColor: 'text-blue-200' },
  'Upacara':         { icon: Star,       bg: 'from-yellow-400 to-amber-500',     border: 'border-yellow-400', text: 'text-white',   sub: 'text-yellow-100', badge: 'bg-white/20 text-white',   iconColor: 'text-yellow-200' },
  'Istirahat':       { icon: Coffee,     bg: 'from-green-500 to-emerald-600',    border: 'border-green-400',  text: 'text-white',   sub: 'text-green-100',  badge: 'bg-white/20 text-white',   iconColor: 'text-green-200' },
  'Ekstrakurikuler': { icon: Star,       bg: 'from-purple-500 to-violet-600',    border: 'border-purple-400', text: 'text-white',   sub: 'text-purple-100', badge: 'bg-white/20 text-white',   iconColor: 'text-purple-200' },
  'Olahraga':        { icon: Dumbbell,   bg: 'from-orange-500 to-red-500',       border: 'border-orange-400', text: 'text-white',   sub: 'text-orange-100', badge: 'bg-white/20 text-white',   iconColor: 'text-orange-200' },
  'Kegiatan Khusus': { icon: Zap,        bg: 'from-pink-500 to-rose-600',        border: 'border-pink-400',   text: 'text-white',   sub: 'text-pink-100',   badge: 'bg-white/20 text-white',   iconColor: 'text-pink-200' },
  'Lainnya':         { icon: HelpCircle, bg: 'from-slate-500 to-gray-600',       border: 'border-slate-400',  text: 'text-white',   sub: 'text-slate-200',  badge: 'bg-white/20 text-white',   iconColor: 'text-slate-300' },
};

export default function OngoingLessons({ ongoingLessons, subjects, teachers, classes }) {
  const { classWord } = useSchoolTerminology();
  const getSubjectName = (id) => subjects.find(s => s.id === id)?.nama_mapel || '-';
  const getTeacherName = (id) => teachers.find(t => t.id === id)?.nama || '-';
  const getClassName = (id) => classes.find(c => c.id === id)?.nama_kelas || '-';

  const getSlotLabel = (lesson) => {
    const jenis = lesson.jenis_slot || 'Pelajaran';
    if (jenis === 'Pelajaran') return getSubjectName(lesson.mapel_id);
    return lesson.keterangan || jenis;
  };

  return (
    <Card className="border-0 shadow-sm mb-8 rounded-2xl">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Calendar className="w-5 h-5 text-blue-600" />
          Pelajaran Sedang Berlangsung
        </CardTitle>
      </CardHeader>
      <CardContent>
        {ongoingLessons.length === 0 ? (
          <p className="text-center text-gray-500 py-4">Tidak ada pelajaran yang sedang berlangsung</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ongoingLessons.map(lesson => {
              const jenis = lesson.jenis_slot || 'Pelajaran';
              const cfg = SLOT_CONFIG[jenis] || SLOT_CONFIG['Lainnya'];
              const Icon = cfg.icon;
              return (
                <div key={lesson.id} className={`bg-gradient-to-br ${cfg.bg} rounded-xl p-4 border ${cfg.border} shadow-md`}>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0">
                      <Icon className={`w-4 h-4 ${cfg.iconColor}`} />
                    </div>
                    <span className={`font-bold text-sm ${cfg.text}`}>{classWord} {getClassName(lesson.kelas_id)}</span>
                    {jenis !== 'Pelajaran' && (
                      <span className={`ml-auto text-xs px-2 py-0.5 rounded-full font-medium ${cfg.badge}`}>{jenis}</span>
                    )}
                  </div>
                  <h4 className={`font-bold text-base mb-1 ${cfg.text}`}>{getSlotLabel(lesson)}</h4>
                  {jenis === 'Pelajaran' && <p className={`text-sm mb-3 ${cfg.sub}`}>{getTeacherName(lesson.guru_id)}</p>}
                  {jenis !== 'Pelajaran' && lesson.guru_id && <p className={`text-sm mb-3 ${cfg.sub}`}>{getTeacherName(lesson.guru_id)}</p>}
                  {!(jenis === 'Pelajaran' || lesson.guru_id) && <div className="mb-3" />}
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-1 rounded-lg font-mono font-semibold ${cfg.badge}`}>{lesson.jam_mulai}</span>
                    <span className={`text-xs ${cfg.sub}`}>—</span>
                    <span className={`text-xs px-2 py-1 rounded-lg font-mono font-semibold ${cfg.badge}`}>{lesson.jam_selesai}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}