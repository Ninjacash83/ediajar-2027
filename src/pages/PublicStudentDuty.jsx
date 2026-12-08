import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, ClipboardCheck, Calendar, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export default function PublicStudentDuty() {
  const urlParams = new URLSearchParams(window.location.search);
  const kelasId = urlParams.get('kelas_id') || '';
  const { studentWord, t } = useSchoolTerminology();

  const { data: duties = [], isLoading } = useQuery({
    queryKey: ['studentDuties-public'],
    queryFn: () => base44.entities.StudentDuty.list(),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students-public-duty'],
    queryFn: () => base44.entities.Student.list(),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes-public-duty'],
    queryFn: () => base44.entities.Class.list(),
  });

  const kelasData = classes.find(c => c.id === kelasId);

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <div className="bg-gradient-to-r from-amber-500 to-yellow-500 px-4 pt-10 pb-6 text-white">
        <Link to="/StudentDashboard" className="inline-flex items-center gap-1 text-white/80 text-sm mb-4 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
            <ClipboardCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">{t('Jadwal Piket Siswa')}</h1>
            <p className="text-white/70 text-sm">{kelasData ? kelasData.nama_kelas : 'Daftar jadwal piket per hari'}</p>
          </div>
        </div>
      </div>

      <div className="px-4 mt-4 space-y-4">
        {isLoading ? (
          <p className="text-center text-gray-400 py-10">Memuat data...</p>
        ) : (
          DAYS.map(day => {
            const dayDuties = duties.filter(d => {
              if (d.hari !== day) return false;
              if (!kelasId) return true;
              return d.kelas_id === kelasId;
            });
            if (dayDuties.length === 0) return null;
            return (
              <Card key={day} className="overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-amber-500 to-yellow-500 py-3 px-4">
                  <CardTitle className="text-white text-sm flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {day}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 space-y-2">
                  {dayDuties.map(duty => {
                    const student = students.find(s => s.id === duty.siswa_id);
                    const kelas = classes.find(c => c.id === duty.kelas_id);
                    return (
                      <div key={duty.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                        <div>
                          <p className="font-semibold text-sm text-gray-800">{student?.nama || '—'}</p>
                          <p className="text-xs text-gray-500">{kelas?.nama_kelas} · {duty.area_piket}</p>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Clock className="w-3 h-3" />
                          {duty.jam_mulai}–{duty.jam_selesai}
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}