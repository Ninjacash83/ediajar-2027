import React, { useState, useEffect } from 'react';
import useSchoolJenjang from '@/hooks/useSchoolJenjang';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Zap, RotateCcw } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import StudentBackButton from '@/components/student/StudentBackButton';

const generateQuestions = (jenjang = 'SMP') => {
  const ops = jenjang === 'SD' ? ['+', '-'] : jenjang === 'SMP' ? ['+', '-', '*'] : ['+', '-', '*', '/'];
  return Array.from({ length: 200 }, () => {
    const operation = ops[Math.floor(Math.random() * ops.length)];
    let num1, num2;
    if (jenjang === 'SD') {
      num1 = Math.floor(Math.random() * 20) + 1;
      num2 = Math.floor(Math.random() * 20) + 1;
      if (operation === '-') num1 = Math.max(num1, num2);
    } else if (jenjang === 'SMP') {
      if (operation === '*') { num1 = Math.floor(Math.random() * 12) + 1; num2 = Math.floor(Math.random() * 12) + 1; }
      else { num1 = Math.floor(Math.random() * 50) + 1; num2 = Math.floor(Math.random() * 50) + 1; }
    } else {
      if (operation === '*') { num1 = Math.floor(Math.random() * 20) + 1; num2 = Math.floor(Math.random() * 20) + 1; }
      else if (operation === '/') { num2 = Math.floor(Math.random() * 12) + 1; num1 = num2 * (Math.floor(Math.random() * 12) + 1); }
      else { num1 = Math.floor(Math.random() * 100) + 1; num2 = Math.floor(Math.random() * 100) + 1; }
    }
    let result;
    if (operation === '+') result = num1 + num2;
    else if (operation === '-') result = num1 - num2;
    else if (operation === '*') result = num1 * num2;
    else result = num1 / num2;
    return { num1, num2, operation, result };
  }).sort(() => Math.random() - 0.5);
};

export default function GameMathSpeed() {
  const jenjang = useSchoolJenjang();
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameActive, setGameActive] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [answer, setAnswer] = useState('');
  const [streak, setStreak] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [questionPool, setQuestionPool] = useState([]);
  const [poolIndex, setPoolIndex] = useState(0);

  const getNextQuestion = (pool, index) => {
    if (index >= pool.length) {
      const newPool = generateQuestions();
      setQuestionPool(newPool);
      setPoolIndex(1);
      return newPool[0];
    }
    setPoolIndex(index + 1);
    return pool[index];
  };

  useEffect(() => {
    if (gameActive && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && gameActive) {
      setGameActive(false);
    }
  }, [timeLeft, gameActive]);

  const startGame = () => {
    const pool = generateQuestions(jenjang);
    setQuestionPool(pool);
    setPoolIndex(1);
    setScore(0);
    setTimeLeft(60);
    setGameActive(true);
    setStreak(0);
    setTotalQuestions(0);
    setCurrentQuestion(pool[0]);
    setAnswer('');
  };

  const submitAnswer = () => {
    if (parseInt(answer) === currentQuestion.result) {
      setScore(score + 10);
      setStreak(streak + 1);
    } else {
      setStreak(0);
    }
    setTotalQuestions(totalQuestions + 1);
    setCurrentQuestion(getNextQuestion(questionPool, poolIndex));
    setAnswer('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && answer && gameActive) {
      submitAnswer();
    }
  };

  return (
    <div>
      <StudentBackButton />
      <PageHeader title="🚀 Matematika Cepat" description="Hitung cepat dan raih poin sebanyak mungkin dalam 60 detik" />
      
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100">
          <CardContent className="p-6 text-center">
            <p className="text-gray-600 text-sm">Skor</p>
            <p className="text-4xl font-bold text-blue-600">{score}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100">
          <CardContent className="p-6 text-center">
            <p className="text-gray-600 text-sm">Waktu Tersisa</p>
            <p className="text-4xl font-bold text-purple-600">{timeLeft}s</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-50 to-orange-100">
          <CardContent className="p-6 text-center">
            <p className="text-gray-600 text-sm">Streak</p>
            <p className="text-4xl font-bold text-orange-600">{streak}</p>
          </CardContent>
        </Card>
      </div>

      {gameActive && currentQuestion ? (
        <Card className="mb-6">
          <CardContent className="p-8 text-center">
            <p className="text-gray-600 mb-4">Soal {totalQuestions + 1}</p>
            <div className="text-5xl font-bold mb-4 text-blue-600">
              {currentQuestion.num1} {currentQuestion.operation} {currentQuestion.num2}
            </div>
            <input
              type="number"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Masukkan jawaban"
              className="w-full px-4 py-3 text-2xl text-center border-2 border-blue-300 rounded-lg focus:outline-none focus:border-blue-600 mb-4"
              autoFocus
            />
            <Button
              onClick={submitAnswer}
              className="w-full bg-blue-600 hover:bg-blue-700 py-3 text-lg"
            >
              Cek Jawaban
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="mb-6">
          <CardContent className="p-8 text-center">
            <div className="text-6xl mb-4">🎮</div>
            <p className="text-lg text-gray-600 mb-6">
              {gameActive === false && score > 0 ? `Skor Akhir: ${score} poin!` : 'Klik tombol di bawah untuk memulai'}
            </p>
            <Button
              onClick={startGame}
              className="bg-blue-600 hover:bg-blue-700 px-8 py-3 text-lg flex items-center gap-2 mx-auto"
            >
              <Zap className="w-5 h-5" />
              Mulai Game
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}