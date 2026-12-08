import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import useSchoolJenjang from '@/hooks/useSchoolJenjang';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Trophy, Play, ChevronRight, Clock, Swords, CheckCircle, Users } from 'lucide-react';
import { generateTournamentQuestions } from '@/components/tournament/questionBank';
import { toast } from 'sonner';
import BracketLiveView from './BracketLiveView';

const OPTION_COLORS = ['bg-red-500', 'bg-blue-500', 'bg-yellow-500', 'bg-green-500'];
const OPTION_LABELS = ['A', 'B', 'C', 'D'];

// Buat struktur bracket dari daftar pemain
function buildBracket(players, questionsPerMatch) {
  // Pad ke power of 2
  const n = Math.pow(2, Math.ceil(Math.log2(Math.max(players.length, 2))));
  const padded = [...players];
  while (padded.length < n) padded.push('BYE');

  // Babak pertama
  const firstRoundMatches = [];
  for (let i = 0; i < padded.length; i += 2) {
    const p1 = padded[i];
    const p2 = padded[i + 1];
    const isBye = p1 === 'BYE' || p2 === 'BYE';
    firstRoundMatches.push({
      p1: p1 === 'BYE' ? null : p1,
      p2: p2 === 'BYE' ? null : p2,
      winner: isBye ? (p1 === 'BYE' ? p2 : p1) : null,
      score1: null,
      score2: null,
      status: isBye ? 'bye' : 'waiting',
      matchQuestions: null,
    });
  }

  const rounds = [{ matches: firstRoundMatches }];

  // Babak selanjutnya (kosong, diisi setelah match selesai)
  let totalRounds = Math.log2(n);
  for (let r = 1; r < totalRounds; r++) {
    const prevCount = rounds[r - 1].matches.length;
    const matches = [];
    for (let i = 0; i < prevCount / 2; i++) {
      matches.push({ p1: null, p2: null, winner: null, score1: null, score2: null, status: 'waiting', matchQuestions: null });
    }
    rounds.push({ matches });
  }

  // Proses BYE otomatis: propagate winner ke babak berikutnya
  propagateByes(rounds);

  return {
    rounds,
    currentRound: 0,
    currentMatch: findNextMatch(rounds, 0),
    champion: null,
    questionsPerMatch: questionsPerMatch || 5,
  };
}

function propagateByes(rounds) {
  for (let r = 0; r < rounds.length - 1; r++) {
    rounds[r].matches.forEach((match, mIdx) => {
      if (match.status === 'bye' && match.winner) {
        const nextMatchIdx = Math.floor(mIdx / 2);
        const isP1 = mIdx % 2 === 0;
        const nextMatch = rounds[r + 1]?.matches[nextMatchIdx];
        if (nextMatch) {
          if (isP1) nextMatch.p1 = match.winner;
          else nextMatch.p2 = match.winner;
          // Cek apakah pasangan juga BYE
          if (nextMatch.p1 && nextMatch.p2) {
            const isBye = nextMatch.p1 === null || nextMatch.p2 === null;
            if (!isBye && nextMatch.status === 'waiting') { /* siap */ }
          }
        }
      }
    });
  }
}

function findNextMatch(rounds, rIdx) {
  const round = rounds[rIdx];
  if (!round) return null;
  const idx = round.matches.findIndex(m => m.status === 'waiting' && m.p1 && m.p2);
  return idx >= 0 ? idx : null;
}

