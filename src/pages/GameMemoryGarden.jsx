import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import PageHeader from '@/components/ui/PageHeader';
import { Brain, Trophy, Star, RotateCcw, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

const cardSets = [
  {
    name: 'Hewan & Nama',
    cards: [
      { id: 1, front: '🐘', back: 'Gajah' },
      { id: 2, front: '🦁', back: 'Singa' },
      { id: 3, front: '🦒', back: 'Jerapah' },
      { id: 4, front: '🐧', back: 'Penguin' },
      { id: 5, front: '🦘', back: 'Kanguru' },
      { id: 6, front: '🦓', back: 'Zebra' },
      { id: 7, front: '🐯', back: 'Harimau' },
      { id: 8, front: '🐻', back: 'Beruang' },
      { id: 9, front: '🐼', back: 'Panda' },
      { id: 10, front: '🦊', back: 'Rubah' },
      { id: 11, front: '🐨', back: 'Koala' },
      { id: 12, front: '🦁', back: 'Singa' },
      { id: 13, front: '🐮', back: 'Sapi' },
      { id: 14, front: '🐷', back: 'Babi' },
      { id: 15, front: '🐗', back: 'Babi Hutan' },
      { id: 16, front: '🐴', back: 'Kuda' },
      { id: 17, front: '🦄', back: 'Unicorn' },
      { id: 18, front: '🐵', back: 'Monyet' },
      { id: 19, front: '🦍', back: 'Gorila' },
      { id: 20, front: '🐶', back: 'Anjing' },
      { id: 21, front: '🐺', back: 'Serigala' },
      { id: 22, front: '🐱', back: 'Kucing' },
      { id: 23, front: '🦝', back: 'Rakun' },
      { id: 24, front: '🐭', back: 'Tikus' },
      { id: 25, front: '🐹', back: 'Hamster' },
      { id: 26, front: '🐰', back: 'Kelinci' },
      { id: 27, front: '🦇', back: 'Kelelawar' },
      { id: 28, front: '🐻‍❄️', back: 'Beruang Kutub' },
      { id: 29, front: '🐔', back: 'Ayam' },
      { id: 30, front: '🦃', back: 'Kalkun' },
      { id: 31, front: '🦅', back: 'Elang' },
      { id: 32, front: '🦉', back: 'Burung Hantu' },
      { id: 33, front: '🦆', back: 'Bebek' },
      { id: 34, front: '🦢', back: 'Angsa' },
      { id: 35, front: '🦜', back: 'Beo' },
      { id: 36, front: '🐊', back: 'Buaya' },
      { id: 37, front: '🐢', back: 'Kura-kura' },
      { id: 38, front: '🦎', back: 'Kadal' },
      { id: 39, front: '🐍', back: 'Ular' },
      { id: 40, front: '🐉', back: 'Naga' },
      { id: 41, front: '🐳', back: 'Paus' },
      { id: 42, front: '🐋', back: 'Paus Biru' },
      { id: 43, front: '🐬', back: 'Lumba-lumba' },
      { id: 44, front: '🦈', back: 'Hiu' },
      { id: 45, front: '🐙', back: 'Gurita' },
      { id: 46, front: '🦑', back: 'Cumi-cumi' },
      { id: 47, front: '🦀', back: 'Kepiting' },
      { id: 48, front: '🦞', back: 'Lobster' },
      { id: 49, front: '🐡', back: 'Ikan Buntal' },
      { id: 50, front: '🐠', back: 'Ikan Tropis' },
    ]
  },
  {
    name: 'Bendera & Negara',
    cards: [
      { id: 1, front: '🇮🇩', back: 'Indonesia' },
      { id: 2, front: '🇯🇵', back: 'Jepang' },
      { id: 3, front: '🇺🇸', back: 'Amerika' },
      { id: 4, front: '🇬🇧', back: 'Inggris' },
      { id: 5, front: '🇫🇷', back: 'Prancis' },
      { id: 6, front: '🇦🇺', back: 'Australia' },
      { id: 7, front: '🇩🇪', back: 'Jerman' },
      { id: 8, front: '🇮🇹', back: 'Italia' },
      { id: 9, front: '🇪🇸', back: 'Spanyol' },
      { id: 10, front: '🇨🇦', back: 'Kanada' },
      { id: 11, front: '🇧🇷', back: 'Brazil' },
      { id: 12, front: '🇦🇷', back: 'Argentina' },
      { id: 13, front: '🇲🇽', back: 'Meksiko' },
      { id: 14, front: '🇨🇳', back: 'China' },
      { id: 15, front: '🇰🇷', back: 'Korea Selatan' },
      { id: 16, front: '🇮🇳', back: 'India' },
      { id: 17, front: '🇹🇭', back: 'Thailand' },
      { id: 18, front: '🇻🇳', back: 'Vietnam' },
      { id: 19, front: '🇵🇭', back: 'Filipina' },
      { id: 20, front: '🇲🇾', back: 'Malaysia' },
      { id: 21, front: '🇸🇬', back: 'Singapura' },
      { id: 22, front: '🇳🇱', back: 'Belanda' },
      { id: 23, front: '🇧🇪', back: 'Belgia' },
      { id: 24, front: '🇨🇭', back: 'Swiss' },
      { id: 25, front: '🇸🇪', back: 'Swedia' },
      { id: 26, front: '🇳🇴', back: 'Norwegia' },
      { id: 27, front: '🇩🇰', back: 'Denmark' },
      { id: 28, front: '🇫🇮', back: 'Finlandia' },
      { id: 29, front: '🇵🇱', back: 'Polandia' },
      { id: 30, front: '🇷🇺', back: 'Rusia' },
      { id: 31, front: '🇹🇷', back: 'Turki' },
      { id: 32, front: '🇸🇦', back: 'Arab Saudi' },
      { id: 33, front: '🇦🇪', back: 'Uni Emirat Arab' },
      { id: 34, front: '🇪🇬', back: 'Mesir' },
      { id: 35, front: '🇿🇦', back: 'Afrika Selatan' },
      { id: 36, front: '🇳🇬', back: 'Nigeria' },
      { id: 37, front: '🇰🇪', back: 'Kenya' },
      { id: 38, front: '🇳🇿', back: 'Selandia Baru' },
      { id: 39, front: '🇵🇹', back: 'Portugal' },
      { id: 40, front: '🇬🇷', back: 'Yunani' },
      { id: 41, front: '🇦🇹', back: 'Austria' },
      { id: 42, front: '🇨🇿', back: 'Ceko' },
      { id: 43, front: '🇭🇺', back: 'Hungaria' },
      { id: 44, front: '🇷🇴', back: 'Rumania' },
      { id: 45, front: '🇺🇦', back: 'Ukraina' },
      { id: 46, front: '🇮🇱', back: 'Israel' },
      { id: 47, front: '🇮🇷', back: 'Iran' },
      { id: 48, front: '🇵🇰', back: 'Pakistan' },
      { id: 49, front: '🇧🇩', back: 'Bangladesh' },
      { id: 50, front: '🇲🇲', back: 'Myanmar' },
    ]
  },
  {
    name: 'Buah & Nama',
    cards: [
      { id: 1, front: '🍎', back: 'Apel' },
      { id: 2, front: '🍌', back: 'Pisang' },
      { id: 3, front: '🍊', back: 'Jeruk' },
      { id: 4, front: '🍇', back: 'Anggur' },
      { id: 5, front: '🍓', back: 'Stroberi' },
      { id: 6, front: '🥭', back: 'Mangga' },
      { id: 7, front: '🍉', back: 'Semangka' },
      { id: 8, front: '🍑', back: 'Persik' },
      { id: 9, front: '🍒', back: 'Ceri' },
      { id: 10, front: '🍈', back: 'Melon' },
      { id: 11, front: '🍋', back: 'Lemon' },
      { id: 12, front: '🍍', back: 'Nanas' },
      { id: 13, front: '🥥', back: 'Kelapa' },
      { id: 14, front: '🥝', back: 'Kiwi' },
      { id: 15, front: '🍐', back: 'Pir' },
      { id: 16, front: '🍏', back: 'Apel Hijau' },
      { id: 17, front: '🫐', back: 'Blueberry' },
      { id: 18, front: '🍅', back: 'Tomat' },
      { id: 19, front: '🥑', back: 'Alpukat' },
      { id: 20, front: '🌽', back: 'Jagung' },
      { id: 21, front: '🥕', back: 'Wortel' },
      { id: 22, front: '🥒', back: 'Timun' },
      { id: 23, front: '🥦', back: 'Brokoli' },
      { id: 24, front: '🌶️', back: 'Cabai' },
      { id: 25, front: '🫑', back: 'Paprika' },
      { id: 26, front: '🥬', back: 'Sawi' },
      { id: 27, front: '🥔', back: 'Kentang' },
      { id: 28, front: '🍠', back: 'Ubi' },
      { id: 29, front: '🧅', back: 'Bawang' },
      { id: 30, front: '🧄', back: 'Bawang Putih' },
      { id: 31, front: '🍆', back: 'Terong' },
      { id: 32, front: '🥜', back: 'Kacang' },
      { id: 33, front: '🌰', back: 'Kastanye' },
      { id: 34, front: '🍄', back: 'Jamur' },
      { id: 35, front: '🫘', back: 'Kacang Polong' },
      { id: 36, front: '🍞', back: 'Roti' },
      { id: 37, front: '🥖', back: 'Baguette' },
      { id: 38, front: '🥐', back: 'Croissant' },
      { id: 39, front: '🥯', back: 'Bagel' },
      { id: 40, front: '🧇', back: 'Wafel' },
      { id: 41, front: '🥞', back: 'Pancake' },
      { id: 42, front: '🧀', back: 'Keju' },
      { id: 43, front: '🥚', back: 'Telur' },
      { id: 44, front: '🍳', back: 'Telur Goreng' },
      { id: 45, front: '🥓', back: 'Bacon' },
      { id: 46, front: '🥩', back: 'Daging' },
      { id: 47, front: '🍗', back: 'Ayam' },
      { id: 48, front: '🍖', back: 'Daging Panggang' },
      { id: 49, front: '🌭', back: 'Hot Dog' },
      { id: 50, front: '🍔', back: 'Burger' },
    ]
  },
];

export default function GameMemoryGarden() {
  const [gameState, setGameState] = useState('menu'); // menu, playing, won
  const [selectedSet, setSelectedSet] = useState(null);
  const [cards, setCards] = useState([]);
  const [flippedCards, setFlippedCards] = useState([]);
  const [matchedPairs, setMatchedPairs] = useState([]);
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);

  const startGame = (setIndex) => {
    const selected = cardSets[setIndex];
    setSelectedSet(selected);
    
    // Randomly select 8 cards from the set
    const shuffledCards = [...selected.cards].sort(() => Math.random() - 0.5).slice(0, 8);
    
    // Create pairs of cards (front and back)
    const gamePairs = [];
    shuffledCards.forEach((card) => {
      gamePairs.push({ ...card, type: 'front', pairId: card.id });
      gamePairs.push({ ...card, type: 'back', pairId: card.id });
    });
    
    // Shuffle cards
    const shuffled = gamePairs.sort(() => Math.random() - 0.5);
    setCards(shuffled.map((card, idx) => ({ ...card, uniqueId: idx })));
    
    setFlippedCards([]);
    setMatchedPairs([]);
    setMoves(0);
    setScore(0);
    setGameState('playing');
  };

  const flipCard = (uniqueId) => {
    if (flippedCards.length === 2) return;
    if (flippedCards.includes(uniqueId)) return;
    if (matchedPairs.some(pair => pair.includes(uniqueId))) return;

    const newFlipped = [...flippedCards, uniqueId];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(moves + 1);
      const card1 = cards.find(c => c.uniqueId === newFlipped[0]);
      const card2 = cards.find(c => c.uniqueId === newFlipped[1]);

      if (card1.pairId === card2.pairId && card1.type !== card2.type) {
        // Match found
        setTimeout(() => {
          setMatchedPairs([...matchedPairs, newFlipped]);
          setFlippedCards([]);
          setScore(score + 10);
          
          if (matchedPairs.length + 1 === cards.length / 2) {
            setTimeout(() => {
              setGameState('won');
              confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
              });
            }, 500);
          }
        }, 800);
      } else {
        // No match
        setTimeout(() => {
          setFlippedCards([]);
        }, 1000);
      }
    }
  };

  const backToMenu = () => {
    setGameState('menu');
    setSelectedSet(null);
  };

  if (gameState === 'menu') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 p-8">
        <PageHeader title="🌸 Taman Memori Edukasi" description="Cocokkan kartu untuk melatih memori dan pengetahuan!" />
        
        <Card className="max-w-4xl mx-auto p-8">
          <div className="text-center mb-8">
            <Brain className="w-24 h-24 mx-auto text-purple-600 mb-4" />
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Pilih Tema Kartu</h2>
            <p className="text-gray-600">Cocokkan kartu yang berpasangan untuk mencetak poin!</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {cardSets.map((set, idx) => (
              <Card
                key={idx}
                className="p-6 cursor-pointer hover:shadow-xl transition-all hover:scale-105 bg-gradient-to-br from-blue-50 to-purple-50"
                onClick={() => startGame(idx)}
              >
                <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">{set.name}</h3>
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {set.cards.slice(0, 6).map((card) => (
                    <div key={card.id} className="text-3xl text-center">
                      {card.front}
                    </div>
                  ))}
                </div>
                <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                  <Sparkles className="mr-2 w-4 h-4" /> Mulai
                </Button>
              </Card>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  if (gameState === 'won') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50 p-8">
        <Card className="max-w-2xl mx-auto p-8 text-center">
          <Trophy className="w-32 h-32 mx-auto text-yellow-500 mb-4" />
          <h2 className="text-4xl font-bold text-gray-800 mb-4">🎉 Sempurna!</h2>
          <div className="space-y-2 mb-6">
            <p className="text-2xl text-gray-700">Skor: <span className="font-bold text-blue-600">{score}</span></p>
            <p className="text-xl text-gray-600">Gerakan: <span className="font-semibold">{moves}</span></p>
          </div>
          <p className="text-gray-600 mb-8">Kamu berhasil mencocokkan semua kartu!</p>
          <div className="flex gap-4 justify-center">
            <Button onClick={backToMenu} variant="outline" size="lg">
              Pilih Tema Lain
            </Button>
            <Button onClick={() => startGame(cardSets.indexOf(selectedSet))} size="lg" className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700">
              Main Lagi
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{selectedSet.name}</h2>
            <p className="text-gray-600">Gerakan: {moves}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-white px-4 py-2 rounded-lg shadow">
              <Star className="inline w-5 h-5 text-yellow-500 mr-1" />
              <span className="font-bold text-gray-800">{score}</span>
            </div>
            <Button onClick={backToMenu} variant="outline">
              <RotateCcw className="w-4 h-4 mr-2" /> Menu
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
          {cards.map((card) => {
            const isFlipped = flippedCards.includes(card.uniqueId) || matchedPairs.some(pair => pair.includes(card.uniqueId));
            const isMatched = matchedPairs.some(pair => pair.includes(card.uniqueId));

            return (
              <div
                key={card.uniqueId}
                onClick={() => !isFlipped && flipCard(card.uniqueId)}
                className={`relative h-32 cursor-pointer transition-all duration-500 transform ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
                style={{ perspective: '1000px' }}
              >
                <div
                  className={`absolute inset-0 w-full h-full transition-all duration-500 transform ${
                    isFlipped ? 'rotate-y-180' : ''
                  }`}
                  style={{
                    transformStyle: 'preserve-3d',
                    transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  }}
                >
                  {/* Card Back */}
                  <div
                    className={`absolute inset-0 w-full h-full rounded-xl flex items-center justify-center text-4xl font-bold shadow-lg ${
                      isMatched 
                        ? 'bg-gradient-to-br from-green-400 to-green-600' 
                        : 'bg-gradient-to-br from-purple-400 to-blue-600'
                    }`}
                    style={{
                      backfaceVisibility: 'hidden',
                    }}
                  >
                    {!isFlipped && '🌸'}
                  </div>

                  {/* Card Front */}
                  <div
                    className="absolute inset-0 w-full h-full bg-white rounded-xl flex items-center justify-center text-3xl font-semibold shadow-lg"
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                  >
                    {card.type === 'front' ? card.front : card.back}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Pasangan tersisa: <span className="font-bold">{(cards.length / 2) - matchedPairs.length}</span>
          </p>
        </div>
      </div>
    </div>
  );
}