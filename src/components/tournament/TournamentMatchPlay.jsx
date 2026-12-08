import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Clock, CheckCircle, XCircle, Trophy, Zap, Send } from 'lucide-react';

const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

// Sub-component untuk panel pemain
function PlayerPanel({ name, color, q, choice, showResult, onChoose, isShortAnswer, isTrueFalse }) {
  const [inputVal, setInputVal] = useState('');
  const isBlue = color === 'blue';
  const borderClass = choice !== null
    ? isBlue ? 'bg-blue-50 border-blue-300' : 'bg-red-50 border-red-300'
    : isBlue ? 'bg-blue-50 border-blue-200' : 'bg-red-50 border-red-200';
  const nameClass = isBlue ? 'text-blue-700' : 'text-red-700';
  const selectedClass = isBlue ? 'bg-blue-200 border-blue-500 text-blue-900' : 'bg-red-200 border-red-500 text-red-900';
  const hoverClass = isBlue ? 'hover:bg-blue-50 hover:border-blue-300' : 'hover:bg-red-50 hover:border-red-300';
  const waitClass = isBlue ? 'text-blue-500' : 'text-red-500';
  const selectedBubbleClass = isBlue ? 'bg-blue-500 text-white' : 'bg-red-500 text-white';

  const handleShortSubmit = () => {
    if (inputVal.trim()) {
      onChoose(inputVal.trim());
      setInputVal('');
    }
  };

  return (
    <div className="space-y-2">
      <div className={`rounded-xl p-3 border-2 ${borderClass}`}>
        <p className={`font-bold text-sm text-center mb-1 ${nameClass}`}>{name}</p>
        <p className="text-gray-800 font-semibold text-sm text-center mb-3 bg-white rounded-lg p-2">{q?.question}</p>

        {/* Pilihan Ganda */}
        {!isShortAnswer && !isTrueFalse && (q?.options || []).map((opt, idx) => {
          const isSelected = choice === opt;
          const isCorrect = showResult && opt.toLowerCase() === q?.answer?.toString().toLowerCase();
          const isWrong = showResult && isSelected && !isCorrect;
          return (
            <button
              key={idx}
              onClick={() => !showResult && choice === null && onChoose(opt)}
              disabled={showResult || choice !== null}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg mb-1 text-sm font-medium transition-all border-2
                ${isCorrect ? 'bg-green-100 border-green-400 text-green-800' :
                  isWrong ? 'bg-red-100 border-red-400 text-red-800' :
                  isSelected ? selectedClass :
                  `bg-white border-gray-200 ${hoverClass} text-gray-700`}
                ${(showResult || choice !== null) ? 'cursor-default' : 'cursor-pointer'}`}
            >
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0
                ${isCorrect ? 'bg-green-500 text-white' : isWrong ? 'bg-red-500 text-white' : isSelected ? selectedBubbleClass : 'bg-gray-200 text-gray-600'}`}>
                {OPTION_LABELS[idx]}
              </span>
              {opt}
              {isCorrect && <CheckCircle className="w-4 h-4 text-green-600 ml-auto" />}
              {isWrong && <XCircle className="w-4 h-4 text-red-600 ml-auto" />}
            </button>
          );
        })}

        {/* Benar / Salah */}
        {isTrueFalse && (
          <div className="flex gap-2 mt-1">
            {['Benar', 'Salah'].map((opt) => {
              const isSelected = choice === opt;
              const isCorrect = showResult && opt.toLowerCase() === q?.answer?.toString().toLowerCase();
              const isWrong = showResult && isSelected && !isCorrect;
              return (
                <button
                  key={opt}
                  onClick={() => !showResult && choice === null && onChoose(opt)}
                  disabled={showResult || choice !== null}
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold border-2 transition-all
                    ${isCorrect ? 'bg-green-100 border-green-400 text-green-800' :
                      isWrong ? 'bg-red-100 border-red-400 text-red-800' :
                      isSelected ? selectedClass :
                      `bg-white border-gray-200 ${hoverClass} text-gray-700`}
                    ${(showResult || choice !== null) ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  {opt === 'Benar' ? '✓ Benar' : '✗ Salah'}
                  {isCorrect && <CheckCircle className="w-3 h-3 inline ml-1 text-green-600" />}
                  {isWrong && <XCircle className="w-3 h-3 inline ml-1 text-red-600" />}
                </button>
              );
            })}
          </div>
        )}

        {/* Isian Singkat */}
        {isShortAnswer && (
          <div className="space-y-2">
            {choice === null ? (
              <div className="flex gap-2">
                <Input
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleShortSubmit()}
                  placeholder="Ketik jawaban..."
                  className="h-9 text-sm flex-1"
                  disabled={showResult}
                />
                <button
                  onClick={handleShortSubmit}
                  disabled={!inputVal.trim() || showResult}
                  className="px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm disabled:opacity-40"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className={`rounded-lg px-3 py-2 text-sm font-medium border-2 ${
                showResult
                  ? choice.toLowerCase() === q?.answer?.toLowerCase()
                    ? 'bg-green-100 border-green-400 text-green-800'
                    : 'bg-red-100 border-red-400 text-red-800'
                  : 'bg-white border-gray-200 text-gray-700'
              }`}>
                Jawaban: <strong>{choice}</strong>
                {showResult && (
                  choice.toLowerCase() === q?.answer?.toLowerCase()
                    ? <CheckCircle className="w-4 h-4 inline ml-2 text-green-600" />
                    : <span className="text-xs ml-2">(Benar: {q?.answer})</span>
                )}
              </div>
            )}
          </div>
        )}

        {choice !== null && !showResult && !isShortAnswer && (
          <p className={`text-xs ${waitClass} text-center mt-1`}>✓ Menunggu lawan...</p>
        )}
      </div>
    </div>
  );
}

