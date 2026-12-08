import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Plus, Play, Trash2, Edit, Zap, Lock } from 'lucide-react';
import { toast } from 'sonner';
import KahootQuizForm from '@/components/kahoot/KahootQuizForm';
import KahootHostGame from '@/components/kahoot/KahootHostGame';
import usePageLock from '@/components/utils/usePageLock';

export default function KahootAdmin() {
  const queryClient = useQueryClient();
  const { isViewOnly } = usePageLock('kahoot_admin');
  const [view, setView] = useState('list'); // list | create | edit | host
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [activeSession, setActiveSession] = useState(null);

  const { data: quizzes = [], isLoading } = useQuery({
    queryKey: ['kahoot_quizzes'],
    queryFn: () => base44.entities.KahootQuiz.list('-created_date'),
  });

  const deleteQuiz = useMutation({
    mutationFn: async (quiz) => {
      // Hapus pertanyaan dulu
      const questions = await base44.entities.KahootQuestion.filter({ quiz_id: quiz.id });
      await Promise.all(questions.map(q => base44.entities.KahootQuestion.delete(q.id)));
      await base44.entities.KahootQuiz.delete(quiz.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['kahoot_quizzes']);
      toast.success('Kuis berhasil dihapus');
    }
  });

  const startGame = async (quiz) => {
    const questions = await base44.entities.KahootQuestion.filter({ quiz_id: quiz.id });
    if (questions.length === 0) {
      toast.error('Tambahkan pertanyaan dahulu!');
      return;
    }
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const session = await base44.entities.KahootSession.create({
      quiz_id: quiz.id,
      quiz_title: quiz.title,
      session_code: code,
      host_name: 'Guru',
      status: 'waiting',
      current_question_index: 0,
      total_questions: questions.length,
      participants: [],
    });
    setActiveSession(session);
    setSelectedQuiz({ ...quiz, questions: questions.sort((a, b) => a.order - b.order) });
    setView('host');
  };

  if (!isViewOnly && (view === 'create' || (view === 'edit' && selectedQuiz))) {
    return (
      <KahootQuizForm
        quiz={view === 'edit' ? selectedQuiz : null}
        onBack={() => { setView('list'); setSelectedQuiz(null); }}
        onSaved={() => { queryClient.invalidateQueries(['kahoot_quizzes']); setView('list'); setSelectedQuiz(null); }}
      />
    );
  }

  if (view === 'host' && activeSession && selectedQuiz) {
    return (
      <KahootHostGame
        session={activeSession}
        quiz={selectedQuiz}
        onEnd={() => { setView('list'); setActiveSession(null); setSelectedQuiz(null); }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-yellow-400 rounded-2xl flex items-center justify-center">
              <Zap className="w-7 h-7 text-purple-900" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-white">Kahoot! Sekolah</h1>
              <p className="text-purple-200 text-sm">Buat dan jalankan kuis interaktif</p>
            </div>
          </div>
          {isViewOnly ? (
            <div className="flex items-center gap-2 bg-orange-500/20 border border-orange-400/40 text-orange-300 px-4 py-2 rounded-xl text-sm font-semibold">
              <Lock className="w-4 h-4" /> Mode Hanya Lihat
            </div>
          ) : (
            <Button
              onClick={() => setView('create')}
              className="bg-yellow-400 hover:bg-yellow-300 text-purple-900 font-bold px-6 py-3 rounded-xl text-base"
            >
              <Plus className="w-5 h-5 mr-2" /> Buat Kuis Baru
            </Button>
          )}
        </div>

        {/* Quiz List */}
        {isLoading ? (
          <div className="text-center text-white py-20 text-xl">Memuat kuis...</div>
        ) : quizzes.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🎯</div>
            <p className="text-white text-xl font-semibold">Belum ada kuis</p>
            <p className="text-purple-300 mt-2">Buat kuis pertama Anda dan mulai game seru!</p>
            <Button onClick={() => setView('create')} className="mt-6 bg-yellow-400 text-purple-900 font-bold px-8 py-3 rounded-xl">
              Buat Kuis Pertama
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {quizzes.map((quiz) => (
              <div key={quiz.id} className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/20 hover:bg-white/15 transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ background: `hsl(${quiz.id.charCodeAt(0) * 37 % 360}, 70%, 60%)` }}>
                    🎮
                  </div>
                  {!isViewOnly && (
                  <div className="flex gap-1">
                    <button onClick={() => { setSelectedQuiz(quiz); setView('edit'); }} className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={() => deleteQuiz.mutate(quiz)} className="w-8 h-8 rounded-lg bg-red-500/20 hover:bg-red-500/40 flex items-center justify-center text-red-300 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
                </div>
                <h3 className="text-white font-bold text-lg mb-1 line-clamp-2">{quiz.title}</h3>
                {quiz.description && <p className="text-purple-200 text-sm mb-3 line-clamp-2">{quiz.description}</p>}
                <div className="flex items-center gap-2 text-purple-300 text-xs mb-4">
                  <span>⏱ {quiz.duration_per_question || 20}s/soal</span>
                  <span>•</span>
                  <span>👤 {quiz.teacher_name}</span>
                </div>
                <Button
                  onClick={() => !isViewOnly && startGame(quiz)}
                  disabled={isViewOnly}
                  className="w-full bg-green-500 hover:bg-green-400 text-white font-bold py-2.5 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Play className="w-4 h-4 mr-2" /> Mulai Game
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}