export default function BracketLiveHost({ session: initialSession, players, allAnswers, onSessionUpdate }) {
  const jenjang = useSchoolJenjang();
  const [bracket, setBracket] = useState(() => {
    if (initialSession.bracket_data) {
      try { return JSON.parse(initialSession.bracket_data); } catch {}
    }
    return null;
  });
  const [liveSession, setLiveSession] = useState(initialSession);
  const [timeLeft, setTimeLeft] = useState(0);
  const [nextCountdown, setNextCountdown] = useState(5);
  const timerRef = useRef(null);
  const countdownRef = useRef(null);
  const autoRef = useRef(false);

  // Poll session & bracket
  useEffect(() => {
    const interval = setInterval(async () => {
      const res = await base44.entities.TournamentSession.filter({ id: initialSession.id });
      if (res[0]) {
        setLiveSession(res[0]);
        if (res[0].bracket_data) {
          try { setBracket(JSON.parse(res[0].bracket_data)); } catch {}
        }
        onSessionUpdate?.(res[0]);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [initialSession.id]);

  // Timer soal bracket
  useEffect(() => {
    clearInterval(timerRef.current);
    autoRef.current = false;
    if (liveSession?.status === 'bracket_playing' && liveSession?.question_started_at) {
      const elapsed = (Date.now() - new Date(liveSession.question_started_at).getTime()) / 1000;
      const remaining = Math.max(0, (liveSession.time_per_question || 20) - elapsed);
      setTimeLeft(Math.ceil(remaining));
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            if (!autoRef.current) {
              autoRef.current = true;
              base44.entities.TournamentSession.update(liveSession.id, { status: 'bracket_result' });
            }
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [liveSession?.status, liveSession?.current_question, liveSession?.question_started_at]);

  // Auto-advance dari bracket_result
  useEffect(() => {
    clearInterval(countdownRef.current);
    if (liveSession?.status === 'bracket_result') {
      setNextCountdown(5);
      countdownRef.current = setInterval(() => {
        setNextCountdown(t => {
          if (t <= 1) {
            clearInterval(countdownRef.current);
            handleNextQuestion();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(countdownRef.current);
  }, [liveSession?.status, liveSession?.current_question]);

  const getMatchQuestions = (seed = Date.now()) => {
    if (liveSession.jenis_game === 'Soal Manual' && liveSession.manual_questions) {
      try {
        const all = JSON.parse(liveSession.manual_questions);
        const count = Math.min(liveSession.questions_per_match || 5, all.length);
        return [...all].sort(() => Math.random() - 0.5).slice(0, count);
      } catch {}
    }
    return generateTournamentQuestions(liveSession.jenis_game, liveSession.questions_per_match || 5, seed, jenjang);
  };

  const startBracket = async () => {
    const playerList = players.filter(p => p !== '__joined__');
    if (playerList.length < 2) return toast.error('Minimal 2 pemain');
    const newBracket = buildBracket(playerList, liveSession.questions_per_match || 5);
    // Generate soal untuk match pertama
    const matchIdx = newBracket.currentMatch;
    const matchQ = getMatchQuestions(Date.now());
    newBracket.rounds[0].matches[matchIdx].matchQuestions = matchQ;
    newBracket.rounds[0].matches[matchIdx].status = 'playing';

    const bracketStr = JSON.stringify(newBracket);
    await base44.entities.TournamentSession.update(liveSession.id, {
      bracket_data: bracketStr,
      status: 'bracket_playing',
      current_question: 0,
      questions: JSON.stringify(matchQ),
      question_started_at: new Date().toISOString(),
    });
    setBracket(newBracket);
    toast.success('Turnamen bracket dimulai!');
  };

  const handleNextQuestion = async () => {
    if (!bracket) return;
    const { currentRound, currentMatch } = bracket;
    const match = bracket.rounds[currentRound]?.matches[currentMatch];
    if (!match) return;

    const matchQ = match.matchQuestions || [];
    const nextQ = (liveSession.current_question ?? 0) + 1;

    if (nextQ >= matchQ.length) {
      // Match selesai — hitung pemenang
      await finishMatch();
    } else {
      await base44.entities.TournamentSession.update(liveSession.id, {
        status: 'bracket_playing',
        current_question: nextQ,
        question_started_at: new Date().toISOString(),
      });
    }
  };

  const finishMatch = async () => {
    if (!bracket) return;
    const { currentRound, currentMatch } = bracket;
    const newBracket = JSON.parse(JSON.stringify(bracket));
    const match = newBracket.rounds[currentRound].matches[currentMatch];

    // Hitung skor dari jawaban
    const p1Answers = allAnswers.filter(a => a.player_name === match.p1 && a.question_index >= 0);
    const p2Answers = allAnswers.filter(a => a.player_name === match.p2 && a.question_index >= 0);
    const score1 = p1Answers.filter(a => a.is_correct).reduce((s, a) => s + (a.score || 0), 0);
    const score2 = p2Answers.filter(a => a.is_correct).reduce((s, a) => s + (a.score || 0), 0);
    const winner = score1 >= score2 ? match.p1 : match.p2;

    match.winner = winner;
    match.score1 = score1;
    match.score2 = score2;
    match.status = 'done';

    // Propagate winner ke babak berikutnya
    const nextRound = currentRound + 1;
    const nextMatchIdx = Math.floor(currentMatch / 2);
    const isP1 = currentMatch % 2 === 0;
    if (newBracket.rounds[nextRound]) {
      const nextMatch = newBracket.rounds[nextRound].matches[nextMatchIdx];
      if (isP1) nextMatch.p1 = winner;
      else nextMatch.p2 = winner;
    }

    // Cari match berikutnya
    let nextMatchInRound = findNextMatch(newBracket.rounds, currentRound);
    let newStatus = 'waiting';
    let newQuestions = liveSession.questions;

    if (nextMatchInRound !== null) {
      // Masih ada match di babak yang sama
      const nextM = newBracket.rounds[currentRound].matches[nextMatchInRound];
      if (nextM.p1 && nextM.p2) {
        const matchQ = getMatchQuestions(Date.now() + nextMatchInRound * 1000);
        nextM.matchQuestions = matchQ;
        nextM.status = 'playing';
        newBracket.currentMatch = nextMatchInRound;
        newStatus = 'bracket_playing';
        newQuestions = JSON.stringify(matchQ);
      }
    } else if (newBracket.rounds[nextRound]) {
      // Pindah ke babak berikutnya
      newBracket.currentRound = nextRound;
      // Cek BYE di babak baru
      newBracket.rounds[nextRound].matches.forEach((m, i) => {
        if ((m.p1 === null) !== (m.p2 === null)) {
          // salah satu null = BYE
          m.winner = m.p1 || m.p2;
          m.status = 'bye';
          const nextNextRound = nextRound + 1;
          if (newBracket.rounds[nextNextRound]) {
            const nm = newBracket.rounds[nextNextRound].matches[Math.floor(i / 2)];
            if (i % 2 === 0) nm.p1 = m.winner;
            else nm.p2 = m.winner;
          }
        }
      });
      const nextMatchNew = findNextMatch(newBracket.rounds, nextRound);
      if (nextMatchNew !== null) {
        const nextM = newBracket.rounds[nextRound].matches[nextMatchNew];
        if (nextM.p1 && nextM.p2) {
          const matchQ = getMatchQuestions(Date.now() + 2000);
          nextM.matchQuestions = matchQ;
          nextM.status = 'playing';
          newBracket.currentMatch = nextMatchNew;
          newStatus = 'bracket_playing';
          newQuestions = JSON.stringify(matchQ);
        }
      }
    } else {
      // Final selesai!
      newBracket.champion = winner;
      newStatus = 'finished';
    }

    await base44.entities.TournamentSession.update(liveSession.id, {
      bracket_data: JSON.stringify(newBracket),
      status: newStatus,
      current_question: 0,
      questions: newQuestions,
      question_started_at: newStatus === 'bracket_playing' ? new Date().toISOString() : null,
    });
    setBracket(newBracket);
  };

  // Tampilkan info match yang sedang berlangsung
  const currentMatch = bracket ? bracket.rounds[bracket.currentRound]?.matches[bracket.currentMatch] : null;
  const currentQ = liveSession?.current_question ?? 0;
  const matchQuestions = currentMatch?.matchQuestions || [];
  const q = matchQuestions[currentQ];

  const p1Answers = allAnswers.filter(a => a.player_name === currentMatch?.p1 && a.question_index === currentQ);
  const p2Answers = allAnswers.filter(a => a.player_name === currentMatch?.p2 && a.question_index === currentQ);
  const p1Score = allAnswers.filter(a => a.player_name === currentMatch?.p1 && a.is_correct && a.question_index >= 0).reduce((s, a) => s + (a.score || 0), 0);
  const p2Score = allAnswers.filter(a => a.player_name === currentMatch?.p2 && a.is_correct && a.question_index >= 0).reduce((s, a) => s + (a.score || 0), 0);

  // WAITING — belum dimulai
  if (liveSession?.status === 'waiting') {
    return (
      <div className="space-y-4">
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
          onClick={startBracket}
          disabled={players.length < 2}
          className="w-full bg-green-600 hover:bg-green-700 h-12 text-base"
        >
          <Play className="w-5 h-5 mr-2" />
          Mulai Turnamen Bracket ({players.length} pemain)
        </Button>
      </div>
    );
  }

  // BRACKET VIEW + Match info
  return (
    <div className="space-y-4">
      {/* Bagan Turnamen */}
      <Card className="border-0 shadow-md">
        <CardContent className="p-4">
          <p className="font-semibold text-gray-700 mb-3 text-sm">📊 Bagan Turnamen</p>
          <BracketLiveView bracket={bracket} />
        </CardContent>
      </Card>

      {/* Match sedang berlangsung */}
      {currentMatch && liveSession?.status === 'bracket_playing' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between bg-indigo-600 text-white rounded-2xl px-5 py-3 shadow-lg">
            <div className="text-center">
              <p className="font-black text-lg">{currentMatch.p1}</p>
              <p className="text-indigo-200 text-xs">{p1Score} poin</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-indigo-200">Soal {currentQ + 1}/{matchQuestions.length}</p>
              <div className={`text-2xl font-black ${timeLeft <= 5 ? 'text-yellow-300 animate-pulse' : ''}`}>
                <Clock className="w-4 h-4 inline mr-1" />{timeLeft}s
              </div>
            </div>
            <div className="text-center">
              <p className="font-black text-lg">{currentMatch.p2}</p>
              <p className="text-indigo-200 text-xs">{p2Score} poin</p>
            </div>
          </div>

          <Card className="border-0 shadow-lg">
            <CardContent className="p-5 text-center">
              <p className="text-lg font-bold text-gray-800">{q?.question}</p>
            </CardContent>
          </Card>

          {q?.options && q.options.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {q.options.map((opt, idx) => (
                <div key={idx} className={`${OPTION_COLORS[idx]} text-white rounded-xl p-3 flex items-center gap-2 shadow-md text-sm`}>
                  <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center font-bold flex-shrink-0">{OPTION_LABELS[idx]}</span>
                  <span className="font-medium">{opt}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-gray-100 rounded-xl p-3 text-center text-sm text-gray-500">
              Soal isian singkat — pemain mengetik jawaban langsung
            </div>
          )}

          <div className="flex gap-3 text-sm text-center">
            <div className={`flex-1 rounded-xl p-2 ${p1Answers.length > 0 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
              {currentMatch.p1}: {p1Answers.length > 0 ? '✓ Sudah' : '⏳ Belum'}
            </div>
            <div className={`flex-1 rounded-xl p-2 ${p2Answers.length > 0 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
              {currentMatch.p2}: {p2Answers.length > 0 ? '✓ Sudah' : '⏳ Belum'}
            </div>
          </div>

          <Button
            onClick={() => { clearInterval(countdownRef.current); base44.entities.TournamentSession.update(liveSession.id, { status: 'bracket_result' }); }}
            className="w-full bg-orange-500 hover:bg-orange-600 h-10"
          >
            Tampilkan Jawaban
          </Button>
        </div>
      )}

      {/* Hasil soal match */}
      {liveSession?.status === 'bracket_result' && currentMatch && q && (
        <div className="space-y-3">
          {q?.options && q.options.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {q.options.map((opt, idx) => {
                const isCorrect = opt === q?.answer;
                return (
                  <div key={idx} className={`rounded-xl p-3 flex items-center gap-2 shadow-md border-2 text-sm ${isCorrect ? 'bg-green-500 text-white border-green-600' : 'bg-gray-100 text-gray-400 border-gray-200'}`}>
                    <span className="w-7 h-7 rounded-full flex items-center justify-center font-bold flex-shrink-0 bg-white/20">{OPTION_LABELS[idx]}</span>
                    <span className="font-medium">{opt}</span>
                    {isCorrect && <CheckCircle className="w-4 h-4 ml-auto" />}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-center text-sm text-green-700">
              ✅ Jawaban benar: <strong>{q?.answer}</strong>
            </div>
          )}
          <div className="flex gap-3 text-center">
            <div className="flex-1 bg-indigo-50 rounded-xl p-3">
              <p className="font-black text-indigo-600 text-xl">{p1Score}</p>
              <p className="text-xs text-gray-500">{currentMatch.p1}</p>
            </div>
            <div className="flex items-center text-gray-400 font-bold">VS</div>
            <div className="flex-1 bg-indigo-50 rounded-xl p-3">
              <p className="font-black text-indigo-600 text-xl">{p2Score}</p>
              <p className="text-xs text-gray-500">{currentMatch.p2}</p>
            </div>
          </div>
          <Button
            onClick={() => { clearInterval(countdownRef.current); handleNextQuestion(); }}
            className="w-full bg-indigo-600 hover:bg-indigo-700 h-10"
          >
            <ChevronRight className="w-4 h-4 mr-2" />
            {currentQ + 1 >= matchQuestions.length ? `Selesaikan Match (${nextCountdown}s)` : `Soal Berikutnya (${nextCountdown}s)`}
          </Button>
        </div>
      )}

      {/* Finished */}
      {liveSession?.status === 'finished' && bracket?.champion && (
        <Card className="border-0 shadow-xl bg-yellow-50 border-2 border-yellow-300">
          <CardContent className="p-6 text-center space-y-2">
            <Trophy className="w-16 h-16 text-yellow-500 mx-auto" />
            <h2 className="text-2xl font-black text-gray-800">🏆 Juara Turnamen!</h2>
            <p className="text-3xl font-black text-yellow-600">{bracket.champion}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}