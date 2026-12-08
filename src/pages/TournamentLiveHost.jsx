import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Users, Play, ChevronRight, Trophy, Zap, Clock, CheckCircle, Swords, Plus, Trash2 } from 'lucide-react';
import { generateTournamentQuestions } from '@/components/tournament/questionBank';
import { toast } from 'sonner';
import QRCode from 'qrcode.react';
import BracketLiveHost from '@/components/tournament/BracketLiveHost';
import ManualQuestionsEditor from '@/components/tournament/ManualQuestionsEditor';

const OPTION_COLORS = ['bg-red-500', 'bg-blue-500', 'bg-yellow-500', 'bg-green-500'];
const OPTION_LABELS = ['A', 'B', 'C', 'D'];

function generateCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

export default function TournamentLiveHost() {
  const queryClient = useQueryClient();
  const [session, setSession] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [nextCountdown, setNextCountdown] = useState(5);
  const timerRef = useRef(null);
  const countdownRef = useRef(null);
  const autoAdvancedRef = useRef(false);
  const [config, setConfig] = useState({
    mode: 'kahoot',
    jenis_game: 'Matematika Cepat',
    questions_per_match: 10,
    questions_per_bracket_match: 5,
    time_per_question: 20,
  });
  const [manualQuestions, setManualQuestions] = useState([]);
  const [showSetup, setShowSetup] = useState(true);

  const { data: sessionData } = useQuery({
    queryKey: ['liveSession', session?.id],
    queryFn: () => base44.entities.TournamentSession.filter({ id: session?.id }),
    select: d => d[0],
    enabled: !!session?.id && config.mode === 'kahoot',
    refetchInterval: 1000,
  });

  const liveSession = sessionData || session;

  const { data: allAnswers = [] } = useQuery({
    queryKey: ['sessionAnswers', session?.id],
    queryFn: () => base44.entities.TournamentSessionAnswer.filter({ session_id: session?.id }),
    enabled: !!session?.id,
    refetchInterval: 500,
  });

  const questions = liveSession?.questions ? JSON.parse(liveSession.questions) : [];
  const currentQ = liveSession?.current_question ?? -1;
  const currentAnswers = allAnswers.filter(a => a.question_index === currentQ);
  const players = [...new Set(allAnswers.map(a => a.player_name))];

  const leaderboard = players.map(name => ({
    name,
    score: allAnswers.filter(a => a.player_name === name && a.is_correct).reduce((sum, a) => sum + (a.score || 0), 0),
    correct: allAnswers.filter(a => a.player_name === name && a.is_correct).length,
  })).sort((a, b) => b.score - a.score);

  // Timer — mode kahoot only
  useEffect(() => {
    clearInterval(timerRef.current);
    autoAdvancedRef.current = false;
    if (liveSession?.status === 'question' && liveSession?.question_started_at) {
      const elapsed = (Date.now() - new Date(liveSession.question_started_at).getTime()) / 1000;
      const remaining = Math.max(0, (liveSession.time_per_question || 20) - elapsed);
      setTimeLeft(Math.ceil(remaining));
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            if (!autoAdvancedRef.current) {
              autoAdvancedRef.current = true;
              base44.entities.TournamentSession.update(liveSession.id, { status: 'result' })
                .then(() => queryClient.invalidateQueries({ queryKey: ['liveSession', session?.id] }));
            }
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [liveSession?.status, liveSession?.current_question, liveSession?.question_started_at]);

  useEffect(() => {
    clearInterval(countdownRef.current);
    if (liveSession?.status === 'result') {
      setNextCountdown(5);
      countdownRef.current = setInterval(() => {
        setNextCountdown(t => {
          if (t <= 1) {
            clearInterval(countdownRef.current);
            nextOrFinishMutation.mutate();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(countdownRef.current);
  }, [liveSession?.status, liveSession?.current_question]);

  const createSessionMutation = useMutation({
    mutationFn: async () => {
      let qs;
      if (config.jenis_game === 'Soal Manual') {
        if (manualQuestions.length === 0) throw new Error('Tambahkan minimal 1 soal manual!');
        const count = Math.min(Number(config.mode === 'bracket' ? config.questions_per_bracket_match : config.questions_per_match), manualQuestions.length);
        qs = [...manualQuestions].sort(() => Math.random() - 0.5).slice(0, count);
      } else {
        qs = generateTournamentQuestions(config.jenis_game, config.questions_per_match, Date.now());
      }
      const code = generateCode();
      return base44.entities.TournamentSession.create({
        code,
        mode: config.mode,
        jenis_game: config.jenis_game,
        questions: JSON.stringify(qs),
        manual_questions: config.jenis_game === 'Soal Manual' ? JSON.stringify(manualQuestions) : null,
        current_question: -1,
        status: 'waiting',
        time_per_question: Number(config.time_per_question),
        questions_per_match: Number(config.mode === 'bracket' ? config.questions_per_bracket_match : config.questions_per_match),
      });
    },
    onSuccess: (data) => {
      setSession(data);
      setShowSetup(false);
      toast.success('Sesi berhasil dibuat!');
    },
  });

  const startQuestionMutation = useMutation({
    mutationFn: (qIndex) => base44.entities.TournamentSession.update(liveSession.id, {
      status: 'question',
      current_question: qIndex,
      question_started_at: new Date().toISOString(),
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['liveSession', session?.id] }),
  });

  const showResultMutation = useMutation({
    mutationFn: () => base44.entities.TournamentSession.update(liveSession.id, { status: 'result' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['liveSession', session?.id] }),
  });

  const nextOrFinishMutation = useMutation({
    mutationFn: () => {
      const nextQ = currentQ + 1;
      if (nextQ >= questions.length) {
        return base44.entities.TournamentSession.update(liveSession.id, { status: 'finished' });
      }
      return base44.entities.TournamentSession.update(liveSession.id, {
        status: 'question',
        current_question: nextQ,
        question_started_at: new Date().toISOString(),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['liveSession', session?.id] }),
  });

  const publicUrl = `${window.location.origin}/TournamentLivePlay`;

  // ——— SETUP ———
  if (showSetup) {
    return (
      <div className="max-w-2xl mx-auto py-8 px-4">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="outline" onClick={() => window.history.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Kembali
          </Button>
          <h1 className="text-2xl font-bold text-gray-800">🏆 Turnamen Live Host</h1>
        </div>
        <Card className="shadow-xl border-0">
          <CardContent className="p-8 space-y-6">
            {/* Pilih Mode */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Pilih Mode Turnamen</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setConfig(c => ({ ...c, mode: 'kahoot' }))}
                  className={`rounded-2xl p-4 border-2 text-left transition-all ${config.mode === 'kahoot' ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 bg-white hover:border-indigo-300'}`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className={`w-5 h-5 ${config.mode === 'kahoot' ? 'text-indigo-600' : 'text-gray-400'}`} />
                    <span className={`font-bold text-sm ${config.mode === 'kahoot' ? 'text-indigo-700' : 'text-gray-600'}`}>Kahoot Live</span>
                  </div>
                  <p className="text-xs text-gray-500">Semua siswa menjawab soal yang sama secara bersamaan. Skor tertinggi menang.</p>
                </button>
                <button
                  onClick={() => setConfig(c => ({ ...c, mode: 'bracket' }))}
                  className={`rounded-2xl p-4 border-2 text-left transition-all ${config.mode === 'bracket' ? 'border-orange-500 bg-orange-50' : 'border-gray-200 bg-white hover:border-orange-300'}`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Swords className={`w-5 h-5 ${config.mode === 'bracket' ? 'text-orange-600' : 'text-gray-400'}`} />
                    <span className={`font-bold text-sm ${config.mode === 'bracket' ? 'text-orange-700' : 'text-gray-600'}`}>Turnamen Bracket</span>
                  </div>
                  <p className="text-xs text-gray-500">Sistem gugur 1 vs 1. Siswa bertanding sesuai urutan bracket hingga ada juara.</p>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Kategori Soal</label>
              <select
                value={config.jenis_game}
                onChange={e => setConfig(c => ({ ...c, jenis_game: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {['Matematika Cepat','Bahasa Indonesia','Matematika','IPA','IPS','Sejarah','Agama & Budaya','Teknologi','Olahraga','Geografi'].map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
                <option value="Soal Manual">✏️ Soal Manual (Input Sendiri)</option>
              </select>
            </div>

            {config.jenis_game === 'Soal Manual' && (
              <div className="border border-indigo-200 rounded-xl p-4 bg-indigo-50">
                <p className="text-sm font-semibold text-indigo-700 mb-3">📝 Input Soal Manual ({manualQuestions.length} soal)</p>
                <ManualQuestionsEditor questions={manualQuestions} onChange={setManualQuestions} />
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              {config.mode === 'kahoot' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Jumlah Soal</label>
                  <input
                    type="number" min={3} max={30}
                    value={config.questions_per_match}
                    onChange={e => setConfig(c => ({ ...c, questions_per_match: e.target.value === '' ? '' : Number(e.target.value) }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Soal per Match</label>
                  <input
                    type="number" min={3} max={20}
                    value={config.questions_per_bracket_match}
                    onChange={e => setConfig(c => ({ ...c, questions_per_bracket_match: e.target.value === '' ? '' : Number(e.target.value) }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Waktu per Soal (detik)</label>
                <input
                  type="number" min={5} max={120}
                  value={config.time_per_question}
                  onChange={e => setConfig(c => ({ ...c, time_per_question: e.target.value === '' ? '' : Number(e.target.value) }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <Button
              onClick={() => createSessionMutation.mutate()}
              disabled={createSessionMutation.isPending}
              className={`w-full h-12 text-base ${config.mode === 'bracket' ? 'bg-orange-500 hover:bg-orange-600' : 'bg-indigo-600 hover:bg-indigo-700'}`}
            >
              <Play className="w-5 h-5 mr-2" />
              {createSessionMutation.isPending ? 'Membuat Sesi...' : `Buat Sesi ${config.mode === 'bracket' ? 'Bracket' : 'Kahoot'} & Mulai Lobby`}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ——— QR / LOBBY (SHARED) ———
  const showLobby = liveSession?.status === 'waiting';

  return (
    <div className="max-w-3xl mx-auto py-6 px-4 space-y-4">
      {/* Top bar dengan kode + QR */}
      {showLobby && (
        <>
          <div className="text-center">
            <div className={`inline-block text-white text-5xl font-black px-8 py-4 rounded-2xl tracking-widest shadow-xl mb-2 ${liveSession?.mode === 'bracket' ? 'bg-orange-500' : 'bg-indigo-600'}`}>
              {liveSession.code}
            </div>
            <p className="text-gray-500 mt-2 text-sm">
              Kode Sesi — Mode: <Badge className={liveSession?.mode === 'bracket' ? 'bg-orange-100 text-orange-700' : 'bg-indigo-100 text-indigo-700'}>
                {liveSession?.mode === 'bracket' ? '⚔ Bracket' : '⚡ Kahoot'}
              </Badge>
            </p>
          </div>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <QRCode value={`${publicUrl}?code=${liveSession.code}`} size={160} className="mx-auto" />
              <p className="text-xs text-gray-400 mt-2">Scan atau buka: <span className="font-mono text-indigo-600">{publicUrl}</span></p>
            </CardContent>
          </Card>
        </>
      )}

      {/* MODE BRACKET — delegasi ke BracketLiveHost */}
      {liveSession?.mode === 'bracket' && (
        <BracketLiveHost
          session={liveSession}
          players={players}
          allAnswers={allAnswers}
          onSessionUpdate={(s) => setSession(s)}
        />
      )}

      {/* MODE KAHOOT */}
      {liveSession?.mode !== 'bracket' && (
        <>
          {/* WAITING */}
          {liveSession?.status === 'waiting' && (
            <>
              <Card className="border-0 shadow-md">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Users className="w-5 h-5 text-indigo-500" />
                    <span className="font-semibold text-gray-700">{players.length} Pemain Bergabung</span>
                  </div>
                  {players.length === 0 ? (
                    <p className="text-gray-400 text-sm text-center py-4">Menunggu pemain bergabung...</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {players.map(p => (
                        <span key={p} className="bg-indigo-100 text-indigo-700 text-sm px-3 py-1 rounded-full font-medium">{p}</span>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
              <Button
                onClick={() => startQuestionMutation.mutate(0)}
                disabled={players.length === 0 || startQuestionMutation.isPending}
                className="w-full bg-green-600 hover:bg-green-700 h-12 text-base"
              >
                <Play className="w-5 h-5 mr-2" />
                Mulai Pertandingan ({players.length} pemain)
              </Button>
            </>
          )}

          {/* QUESTION */}
          {liveSession?.status === 'question' && currentQ >= 0 && (() => {
            const q = questions[currentQ];
            const answeredCount = currentAnswers.length;
            return (
              <div className="space-y-4">
                <div className="flex items-center justify-between bg-indigo-600 text-white rounded-2xl px-5 py-3 shadow-lg">
                  <span className="font-bold">Soal {currentQ + 1}/{questions.length}</span>
                  <div className={`flex items-center gap-2 text-2xl font-black ${timeLeft <= 5 ? 'text-yellow-300 animate-pulse' : ''}`}>
                    <Clock className="w-5 h-5" />{timeLeft}s
                  </div>
                  <span className="text-indigo-200">{answeredCount}/{players.length} menjawab</span>
                </div>
                <Card className="border-0 shadow-lg">
                  <CardContent className="p-6 text-center">
                    <p className="text-xl font-bold text-gray-800">{q?.question}</p>
                  </CardContent>
                </Card>
                <div className="grid grid-cols-2 gap-3">
                  {(q?.options || []).map((opt, idx) => (
                    <div key={idx} className={`${OPTION_COLORS[idx]} text-white rounded-xl p-4 flex items-center gap-3 shadow-md`}>
                      <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold flex-shrink-0">{OPTION_LABELS[idx]}</span>
                      <span className="font-medium">{opt}</span>
                    </div>
                  ))}
                </div>
                <div className="bg-gray-200 rounded-full h-2">
                  <div className="bg-indigo-500 h-2 rounded-full transition-all" style={{ width: `${players.length > 0 ? (answeredCount / players.length) * 100 : 0}%` }} />
                </div>
                <Button onClick={() => showResultMutation.mutate()} className="w-full bg-orange-500 hover:bg-orange-600 h-11">
                  Tampilkan Jawaban & Skor
                </Button>
              </div>
            );
          })()}

          {/* RESULT */}
          {liveSession?.status === 'result' && currentQ >= 0 && (() => {
            const q = questions[currentQ];
            const answeredCount = currentAnswers.length;
            const correctCount = currentAnswers.filter(a => a.is_correct).length;
            return (
              <div className="space-y-4">
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-gray-800">Jawaban Benar!</h2>
                  <p className="text-gray-500 text-sm mt-1">Soal {currentQ + 1} dari {questions.length}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {(q?.options || []).map((opt, idx) => {
                    const isCorrect = opt === q?.answer;
                    return (
                      <div key={idx} className={`rounded-xl p-4 flex items-center gap-3 shadow-md border-2 ${isCorrect ? 'bg-green-500 text-white border-green-600' : 'bg-gray-100 text-gray-400 border-gray-200'}`}>
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0 ${isCorrect ? 'bg-white/20' : 'bg-gray-300'}`}>{OPTION_LABELS[idx]}</span>
                        <span className="font-medium">{opt}</span>
                        {isCorrect && <CheckCircle className="w-5 h-5 ml-auto" />}
                      </div>
                    );
                  })}
                </div>
                <Card className="border-0 shadow-md">
                  <CardContent className="p-4 flex items-center justify-around">
                    <div className="text-center"><p className="text-3xl font-black text-green-600">{correctCount}</p><p className="text-xs text-gray-500">Benar</p></div>
                    <div className="text-center"><p className="text-3xl font-black text-red-500">{answeredCount - correctCount}</p><p className="text-xs text-gray-500">Salah</p></div>
                    <div className="text-center"><p className="text-3xl font-black text-gray-400">{players.length - answeredCount}</p><p className="text-xs text-gray-500">Tidak Jawab</p></div>
                  </CardContent>
                </Card>
                <Card className="border-0 shadow-md">
                  <CardContent className="p-4">
                    <p className="font-semibold text-gray-700 mb-2 flex items-center gap-2"><Trophy className="w-4 h-4 text-yellow-500" /> Top Pemain</p>
                    {leaderboard.slice(0, 5).map((p, i) => (
                      <div key={p.name} className="flex items-center justify-between py-1.5 border-b border-gray-100 last:border-0">
                        <div className="flex items-center gap-2">
                          <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${i === 0 ? 'bg-yellow-400 text-white' : i === 1 ? 'bg-gray-300 text-gray-700' : 'bg-gray-100 text-gray-600'}`}>{i + 1}</span>
                          <span className="text-sm font-medium">{p.name}</span>
                        </div>
                        <span className="font-bold text-indigo-600">{p.score} poin</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
                <Button onClick={() => { clearInterval(countdownRef.current); nextOrFinishMutation.mutate(); }} disabled={nextOrFinishMutation.isPending} className="w-full bg-indigo-600 hover:bg-indigo-700 h-11">
                  {currentQ + 1 >= questions.length ? <><Trophy className="w-4 h-4 mr-2" /> Lihat Hasil Akhir ({nextCountdown}s)</> : <><ChevronRight className="w-4 h-4 mr-2" /> Soal Berikutnya ({currentQ + 2}/{questions.length}) — {nextCountdown}s</>}
                </Button>
              </div>
            );
          })()}

          {/* FINISHED */}
          {liveSession?.status === 'finished' && (
            <div className="space-y-6 text-center py-4">
              <Trophy className="w-20 h-20 text-yellow-500 mx-auto" />
              <h1 className="text-3xl font-black text-gray-800">Turnamen Selesai!</h1>
              <Card className="border-0 shadow-xl">
                <CardContent className="p-6 space-y-2">
                  {leaderboard.map((p, i) => (
                    <div key={p.name} className={`flex items-center justify-between p-3 rounded-xl ${i === 0 ? 'bg-yellow-50 border-2 border-yellow-300' : i === 1 ? 'bg-gray-50 border border-gray-200' : 'bg-white border border-gray-100'}`}>
                      <div className="flex items-center gap-3">
                        <span className={`w-8 h-8 rounded-full text-sm font-black flex items-center justify-center ${i === 0 ? 'bg-yellow-400 text-white' : i === 1 ? 'bg-gray-400 text-white' : i === 2 ? 'bg-orange-400 text-white' : 'bg-gray-200 text-gray-600'}`}>
                          {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                        </span>
                        <span className="font-semibold text-gray-800">{p.name}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-indigo-600">{p.score} poin</p>
                        <p className="text-xs text-gray-400">{p.correct}/{questions.length} benar</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
              <Button onClick={() => { setSession(null); setShowSetup(true); }} variant="outline" className="w-full">
                Buat Sesi Baru
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}