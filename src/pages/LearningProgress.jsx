import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, Clock, Award, BookOpen, FileText, MessageSquare, CheckCircle, Users, Send } from 'lucide-react';
import { format } from 'date-fns';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import { formatSubjectLabel } from '@/hooks/useSubjectLabel';

export default function LearningProgress() {
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');

  const { teacherIdentity, shouldFilterByGuru, isAdminGuru: isAdmin } = useTeacherIdentity();

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list()
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list(),
  });

  const filteredSubjects = useMemo(() => {
    let result = shouldFilterByGuru
      ? subjects.filter(s => s.guru_pengampu_id === teacherIdentity.id)
      : subjects;
    return result.sort((a, b) => a.nama_mapel.localeCompare(b.nama_mapel));
  }, [subjects, shouldFilterByGuru, teacherIdentity]);

  // --- Data sources ---
  const { data: progress = [] } = useQuery({
    queryKey: ['studentProgress'],
    queryFn: () => base44.entities.StudentProgress.list()
  });

  const { data: materials = [] } = useQuery({
    queryKey: ['learningMaterials'],
    queryFn: () => base44.entities.LearningMaterial.list()
  });

  const { data: assignments = [] } = useQuery({
    queryKey: ['assignments'],
    queryFn: () => base44.entities.Assignment.list('-created_date')
  });

  const { data: submissions = [] } = useQuery({
    queryKey: ['assignmentSubmissions'],
    queryFn: () => base44.entities.AssignmentSubmission.list('-created_date')
  });

  const { data: forumPosts = [] } = useQuery({
    queryKey: ['forumPosts'],
    queryFn: () => base44.entities.ForumPost.list('-created_date')
  });

  const { data: forumReplies = [] } = useQuery({
    queryKey: ['forumReplies'],
    queryFn: () => base44.entities.ForumReply.list('-created_date')
  });

  // --- Helpers ---
  const getStudentName = (id) => students.find(s => s.id === id)?.nama || '-';
  const getSubjectName = (id) => subjects.find(s => s.id === id)?.nama_mapel || '-';
  const getClassName = (id) => students.find(s => s.kelas_id === id)?.nama || '-';
  const getSubjectTeacher = (subjectId) => {
    const subj = subjects.find(s => s.id === subjectId);
    if (!subj) return null;
    return teachers.find(t => t.id === subj.guru_pengampu_id) || null;
  };

  // --- Filter materials by subject (for class-based filtering via schedule) ---
  const { data: schedules = [] } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.Schedule.list()
  });

  // --- Filtered subject materials ---
  const subjectMaterials = useMemo(() => {
    let result = materials;
    if (selectedSubject) result = result.filter(m => m.mata_pelajaran_id === selectedSubject);
    return result;
  }, [materials, selectedSubject]);

  const subjectAssignments = useMemo(() => {
    let result = assignments;
    if (selectedSubject) result = result.filter(a => a.mata_pelajaran_id === selectedSubject);
    return result;
  }, [assignments, selectedSubject]);

  // --- Merge materials with progress ---
  const materialsWithProgress = useMemo(() => {
    return subjectMaterials.map(material => {
      const relevantProgress = progress.filter(p => p.materi_id === material.id);
      const studentProgress = selectedStudent 
        ? relevantProgress.filter(p => p.siswa_id === selectedStudent)
        : relevantProgress;
      const completed = studentProgress.filter(p => p.status === 'Selesai').length;
      const total = studentProgress.length;
      const progressItem = selectedStudent ? studentProgress[0] || null : null;

      return {
        ...material,
        progressItem,
        completedCount: completed,
        totalCount: total || (selectedStudent ? 1 : 0),
        displayStatus: selectedStudent
          ? (progressItem?.status || 'Belum Mulai')
          : (total > 0 ? `${completed}/${total} selesai` : 'Belum ada'),
      };
    });
  }, [subjectMaterials, progress, selectedStudent]);

  // --- Merge assignments with submissions ---
  const assignmentsWithSubmissions = useMemo(() => {
    return subjectAssignments.map(assignment => {
      const relevantSubs = submissions.filter(s => s.assignment_id === assignment.id);
      const studentSubs = selectedStudent
        ? relevantSubs.filter(s => s.siswa_id === selectedStudent)
        : relevantSubs;
      const graded = studentSubs.filter(s => s.status === 'Dinilai').length;
      const subItem = selectedStudent ? studentSubs[0] || null : null;

      return {
        ...assignment,
        subItem,
        totalSubmissions: studentSubs.length,
        gradedCount: graded,
        displayStatus: selectedStudent
          ? (subItem?.status || 'Belum Dikumpulkan')
          : (studentSubs.length > 0 ? `${graded}/${studentSubs.length} dinilai` : 'Belum ada'),
      };
    });
  }, [subjectAssignments, submissions, selectedStudent]);

  // --- Filter forum ---
  const filteredForumPosts = forumPosts.filter(p => {
    const subjectMatch = !selectedSubject || p.mata_pelajaran_id === selectedSubject;
    if (selectedStudent) {
      const student = students.find(s => s.id === selectedStudent);
      return subjectMatch && (p.penulis_nama === student?.nama || p.penulis_id === selectedStudent);
    }
    return subjectMatch;
  });

  // --- Summary Stats ---
  const totalMaterials = subjectMaterials.length;
  const completedMaterials = materialsWithProgress.filter(m => {
    if (selectedStudent) return m.progressItem?.status === 'Selesai';
    return m.totalCount > 0;
  }).length;
  const totalAssignments = subjectAssignments.length;
  const totalSubmissionsCount = assignmentsWithSubmissions.reduce((sum, a) => sum + a.totalSubmissions, 0);
  const gradedSubmissions = assignmentsWithSubmissions.reduce((sum, a) => sum + a.gradedCount, 0);
  const allFilteredSubs = selectedStudent
    ? submissions.filter(s => s.siswa_id === selectedStudent)
    : submissions;
  const avgScore = allFilteredSubs.filter(s => s.nilai != null).length > 0
    ? Math.round(allFilteredSubs.filter(s => s.nilai != null).reduce((acc, s) => acc + (s.nilai || 0), 0) / allFilteredSubs.filter(s => s.nilai != null).length)
    : 0;
  const totalForumActivity = filteredForumPosts.length + forumReplies.filter(r => {
    if (!selectedStudent) return true;
    const student = students.find(s => s.id === selectedStudent);
    return r.penulis_nama === student?.nama || r.penulis_id === selectedStudent;
  }).length;

  const getStatusBadge = (status) => {
    const map = {
      'Selesai': 'bg-green-100 text-green-700',
      'Sedang Belajar': 'bg-blue-100 text-blue-700',
      'Belum Mulai': 'bg-gray-100 text-gray-600',
      'Belum ada': 'bg-gray-100 text-gray-500',
      'Belum Dikumpulkan': 'bg-gray-100 text-gray-600',
      'Dinilai': 'bg-green-100 text-green-700',
      'Dikumpulkan': 'bg-blue-100 text-blue-700',
      'Terlambat': 'bg-red-100 text-red-700',
    };
    return map[status] || 'bg-gray-100 text-gray-600';
  };

  return (
    <div>
      <PageHeader
        title="📊 Progres Belajar"
        description="Pantau perkembangan belajar siswa dari semua aktivitas e-learning"
      />

      {/* Filter */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <label className="text-sm font-medium mb-2 block">Filter Siswa</label>
            <Select value={selectedStudent} onValueChange={setSelectedStudent}>
              <SelectTrigger>
                <SelectValue placeholder="Semua siswa" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>Semua siswa</SelectItem>
                {students.filter(s => !s.tanggal_keluar && !s.alasan_keluar).map(s => (
                  <SelectItem key={s.id} value={s.id}>{s.nama}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <label className="text-sm font-medium mb-2 block">Filter Mata Pelajaran</label>
            <Select value={selectedSubject} onValueChange={setSelectedSubject}>
              <SelectTrigger>
                <SelectValue placeholder="Semua mapel" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>Semua mata pelajaran</SelectItem>
                {filteredSubjects.map(s => (
                  <SelectItem key={s.id} value={s.id}>{formatSubjectLabel(s, teachers, isAdmin)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4 flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-blue-500 flex-shrink-0" />
            <div>
              <p className="text-xs text-blue-600 font-medium">Materi Tersedia</p>
              <p className="text-2xl font-bold text-blue-800">{completedMaterials}<span className="text-sm font-normal text-blue-600">/{totalMaterials}</span></p>
              <p className="text-[10px] text-blue-500">selesai dikerjakan</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4 flex items-center gap-3">
            <FileText className="w-8 h-8 text-green-500 flex-shrink-0" />
            <div>
              <p className="text-xs text-green-600 font-medium">Tugas Aktif</p>
              <p className="text-2xl font-bold text-green-800">{totalAssignments}</p>
              <p className="text-[10px] text-green-500">{totalSubmissionsCount} terkumpul</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="p-4 flex items-center gap-3">
            <Award className="w-8 h-8 text-yellow-500 flex-shrink-0" />
            <div>
              <p className="text-xs text-yellow-600 font-medium">Rata-rata Nilai</p>
              <p className="text-2xl font-bold text-yellow-800">{avgScore || '-'}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-purple-50 border-purple-200">
          <CardContent className="p-4 flex items-center gap-3">
            <MessageSquare className="w-8 h-8 text-purple-500 flex-shrink-0" />
            <div>
              <p className="text-xs text-purple-600 font-medium">Aktivitas Forum</p>
              <p className="text-2xl font-bold text-purple-800">{totalForumActivity}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="materials" className="space-y-4">
        <TabsList className="grid grid-cols-3 w-full md:w-auto">
          <TabsTrigger value="materials">
            <BookOpen className="w-4 h-4 mr-2" />
            Materi ({totalMaterials})
          </TabsTrigger>
          <TabsTrigger value="assignments">
            <FileText className="w-4 h-4 mr-2" />
            Tugas ({totalAssignments})
          </TabsTrigger>
          <TabsTrigger value="forum">
            <MessageSquare className="w-4 h-4 mr-2" />
            Forum ({filteredForumPosts.length})
          </TabsTrigger>
        </TabsList>

        {/* TAB: Materi Pelajaran */}
        <TabsContent value="materials" className="space-y-3">
          {materialsWithProgress.length === 0 ? (
            <Card><CardContent className="p-12 text-center text-gray-500">Belum ada materi untuk filter ini</CardContent></Card>
          ) : materialsWithProgress.map((item) => {
            const teacher = getSubjectTeacher(item.mata_pelajaran_id);
            return (
              <Card key={item.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-base">{item.judul}</CardTitle>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <p className="text-sm text-gray-500">{getSubjectName(item.mata_pelajaran_id)}</p>
                        {teacher && (
                          <p className="text-xs text-gray-400">({teacher.nama})</p>
                        )}
                      </div>
                      {selectedStudent && <p className="text-sm font-medium text-gray-700 mt-0.5">{getStudentName(selectedStudent)}</p>}
                    </div>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full flex-shrink-0 ${getStatusBadge(item.displayStatus)}`}>
                      {item.displayStatus}
                    </span>
                  </div>
                </CardHeader>
                {item.progressItem && (
                  <CardContent>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-500">Progres</span>
                      <span className="font-semibold">{item.progressItem.persentase_selesai || 0}%</span>
                    </div>
                    <Progress value={item.progressItem.persentase_selesai || 0} className="h-2 mb-3" />
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {item.progressItem.waktu_belajar_menit || 0} menit</span>
                      {item.progressItem.quiz_score != null && <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5 text-yellow-500" /> Nilai Kuis: {item.progressItem.quiz_score}</span>}
                      {item.progressItem.tanggal_mulai && <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5 text-green-500" /> Mulai: {item.progressItem.tanggal_mulai}</span>}
                      {item.progressItem.tanggal_selesai && <span className="flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5 text-green-600" /> Selesai: {item.progressItem.tanggal_selesai}</span>}
                    </div>
                    {item.progressItem.catatan && <p className="text-xs text-gray-500 mt-2 border-t pt-2">Catatan: {item.progressItem.catatan}</p>}
                  </CardContent>
                )}
                {!item.progressItem && !selectedStudent && (
                  <CardContent>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Users className="w-4 h-4" />
                      <span>Belum ada siswa yang memulai materi ini</span>
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </TabsContent>

        {/* TAB: Tugas Online */}
        <TabsContent value="assignments" className="space-y-3">
          {assignmentsWithSubmissions.length === 0 ? (
            <Card><CardContent className="p-12 text-center text-gray-500">Belum ada tugas untuk filter ini</CardContent></Card>
          ) : assignmentsWithSubmissions.map((item) => {
            const teacher = getSubjectTeacher(item.mata_pelajaran_id);
            return (
              <Card key={item.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{item.judul}</p>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <p className="text-sm text-gray-500">
                          {getSubjectName(item.mata_pelajaran_id)}
                        </p>
                        {teacher && (
                          <p className="text-xs text-gray-400">({teacher.nama})</p>
                        )}
                      </div>
                      {selectedStudent && <p className="text-sm font-medium text-gray-700 mt-0.5">{getStudentName(selectedStudent)}</p>}
                      {item.subItem ? (
                        <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-600">
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {item.subItem.tanggal_submit} {item.subItem.jam_submit}</span>
                          {item.subItem.nilai != null && (
                            <span className="flex items-center gap-1 font-bold text-green-700">
                              <Award className="w-3.5 h-3.5" /> Nilai: {item.subItem.nilai}
                            </span>
                          )}
                        </div>
                      ) : !selectedStudent && item.totalSubmissions === 0 && (
                        <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                          <Send className="w-4 h-4" />
                          <span>Belum ada yang mengumpulkan</span>
                        </div>
                      )}
                      {item.subItem?.feedback && (
                        <p className="text-xs text-blue-600 bg-blue-50 rounded px-2 py-1 mt-2">💬 Feedback: {item.subItem.feedback}</p>
                      )}
                    </div>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full flex-shrink-0 ${getStatusBadge(item.displayStatus)}`}>
                      {item.displayStatus}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        {/* TAB: Forum Diskusi */}
        <TabsContent value="forum" className="space-y-3">
          {filteredForumPosts.length === 0 ? (
            <Card><CardContent className="p-12 text-center text-gray-500">Belum ada aktivitas forum diskusi</CardContent></Card>
          ) : filteredForumPosts.map((post) => {
            const postReplies = forumReplies.filter(r => r.post_id === post.id);
            const categoryColors = {
              'Pertanyaan': 'bg-blue-100 text-blue-700',
              'Diskusi': 'bg-green-100 text-green-700',
              'Pengumuman': 'bg-yellow-100 text-yellow-700',
              'Tugas': 'bg-red-100 text-red-700',
              'Umum': 'bg-gray-100 text-gray-600',
            };
            return (
              <Card key={post.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${categoryColors[post.kategori] || 'bg-gray-100 text-gray-600'}`}>
                          {post.kategori}
                        </span>
                        {post.mata_pelajaran_id && (
                          <span className="text-xs text-gray-500 border rounded-full px-2 py-0.5">{getSubjectName(post.mata_pelajaran_id)}</span>
                        )}
                      </div>
                      <p className="font-semibold text-gray-800">{post.judul}</p>
                      <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">{post.konten}</p>
                      <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
                        <span className="font-medium text-gray-700">{post.penulis_nama}</span>
                        <span className="flex items-center gap-1">
                          <MessageSquare className="w-3.5 h-3.5" /> {postReplies.length} balasan
                        </span>
                      </div>
                    </div>
                  </div>
                  {postReplies.length > 0 && (
                    <div className="mt-3 border-t pt-3 space-y-2">
                      {postReplies.slice(0, 2).map(reply => (
                        <div key={reply.id} className="pl-3 border-l-2 border-gray-200">
                          <p className="text-xs font-medium text-gray-700">{reply.penulis_nama} <span className="font-normal text-gray-400">({reply.penulis_tipe})</span></p>
                          <p className="text-xs text-gray-600 line-clamp-1">{reply.konten}</p>
                        </div>
                      ))}
                      {postReplies.length > 2 && (
                        <p className="text-xs text-gray-400">+{postReplies.length - 2} balasan lainnya</p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>
      </Tabs>
    </div>
  );
}