const shuffleArray = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const shuffleQuestionsForPlayer = (questions) =>
  shuffleArray(questions).map(q => ({
    ...q,
    options: q.options && q.options.length > 0 ? shuffleArray(q.options) : (q.options || []),
  }));

export default function TournamentMatchPlay({ match, tournament, students, onFinish, onBack }) {
  const ANSWER_TIME = tournament?.time_per_question || 15;
  const questions = match.questions ? JSON.parse(match.questions) : [];
  const [p1Questions, setP1Questions] = useState(() => shuffleQuestionsForPlayer(questions));
  const [p2Questions, setP2Questions] = useState(() => shuffleQuestionsForPlayer(questions));
  const [phase, setPhase] = useState('intro');
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({ p1: [], p2: [] });
  const [timeLeft, setTimeLeft] = useState(ANSWER_TIME);
  const [p1Choice, setP1Choice] = useState(null);
  const [p2Choice, setP2Choice] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const timerRef = useRef(null);

  const getStudentName = (id) => students.find(s => s.id === id)?.nama || 'Siswa';
  const p1Name = getStudentName(match.player1_id);
  const p2Name = getStudentName(match.player2_id);

  const saveResultMutation = useMutation({
    mutationFn: async ({ p1Score, p2Score, winnerId }) => {
      await base44.entities.TournamentMatch.update(match.id, {
        player1_score: p1Score,
        player2_score: p2Score,
        winner_id: winnerId,
        status: 'completed',
        answers: JSON.stringify(answers),
      });
    },
    onSuccess: onFinish,
  });

  useEffect(() => {
    if (phase !== 'playing' || showResult) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          handleTimeUp();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [phase, currentQ, showResult]);

  const processAnswers = (ans1, ans2) => {
    const p1Correct = (ans1 || '').toLowerCase() === p1Questions[currentQ].answer.toString().toLowerCase();
    const p2Correct = (ans2 || '').toLowerCase() === p2Questions[currentQ].answer.toString().toLowerCase();

    setAnswers((prev) => ({
      p1: [...prev.p1, { answer: ans1, correct: p1Correct }],
      p2: [...prev.p2, { answer: ans2, correct: p2Correct }],
    }));

    setShowResult(true);
    setTimeout(() => {
      if (currentQ + 1 >= questions.length) {
        setPhase('result');
      } else {
        setCurrentQ((q) => q + 1);
        setP1Choice(null);
        setP2Choice(null);
        setShowResult(false);
        setTimeLeft(ANSWER_TIME);
      }
    }, 2000);
  };

  const handleTimeUp = () => {
    if (showResult) return;
    clearInterval(timerRef.current);
    processAnswers(p1Choice, p2Choice);
  };

  // Auto-process when both answered
  useEffect(() => {
    if (phase === 'playing' && !showResult && p1Choice !== null && p2Choice !== null) {
      clearInterval(timerRef.current);
      processAnswers(p1Choice, p2Choice);
    }
  }, [p1Choice, p2Choice]);

  const handleFinishMatch = () => {
    const p1Score = answers.p1.filter(a => a.correct).length;
    const p2Score = answers.p2.filter(a => a.correct).length;
    let winnerId;
    if (p1Score > p2Score) winnerId = match.player1_id;
    else if (p2Score > p1Score) winnerId = match.player2_id;
    else winnerId = Math.random() > 0.5 ? match.player1_id : match.player2_id;
    saveResultMutation.mutate({ p1Score, p2Score, winnerId });
  };

  const handleRematch = () => {
    setP1Questions(shuffleQuestionsForPlayer(questions));
    setP2Questions(shuffleQuestionsForPlayer(questions));
    setCurrentQ(0);
    setAnswers({ p1: [], p2: [] });
    setP1Choice(null);
    setP2Choice(null);
    setShowResult(false);
    setTimeLeft(ANSWER_TIME);
    setPhase('playing');
  };

  const p1q = p1Questions[currentQ];
  const p2q = p2Questions[currentQ];
  const p1FinalScore = answers.p1.filter(a => a.correct).length;
  const p2FinalScore = answers.p2.filter(a => a.correct).length;
  const winnerId = p1FinalScore > p2FinalScore ? match.player1_id : p2FinalScore > p1FinalScore ? match.player2_id : null;

  if (phase === 'intro') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center space-y-6 max-w-lg w-full">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-indigo-100 rounded-full">
            <Zap className="w-10 h-10 text-indigo-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800">Pertandingan Dimulai!</h1>
          <div className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
            <p className="text-gray-500 text-sm">{match.round_number === 1 ? 'Babak Penyisihan' : `Babak ${match.round_number}`} · Pertandingan {match.match_number}</p>
            <div className="flex items-center justify-center gap-4">
              <div className="flex-1 bg-blue-50 rounded-xl p-4 text-center">
                <p className="font-bold text-blue-700 text-lg">{p1Name}</p>
                <p className="text-xs text-blue-400 mt-1">Sisi Kiri</p>
              </div>
              <span className="text-2xl font-black text-gray-400">VS</span>
              <div className="flex-1 bg-red-50 rounded-xl p-4 text-center">
                <p className="font-bold text-red-700 text-lg">{p2Name}</p>
                <p className="text-xs text-red-400 mt-1">Sisi Kanan</p>
              </div>
            </div>
            <p className="text-gray-600 text-sm">{questions.length} soal · <strong>{ANSWER_TIME} detik</strong> per soal</p>
          </div>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" /> Kembali
            </Button>
            <Button onClick={() => setPhase('playing')} className="bg-indigo-600 hover:bg-indigo-700 px-8">
              <Zap className="w-4 h-4 mr-2" /> Mulai Bertanding!
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'result') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center space-y-6 max-w-lg w-full">
          <Trophy className="w-16 h-16 mx-auto text-yellow-500" />
          <h1 className="text-3xl font-bold text-gray-800">Pertandingan Selesai!</h1>
          <div className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
            <div className="flex items-center justify-center gap-6">
              <div className={`flex-1 rounded-xl p-4 text-center ${winnerId === match.player1_id ? 'bg-green-50 border-2 border-green-400' : 'bg-gray-50'}`}>
                <p className="font-bold text-lg">{p1Name}</p>
                <p className="text-4xl font-black text-indigo-600">{p1FinalScore}</p>
                <p className="text-gray-500 text-xs">jawaban benar</p>
                {winnerId === match.player1_id && <p className="text-green-600 font-bold mt-1">🏆 MENANG!</p>}
              </div>
              <span className="text-2xl font-black text-gray-300">VS</span>
              <div className={`flex-1 rounded-xl p-4 text-center ${winnerId === match.player2_id ? 'bg-green-50 border-2 border-green-400' : 'bg-gray-50'}`}>
                <p className="font-bold text-lg">{p2Name}</p>
                <p className="text-4xl font-black text-red-500">{p2FinalScore}</p>
                <p className="text-gray-500 text-xs">jawaban benar</p>
                {winnerId === match.player2_id && <p className="text-green-600 font-bold mt-1">🏆 MENANG!</p>}
              </div>
            </div>
            {!winnerId && <p className="text-orange-500 font-semibold text-sm">⚠️ Seri! Silakan ulangi pertandingan atau pilih pemenang secara acak.</p>}
          </div>
          {!winnerId ? (
            <div className="flex gap-3 justify-center flex-wrap">
              <Button onClick={handleRematch} className="bg-orange-500 hover:bg-orange-600 px-8">
                🔄 Ulangi Pertandingan (Soal Baru)
              </Button>
              <Button onClick={handleFinishMatch} disabled={saveResultMutation.isPending} variant="outline" className="px-8">
                {saveResultMutation.isPending ? 'Menyimpan...' : 'Pilih Pemenang Acak'}
              </Button>
            </div>
          ) : (
            <Button onClick={handleFinishMatch} disabled={saveResultMutation.isPending} className="bg-indigo-600 hover:bg-indigo-700 px-8">
              {saveResultMutation.isPending ? 'Menyimpan...' : 'Simpan & Kembali ke Bracket'}
            </Button>
          )}
        </div>
      </div>
    );
  }

  // Playing phase
  const isShortAnswer = p1q?.type === 'short_answer';
  const isTrueFalse = p1q?.type === 'true_false';
  const isMultiple = !isShortAnswer && !isTrueFalse;

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Header scores + timer */}
      <div className="flex items-center justify-between bg-white rounded-xl shadow px-4 py-3">
        <div className="bg-blue-100 text-blue-700 font-bold rounded-lg px-3 py-1 text-sm">{p1Name}: {answers.p1.filter(a => a.correct).length}</div>
        <div className={`flex items-center gap-2 font-bold text-xl ${timeLeft <= 5 ? 'text-red-500 animate-pulse' : 'text-gray-700'}`}>
          <Clock className="w-5 h-5" />{timeLeft}s
        </div>
        <div className="bg-red-100 text-red-700 font-bold rounded-lg px-3 py-1 text-sm">{p2Name}: {answers.p2.filter(a => a.correct).length}</div>
      </div>

      {/* Progress */}
      <div className="flex gap-1">
        {questions.map((_, i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full ${i < currentQ ? 'bg-indigo-400' : i === currentQ ? 'bg-indigo-600' : 'bg-gray-200'}`} />
        ))}
      </div>

      {/* Soal nomor saja */}
      <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl px-6 py-3 text-center text-white shadow-xl">
        <p className="text-sm opacity-75">
          Soal {currentQ + 1} dari {questions.length} &mdash; {isShortAnswer ? 'Isian Singkat' : isTrueFalse ? 'Benar / Salah' : 'Pilihan Ganda'}
        </p>
      </div>

      {/* Two-player side by side */}
      <div className="grid grid-cols-2 gap-4">
        {/* Player 1 */}
        <PlayerPanel
          name={p1Name}
          color="blue"
          q={p1q}
          choice={p1Choice}
          showResult={showResult}
          onChoose={(v) => !showResult && p1Choice === null && setP1Choice(v)}
          isShortAnswer={isShortAnswer}
          isTrueFalse={isTrueFalse}
        />
        {/* Player 2 */}
        <PlayerPanel
          name={p2Name}
          color="red"
          q={p2q}
          choice={p2Choice}
          showResult={showResult}
          onChoose={(v) => !showResult && p2Choice === null && setP2Choice(v)}
          isShortAnswer={isShortAnswer}
          isTrueFalse={isTrueFalse}
        />
      </div>
    </div>
  );
}