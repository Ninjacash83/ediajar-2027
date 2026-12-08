import React, { useState } from 'react';

import { base44 } from '@/api/base44Client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Loader2, Clock, Award } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import StudentBackButton from '@/components/student/StudentBackButton';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function PublicLearningProgress() {
  const { schoolWord } = useSchoolTerminology();
  const [selectedSubject, setSelectedSubject] = useState('');

  // Ambil identitas siswa yang login
  const identity = (() => {
    try { return JSON.parse(localStorage.getItem('app_identity') || 'null'); } catch { return null; }
  })();
  const currentStudentId = identity?.id || '';

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; }
  });

  const { data: progress = [], isLoading: isProgressLoading } = useQuery({
    queryKey: ['publicLearningProgress', currentStudentId],
    queryFn: () => base44.entities.StudentProgress.list(),
    enabled: !!currentStudentId,
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['publicSubjectsProg'],
    queryFn: () => base44.entities.Subject.list()
  });

  const { data: materials = [] } = useQuery({
    queryKey: ['publicMaterials'],
    queryFn: () => base44.entities.LearningMaterial.list()
  });

  const filteredProgress = progress.filter(p => {
    const matchStudent = p.siswa_id === currentStudentId;
    const matchSubject = !selectedSubject || p.mata_pelajaran_id === selectedSubject;
    return matchStudent && matchSubject;
  });

  const getStudentName = () => identity?.name || 'N/A';
  const getSubjectName = (id) => subjects.find(s => s.id === id)?.nama_mapel || 'N/A';
  const getMaterialName = (id) => materials.find(m => m.id === id)?.judul || 'N/A';

  const getStatusColor = (status) => {
    switch(status) {
      case 'Selesai': return 'bg-green-100 text-green-800';
      case 'Sedang Belajar': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8 px-4">
      <StudentBackButton />
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <TrendingUp className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Progres Belajar</h1>
          <p className="text-xl text-gray-600">Pantau perkembangan pembelajaran</p>
        </div>

        <Card className="shadow-2xl border-0 mb-8">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                {identity?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{identity?.name}</p>
                <p className="text-sm text-gray-500">Data progres Anda</p>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Filter Mata Pelajaran</label>
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger>
                  <SelectValue placeholder="Semua mata pelajaran" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Semua mata pelajaran</SelectItem>
                  {subjects.map(subject => (
                    <SelectItem key={subject.id} value={subject.id}>
                      {subject.nama_mapel}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Progress List */}
        {isProgressLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : filteredProgress.length === 0 ? (
          <Card className="shadow-lg border-0">
            <CardContent className="p-12 text-center">
              <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">Tidak ada data progres</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredProgress.map(prog => (
              <Card key={prog.id} className="shadow-lg border-0">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900 text-lg">{getMaterialName(prog.materi_id)}</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {getStudentName()} • {getSubjectName(prog.mata_pelajaran_id)}
                        </p>
                      </div>
                      <Badge className={getStatusColor(prog.status)}>
                        {prog.status}
                      </Badge>
                    </div>

                    {/* Progress Bar */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">Progres Pembelajaran</span>
                        <span className="text-sm font-bold text-blue-600">{prog.persentase_selesai}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${prog.persentase_selesai}%` }}
                        />
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-500" />
                        <div className="text-sm">
                          <p className="text-gray-600">Waktu Belajar</p>
                          <p className="font-semibold text-gray-900">{prog.waktu_belajar_menit} menit</p>
                        </div>
                      </div>
                      
                      {prog.quiz_score && (
                        <div className="flex items-center gap-2">
                          <Award className="w-4 h-4 text-gray-500" />
                          <div className="text-sm">
                            <p className="text-gray-600">Nilai Kuis</p>
                            <p className="font-semibold text-gray-900">{prog.quiz_score}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {prog.catatan && (
                      <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                        <p className="text-xs font-medium text-gray-600 mb-1">Catatan</p>
                        <p className="text-sm text-gray-700">{prog.catatan}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="text-center mt-8 text-sm text-gray-500">
          <p>© {schoolProfile?.tahun_ajaran?.split('/')[0] || new Date().getFullYear()} {schoolProfile?.nama_sekolah || schoolWord} - Semua Hak Dilindungi</p>
        </div>
      </div>
    </div>
  );
}