import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Zap, Trophy, CheckCircle, XCircle, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const OPTION_COLORS = [
  { bg: 'bg-red-500 hover:bg-red-400', selected: 'bg-red-600 ring-4 ring-white scale-95', icon: '▲', label: 'A' },
  { bg: 'bg-blue-500 hover:bg-blue-400', selected: 'bg-blue-600 ring-4 ring-white scale-95', icon: '◆', label: 'B' },
  { bg: 'bg-yellow-500 hover:bg-yellow-400', selected: 'bg-yellow-600 ring-4 ring-white scale-95', icon: '●', label: 'C' },
  { bg: 'bg-green-500 hover:bg-green-400', selected: 'bg-green-600 ring-4 ring-white scale-95', icon: '■', label: 'D' },
];

export default function KahootPlay() {
  const navigate = useNavigate();
  const [step, setStep] = useState('join'); // join | lobby | playing | waiting | show_answer | leaderboard | finished
  const [code, setCode] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [session, setSession] = useState(null);
  const [question, setQuestion] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [answerResult, setAnswerResult] = useState(null); // { is_correct, score }
  const [timeLeft, setTimeLeft] = useState(null);
  const [myScore, setMyScore] = useState(0);
  const [myRank, setMyRank] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [joining, setJoining] = useState(false);
  const timerRef = useRef(null);
  const unsubRef = useRef(null);
  const playerId = useRef(`player_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`);

  // Ambil nama siswa dari localStorage — dikunci
  const studentIdentity = (() => {
    try {
      const saved = localStorage.getItem('app_identity');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  })();
  const isNameLocked = !!studentIdentity?.name;

  useEffect(() => {
    if (studentIdentity?.name) setPlayerName(studentIdentity.name);
  }, []);

  const joinGame = async () => {
    if (!code.trim() || code.length !== 6) { toast.error('Masukkan kode 6 digit!'); return; }
    if (!playerName.trim()) { toast.error('Masukkan nama kamu!'); return; }
    setJoining(true);
    try {
      const sessions = await base44.entities.KahootSession.filter({ session_code: code.trim() });
      const sess = sessions.find(s => s.status !== 'finished');
      if (!sess) { toast.error('Kode game tidak ditemukan atau sudah selesai'); setJoining(false); return; }

      // Tambahkan diri ke participants
      const existing = sess.participants || [];
      if (existing.find(p => p.id === playerId.current)) {
        // already joined
      } else {
        const updated = [...existing, { id: playerId.current, name: playerName }];
        await base44.entities.KahootSession.update(sess.id, { participants: updated });
      }
      setSession({ ...sess, participants: sess.participants || [] });
      setStep('lobby');
      subscribeToSession(sess.id);
    } catch (e) {
      toast.error('Gagal bergabung');
    }
    setJoining(false);
  };

  const subscribeToSession = (sessionId) => {
    unsubRef.current = base44.entities.KahootSession.subscribe(async (event) => {
      if (event.id !== sessionId) return;
      const s = event.data;
      setSession(s);
      if (s.status === 'question') {
        setSelectedAnswer(null);
        setAnswerResult(null);
        // Ambil pertanyaan
        const questions = await base44.entities.KahootQuestion.filter({ quiz_id: s.quiz_id });
        const sorted = questions.sort((a, b) => a.order - b.order);
        setQuestion(sorted[s.current_question_index] || null);
        setStep('playing');
        startTimer(s.question_start_time, s.duration_per_question || 20);
      } else if (s.status === 'show_answer') {
        clearInterval(timerRef.current);
        setStep('show_answer');
        await computeLeaderboard(sessionId, s);
      } else if (s.status === 'leaderboard') {
        await computeLeaderboard(sessionId, s);
        setStep('leaderboard');
      } else if (s.status === 'waiting_next') {
        setStep('lobby');
        setSelectedAnswer(null);
        setAnswerResult(null);
      } else if (s.status === 'finished') {
        await computeLeaderboard(sessionId, s);
        setStep('finished');
      }
    });
  };

  const computeLeaderboard = async (sessionId, s) => {
    const allAnswers = await base44.entities.KahootAnswer.filter({ session_id: sessionId });
    const scoreMap = {};
    allAnswers.forEach(a => {
      if (!scoreMap[a.player_id]) scoreMap[a.player_id] = { name: a.player_name, score: 0 };
      scoreMap[a.player_id].score += a.score || 0;
    });
    const sorted = Object.values(scoreMap).sort((a, b) => b.score - a.score);
    setLeaderboard(sorted);
    const myTotal = allAnswers.filter(a => a.player_id === playerId.current).reduce((sum, a) => sum + (a.score || 0), 0);
    setMyScore(myTotal);
    const rank = sorted.findIndex(p => p.score === myTotal) + 1;
    setMyRank(rank || sorted.length);
  };

  const startTimer = (startTime, dur) => {
    clearInterval(timerRef.current);
    const tick = () => {
      const elapsed = (Date.now() - new Date(startTime).getTime()) / 1000;
      const remaining = Math.max(0, dur - elapsed);
      setTimeLeft(Math.ceil(remaining));
    };
    tick();
    timerRef.current = setInterval(tick, 500);
  };

  useEffect(() => () => { clearInterval(timerRef.current); unsubRef.current?.(); }, []);

  const submitAnswer = async (optionLabel) => {
    if (selectedAnswer || !question || !session) return;
    setSelectedAnswer(optionLabel);
    clearInterval(timerRef.current);
    const isCorrect = optionLabel === question.correct_answer;
    const elapsed = session.question_start_time
      ? (Date.now() - new Date(session.question_start_time).getTime())
      : 99999;
    const duration = session.duration_per_question || 20;
    const maxMs = duration * 1000;
    const speedBonus = isCorrect ? Math.round((question.points || 100) * (1 - elapsed / maxMs / 2)) : 0;
    const score = isCorrect ? Math.max(50, speedBonus) : 0;
    setAnswerResult({ is_correct: isCorrect, score });
    setMyScore(prev => prev + score);
    await base44.entities.KahootAnswer.create({
      session_id: session.id,
      question_id: question.id,
      question_index: session.current_question_index,
      player_id: playerId.current,
      player_name: playerName,
      answer: optionLabel,
      is_correct: isCorrect,
      score,
      answer_time_ms: elapsed,
    });
  };

  const OPTIONS = [
    { label: 'A', value: question?.option_a },
    { label: 'B', value: question?.option_b },
    { label: 'C', value: question?.option_c },
    { label: 'D', value: question?.option_d },
  ].filter(o => o.value);

  // JOIN SCREEN
  if (step === 'join') return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex items-center justify-center p-4">
      {/* Tombol kembali hanya desktop */}
      <button
        onClick={() => navigate('/StudentDashboard')}
        className="hidden lg:flex items-center gap-2 absolute top-6 left-6 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl transition-all"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali
      </button>

      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-yellow-400 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-2xl">
            <Zap className="w-10 h-10 text-purple-900" />
          </div>
          <h1 className="text-4xl font-extrabold text-white">Kahoot!</h1>
          <p className="text-purple-200 mt-2">Masukkan kode game dari guru</p>
        </div>
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 space-y-4">
          <Input
            value={code}
            onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="Kode game (6 digit)"
            className="bg-white/10 border-white/20 text-white placeholder:text-white/40 text-center text-2xl font-bold tracking-widest"
            maxLength={6}
          />
          <div className="relative">
            <Input
              value={playerName}
              onChange={e => !isNameLocked && setPlayerName(e.target.value)}
              readOnly={isNameLocked}
              placeholder="Nama kamu"
              className={`bg-white/10 border-white/20 text-white placeholder:text-white/40 ${isNameLocked ? 'cursor-not-allowed opacity-80' : ''}`}
            />
            {isNameLocked && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-yellow-400 font-medium">🔒</span>
            )}
          </div>
          <Button onClick={joinGame} disabled={joining} className="w-full bg-yellow-400 hover:bg-yellow-300 text-purple-900 font-extrabold py-3 text-lg rounded-xl">
            {joining ? 'Bergabung...' : 'Gabung Game! 🎮'}
          </Button>
        </div>
      </div>
    </div>
  );

  // LOBBY
  if (step === 'lobby') return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col items-center justify-center p-4 text-center">
      <div className="animate-bounce text-6xl mb-4">⏳</div>
      <h2 className="text-3xl font-extrabold text-white mb-2">Kamu sudah bergabung!</h2>
      <p className="text-xl text-yellow-400 font-bold mb-6">{playerName}</p>
      <p className="text-purple-200 text-lg">Menunggu guru memulai game...</p>
      <div className="mt-8 flex items-center gap-2 bg-white/10 rounded-2xl px-6 py-3">
        <span className="text-white/60">Kode:</span>
        <span className="text-yellow-400 font-extrabold text-2xl tracking-widest">{session?.session_code}</span>
      </div>
    </div>
  );

  // PLAYING
  if (step === 'playing' && question) return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col">
      {/* Timer */}
      <div className="flex justify-center pt-6 pb-2">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-extrabold border-4 ${timeLeft <= 5 ? 'border-red-400 text-red-400 animate-pulse' : 'border-yellow-400 text-yellow-400'}`}>
          {timeLeft ?? 0}
        </div>
      </div>

      {/* Pertanyaan */}
      <div className="px-4 mb-4">
        <div className="bg-white/10 rounded-2xl p-5 text-center">
          <p className="text-sm text-white/50 mb-1">Soal {(session?.current_question_index || 0) + 1}</p>
          <p className="text-white text-xl font-bold leading-relaxed">{question.question_text}</p>
        </div>
      </div>

      {/* Jawaban */}
      <div className="flex-1 grid grid-cols-2 gap-3 px-4 pb-4">
        {OPTIONS.map((opt, i) => {
          const c = OPTION_COLORS[i];
          const isSelected = selectedAnswer === opt.label;
          return (
            <button
              key={opt.label}
              onClick={() => submitAnswer(opt.label)}
              disabled={!!selectedAnswer}
              className={`rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition-all duration-200 text-white font-bold min-h-[100px] ${isSelected ? c.selected : c.bg} ${selectedAnswer && !isSelected ? 'opacity-50' : ''}`}
            >
              <span className="text-3xl">{c.icon}</span>
              <span className="text-sm text-center leading-tight">{opt.value}</span>
            </button>
          );
        })}
      </div>

      {selectedAnswer && (
        <div className="px-4 pb-6 text-center">
          <p className="text-white/70 text-sm animate-pulse">Menunggu hasil dari guru...</p>
        </div>
      )}
    </div>
  );

  // SHOW ANSWER
  if (step === 'show_answer') return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col items-center justify-center p-6 text-center">
      {answerResult ? (
        <>
          <div className="text-8xl mb-4">{answerResult.is_correct ? '🎉' : '😢'}</div>
          {answerResult.is_correct ? (
            <>
              <CheckCircle className="w-16 h-16 text-green-400 mb-3" />
              <h2 className="text-3xl font-extrabold text-green-400">Benar!</h2>
              <p className="text-white text-xl mt-2">+{answerResult.score} poin</p>
            </>
          ) : (
            <>
              <XCircle className="w-16 h-16 text-red-400 mb-3" />
              <h2 className="text-3xl font-extrabold text-red-400">Salah!</h2>
              <p className="text-white/60 mt-2">Lebih semangat di soal berikutnya!</p>
            </>
          )}
        </>
      ) : (
        <>
          <div className="text-6xl mb-4">⏰</div>
          <h2 className="text-2xl font-bold text-white">Waktu habis!</h2>
          <p className="text-white/60 mt-2">Kamu tidak menjawab</p>
        </>
      )}
      <div className="mt-6 bg-white/10 rounded-2xl px-6 py-3">
        <p className="text-white/60 text-sm">Total Skor</p>
        <p className="text-yellow-400 font-extrabold text-3xl">{myScore}</p>
      </div>
      <p className="text-white/50 text-sm mt-4 animate-pulse">Menunggu soal berikutnya...</p>
    </div>
  );

  // LEADERBOARD (interim)
  if (step === 'leaderboard') return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col items-center justify-center p-6 text-center">
      <div className="text-5xl mb-3">📊</div>
      <h2 className="text-2xl font-extrabold text-white mb-1">Posisimu saat ini</h2>
      <div className="text-6xl font-extrabold text-yellow-400 mb-1">#{myRank}</div>
      <p className="text-white/60 mb-6">{myScore} poin</p>
      <div className="w-full max-w-xs space-y-2">
        {leaderboard.slice(0, 5).map((p, i) => (
          <div key={i} className={`flex items-center gap-3 rounded-xl p-3 ${p.name === playerName ? 'bg-yellow-400/30 border border-yellow-400' : 'bg-white/10'}`}>
            <span className="font-bold text-white/60 w-5">{i + 1}</span>
            <span className="flex-1 text-white font-medium text-left">{p.name}</span>
            <span className="text-yellow-400 font-bold">{p.score}</span>
          </div>
        ))}
      </div>
      <p className="text-white/50 text-sm mt-6 animate-pulse">Menunggu soal berikutnya...</p>
    </div>
  );

  // FINISHED
  if (step === 'finished') return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col items-center justify-center p-6 text-center">
      <div className="text-7xl mb-4">🏆</div>
      <h2 className="text-3xl font-extrabold text-white mb-2">Game Selesai!</h2>
      <p className="text-purple-200 mb-6">Hasil akhir kamu:</p>
      <div className="bg-white/10 rounded-2xl p-6 mb-6">
        <p className="text-yellow-400 font-extrabold text-5xl mb-1">{myScore}</p>
        <p className="text-white/60">poin</p>
        <div className="mt-3 flex items-center justify-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-400" />
          <p className="text-white font-bold text-lg">Peringkat #{myRank}</p>
        </div>
      </div>
      <div className="w-full max-w-xs space-y-2 mb-6">
        {leaderboard.slice(0, 5).map((p, i) => (
          <div key={i} className={`flex items-center gap-3 rounded-xl p-3 ${p.name === playerName ? 'bg-yellow-400/30 border border-yellow-400' : 'bg-white/10'}`}>
            <span className="font-bold text-white/60 w-5">{i + 1}.</span>
            <span className="flex-1 text-white font-medium text-left">{p.name}</span>
            <span className="text-yellow-400 font-bold">{p.score}</span>
          </div>
        ))}
      </div>
      <Button onClick={() => setStep('join')} className="bg-yellow-400 text-purple-900 font-extrabold px-8 py-3 rounded-xl text-lg">
        Main Lagi!
      </Button>
    </div>
  );

  return null;
}