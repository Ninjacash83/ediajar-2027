import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Shield, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function PublicOSIS() {
  const { osisWord, osisFullWord } = useSchoolTerminology();
  const { data: positions = [], isLoading: loadingPos } = useQuery({
    queryKey: ['osisPositions-public'],
    queryFn: () => base44.entities.OSISPosition.list(),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students-public-osis'],
    queryFn: () => base44.entities.Student.list(),
  });

  const levels = [1, 2, 3, 4];

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <div className="bg-gradient-to-r from-indigo-500 to-blue-600 px-4 pt-10 pb-6 text-white">
        <Link to="/StudentDashboard" className="inline-flex items-center gap-1 text-white/80 text-sm mb-4 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Struktur {osisWord}</h1>
            <p className="text-white/70 text-sm">Susunan kepengurusan {osisFullWord}</p>
          </div>
        </div>
      </div>

      <div className="px-4 mt-6 space-y-6">
        {loadingPos ? (
          <p className="text-center text-gray-400 py-10">Memuat data...</p>
        ) : positions.length === 0 ? (
          <p className="text-center text-gray-400 py-10">Belum ada data struktur {osisWord}</p>
        ) : (
          levels.map(level => {
            const levelPositions = positions.filter(p => p.level === level).sort((a, b) => a.urutan - b.urutan);
            if (levelPositions.length === 0) return null;
            return (
              <div key={level}>
                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Level {level}</h2>
                <div className="grid grid-cols-2 gap-3">
                  {levelPositions.map(pos => {
                    const student = students.find(s => s.id === pos.siswa_id);
                    return (
                      <Card key={pos.id} className="overflow-hidden">
                        <CardContent className="p-3 flex flex-col items-center text-center">
                          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-400 to-blue-600 flex items-center justify-center mb-2 overflow-hidden">
                            {student?.foto_url ? (
                              <img src={student.foto_url} alt={student.nama} className="w-full h-full object-cover" />
                            ) : (
                              <User className="w-7 h-7 text-white" />
                            )}
                          </div>
                          <p className="font-semibold text-xs text-gray-800 leading-tight">{student?.nama || '—'}</p>
                          <p className="text-xs text-indigo-600 font-medium mt-0.5">{pos.posisi}</p>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}