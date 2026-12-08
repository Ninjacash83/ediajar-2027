import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Brain, CheckCircle2, Clock, ArrowLeft, Send, AlertCircle, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { calculateIQScore, IQ_CATEGORY_COLORS } from '@/lib/iqData';
import { getStudentLevel, filterByLevel, getJenjangLabel } from '@/lib/jenjangUtils';
import { toast } from 'sonner';
import moment from 'moment';

const STORAGE_KEY = 'app_identity';

export default function IQTestTake() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [identity, setIdentity] = useState(null);
  const [selectedTestId, setSelectedTestId] = useState('');
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const id = saved ? JSON.parse(saved) : null;
      if (!id || id.type !== 'Siswa') {
        navigate('/StudentDashboard');
        return;
      }
      setIdentity(id);
    } catch {
      navigate('/StudentDashboard');
    }
  }, [navigate]);

  const { data: studentData } = useQuery({
    queryKey: ['studentInfo', identity?.id],
    queryFn: () => base44.entities.Student.filter({ id: identity.id }),
    enabled: !!identity?.id,
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const { data: tests = [], isLoading: testsLoading } = useQuery({
    queryKey: ['activeIQTests'],
    queryFn: () => base44.entities.IQTest.filter({ status: 'Aktif' }),
  });

  const { data: questions = [], isLoading: questionsLoading } = useQuery({
    queryKey: ['iqTestQuestions', selectedTestId],
    queryFn: () => base44.entities.IQQuestion.filter({ test_id: selectedTestId }),
    enabled: !!selectedTestId,
  });

  const { data: existingResults = [] } = useQuery({
    queryKey: ['studentIQResults', identity?.id, selectedTestId],
    queryFn: () => base44.entities.IQResult.filter({ siswa_id: identity?.id, test_id: selectedTestId }),
    enabled: !!identity?.id && !!selectedTestId,
  });

  // Ambil semua hasil tes siswa untuk menandai tes yang sudah dikerjakan di layar pilihan
  const { data: allStudentResults = [] } = useQuery({
    queryKey: ['studentAllIQResults', identity?.id],
    queryFn: () => base44.entities.IQResult.filter({ siswa_id: identity?.id }),
    enabled: !!identity?.id,
  });

  const takenTestIds = new Set(allStudentResults.map(r => r.test_id));

  const student = studentData?.[0];
  const studentClass = classes.find(c => c.id === student?.kelas_id);
  const studentLevel = getStudentLevel(schoolProfile, studentClass);
  const alreadyTaken = existingResults.length > 0;

  // Filter soal sesuai jenjang siswa (soal universal selalu tampil)
  const levelFilteredQuestions = filterByLevel(questions, studentLevel);

  const submitMutation = useMutation({
    mutationFn: async () => {
      const answerArray = levelFilteredQuestions.map((_, i) => answers[i] || '');
      const scores = calculateIQScore(levelFilteredQuestions, answerArray);

      return base44.entities.IQResult.create({
        test_id: selectedTestId,
        siswa_id: identity.id,
        siswa_nama: student?.nama || identity.name,
        kelas_id: student?.kelas_id || '',
        kelas_nama: studentClass?.nama_kelas || '',
        tanggal_tes: moment().format('YYYY-MM-DD'),
        skor_total: scores.skor_total,
        skor_maksimal: scores.skor_maksimal,
        persentase: scores.persentase,
        estimasi_iq: scores.estimasi_iq,
        kategori_iq: scores.kategori_iq,
        skor_per_kategori: scores.skor_per_kategori,
        jawaban: JSON.stringify(answerArray),
      });
    },
    onSuccess: (created) => {
      queryClient.invalidateQueries(['studentIQResults', identity?.id, selectedTestId]);
      queryClient.invalidateQueries(['iqResults']);
      setResultData(created);
      setSubmitted(true);
      setAnswers({});
      setSelectedTestId('');
      setShowSubmitConfirm(false);
      toast.success('Tes IQ berhasil dikumpulkan!');
    },
    onError: () => {
      setShowSubmitConfirm(false);
      toast.error('Gagal mengumpulkan tes. Silakan coba lagi.');
    },
  });

  const answeredCount = Object.values(answers).filter(v => v).length;
  const totalQuestions = levelFilteredQuestions.length;
  const allAnswered = answeredCount === totalQuestions;
  const progress = totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0;

  // Result screen
  if (submitted && resultData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="p-8">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
              <Trophy className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-1">Tes Selesai!</h2>
            <p className="text-sm text-gray-500 mb-4">Berikut adalah hasil tes IQ Anda:</p>
            <div className="bg-gradient-to-br from-cyan-50 to-blue-50 rounded-xl p-6 mb-4">
              <p className="text-5xl font-bold text-cyan-700">{resultData.estimasi_iq}</p>
              <p className="text-sm text-gray-500 mt-1">Estimasi Skor IQ</p>
              <div className="mt-3 inline-block">
                <span className={`px-4 py-1.5 rounded-full text-sm font-semibold ${IQ_CATEGORY_COLORS[resultData.kategori_iq] || 'bg-gray-100 text-gray-600'}`}>
                  {resultData.kategori_iq}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-lg font-bold text-gray-800">{resultData.skor_total}/{resultData.skor_maksimal}</p>
                <p className="text-xs text-gray-500">Jawaban Benar</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-lg font-bold text-gray-800">{resultData.persentase}%</p>
                <p className="text-xs text-gray-500">Persentase</p>
              </div>
            </div>
            <Button onClick={() => navigate('/StudentDashboard')} className="w-full gap-2">
              <ArrowLeft className="w-4 h-4" /> Kembali ke Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Test selection screen
  if (!selectedTestId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-50 p-4 lg:p-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">Tes IQ</h1>
                <p className="text-sm text-gray-500">Halo, {identity?.name || 'Siswa'}!</p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="gap-2" onClick={() => navigate('/StudentDashboard')}>
              <ArrowLeft className="w-4 h-4" /> Dashboard
            </Button>
          </div>

          {testsLoading ? (
            <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-cyan-200 border-t-cyan-600 rounded-full animate-spin" /></div>
          ) : tests.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-gray-500">
              <AlertCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>Belum ada tes yang tersedia saat ini.</p>
              <p className="text-sm mt-1">Silakan cek kembali nanti.</p>
            </CardContent></Card>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-gray-600 mb-2">Pilih tes yang ingin Anda kerjakan:</p>
              {tests.map(test => {
                const isTaken = takenTestIds.has(test.id);
                return (
                <Card key={test.id} className={`transition-all ${isTaken ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:shadow-lg hover:border-cyan-300'}`} onClick={() => !isTaken && setSelectedTestId(test.id)}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-gray-800">{test.judul_tes}</h3>
                          {isTaken && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
                              <CheckCircle2 className="w-3 h-3" /> Sudah Dikerjakan
                            </span>
                          )}
                        </div>
                        {test.deskripsi && <p className="text-sm text-gray-500 mb-2">{test.deskripsi}</p>}
                        <div className="flex gap-3 text-xs text-gray-400">
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {test.durasi_menit || 30} menit</span>
                        </div>
                      </div>
                      <Button className="gap-2" disabled={isTaken}>{isTaken ? 'Selesai' : 'Mulai'} {!isTaken && <ArrowLeft className="w-4 h-4 rotate-180" />}</Button>
                    </div>
                  </CardContent>
                </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Already taken screen
  if (alreadyTaken) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="p-8">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-amber-100 flex items-center justify-center">
              <AlertCircle className="w-12 h-12 text-amber-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Tes Sudah Dikerjakan</h2>
            <p className="text-gray-500 mb-6">Anda sudah mengerjakan tes ini sebelumnya. Hasil tes telah dikirim ke guru/BK.</p>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setSelectedTestId('')}>Tes Lain</Button>
              <Button className="flex-1" onClick={() => navigate('/StudentDashboard')}>Dashboard</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Test taking screen
  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-50 p-4 lg:p-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <Button variant="ghost" size="sm" className="gap-2" onClick={() => setSelectedTestId('')}>
            <ArrowLeft className="w-4 h-4" /> Pilih Tes Lain
          </Button>
          <div className="text-sm font-medium text-gray-600">
            {answeredCount} / {totalQuestions} terjawab
          </div>
        </div>

        <Progress value={progress} className="mb-6 h-2" />

        {questionsLoading ? (
          <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-cyan-200 border-t-cyan-600 rounded-full animate-spin" /></div>
        ) : levelFilteredQuestions.length === 0 ? (
          <Card><CardContent className="py-12 text-center text-gray-500">
            Soal belum tersedia{studentLevel ? ` untuk jenjang ${getJenjangLabel(studentLevel)}` : ''} pada tes ini.
          </CardContent></Card>
        ) : (
          <div className="space-y-3">
            {levelFilteredQuestions.map((q, i) => (
              <Card key={q.id} className={answers[i] ? 'border-cyan-300' : ''}>
                <CardContent className="p-4">
                  <div className="flex gap-3 mb-3">
                    <span className="w-7 h-7 rounded-full bg-cyan-100 text-cyan-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {i + 1}
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800 pt-0.5">{q.teks_soal}</p>
                      <span className="text-xs text-gray-400">{q.kategori}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 ml-10">
                    {['A', 'B', 'C', 'D'].map(opt => (
                      <button
                        key={opt}
                        onClick={() => setAnswers({ ...answers, [i]: opt })}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-all border-2 text-left ${
                          answers[i] === opt
                            ? 'bg-cyan-600 text-white border-cyan-600'
                            : 'bg-white text-gray-600 border-gray-200 hover:border-cyan-300'
                        }`}
                      >
                        <span className="font-bold mr-2">{opt}.</span> {q[`opsi_${opt.toLowerCase()}`]}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {levelFilteredQuestions.length > 0 && (
          <div className="mt-6 flex flex-col items-center gap-2">
            {!allAnswered && (
              <p className="text-sm text-gray-500">Jawab semua soal ({totalQuestions - answeredCount} tersisa) untuk mengumpulkan tes.</p>
            )}
            <Button
              size="lg"
              className="gap-2 w-full max-w-xs bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
              disabled={!allAnswered || submitMutation.isPending}
              onClick={() => setShowSubmitConfirm(true)}
            >
              {submitMutation.isPending ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Mengumpulkan...</>
              ) : (
                <><Send className="w-4 h-4" /> Kumpulkan Tes</>
              )}
            </Button>
          </div>
        )}
      </div>

      <AlertDialog open={showSubmitConfirm} onOpenChange={setShowSubmitConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Kumpulkan Tes?</AlertDialogTitle>
            <AlertDialogDescription>
              Pastikan semua jawaban sudah benar. Setelah dikumpulkan, tes tidak dapat dikerjakan ulang.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitMutation.isPending}>Batal</AlertDialogCancel>
            <AlertDialogAction
              disabled={submitMutation.isPending}
              onClick={(e) => { e.preventDefault(); submitMutation.mutate(); }}
            >
              {submitMutation.isPending ? 'Mengumpulkan...' : 'Ya, Kumpulkan'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}