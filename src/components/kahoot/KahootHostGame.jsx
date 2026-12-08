import React, { useState, useEffect, useRef, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Users, ChevronRight, Trophy, X } from 'lucide-react';
import { toast } from 'sonner';
import KahootLeaderboard from './KahootLeaderboard';

const OPTION_COLORS = ['bg-red-500', 'bg-blue-500', 'bg-yellow-500', 'bg-green-500'];
const OPTION_ICONS = ['▲', '◆', '●', '■'];

export default function KahootHostGame({ session: initialSession, quiz, onEnd }) {
  const [session, setSession] = useState(initialSession);
  const [players, setPlayers] = useState(initialSession.participants || []);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(null);
  const [nextCountdown, setNextCountdown] = useState(5);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const timerRef = useRef(null);
  const countdownRef = useRef(null);
  const unsubSessionRef = useRef(null);
  const unsubAnswerRef = useRef(null);
  const currentQ = quiz.questions?.[session.current_question_index];
  const duration = quiz.duration_per_question || 20;

  // Subscribe ke perubahan session (pemain bergabung)
  useEffect(() => {
    unsubSessionRef.current = base44.entities.KahootSession.subscribe((event) => {
      if (event.id === session.id) {
        setSession(event.data);
        setPlayers(event.data.participants || []);
      }
    });
    return () => unsubSessionRef.current?.();
  }, [session.id]);

  // Subscribe ke jawaban masuk
  useEffect(() => {
    unsubAnswerRef.current = base44.entities.KahootAnswer.subscribe((event) => {
      if (event.type === 'create' && event.data.session_id === session.id) {
        setAnswers(prev => {
          if (prev.find(a => a.player_id === event.data.player_id && a.question_index === event.data.question_index)) return prev;
          return [...prev, event.data];
        });
      }
    });
    return () => unsubAnswerRef.current?.();
  }, [session.id]);

  // Timer countdown untuk soal
  useEffect(() => {
    clearInterval(timerRef.current);
    if (session.status === 'question' && session.question_start_time) {
      let autoTriggered = false;
      const tick = () => {
        const elapsed = (Date.now() - new Date(session.question_start_time).getTime()) / 1000;
        const remaining = Math.max(0, duration - elapsed);
        setTimeLeft(Math.ceil(remaining));
        if (remaining <= 0 && !autoTriggered) {
          autoTriggered = true;
          clearInterval(timerRef.current);
          base44.entities.KahootSession.update(session.id, { status: 'show_answer' });
        }
      };
      tick();
      timerRef.current = setInterval(tick, 500);
      return () => clearInterval(timerRef.current);
    }
  }, [session.status, session.question_start_time]);

  // Countdown 5 detik di fase show_answer → otomatis lanjut
  useEffect(() => {
    clearInterval(countdownRef.current);
    if (session.status === 'show_answer') {
      setNextCountdown(5);
      countdownRef.current = setInterval(() => {
        setNextCountdown(t => {
          if (t <= 1) {
            clearInterval(countdownRef.current);
            nextQuestion();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(countdownRef.current);
  }, [session.status, session.current_question_index]);

  const currentAnswers = answers.filter(a => a.question_index === session.current_question_index);
  const correctCount = currentAnswers.filter(a => a.is_correct).length;

  const startQuestion = async () => {
    setAnswers(prev => prev.filter(a => a.question_index !== session.current_question_index));
    await base44.entities.KahootSession.update(session.id, {
      status: 'question',
      question_start_time: new Date().toISOString(),
    });
  };

  const showAnswer = async () => {
    clearInterval(timerRef.current);
    await base44.entities.KahootSession.update(session.id, { status: 'show_answer' });
  };

  const nextQuestion = async () => {
    const nextIdx = session.current_question_index + 1;
    if (nextIdx >= quiz.questions.length) {
      await base44.entities.KahootSession.update(session.id, { status: 'finished' });
      setShowLeaderboard(true);
    } else {
      setShowLeaderboard(true);
      await base44.entities.KahootSession.update(session.id, {
        status: 'leaderboard',
        current_question_index: nextIdx,
      });
    }
  };

  const continueFromLeaderboard = async () => {
    setShowLeaderboard(false);
    if (session.status === 'finished') return;
    await base44.entities.KahootSession.update(session.id, { status: 'waiting_next' });
  };

  const endGame = async () => {
    clearInterval(timerRef.current);
    clearInterval(countdownRef.current);
    await base44.entities.KahootSession.update(session.id, { status: 'finished' });
    toast.success('Game selesai!');
    onEnd();
  };

  // Hitung leaderboard dari semua jawaban
  const leaderboard = React.useMemo(() => {
    const scoreMap = {};
    answers.forEach(a => {
      if (!scoreMap[a.player_id]) scoreMap[a.player_id] = { name: a.player_name, score: 0, correct: 0 };
      scoreMap[a.player_id].score += a.score || 0;
      if (a.is_correct) scoreMap[a.player_id].correct++;
    });
    return Object.values(scoreMap).sort((a, b) => b.score - a.score);
  }, [answers]);

  if (showLeaderboard) {
    return (
      <KahootLeaderboard
        leaderboard={leaderboard}
        isEnd={session.status === 'finished'}
        onContinue={session.status === 'finished' ? onEnd : continueFromLeaderboard}
        onEnd={endGame}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <div>
          <p className="text-white/60 text-sm">Kode Game</p>
          <p className="text-yellow-400 font-extrabold text-3xl tracking-widest">{session.session_code}</p>
        </div>
        <div className="text-center">
          <p className="text-white font-bold">{quiz.title}</p>
          <p className="text-white/60 text-sm">Soal {session.current_question_index + 1} / {quiz.questions.length}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white/10 rounded-xl px-4 py-2">
            <Users className="w-4 h-4 text-white/70" />
            <span className="text-white font-bold">{players.length}</span>
          </div>
          <button onClick={endGame} className="w-9 h-9 bg-red-500/30 hover:bg-red-500/60 rounded-xl flex items-center justify-center text-red-300">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* WAITING */}
      {(session.status === 'waiting' || session.status === 'waiting_next') && (
        <div className="flex-1 flex flex-col items-center justify-center gap-6 p-6">
          <div className="text-center">
            <p className="text-white/60 text-lg mb-2">Masukkan kode game:</p>
            <p className="text-yellow-400 font-extrabold text-7xl tracking-widest mb-6">{session.session_code}</p>
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              {players.map((p, i) => (
                <span key={i} className="bg-white/20 text-white px-3 py-1.5 rounded-full text-sm font-medium">{p.name}</span>
              ))}
            </div>
            <p className="text-white/60 mb-8">{players.length} pemain bergabung</p>
          </div>
          {currentQ && (
            <Button onClick={startQuestion} className="bg-green-500 hover:bg-green-400 text-white font-bold px-12 py-4 text-xl rounded-2xl">
              {session.status === 'waiting_next' ? `▶ Mulai Soal ${session.current_question_index + 1}` : '▶ Mulai Game'}
            </Button>
          )}
        </div>
      )}

      {/* QUESTION */}
      {session.status === 'question' && currentQ && (
        <div className="flex-1 flex flex-col">
          {/* Timer */}
          <div className="flex justify-center py-4">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl font-extrabold border-4 ${timeLeft <= 5 ? 'border-red-400 text-red-400 animate-pulse' : 'border-yellow-400 text-yellow-400'}`}>
              {timeLeft ?? duration}
            </div>
          </div>
          {/* Pertanyaan */}
          <div className="flex-1 flex flex-col items-center justify-center px-6">
            <div className="bg-white/10 rounded-2xl p-6 mb-6 max-w-2xl w-full text-center">
              <p className="text-white text-2xl font-bold">{currentQ.question_text}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 max-w-2xl w-full">
              {[currentQ.option_a, currentQ.option_b, currentQ.option_c, currentQ.option_d].filter(Boolean).map((opt, i) => (
                <div key={i} className={`${OPTION_COLORS[i]} rounded-xl p-4 flex items-center gap-3`}>
                  <span className="text-2xl">{OPTION_ICONS[i]}</span>
                  <span className="text-white font-semibold">{opt}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="p-6 flex justify-between items-center">
            <p className="text-white/60">{currentAnswers.length} / {players.length} menjawab</p>
            <Button onClick={showAnswer} className="bg-yellow-400 text-purple-900 font-bold px-8 py-3 rounded-xl">
              Tampilkan Jawaban
            </Button>
          </div>
        </div>
      )}

      {/* SHOW ANSWER */}
      {session.status === 'show_answer' && currentQ && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 gap-6">
          <div className="text-center">
            <p className="text-green-400 font-bold text-xl mb-1">✅ Jawaban Benar: <span className="text-white">{currentQ.correct_answer}</span></p>
            <p className="text-white text-3xl font-bold">{currentQ[`option_${currentQ.correct_answer.toLowerCase()}`]}</p>
          </div>
          <div className="flex gap-8 text-center">
            <div className="bg-green-500/20 rounded-2xl p-4 min-w-[100px]">
              <p className="text-3xl font-extrabold text-green-400">{correctCount}</p>
              <p className="text-white/60 text-sm">Benar</p>
            </div>
            <div className="bg-red-500/20 rounded-2xl p-4 min-w-[100px]">
              <p className="text-3xl font-extrabold text-red-400">{currentAnswers.length - correctCount}</p>
              <p className="text-white/60 text-sm">Salah</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-4 min-w-[100px]">
              <p className="text-3xl font-extrabold text-white/70">{players.length - currentAnswers.length}</p>
              <p className="text-white/60 text-sm">Tidak Jawab</p>
            </div>
          </div>
          <Button
            onClick={() => { clearInterval(countdownRef.current); nextQuestion(); }}
            className="bg-yellow-400 text-purple-900 font-bold px-10 py-3 rounded-xl text-lg"
          >
            <Trophy className="w-5 h-5 mr-2" />
            {session.current_question_index + 1 >= quiz.questions.length
              ? `Lihat Hasil Akhir (${nextCountdown}s)`
              : `Lihat Skor & Lanjut (${nextCountdown}s)`}
          </Button>
        </div>
      )}
    </div>
  );
}