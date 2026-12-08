import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import PageHeader from '@/components/ui/PageHeader';
import { Crown, Trophy, Star, RotateCcw, Sparkles, Zap } from 'lucide-react';
import confetti from 'canvas-confetti';
import { base44 } from '@/api/base44Client';

const allWordChallenges = [
  { letters: ['P', 'E', 'N', 'D', 'I', 'D', 'I', 'K', 'A', 'N'], minWords: 5 },
  { letters: ['K', 'E', 'B', 'U', 'D', 'A', 'Y', 'A', 'A', 'N'], minWords: 5 },
  { letters: ['P', 'E', 'M', 'E', 'R', 'I', 'N', 'T', 'A', 'H'], minWords: 5 },
  { letters: ['K', 'E', 'M', 'E', 'R', 'D', 'E', 'K', 'A', 'A', 'N'], minWords: 5 },
  { letters: ['P', 'E', 'N', 'G', 'E', 'T', 'A', 'H', 'U', 'A', 'N'], minWords: 5 },
  { letters: ['P', 'E', 'M', 'B', 'A', 'N', 'G', 'U', 'N', 'A', 'N'], minWords: 5 },
  { letters: ['K', 'E', 'S', 'E', 'H', 'A', 'T', 'A', 'N'], minWords: 5 },
  { letters: ['P', 'E', 'N', 'D', 'U', 'D', 'U', 'K', 'A', 'N'], minWords: 5 },
  { letters: ['P', 'E', 'R', 'T', 'A', 'N', 'I', 'A', 'N'], minWords: 5 },
  { letters: ['K', 'E', 'P', 'E', 'M', 'I', 'M', 'P', 'I', 'N', 'A', 'N'], minWords: 5 },
  { letters: ['P', 'E', 'N', 'G', 'A', 'L', 'A', 'M', 'A', 'N'], minWords: 5 },
  { letters: ['T', 'E', 'K', 'N', 'O', 'L', 'O', 'G', 'I'], minWords: 5 },
  { letters: ['L', 'I', 'N', 'G', 'K', 'U', 'N', 'G', 'A', 'N'], minWords: 5 },
  { letters: ['P', 'E', 'R', 'E', 'K', 'O', 'N', 'O', 'M', 'I', 'A', 'N'], minWords: 5 },
  { letters: ['M', 'A', 'S', 'Y', 'A', 'R', 'A', 'K', 'A', 'T'], minWords: 5 },
  { letters: ['P', 'E', 'M', 'B', 'E', 'L', 'A', 'J', 'A', 'R', 'A', 'N'], minWords: 5 },
  { letters: ['K', 'E', 'S', 'E', 'J', 'A', 'H', 'T', 'E', 'R', 'A', 'A', 'N'], minWords: 5 },
  { letters: ['P', 'E', 'N', 'E', 'L', 'I', 'T', 'I', 'A', 'N'], minWords: 5 },
  { letters: ['K', 'E', 'P', 'E', 'R', 'C', 'A', 'Y', 'A', 'A', 'N'], minWords: 5 },
  { letters: ['P', 'E', 'R', 'G', 'U', 'R', 'U', 'A', 'N'], minWords: 5 },
  { letters: ['K', 'E', 'B', 'E', 'R', 'S', 'I', 'H', 'A', 'N'], minWords: 5 },
  { letters: ['P', 'E', 'R', 'T', 'U', 'M', 'B', 'U', 'H', 'A', 'N'], minWords: 5 },
  { letters: ['P', 'E', 'N', 'G', 'E', 'M', 'B', 'A', 'N', 'G', 'A', 'N'], minWords: 5 },
  { letters: ['K', 'E', 'A', 'M', 'A', 'N', 'A', 'N'], minWords: 5 },
  { letters: ['P', 'E', 'R', 'S', 'A', 'T', 'U', 'A', 'N'], minWords: 5 },
  { letters: ['K', 'E', 'R', 'A', 'J', 'I', 'N', 'A', 'N'], minWords: 5 },
  { letters: ['P', 'E', 'M', 'U', 'D', 'A'], minWords: 4 },
  { letters: ['B', 'A', 'N', 'G', 'S', 'A'], minWords: 4 },
  { letters: ['N', 'E', 'G', 'A', 'R', 'A'], minWords: 4 },
  { letters: ['B', 'A', 'H', 'A', 'S', 'A'], minWords: 4 },
  { letters: ['I', 'L', 'M', 'U'], minWords: 3 },
  { letters: ['S', 'I', 'S', 'W', 'A'], minWords: 4 },
  { letters: ['G', 'U', 'R', 'U'], minWords: 3 },
  { letters: ['S', 'E', 'K', 'O', 'L', 'A', 'H'], minWords: 5 },
  { letters: ['K', 'E', 'L', 'A', 'S'], minWords: 4 },
  { letters: ['B', 'U', 'K', 'U'], minWords: 3 },
  { letters: ['P', 'E', 'N', 'A'], minWords: 3 },
  { letters: ['P', 'A', 'P', 'A', 'N'], minWords: 3 },
  { letters: ['M', 'E', 'J', 'A'], minWords: 3 },
  { letters: ['K', 'U', 'R', 'S', 'I'], minWords: 4 },
  { letters: ['P', 'I', 'N', 'T', 'U'], minWords: 4 },
  { letters: ['J', 'E', 'N', 'D', 'E', 'L', 'A'], minWords: 5 },
  { letters: ['L', 'A', 'M', 'P', 'U'], minWords: 4 },
  { letters: ['T', 'A', 'M', 'A', 'N'], minWords: 4 },
  { letters: ['B', 'U', 'N', 'G', 'A'], minWords: 4 },
  { letters: ['P', 'O', 'H', 'O', 'N'], minWords: 3 },
  { letters: ['A', 'I', 'R'], minWords: 2 },
  { letters: ['A', 'P', 'I'], minWords: 2 },
  { letters: ['T', 'A', 'N', 'A', 'H'], minWords: 4 },
  { letters: ['U', 'D', 'A', 'R', 'A'], minWords: 4 },
];

