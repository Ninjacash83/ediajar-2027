import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Building2, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function PublicClassOrganization() {
  const { classWord } = useSchoolTerminology();
  const urlParams = new URLSearchParams(window.location.search);
  const kelasId = urlParams.get('kelas_id') || '';

  const { data: classes = [] } = useQuery({
    queryKey: ['classes-public-classorg'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: positions = [], isLoading } = useQuery({
    queryKey: ['classOrgPositions-public'],
    queryFn: () => base44.entities.ClassOrganizationPosition.list(),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students-public-classorg'],
    queryFn: () => base44.entities.Student.list(),
  });

  const kelasData = classes.find(c => c.id === kelasId);

  const filtered = kelasId
    ? positions.filter(p => p.kelas_id === kelasId).sort((a, b) => a.level - b.level || a.urutan - b.urutan)
    : [];

  const levels = [...new Set(filtered.map(p => p.level))].sort();

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <div className="bg-gradient-to-r from-teal-500 to-cyan-600 px-4 pt-10 pb-6 text-white">
        <Link to="/StudentDashboard" className="inline-flex items-center gap-1 text-white/80 text-sm mb-4 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">{`Struktur ${classWord}`}</h1>
            <p className="text-white/70 text-sm">{kelasData ? kelasData.nama_kelas : `Susunan organisasi ${classWord.toLowerCase()}`}</p>
          </div>
        </div>
      </div>

      <div className="px-4 mt-6 space-y-6">
        {!kelasId ? (
          <p className="text-center text-gray-400 py-10">{`Data ${classWord.toLowerCase()} tidak ditemukan`}</p>
        ) : isLoading ? (
          <p className="text-center text-gray-400 py-10">Memuat data...</p>
        ) : filtered.length === 0 ? (
          <p className="text-center text-gray-400 py-10">{`Belum ada data struktur ${classWord.toLowerCase()} ini`}</p>
        ) : (
          levels.map(level => {
            const levelPositions = filtered.filter(p => p.level === level);
            return (
              <div key={level}>
                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Level {level}</h2>
                <div className="grid grid-cols-2 gap-3">
                  {levelPositions.map(pos => {
                    const student = students.find(s => s.id === pos.siswa_id);
                    return (
                      <Card key={pos.id}>
                        <CardContent className="p-3 flex flex-col items-center text-center">
                          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-teal-400 to-cyan-600 flex items-center justify-center mb-2 overflow-hidden">
                            {student?.foto_url ? (
                              <img src={student.foto_url} alt={student.nama} className="w-full h-full object-cover" />
                            ) : (
                              <User className="w-7 h-7 text-white" />
                            )}
                          </div>
                          <p className="font-semibold text-xs text-gray-800 leading-tight">{student?.nama || '—'}</p>
                          <p className="text-xs text-teal-600 font-medium mt-0.5">{pos.posisi}</p>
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