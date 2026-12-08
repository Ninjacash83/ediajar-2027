import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import PageHeader from '@/components/ui/PageHeader';
import { Plus, Trash2, Grid3x3, Search, Download } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function WordPuzzle() {
  const [words, setWords] = useState([]);
  const [newWord, setNewWord] = useState('');
  const [newClue, setNewClue] = useState('');
  const [puzzleType, setPuzzleType] = useState('crossword');
  const [grid, setGrid] = useState([]);
  const [searchGrid, setSearchGrid] = useState([]);

  const addWord = () => {
    if (newWord.trim()) {
      setWords([...words, { word: newWord.toUpperCase(), clue: newClue || newWord }]);
      setNewWord('');
      setNewClue('');
    }
  };

  const deleteWord = (index) => {
    setWords(words.filter((_, i) => i !== index));
  };

  const generateCrossword = () => {
    if (words.length === 0) return;

    const size = 15;
    const newGrid = Array(size).fill(null).map(() => Array(size).fill(''));
    
    // Simple crossword placement (horizontal and vertical alternating)
    let row = 2;
    let col = 2;

    words.forEach((item, index) => {
      const isHorizontal = index % 2 === 0;
      const word = item.word;

      if (isHorizontal) {
        if (col + word.length < size) {
          for (let i = 0; i < word.length; i++) {
            newGrid[row][col + i] = word[i];
          }
          col += word.length + 2;
        }
      } else {
        if (row + word.length < size) {
          for (let i = 0; i < word.length; i++) {
            newGrid[row + i][col - 1] = word[i];
          }
          row += word.length + 2;
        }
      }
    });

    setGrid(newGrid);
  };

  const generateWordSearch = () => {
    if (words.length === 0) return;

    const size = 15;
    const newGrid = Array(size).fill(null).map(() => Array(size).fill(''));

    // Place words randomly
    words.forEach((item) => {
      const word = item.word;
      let placed = false;
      let attempts = 0;

      while (!placed && attempts < 50) {
        const direction = Math.floor(Math.random() * 4); // 0: horizontal, 1: vertical, 2: diagonal-down, 3: diagonal-up
        const startRow = Math.floor(Math.random() * size);
        const startCol = Math.floor(Math.random() * size);

        if (canPlaceWord(newGrid, word, startRow, startCol, direction, size)) {
          placeWord(newGrid, word, startRow, startCol, direction);
          placed = true;
        }
        attempts++;
      }
    });

    // Fill empty cells with random letters
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        if (newGrid[i][j] === '') {
          newGrid[i][j] = String.fromCharCode(65 + Math.floor(Math.random() * 26));
        }
      }
    }

    setSearchGrid(newGrid);
  };

  const canPlaceWord = (grid, word, row, col, direction, size) => {
    const len = word.length;

    if (direction === 0) { // horizontal
      if (col + len > size) return false;
      for (let i = 0; i < len; i++) {
        if (grid[row][col + i] !== '' && grid[row][col + i] !== word[i]) return false;
      }
    } else if (direction === 1) { // vertical
      if (row + len > size) return false;
      for (let i = 0; i < len; i++) {
        if (grid[row + i][col] !== '' && grid[row + i][col] !== word[i]) return false;
      }
    } else if (direction === 2) { // diagonal-down
      if (row + len > size || col + len > size) return false;
      for (let i = 0; i < len; i++) {
        if (grid[row + i][col + i] !== '' && grid[row + i][col + i] !== word[i]) return false;
      }
    } else if (direction === 3) { // diagonal-up
      if (row - len < -1 || col + len > size) return false;
      for (let i = 0; i < len; i++) {
        if (grid[row - i][col + i] !== '' && grid[row - i][col + i] !== word[i]) return false;
      }
    }

    return true;
  };

  const placeWord = (grid, word, row, col, direction) => {
    const len = word.length;

    if (direction === 0) { // horizontal
      for (let i = 0; i < len; i++) {
        grid[row][col + i] = word[i];
      }
    } else if (direction === 1) { // vertical
      for (let i = 0; i < len; i++) {
        grid[row + i][col] = word[i];
      }
    } else if (direction === 2) { // diagonal-down
      for (let i = 0; i < len; i++) {
        grid[row + i][col + i] = word[i];
      }
    } else if (direction === 3) { // diagonal-up
      for (let i = 0; i < len; i++) {
        grid[row - i][col + i] = word[i];
      }
    }
  };

  const printPuzzle = () => {
    window.print();
  };

  return (
    <div className="container mx-auto max-w-6xl">
      <PageHeader
        title="Generator Teka-Teki Kata"
        description="Buat teka-teki silang dan pencarian kata untuk pembelajaran yang menyenangkan"
      />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Input Words */}
        <Card>
          <CardHeader>
            <CardTitle>Daftar Kata</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Input
                value={newWord}
                onChange={(e) => setNewWord(e.target.value)}
                placeholder="Masukkan kata..."
                className="mb-2"
              />
              <Input
                value={newClue}
                onChange={(e) => setNewClue(e.target.value)}
                placeholder="Petunjuk (opsional)"
              />
            </div>
            <Button onClick={addWord} className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Tambah Kata
            </Button>

            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {words.map((item, index) => (
                <div key={index} className="flex items-center gap-2 p-2 border rounded bg-gray-50">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{item.word}</p>
                    {item.clue && <p className="text-xs text-gray-600">{item.clue}</p>}
                  </div>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => deleteWord(index)}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </div>

            {words.length > 0 && (
              <div className="space-y-2 pt-4 border-t">
                <Button
                  onClick={generateCrossword}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  <Grid3x3 className="w-4 h-4 mr-2" />
                  Buat Teka-Teki Silang
                </Button>
                <Button
                  onClick={generateWordSearch}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <Search className="w-4 h-4 mr-2" />
                  Buat Pencarian Kata
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Puzzle Display */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Teka-Teki</CardTitle>
              {(grid.length > 0 || searchGrid.length > 0) && (
                <Button size="sm" onClick={printPuzzle}>
                  <Download className="w-4 h-4 mr-2" />
                  Cetak
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {grid.length === 0 && searchGrid.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <Grid3x3 className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>Tambahkan kata dan klik tombol untuk membuat teka-teki</p>
              </div>
            ) : (
              <Tabs defaultValue="crossword">
                <TabsList className="mb-4">
                  <TabsTrigger value="crossword">Teka-Teki Silang</TabsTrigger>
                  <TabsTrigger value="wordsearch">Pencarian Kata</TabsTrigger>
                </TabsList>

                <TabsContent value="crossword">
                  {grid.length > 0 && (
                    <div>
                      <div className="overflow-auto">
                        <div className="inline-grid gap-px bg-gray-300 p-px rounded">
                          {grid.map((row, i) => (
                            <div key={i} className="flex">
                              {row.map((cell, j) => (
                                <div
                                  key={j}
                                  className={`w-8 h-8 flex items-center justify-center text-sm font-bold ${
                                    cell ? 'bg-white' : 'bg-gray-800'
                                  }`}
                                >
                                  {cell}
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="mt-6">
                        <h4 className="font-bold mb-3">Mendatar & Menurun:</h4>
                        <ul className="space-y-1">
                          {words.map((item, idx) => (
                            <li key={idx} className="text-sm">
                              {idx + 1}. {item.clue}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="wordsearch">
                  {searchGrid.length > 0 && (
                    <div>
                      <div className="overflow-auto">
                        <div className="inline-grid gap-px bg-gray-300 p-px rounded">
                          {searchGrid.map((row, i) => (
                            <div key={i} className="flex">
                              {row.map((cell, j) => (
                                <div
                                  key={j}
                                  className="w-8 h-8 flex items-center justify-center text-sm font-bold bg-white"
                                >
                                  {cell}
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="mt-6">
                        <h4 className="font-bold mb-3">Cari kata-kata berikut:</h4>
                        <div className="grid grid-cols-2 gap-2">
                          {words.map((item, idx) => (
                            <div key={idx} className="text-sm font-medium">
                              • {item.word}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}