const getRandomChallenges = (count = 5) => {
  const shuffled = [...allWordChallenges].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};

const wordChallenges = getRandomChallenges();

export default function GameWordKing() {
  const [gameState, setGameState] = useState('start'); // start, playing, won
  const [currentLevel, setCurrentLevel] = useState(0);
  const [selectedLetters, setSelectedLetters] = useState([]);
  const [foundWords, setFoundWords] = useState([]);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState('');
  const [isChecking, setIsChecking] = useState(false);

  const [challenges, setChallenges] = useState([]);

  const startGame = () => {
    setChallenges(getRandomChallenges(5));
    setGameState('playing');
    setCurrentLevel(0);
    setSelectedLetters([]);
    setFoundWords([]);
    setScore(0);
    setMessage('');
  };

  const selectLetter = (index) => {
    if (!selectedLetters.includes(index)) {
      setSelectedLetters([...selectedLetters, index]);
    }
  };

  const clearSelection = () => {
    setSelectedLetters([]);
    setMessage('');
  };

  const submitWord = async () => {
    const challenge = challenges[currentLevel];
    const word = selectedLetters.map(idx => challenge.letters[idx]).join('');
    
    if (word.length < 3) {
      setMessage('❌ Kata minimal 3 huruf!');
      setTimeout(() => setMessage(''), 2000);
      return;
    }

    if (foundWords.includes(word)) {
      setMessage('❌ Kata sudah ditemukan!');
      setTimeout(() => setMessage(''), 2000);
      return;
    }

    setIsChecking(true);
    setMessage('🔍 Memeriksa kata...');

    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Apakah "${word}" adalah kata yang valid dalam bahasa Indonesia? Jawab hanya dengan "ya" atau "tidak". Jika kata tersebut merupakan kata baku atau tidak baku yang umum digunakan dalam bahasa Indonesia, jawab "ya".`,
      });

      const isValid = result.toLowerCase().includes('ya');

      if (isValid) {
        const points = word.length * 2;
        const newFoundWords = [...foundWords, word];
        setFoundWords(newFoundWords);
        setScore(score + points);
        setMessage(`✅ Benar! +${points} poin`);
        
        setTimeout(() => {
          setMessage('');
          setSelectedLetters([]);
          
          if (newFoundWords.length >= challenge.minWords) {
            if (currentLevel < challenges.length - 1) {
              setTimeout(() => {
                setCurrentLevel(currentLevel + 1);
                setFoundWords([]);
                setSelectedLetters([]);
              }, 1000);
            } else {
              setTimeout(() => {
                setGameState('won');
                confetti({
                  particleCount: 100,
                  spread: 70,
                  origin: { y: 0.6 }
                });
              }, 1000);
            }
          }
        }, 1500);
      } else {
        setMessage('❌ Kata tidak valid dalam bahasa Indonesia');
        setTimeout(() => {
          setMessage('');
          setSelectedLetters([]);
        }, 1500);
      }
    } catch (error) {
      setMessage('❌ Gagal memeriksa kata');
      setTimeout(() => {
        setMessage('');
        setSelectedLetters([]);
      }, 1500);
    } finally {
      setIsChecking(false);
    }
  };

  if (gameState === 'start') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50 p-8">
        <PageHeader title="👑 Raja Kata" description="Susun kata dari huruf-huruf yang tersedia!" />
        
        <Card className="max-w-2xl mx-auto p-8 text-center">
          <div className="mb-6">
            <Crown className="w-24 h-24 mx-auto text-yellow-600 mb-4" />
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Selamat Datang, Raja Kata!</h2>
            <p className="text-gray-600 mb-6">
              Susun kata-kata dari huruf yang tersedia di setiap level. 
              Semua kata valid dalam bahasa Indonesia akan diterima!
            </p>
          </div>
          
          <div className="bg-gradient-to-br from-yellow-100 to-orange-100 p-6 rounded-lg mb-6">
            <h3 className="font-bold text-gray-800 mb-3">Cara Bermain:</h3>
            <ul className="text-left text-gray-700 space-y-2">
              <li>• Klik huruf untuk menyusun kata</li>
              <li>• Semua kata valid dalam bahasa Indonesia diterima!</li>
              <li>• Kata minimal 3 huruf</li>
              <li>• Semakin panjang kata, semakin besar poinnya</li>
              <li>• Temukan kata sebanyak-banyaknya untuk lanjut level!</li>
            </ul>
          </div>
          
          <Button onClick={startGame} size="lg" className="bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700">
            <Sparkles className="mr-2" /> Mulai Bermain
          </Button>
        </Card>
      </div>
    );
  }

  if (gameState === 'won') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-red-50 p-8">
        <Card className="max-w-2xl mx-auto p-8 text-center">
          <Trophy className="w-32 h-32 mx-auto text-yellow-500 mb-4" />
          <h2 className="text-4xl font-bold text-gray-800 mb-4">👑 Raja Kata Sejati!</h2>
          <p className="text-2xl text-gray-700 mb-6">Skor Akhir: <span className="font-bold text-blue-600">{score}</span></p>
          <p className="text-gray-600 mb-8">Kamu telah menyelesaikan semua level dengan gemilang!</p>
          <Button onClick={startGame} size="lg" className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700">
            Main Lagi
          </Button>
        </Card>
      </div>
    );
  }

  const challenge = challenges[currentLevel];
  if (!challenge) return null;
  
  const currentWord = selectedLetters.map(idx => challenge.letters[idx]).join('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Level {currentLevel + 1} / {challenges.length}</h2>
            <p className="text-gray-600">Temukan minimal {challenge.minWords} kata valid</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-white px-4 py-2 rounded-lg shadow">
              <Star className="inline w-5 h-5 text-yellow-500 mr-1" />
              <span className="font-bold text-gray-800">{score}</span>
            </div>
          </div>
        </div>

        <Card className="p-8 mb-6">
          <div className="mb-6">
            <h3 className="text-center text-gray-600 mb-4">Kata yang Disusun:</h3>
            <div className="min-h-[80px] bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg flex items-center justify-center text-3xl font-bold text-gray-800 mb-4">
              {currentWord || '...'}
            </div>
            <div className="flex gap-3 justify-center">
              <Button onClick={clearSelection} variant="outline">
                <RotateCcw className="mr-2 w-4 h-4" /> Bersihkan
              </Button>
              <Button 
                onClick={submitWord} 
                disabled={selectedLetters.length < 3 || isChecking}
                className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
              >
                <Zap className="mr-2 w-4 h-4" /> {isChecking ? 'Memeriksa...' : 'Submit'}
              </Button>
            </div>
            {message && (
              <div className={`mt-4 p-3 rounded-lg text-center font-semibold ${
                message.includes('✅') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {message}
              </div>
            )}
          </div>

          <div className="mb-6">
            <h3 className="text-center text-gray-600 mb-4">Huruf Tersedia:</h3>
            <div className="flex flex-wrap justify-center gap-3">
              {challenge.letters.map((letter, idx) => (
                <button
                  key={idx}
                  onClick={() => selectLetter(idx)}
                  disabled={selectedLetters.includes(idx)}
                  className={`w-14 h-14 rounded-lg text-xl font-bold shadow-lg transition-all ${
                    selectedLetters.includes(idx)
                      ? 'bg-gray-300 text-gray-500 scale-90'
                      : 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white hover:scale-110 cursor-pointer'
                  }`}
                >
                  {letter}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-center text-gray-600 mb-3">Kata Ditemukan: ({foundWords.length}/{challenge.minWords})</h3>
            <div className="flex flex-wrap justify-center gap-2">
              {foundWords.map((word, idx) => (
                <div key={idx} className="bg-green-100 text-green-800 px-4 py-2 rounded-lg font-semibold">
                  {word}
                </div>
              ))}
              {foundWords.length === 0 && (
                <p className="text-gray-400 italic">Belum ada kata...</p>
              )}
            </div>
          </div>
        </Card>

        <div className="text-center">
          <p className="text-sm text-gray-500">
            💡 Tip: Coba kata-kata panjang untuk poin lebih besar!
          </p>
        </div>
      </div>
    </div>
  );
}