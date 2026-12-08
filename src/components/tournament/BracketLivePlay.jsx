import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Trophy, Clock, CheckCircle, XCircle, Swords, Users } from 'lucide-react';
import BracketLiveView from './BracketLiveView';

const OPTION_COLORS = ['bg-red-500', 'bg-blue-500', 'bg-yellow-500', 'bg-green-500'];
const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export default function BracketLivePlay({ session: initialSession, playerName }) {
  const [session, setSession] = useState(initialSession);
  const [bracket, setBracket] = useState(() => {
    if (initialSession.bracket_data) {
      try { return JSON.parse(initialSession.bracket_data); } catch {}
    }
    return null;
  });
  const [lastAnsweredQ, setLastAnsweredQ] = useState(-1);
  const [myChoice, setMyChoice] = useState(null);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [myMatchScore, setMyMatchScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const pollRef = useRef(null);
  const timerRef = useRef(null);

  // Real-time subscription untuk sesi
  useEffect(() => {
    const unsubscribe = base44.entities.TournamentSession.subscribe((event) => {
      if (event.id !== session.id) return;
      if (event.type === 'update' && event.data) {
        setSession(event.data);
        if (event.data.bracket_data) {
          try { setBracket(JSON.parse(event.data.bracket_data)); } catch {}
        }
      }
    });
    // Juga lakukan fetch awal untuk memastikan data terkini
    base44.entities.TournamentSession.filter({ id: session.id }).then(res => {
      if (res[0]) {
        setSession(res[0]);
        if (res[0].bracket_data) {
          try { setBracket(JSON.parse(res[0].bracket_data)); } catch {}
        }
      }
    });
    return () => unsubscribe();
  }, [session.id]);

  // Timer
  useEffect(() => {
    clearInterval(timerRef.current);
    if (session?.status === 'bracket_playing' && session?.question_started_at) {
      const elapsed = (Date.now() - new Date(session.question_started_at).getTime()) / 1000;
      const remaining = Math.max(0, (session.time_per_question || 20) - elapsed);
      setTimeLeft(Math.ceil(remaining));
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) { clearInterval(timerRef.current); return 0; }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [session?.status, session?.current_question, session?.question_started_at]);

  // Reset jawaban saat soal berganti
  useEffect(() => {
    if (session?.status === 'bracket_playing' && session?.current_question !== lastAnsweredQ) {
      setMyChoice(null);
      setShowFeedback(false);
    }
  }, [session?.status, session?.current_question]);

  // Reset skor match saat match baru dimulai (deteksi dari bracket)
  useEffect(() => {
    if (bracket) {
      const match = bracket.rounds[bracket.currentRound]?.matches[bracket.currentMatch];
      if (match && match.status === 'playing') {
        // Cek apakah saya pemain di match ini
        const amIPlaying = match.p1 === playerName || match.p2 === playerName;
        if (!amIPlaying) {
          setMyMatchScore(0);
          setMyChoice(null);
          setShowFeedback(false);
        }
      }
    }
  }, [bracket?.currentRound, bracket?.currentMatch]);

  const questions = session?.questions ? JSON.parse(session.questions) : [];
  const currentQ = session?.current_question ?? 0;
  const q = questions[currentQ];

  // Cari match saya di bracket
  const myCurrentMatch = bracket ? (() => {
    const r = bracket.currentRound;
    const m = bracket.currentMatch;
    const match = bracket.rounds[r]?.matches[m];
    if (match && (match.p1 === playerName || match.p2 === playerName)) return match;
    return null;
  })() : null;

  const isMyTurn = !!myCurrentMatch && session?.status === 'bracket_playing';
  const isMyTurnResult = !!myCurrentMatch && session?.status === 'bracket_result';

  const handleAnswer = async (opt) => {
    if (myChoice !== null || lastAnsweredQ === currentQ) return;

    const isCorrect = opt === q?.answer;
    const elapsed = (Date.now() - new Date(session.question_started_at).getTime()) / 1000;
    const maxTime = session.time_per_question || 20;
    const speedBonus = isCorrect ? Math.round(1000 * (1 - elapsed / maxTime)) : 0;
    const score = isCorrect ? 100 + Math.max(0, speedBonus) : 0;

    setMyChoice(opt);
    setFeedbackCorrect(isCorrect);
    setShowFeedback(true);
    setLastAnsweredQ(currentQ);
    if (isCorrect) setMyMatchScore(s => s + score);

    await base44.entities.TournamentSessionAnswer.create({
      session_id: session.id,
      player_name: playerName,
      question_index: currentQ,
      answer: opt,
      is_correct: isCorrect,
      score,
      answered_at: new Date().toISOString(),
    });
  };

  // WAITING — belum mulai
  if (session?.status === 'waiting') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-700 flex items-center justify-center p-4">
        <div className="text-center space-y-4 text-white">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto animate-pulse">
            <Swords className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-black">Selamat Datang!</h1>
          <div className="bg-white/20 rounded-2xl px-8 py-4">
            <p className="text-white/70 text-sm">Nama kamu</p>
            <p className="text-white text-2xl font-black">{playerName}</p>
          </div>
          <div className="flex items-center gap-3 bg-white/10 rounded-xl px-6 py-3">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-ping" />
            <p className="font-medium">Menunggu bracket dimulai...</p>
          </div>
        </div>
      </div>
    );
  }

  // GILIRAN SAYA — tampilkan soal
  if (isMyTurn && q) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-700 p-4 flex flex-col">
        {/* Header match */}
        <div className="flex items-center justify-between text-white mb-4 bg-white/10 rounded-2xl px-4 py-3">
          <div className="text-center">
            <p className={`font-black text-sm ${myCurrentMatch.p1 === playerName ? 'text-yellow-300' : 'text-white'}`}>{myCurrentMatch.p1}</p>
            <p className="text-white/60 text-xs">{myCurrentMatch.p1 === playerName ? myMatchScore : '?'} poin</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-white/60">Soal {currentQ + 1}/{questions.length}</p>
            <div className={`text-xl font-black flex items-center gap-1 ${timeLeft <= 5 ? 'text-yellow-300 animate-pulse' : ''}`}>
              <Clock className="w-4 h-4" />{timeLeft}s
            </div>
          </div>
          <div className="text-center">
            <p className={`font-black text-sm ${myCurrentMatch.p2 === playerName ? 'text-yellow-300' : 'text-white'}`}>{myCurrentMatch.p2}</p>
            <p className="text-white/60 text-xs">{myCurrentMatch.p2 === playerName ? myMatchScore : '?'} poin</p>
          </div>
        </div>

        <Card className="border-0 shadow-xl mb-4">
          <CardContent className="p-5 text-center">
            <p className="text-lg font-bold text-gray-800">{q.question}</p>
          </CardContent>
        </Card>

        {showFeedback ? (
          <div className={`flex-1 flex items-center justify-center rounded-2xl ${feedbackCorrect ? 'bg-green-500' : 'bg-red-500'}`}>
            <div className="text-center text-white space-y-3 p-8">
              {feedbackCorrect ? <CheckCircle className="w-20 h-20 mx-auto" /> : <XCircle className="w-20 h-20 mx-auto" />}
              <p className="text-2xl font-black">{feedbackCorrect ? 'Benar! 🎉' : 'Salah!'}</p>
              <p className="opacity-80 text-sm">Menunggu soal berikutnya...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 flex-1">
            {(q.options || []).map((opt, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswer(opt)}
                disabled={myChoice !== null}
                className={`${OPTION_COLORS[idx]} text-white rounded-2xl p-4 flex flex-col items-center justify-center gap-2 shadow-lg active:scale-95 transition-transform disabled:opacity-60`}
              >
                <span className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-black text-lg">{OPTION_LABELS[idx]}</span>
                <span className="font-semibold text-sm text-center">{opt}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // HASIL SOAL — giliran saya
  if (isMyTurnResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-700 flex items-center justify-center p-4">
        <div className="text-center space-y-4 text-white">
          <p className="text-xl font-bold opacity-80">Skormu di match ini</p>
          <p className="text-6xl font-black">{myMatchScore}</p>
          <p className="opacity-60 text-sm animate-pulse">Menunggu soal berikutnya...</p>
        </div>
      </div>
    );
  }

  // BUKAN GILIRAN SAYA — tampilkan bagan + info siapa yang sedang main
  const currentPlayingMatch = bracket ? bracket.rounds[bracket.currentRound]?.matches[bracket.currentMatch] : null;

  // Cari di babak mana saya ada
  const myNextMatch = bracket ? (() => {
    for (let r = (bracket.currentRound ?? 0); r < (bracket.rounds?.length ?? 0); r++) {
      for (const m of bracket.rounds[r].matches) {
        if ((m.p1 === playerName || m.p2 === playerName) && m.status !== 'done' && m.status !== 'bye') {
          return { match: m, round: r };
        }
      }
    }
    return null;
  })() : null;

  // Sudah kalah?
  const iEliminated = bracket ? (() => {
    for (const round of bracket.rounds) {
      for (const m of round.matches) {
        if ((m.p1 === playerName || m.p2 === playerName) && m.status === 'done' && m.winner !== playerName) {
          return true;
        }
      }
    }
    return false;
  })() : false;

  return (
    <div className="min-h-screen bg-[#111b21] p-4 pb-10">
      {/* Header */}
      <div className="bg-[#202c33] rounded-2xl px-4 py-3 flex items-center gap-3 mb-4 shadow">
        <Swords className="w-5 h-5 text-indigo-400" />
        <div>
          <p className="text-white font-bold text-sm">Turnamen Bracket Live</p>
          <p className="text-[#8696a0] text-xs">{playerName}</p>
        </div>
      </div>

      {/* Status saya */}
      {iEliminated && session?.status !== 'finished' && (
        <div className="bg-red-500/20 border border-red-500/40 rounded-2xl p-4 text-center mb-4">
          <p className="text-red-300 font-bold">Kamu sudah tereliminasi 😢</p>
          <p className="text-red-400/70 text-xs mt-1">Tetap pantau pertandingan berlangsung</p>
        </div>
      )}

      {myNextMatch && !iEliminated && (
        <div className="bg-indigo-500/20 border border-indigo-400/40 rounded-2xl p-3 mb-4 text-center">
          <p className="text-indigo-300 text-xs font-bold uppercase tracking-wider mb-1">Pertandinganmu Selanjutnya</p>
          <p className="text-white font-black">
            {myNextMatch.match.p1 === playerName ? myNextMatch.match.p2 || '?' : myNextMatch.match.p1 || '?'}
          </p>
          <p className="text-indigo-400 text-xs mt-0.5">Babak {myNextMatch.round + 1}</p>
        </div>
      )}

      {/* Siapa yang sedang main */}
      {currentPlayingMatch && (session?.status === 'bracket_playing' || session?.status === 'bracket_result') && (
        <div className="bg-yellow-400/10 border border-yellow-400/40 rounded-2xl p-3 mb-4">
          <p className="text-yellow-400 text-xs font-bold text-center mb-2">⚔ Sedang Bertanding</p>
          <div className="flex items-center justify-around text-white font-black text-lg">
            <span>{currentPlayingMatch.p1}</span>
            <span className="text-yellow-400 text-sm font-normal">VS</span>
            <span>{currentPlayingMatch.p2}</span>
          </div>
          <p className="text-center text-[#8696a0] text-xs mt-1">Soal {currentQ + 1}/{questions.length}</p>
        </div>
      )}

      {/* Bagan turnamen */}
      <div className="bg-[#1f2c34] rounded-2xl p-4 mb-4">
        <p className="text-[#8696a0] text-xs font-bold mb-3 uppercase tracking-wider">📊 Bagan Turnamen</p>
        <BracketLiveView bracket={bracket} myName={playerName} />
      </div>

      {/* Finished */}
      {session?.status === 'finished' && bracket?.champion && (
        <Card className="border-0 shadow-xl bg-yellow-50 border-2 border-yellow-300">
          <CardContent className="p-6 text-center space-y-2">
            <Trophy className="w-12 h-12 text-yellow-500 mx-auto" />
            <h2 className="text-xl font-black text-gray-800">🏆 Juara Turnamen!</h2>
            <p className="text-2xl font-black text-yellow-600">{bracket.champion}</p>
            {bracket.champion === playerName && (
              <p className="text-green-600 font-bold">Selamat, kamu juara! 🎉</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}