import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

const STORAGE_KEY = 'app_identity';

export default function StudentExamParticipant() {
  const navigate = useNavigate();
  const [selectedExamId, setSelectedExamId] = useState('');

  // Get current student identity from localStorage
  let identity = null;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    identity = saved ? JSON.parse(saved) : null;
  } catch {}

  // Kebijakan pengelolaan ujian: halaman Peserta Ujian Saya tidak tersedia untuk siswa
  const isStudent = identity?.type === 'Siswa';
  useEffect(() => {
    if (isStudent) navigate('/StudentDashboard', { replace: true });
  }, [isStudent, navigate]);

  const { data: examSchedules = [] } = useQuery({
    queryKey: ['examSchedules'],
    queryFn: () => base44.entities.ExamSchedule.list(),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  // Find the current student record
  const currentStudent = students.find(s => s.id === identity?.id || s.nis === identity?.nis);

  const { data: myParticipations = [] } = useQuery({
    queryKey: ['myExamParticipations', currentStudent?.id],
    queryFn: () => currentStudent
      ? base44.entities.ExamParticipant.filter({ student_id: currentStudent.id })
      : [],
    enabled: !!currentStudent?.id,
  });

  const getClassName = (classId) => classes.find(c => c.id === classId)?.nama_kelas || '-';
  const getExam = (id) => examSchedules.find(e => e.id === id);

  // Filter by selected exam if any
  const filteredParticipations = selectedExamId
    ? myParticipations.filter(p => p.exam_schedule_id === selectedExamId)
    : myParticipations;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">📋 Daftar Peserta Ujian Saya</h1>
          <p className="text-gray-500 text-sm mt-1">Informasi nomor peserta, sesi, dan ruangan untuk setiap ujian</p>
        </div>

        {/* Student Info Card */}
        {currentStudent && (
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-4 mb-5 text-white shadow-lg">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold">
                {currentStudent.nama?.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-lg">{currentStudent.nama}</p>
                <p className="text-blue-100 text-sm">NIS: {currentStudent.nis} • {getClassName(currentStudent.kelas_id)}</p>
              </div>
              <div className="ml-auto text-right">
                <p className="text-blue-100 text-xs">Total Ujian Terdaftar</p>
                <p className="text-2xl font-bold">{myParticipations.length}</p>
              </div>
            </div>
          </div>
        )}

        {/* Filter by Ujian */}
        {examSchedules.length > 0 && (
          <div className="bg-white rounded-xl border shadow p-3 mb-4 flex items-center gap-3">
            <span className="text-sm font-medium text-gray-700 whitespace-nowrap">Filter Ujian:</span>
            <select
              value={selectedExamId}
              onChange={e => setSelectedExamId(e.target.value)}
              className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="">Semua Ujian</option>
              {examSchedules.map(e => (
                <option key={e.id} value={e.id}>
                  {e.nama_ujian} – {e.hari}{e.tanggal ? `, ${new Date(e.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        {filteredParticipations.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 shadow p-12 text-center text-gray-400">
            <p className="text-4xl mb-3">📭</p>
            <p className="font-medium">Belum terdaftar sebagai peserta ujian apapun</p>
            <p className="text-xs mt-1">Hubungi guru atau admin untuk pendaftaran</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredParticipations.map((part, idx) => {
              const exam = getExam(part.exam_schedule_id);
              const tanggalStr = exam?.tanggal
                ? new Date(exam.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' })
                : exam?.hari || '-';
              return (
                <div key={part.id} className="bg-white rounded-2xl border-2 shadow-md overflow-hidden">
                  {/* Exam header */}
                  <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-5 py-3">
                    <p className="text-white font-bold text-base">{exam?.nama_ujian || 'Ujian'}</p>
                    <p className="text-purple-100 text-xs mt-0.5">
                      📅 {tanggalStr}
                      {exam?.mata_pelajaran && ` • 📚 ${exam.mata_pelajaran.split('\n').join(', ')}`}
                    </p>
                  </div>
                  {/* Participant info */}
                  <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="text-center">
                      <p className="text-xs text-gray-400 mb-1">No. Peserta</p>
                      <p className="text-2xl font-black text-blue-700 font-mono">{part.nomor_peserta || '-'}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-400 mb-1">Sesi</p>
                      <span className="inline-block bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-bold">
                        {part.sesi || '-'}
                      </span>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-400 mb-1">Ruangan</p>
                      <p className="font-semibold text-gray-700">{part.ruangan || '-'}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-400 mb-1">Username</p>
                      <p className="font-mono text-gray-700 text-sm">{part.username || currentStudent?.nis || '-'}</p>
                    </div>
                  </div>
                  {part.keterangan && (
                    <div className="px-4 pb-3">
                      <span className="bg-yellow-50 border border-yellow-200 text-yellow-700 text-xs px-3 py-1 rounded-lg">
                        📌 {part.keterangan}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}