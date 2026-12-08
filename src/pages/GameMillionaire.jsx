import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Volume2, Phone, Users, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import StudentBackButton from '@/components/student/StudentBackButton';

const PRIZE_LEVELS = [
  { level: 1, amount: '100.000' },
  { level: 2, amount: '250.000' },
  { level: 3, amount: '500.000' },
  { level: 4, amount: '1.000.000' },
  { level: 5, amount: '2.000.000' },
  { level: 6, amount: '5.000.000' },
  { level: 7, amount: '10.000.000' },
  { level: 8, amount: '25.000.000' },
  { level: 9, amount: '50.000.000' },
  { level: 10, amount: '100.000.000' },
  { level: 11, amount: '250.000.000' },
  { level: 12, amount: '500.000.000' },
  { level: 13, amount: '1.000.000.000' },
  { level: 14, amount: '2.500.000.000' },
  { level: 15, amount: '5.000.000.000' }
];

export default function GameMillionaire() {
  const [gameState, setGameState] = useState('start'); // start, playing, win, lose
  const [currentLevel, setCurrentLevel] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [correctAnswer, setCorrectAnswer] = useState(null);
  const [lifelinesUsed, setLifelinesUsed] = useState({
    fifty: false,
    phone: false,
    audience: false
  });
  const [showHint, setShowHint] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [dialogType, setDialogType] = useState('');

  const { data: allQuestions = [] } = useQuery({
    queryKey: ['millionaireQuestions'],
    queryFn: () => base44.entities.MillionaireQuestion.list()
  });

  useEffect(() => {
    if (allQuestions.length > 0 && gameState === 'start') {
      shuffleQuestions();
    }
  }, [allQuestions, gameState]);

  const shuffleQuestions = () => {
    const shuffled = [...allQuestions].sort(() => Math.random() - 0.5);
    setQuestions(shuffled);
  };

  const startGame = () => {
    if (questions.length === 0) {
      toast.error('Soal tidak tersedia');
      return;
    }
    setGameState('playing');
    setCurrentLevel(0);
    setScore(0);
    setSelectedAnswer(null);
    setLifelinesUsed({ fifty: false, phone: false, audience: false });
    loadQuestion(0);
  };

  const loadQuestion = (level) => {
    if (level < questions.length && level < 15) {
      setCurrentQuestion(questions[level]);
      setSelectedAnswer(null);
      setShowHint(null);
    }
  };

  const handleAnswerSelect = (answer) => {
    if (gameState !== 'playing' || selectedAnswer) return;
    setSelectedAnswer(answer);
  };

  const handleConfirmAnswer = () => {
    if (!selectedAnswer || !currentQuestion) return;

    if (selectedAnswer === currentQuestion.jawaban_benar) {
      if (currentLevel === 14) {
        setGameState('win');
        setScore(PRIZE_LEVELS[14].amount);
      } else {
        toast.success('Jawaban benar!');
        setScore(PRIZE_LEVELS[currentLevel].amount);
        setTimeout(() => {
          setCurrentLevel(currentLevel + 1);
          loadQuestion(currentLevel + 1);
        }, 1500);
      }
    } else {
      setCorrectAnswer(currentQuestion.jawaban_benar);
      setGameState('lose');
      setScore(currentLevel > 0 ? PRIZE_LEVELS[currentLevel - 1].amount : '0');
    }
  };

  const useFiftyFifty = () => {
    if (lifelinesUsed.fifty || !currentQuestion) return;
    
    const answers = ['A', 'B', 'C', 'D'];
    const correct = currentQuestion.jawaban_benar;
    const wrong = answers.filter(a => a !== correct).sort(() => Math.random() - 0.5).slice(0, 1);
    const remaining = [correct, ...wrong].sort();
    
    setShowHint(remaining);
    setLifelinesUsed({ ...lifelinesUsed, fifty: true });
    toast.success('Dua pilihan salah telah dihilangkan!');
  };

  const usePhoneAFriend = () => {
    if (lifelinesUsed.phone || !currentQuestion) return;
    setDialogType('phone');
    setShowDialog(true);
    setLifelinesUsed({ ...lifelinesUsed, phone: true });
  };

  const useAskAudience = () => {
    if (lifelinesUsed.audience || !currentQuestion) return;
    setDialogType('audience');
    setShowDialog(true);
    setLifelinesUsed({ ...lifelinesUsed, audience: true });
  };

  const resetGame = () => {
    shuffleQuestions();
    setGameState('start');
    setCurrentLevel(0);
    setScore(0);
    setSelectedAnswer(null);
    setCorrectAnswer(null);
    setLifelinesUsed({ fifty: false, phone: false, audience: false });
    setShowHint(null);
  };

  if (!currentQuestion && gameState === 'playing') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-black flex items-center justify-center">
        <div className="text-white text-center">
          <div className="text-4xl font-bold mb-4">⏳</div>
          <p>Memuat soal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-black text-white p-4">
      <StudentBackButton />
      {/* Start Screen */}
      {gameState === 'start' && (
        <div className="min-h-screen flex items-center justify-center">
          <Card className="bg-white/10 backdrop-blur-xl border-white/20 max-w-md w-full p-8 text-center">
            <div className="text-6xl mb-6">💰</div>
            <h1 className="text-4xl font-bold mb-2">Who Wants to Be</h1>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent mb-6">
              a MILLIONAIRE?
            </h2>
            <p className="text-gray-300 mb-8">
              Jawab dengan benar 15 pertanyaan berturut-turut untuk memenangkan hadiah utama!
            </p>
            <div className="space-y-3 mb-8 text-sm text-gray-300">
              <p>✅ 15 Level Pertanyaan</p>
              <p>✅ 3 Lifeline untuk Membantu</p>
              <p>✅ Hadiah Utama: 5 Miliar Rupiah</p>
            </div>
            <Button 
              onClick={startGame}
              className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-black font-bold text-lg py-6"
            >
              Mulai Bermain
            </Button>
          </Card>
        </div>
      )}

      {/* Game Screen */}
      {gameState === 'playing' && currentQuestion && (
        <div className="max-w-6xl mx-auto">
          {/* Header dengan Prize Board */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Prize Levels */}
            <div className="hidden lg:block space-y-1 text-sm">
              {PRIZE_LEVELS.map((prize, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded text-right font-bold transition-all ${
                    idx === currentLevel
                      ? 'bg-yellow-500 text-black scale-105'
                      : idx < currentLevel
                      ? 'bg-green-500/30 text-green-200'
                      : 'bg-white/10 text-gray-300'
                  }`}
                >
                  <span className="text-xs">Level {prize.level}</span>
                  <div>Rp {prize.amount}</div>
                </div>
              ))}
            </div>

            {/* Main Question Area */}
            <div className="lg:col-span-2">
              {/* Question */}
              <Card className="bg-white/10 backdrop-blur-xl border-white/20 p-8 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-lg font-bold">
                    Pertanyaan {currentLevel + 1} dari 15
                  </div>
                  <div className="text-yellow-400 font-bold">
                    Rp {PRIZE_LEVELS[currentLevel].amount}
                  </div>
                </div>
                
                <div className="flex items-center gap-4 mb-6">
                  <Volume2 className="w-6 h-6 text-yellow-400" />
                  <h3 className="text-2xl font-bold">{currentQuestion.pertanyaan}</h3>
                </div>

                {/* Lifelines */}
                <div className="flex gap-3 mb-8 flex-wrap">
                  <Button
                    variant={lifelinesUsed.fifty ? 'ghost' : 'outline'}
                    className={`${
                      lifelinesUsed.fifty
                        ? 'opacity-50 cursor-not-allowed'
                        : 'border-white/30 hover:bg-white/10'
                    }`}
                    onClick={useFiftyFifty}
                    disabled={lifelinesUsed.fifty}
                  >
                    50:50
                  </Button>
                  <Button
                    variant={lifelinesUsed.phone ? 'ghost' : 'outline'}
                    className={`${
                      lifelinesUsed.phone
                        ? 'opacity-50 cursor-not-allowed'
                        : 'border-white/30 hover:bg-white/10'
                    }`}
                    onClick={usePhoneAFriend}
                    disabled={lifelinesUsed.phone}
                  >
                    <Phone className="w-4 h-4 mr-2" />
                    Hubungi
                  </Button>
                  <Button
                    variant={lifelinesUsed.audience ? 'ghost' : 'outline'}
                    className={`${
                      lifelinesUsed.audience
                        ? 'opacity-50 cursor-not-allowed'
                        : 'border-white/30 hover:bg-white/10'
                    }`}
                    onClick={useAskAudience}
                    disabled={lifelinesUsed.audience}
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Audiens
                  </Button>
                </div>

                {/* Answers */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {['A', 'B', 'C', 'D'].map((option) => {
                    if (showHint && !showHint.includes(option)) {
                      return (
                        <div key={option} className="opacity-30 pointer-events-none">
                          <div className="p-4 rounded-lg bg-gray-500/20 text-gray-400 font-semibold">
                            {option}. <span className="line-through">{currentQuestion[`pilihan_${option.toLowerCase()}`]}</span>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <button
                        key={option}
                        onClick={() => handleAnswerSelect(option)}
                        className={`p-4 rounded-lg font-semibold text-left transition-all ${
                          selectedAnswer === option
                            ? 'bg-yellow-500 text-black border-2 border-yellow-600'
                            : 'bg-white/10 border-2 border-white/30 hover:bg-white/20 hover:border-white/50'
                        } ${showHint && !showHint.includes(option) ? 'opacity-30' : ''}`}
                        disabled={selectedAnswer !== null}
                      >
                        <span className="font-bold text-lg">{option}.</span> {currentQuestion[`pilihan_${option.toLowerCase()}`]}
                      </button>
                    );
                  })}
                </div>
              </Card>

              {/* Confirm Button */}
              {selectedAnswer && (
                <Button
                  onClick={handleConfirmAnswer}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold py-6 text-lg"
                >
                  Konfirmasi Jawaban
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Win Screen */}
      {gameState === 'win' && (
        <div className="min-h-screen flex items-center justify-center">
          <Card className="bg-white/10 backdrop-blur-xl border-white/20 max-w-md w-full p-8 text-center">
            <div className="text-6xl mb-6 animate-bounce">🎉</div>
            <h1 className="text-4xl font-bold mb-4">SELAMAT!</h1>
            <p className="text-gray-300 mb-4">Anda telah menjadi</p>
            <div className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent mb-8">
              MILLIONAIRE!
            </div>
            <div className="text-2xl font-bold mb-8">Rp 5.000.000.000</div>
            <Button
              onClick={resetGame}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-6"
            >
              Mainkan Lagi
            </Button>
          </Card>
        </div>
      )}

      {/* Lose Screen */}
      {gameState === 'lose' && currentQuestion && correctAnswer && (
        <div className="min-h-screen flex items-center justify-center">
          <Card className="bg-white/10 backdrop-blur-xl border-white/20 max-w-md w-full p-8 text-center">
            <div className="text-6xl mb-6">😅</div>
            <h1 className="text-4xl font-bold mb-4">Jawaban Salah!</h1>
            <p className="text-gray-300 mb-4">Jawaban yang benar adalah:</p>
            <div className="text-xl font-bold bg-green-500/20 border border-green-500 rounded-lg p-4 mb-8">
              {correctAnswer}. {currentQuestion[`pilihan_${correctAnswer.toLowerCase()}`]}
            </div>
            <div className="text-lg font-bold mb-8">
              Hadiah Anda: <span className="text-yellow-400">Rp {score}</span>
            </div>
            <Button
              onClick={resetGame}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-6"
            >
              Coba Lagi
            </Button>
          </Card>
        </div>
      )}

      {/* Lifeline Dialogs */}
      <AlertDialog open={showDialog && currentQuestion !== null} onOpenChange={setShowDialog}>
        <AlertDialogContent>
          <AlertDialogTitle>
            {dialogType === 'phone' ? '📞 Hubungi Teman' : '👥 Opini Audiens'}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {dialogType === 'phone' ? (
              <div className="space-y-2 text-left">
                <p className="font-semibold text-white">Teman Anda mengatakan: "{['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)]}"</p>
                <p className="text-sm text-gray-400">*Mungkin benar, mungkin salah*</p>
              </div>
            ) : currentQuestion ? (
              <div className="space-y-2 text-left">
                {['A', 'B', 'C', 'D'].map((opt) => (
                  <div key={opt} className="flex items-center gap-2">
                    <div className="w-full bg-gray-700 rounded h-2">
                      <div
                        className={`h-full rounded ${
                          opt === currentQuestion.jawaban_benar
                            ? 'bg-green-500'
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${Math.random() * 100}%` }}
                      />
                    </div>
                    <span className="w-12">{Math.floor(Math.random() * 100)}%</span>
                  </div>
                ))}
              </div>
            ) : null}
          </AlertDialogDescription>
          <AlertDialogAction onClick={() => setShowDialog(false)}>
            Tutup
          </AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}