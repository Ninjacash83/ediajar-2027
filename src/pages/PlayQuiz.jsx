import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Timer, CheckCircle, XCircle, Award, RotateCcw, Eye } from 'lucide-react';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function PlayQuiz() {
  const urlParams = new URLSearchParams(window.location.search);
  const quizId = urlParams.get('id');

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [userAnswers, setUserAnswers] = useState([]);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const [isStarted, setIsStarted] = useState(false);
  const [shuffledQuestions, setShuffledQuestions] = useState([]);
  const [showAnswer, setShowAnswer] = useState(false);

  const { data: quiz, isLoading } = useQuery({
    queryKey: ['quiz', quizId],
    queryFn: async () => {
      const quizzes = await base44.entities.InteractiveQuiz.list();
      return quizzes.find(q => q.id === quizId);
    },
    enabled: !!quizId
  });

  const konten = quiz ? (() => {
    try {
      return JSON.parse(quiz.konten_lengkap || '{}');
    } catch {
      return {};
    }
  })() : {};

  useEffect(() => {
    if (quiz && konten.soal_array && isStarted && shuffledQuestions.length === 0) {
      const questions = quiz.enable_acak_soal 
        ? [...konten.soal_array].sort(() => Math.random() - 0.5)
        : konten.soal_array;
      
      const questionsWithShuffledOptions = questions.map(q => {
        if (quiz.enable_acak_jawaban && q.pilihan) {
          const entries = Object.entries(q.pilihan);
          const shuffled = [...entries].sort(() => Math.random() - 0.5);
          const newPilihan = {};
          const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
          shuffled.forEach((entry, idx) => {
            newPilihan[letters[idx]] = entry[1];
          });
          
          const correctValue = q.pilihan[q.jawaban_benar];
          const newCorrectKey = Object.entries(newPilihan).find(([k, v]) => v === correctValue)?.[0];
          
          return { ...q, pilihan: newPilihan, jawaban_benar: newCorrectKey };
        }
        return q;
      });
      
      setShuffledQuestions(questionsWithShuffledOptions);
      
      if (quiz.enable_timer) {
        setTimeLeft(quiz.durasi_menit * 60);
      }
    }
  }, [quiz, konten, isStarted, quiz?.enable_acak_soal, quiz?.enable_acak_jawaban, shuffledQuestions.length]);

  useEffect(() => {
    if (isStarted && quiz?.enable_timer && timeLeft !== null && timeLeft > 0 && !isFinished) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !isFinished) {
      handleFinish();
    }
  }, [timeLeft, isStarted, isFinished, quiz]);

  const handleStart = () => {
    setIsStarted(true);
  };

  const handleAnswerSelect = (answer) => {
    if (showFeedback) return;
    setSelectedAnswer(answer);
    setShowFeedback(true);
    
    const currentQ = shuffledQuestions[currentQuestion];
    const isCorrect = answer === currentQ.jawaban_benar;
    
    if (isCorrect) {
      setScore(score + (currentQ.poin || 10));
      toast.success(currentQ.feedback_benar || '✓ Benar!');
    } else {
      toast.error(currentQ.feedback_salah || '✗ Belum tepat');
    }
    
    setUserAnswers([...userAnswers, {
      question: currentQ.pertanyaan,
      selected: answer,
      correct: currentQ.jawaban_benar,
      isCorrect,
      poin: isCorrect ? (currentQ.poin || 10) : 0
    }]);
  };

  const handleNext = () => {
    if (currentQuestion < shuffledQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setShowFeedback(false);
      setShowAnswer(false);
    } else {
      handleFinish();
    }
  };

  const handleFinish = () => {
    setIsFinished(true);
    if (score >= shuffledQuestions.reduce((sum, q) => sum + (q.poin || 10), 0) * 0.8) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  const handleRestart = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowFeedback(false);
    setUserAnswers([]);
    setScore(0);
    setIsFinished(false);
    setIsStarted(false);
    setShuffledQuestions([]);
    setShowAnswer(false);
    setTimeLeft(null);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat kuis...</p>
        </div>
      </div>
    );
  }

  if (!quiz || !konten.soal_array) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <p className="text-red-600 font-medium">Kuis tidak ditemukan atau format tidak valid</p>
            <Link to={createPageUrl('InteractiveQuiz')}>
              <Button className="mt-4">
                Kembali
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const questions = shuffledQuestions.length > 0 ? shuffledQuestions : konten.soal_array;
  const currentQ = questions[currentQuestion];
  const totalQuestions = questions.length;
  const totalPoin = questions.reduce((sum, q) => sum + (q.poin || 10), 0);
  const progress = ((currentQuestion + 1) / totalQuestions) * 100;

  // Start Screen
  if (!isStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4">
        <Card className="max-w-2xl w-full shadow-2xl">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
            <CardTitle className="text-2xl">{konten.judul_kuis || quiz.topik_materi}</CardTitle>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
              <p className="text-sm whitespace-pre-wrap text-gray-700">{konten.tujuan_kuis}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg text-center">
                <p className="text-sm text-gray-600">Jumlah Soal</p>
                <p className="text-2xl font-bold text-blue-600">{totalQuestions}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg text-center">
                <p className="text-sm text-gray-600">Total Poin</p>
                <p className="text-2xl font-bold text-purple-600">{totalPoin}</p>
              </div>
              {quiz.enable_timer && (
                <div className="bg-gray-50 p-4 rounded-lg text-center col-span-2">
                  <p className="text-sm text-gray-600">Waktu</p>
                  <p className="text-2xl font-bold text-orange-600">{quiz.durasi_menit} Menit</p>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <Link to={createPageUrl('InteractiveQuiz')} className="flex-1">
                <Button 
                  variant="outline"
                  className="w-full"
                >
                  Kembali
                </Button>
              </Link>
              <Button 
                onClick={handleStart}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              >
                Mulai Kuis
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Finish Screen
  if (isFinished) {
    const percentage = (score / totalPoin) * 100;
    const isPassed = percentage >= 70;

    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4">
        <Card className="max-w-3xl w-full shadow-2xl">
          <CardHeader className={`${isPassed ? 'bg-gradient-to-r from-green-600 to-emerald-600' : 'bg-gradient-to-r from-orange-600 to-red-600'} text-white rounded-t-lg`}>
            <CardTitle className="text-2xl text-center">
              {isPassed ? '🎉 Selamat! Anda Lulus!' : '💪 Tetap Semangat!'}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 mb-4">
                <div>
                  <p className="text-5xl font-bold text-blue-600">{percentage.toFixed(0)}%</p>
                </div>
              </div>
              <p className="text-xl font-semibold text-gray-700">Skor Anda: {score} / {totalPoin}</p>
              <p className="text-gray-600 mt-2">Benar: {userAnswers.filter(a => a.isCorrect).length} dari {totalQuestions} soal</p>
            </div>

            {konten.pedoman_penilaian && (
              <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                <p className="text-sm font-semibold text-blue-800 mb-2">📊 Pedoman Penilaian:</p>
                <p className="text-sm whitespace-pre-wrap text-gray-700">{konten.pedoman_penilaian}</p>
              </div>
            )}

            <div className="space-y-3">
              <h3 className="font-semibold text-gray-800">📋 Rincian Jawaban:</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {userAnswers.map((answer, idx) => (
                  <div key={idx} className={`p-3 rounded-lg border ${answer.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                    <div className="flex items-start gap-2">
                      {answer.isCorrect ? (
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-1" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-1" />
                      )}
                      <div className="flex-1 text-sm">
                        <p className="font-medium text-gray-700">Soal {idx + 1}</p>
                        <p className="text-gray-600 text-xs mt-1">
                          Jawaban Anda: <strong>{answer.selected}</strong> | 
                          Jawaban Benar: <strong>{answer.correct}</strong>
                        </p>
                      </div>
                      <span className="text-sm font-semibold">{answer.poin} poin</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <Link to={createPageUrl('InteractiveQuiz')} className="flex-1">
                <Button 
                  variant="outline"
                  className="w-full"
                >
                  Selesai
                </Button>
              </Link>
              <Button 
                onClick={handleRestart}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Ulangi Kuis
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Quiz Screen
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 py-8">
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Header */}
        <Card className="shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-4">
                <div className="text-sm text-gray-600">
                  Soal <strong className="text-blue-600">{currentQuestion + 1}</strong> dari {totalQuestions}
                </div>
                {quiz.enable_timer && timeLeft !== null && (
                  <div className="flex items-center gap-2 text-orange-600">
                    <Timer className="w-4 h-4" />
                    <span className="font-mono font-semibold">{formatTime(timeLeft)}</span>
                  </div>
                )}
              </div>
              <div className="text-sm">
                Skor: <strong className="text-purple-600">{score}</strong> / {totalPoin}
              </div>
            </div>
            <Progress value={progress} className="h-2" />
          </CardContent>
        </Card>

        {/* Question */}
        <Card className="shadow-xl">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <CardTitle className="text-lg">
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 bg-white text-blue-600 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
                  {currentQuestion + 1}
                </span>
                <span className="flex-1">{currentQ?.pertanyaan}</span>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            {currentQ?.pilihan && (
              <div className="space-y-3">
                {Object.entries(currentQ.pilihan).map(([key, value]) => {
                  const isSelected = selectedAnswer === key;
                  const isCorrect = key === currentQ.jawaban_benar;
                  const showCorrect = showFeedback && isCorrect;
                  const showWrong = showFeedback && isSelected && !isCorrect;

                  return (
                    <button
                      key={key}
                      onClick={() => handleAnswerSelect(key)}
                      disabled={showFeedback}
                      className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                        showCorrect
                          ? 'bg-green-100 border-green-500 text-green-900'
                          : showWrong
                          ? 'bg-red-100 border-red-500 text-red-900'
                          : isSelected
                          ? 'bg-blue-100 border-blue-500'
                          : 'bg-white border-gray-300 hover:border-blue-400 hover:bg-blue-50'
                      } ${showFeedback ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex-shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold">
                          {key}
                        </span>
                        <span className="flex-1">{value}</span>
                        {showCorrect && <CheckCircle className="w-6 h-6 text-green-600" />}
                        {showWrong && <XCircle className="w-6 h-6 text-red-600" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {showFeedback && currentQ?.pembahasan && showAnswer && (
              <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-lg">
                <p className="text-sm font-semibold text-amber-800 mb-2">💡 Pembahasan:</p>
                <p className="text-sm text-gray-700">{currentQ.pembahasan}</p>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              {showFeedback && currentQ?.pembahasan && (
                <Button
                  onClick={() => setShowAnswer(!showAnswer)}
                  variant="outline"
                  className="flex-1"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  {showAnswer ? 'Sembunyikan' : 'Lihat'} Pembahasan
                </Button>
              )}
              {showFeedback && (
                <Button
                  onClick={handleNext}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                >
                  {currentQuestion < totalQuestions - 1 ? 'Soal Berikutnya' : 'Selesai'}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}