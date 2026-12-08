import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import PageHeader from '@/components/ui/PageHeader';
import { Plus, Trash2, RotateCcw, ChevronLeft, ChevronRight, Shuffle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Flashcard() {
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isStudyMode, setIsStudyMode] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');

  const addCard = () => {
    if (newFront.trim() && newBack.trim()) {
      setCards([...cards, { front: newFront, back: newBack }]);
      setNewFront('');
      setNewBack('');
    }
  };

  const deleteCard = (index) => {
    setCards(cards.filter((_, i) => i !== index));
    if (currentIndex >= cards.length - 1) {
      setCurrentIndex(Math.max(0, cards.length - 2));
    }
  };

  const shuffleCards = () => {
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const nextCard = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const prevCard = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  return (
    <div className="container mx-auto max-w-6xl">
      <PageHeader
        title="Flashcard Interaktif"
        description="Buat dan pelajari flashcard untuk membantu menghafal materi pembelajaran"
      />

      {!isStudyMode ? (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Form Tambah Flashcard */}
          <Card>
            <CardHeader>
              <CardTitle>Buat Flashcard Baru</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Depan (Pertanyaan/Istilah)</label>
                <Textarea
                  value={newFront}
                  onChange={(e) => setNewFront(e.target.value)}
                  placeholder="Contoh: Apa ibukota Indonesia?"
                  className="h-24"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Belakang (Jawaban/Definisi)</label>
                <Textarea
                  value={newBack}
                  onChange={(e) => setNewBack(e.target.value)}
                  placeholder="Contoh: Jakarta"
                  className="h-24"
                />
              </div>
              <Button onClick={addCard} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Flashcard
              </Button>
            </CardContent>
          </Card>

          {/* Daftar Flashcard */}
          <Card>
            <CardHeader>
              <CardTitle>Daftar Flashcard ({cards.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {cards.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Belum ada flashcard. Tambahkan flashcard baru!</p>
              ) : (
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                  {cards.map((card, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 border rounded-lg bg-gray-50">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{card.front}</p>
                        <p className="text-xs text-gray-600 mt-1">{card.back}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => deleteCard(index)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
              {cards.length > 0 && (
                <Button
                  className="w-full mt-4 bg-green-600 hover:bg-green-700"
                  onClick={() => {
                    setIsStudyMode(true);
                    setCurrentIndex(0);
                    setIsFlipped(false);
                  }}
                >
                  Mulai Belajar
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="max-w-3xl mx-auto">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Mode Belajar</CardTitle>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={shuffleCards}>
                  <Shuffle className="w-4 h-4 mr-2" />
                  Acak
                </Button>
                <Button size="sm" variant="outline" onClick={() => setIsStudyMode(false)}>
                  Kembali
                </Button>
              </div>
            </div>
            <p className="text-sm text-gray-600">
              Kartu {currentIndex + 1} dari {cards.length}
            </p>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-6">
              {/* Flashcard */}
              <div
                className="relative w-full h-80 cursor-pointer perspective-1000"
                onClick={() => setIsFlipped(!isFlipped)}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={isFlipped ? 'back' : 'front'}
                    initial={{ rotateY: 90, opacity: 0 }}
                    animate={{ rotateY: 0, opacity: 1 }}
                    exit={{ rotateY: -90, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 flex items-center justify-center p-8 rounded-2xl shadow-2xl text-center"
                    style={{
                      backgroundColor: isFlipped ? '#10b981' : '#3b82f6',
                      color: 'white',
                    }}
                  >
                    <div>
                      <p className="text-sm font-medium mb-4 opacity-80">
                        {isFlipped ? 'JAWABAN' : 'PERTANYAAN'}
                      </p>
                      <p className="text-2xl font-bold">
                        {isFlipped ? cards[currentIndex].back : cards[currentIndex].front}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <p className="text-sm text-gray-500">Klik kartu untuk membalik</p>

              {/* Navigasi */}
              <div className="flex items-center gap-4 w-full justify-center">
                <Button
                  size="lg"
                  variant="outline"
                  onClick={prevCard}
                  disabled={cards.length <= 1}
                >
                  <ChevronLeft className="w-5 h-5" />
                  Sebelumnya
                </Button>
                <Button
                  size="lg"
                  onClick={nextCard}
                  disabled={cards.length <= 1}
                >
                  Selanjutnya
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}