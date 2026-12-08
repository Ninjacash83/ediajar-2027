import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PageHeader from '@/components/ui/PageHeader';
import { Play, RotateCcw, Trophy } from 'lucide-react';
import { toast } from 'sonner';

export default function DuckRace() {
  const [selectedClass, setSelectedClass] = useState('');
  const [racing, setRacing] = useState(false);
  const [ducks, setDucks] = useState([]);
  const [winner, setWinner] = useState(null);
  const [history, setHistory] = useState([]);

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students', selectedClass],
    queryFn: () => selectedClass ? base44.entities.Student.filter({ kelas_id: selectedClass }) : [],
    enabled: !!selectedClass,
  });

  const startRace = () => {
    if (students.length === 0) {
      toast.error('Tidak ada siswa dalam kelas yang dipilih');
      return;
    }

    const initialDucks = students.map(student => ({
      id: student.id,
      name: student.nama,
      position: 0,
      speed: 0
    }));

    setDucks(initialDucks);
    setRacing(true);
    setWinner(null);
  };

  useEffect(() => {
    if (!racing) return;

    const interval = setInterval(() => {
      setDucks(prevDucks => {
        const updatedDucks = prevDucks.map(duck => ({
          ...duck,
          position: duck.position + (Math.random() * 0.6 + 0.2),
          speed: Math.random() * 0.6 + 0.2
        }));

        const finishedDuck = updatedDucks.find(duck => duck.position >= 100);
        if (finishedDuck) {
          setRacing(false);
          const winningStudent = students.find(s => s.id === finishedDuck.id);
          setWinner(winningStudent);
          setHistory(prev => [{ student: winningStudent, time: new Date() }, ...prev.slice(0, 9)]);
          toast.success(`${winningStudent.nama} menang!`);
        }

        return updatedDucks;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [racing, students]);

  const resetRace = () => {
    setDucks([]);
    setWinner(null);
    setRacing(false);
  };

  const duckColors = [
    '#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE',
    '#E74C3C', '#2ECC71', '#3498DB', '#9B59B6', '#F39C12', '#1ABC9C', '#E67E22', '#16A085',
    '#8E44AD', '#D35400', '#27AE60', '#2980B9', '#C0392B', '#F1C40F', '#7F8C8D', '#6C5CE7',
    '#A29BFE', '#FD79A8', '#00B894', '#FDCB6E', '#E17055', '#74B9FF', '#55EFC4', '#636E72'
  ];

  return (
    <div>
      <PageHeader
        title="🦆 Duck Race"
        description="Lomba balap bebek untuk memilih siswa"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Arena Balap</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4 mb-6">
                <Select value={selectedClass} onValueChange={setSelectedClass}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Pilih kelas..." />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((kelas) => (
                      <SelectItem key={kelas.id} value={kelas.id}>
                        {kelas.nama_kelas}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  onClick={startRace}
                  disabled={!selectedClass || students.length === 0 || racing}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Mulai Balapan
                </Button>
                <Button onClick={resetRace} variant="outline">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </Button>
              </div>

              <div className="bg-gradient-to-r from-blue-400 to-cyan-300 rounded-lg p-6 relative overflow-hidden">
                <div className="absolute top-2 right-4 text-6xl opacity-20">🏁</div>
                
                <div className="space-y-3">
                  {ducks.length === 0 ? (
                    <div className="text-center py-12 text-white">
                      <p className="text-xl">Pilih kelas dan klik "Mulai Balapan"</p>
                    </div>
                  ) : (
                    ducks.map((duck, index) => (
                      <div key={duck.id} className="relative">
                        <div className="bg-white rounded-lg p-2 shadow">
                          <div className="flex items-center gap-2 mb-1">
                            <div 
                              className="w-6 h-6 rounded-full flex items-center justify-center text-white font-bold text-xs"
                              style={{ backgroundColor: duckColors[index] }}
                            >
                              {index + 1}
                            </div>
                            <span className="text-sm font-medium">{duck.name}</span>
                          </div>
                          <div className="relative h-8 bg-gray-100 rounded overflow-hidden">
                            <div 
                              className="absolute inset-y-0 left-0 transition-all duration-50"
                              style={{ 
                                width: `${Math.min(duck.position, 100)}%`,
                                backgroundColor: duckColors[index]
                              }}
                            />
                            <div 
                              className="absolute inset-y-0 text-2xl transition-all duration-50"
                              style={{ left: `${Math.min(duck.position, 95)}%` }}
                            >
                              🦆
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {winner && (
                <div className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-lg p-6 text-center">
                  <Trophy className="w-12 h-12 mx-auto mb-2 text-white" />
                  <h3 className="text-2xl font-bold text-white mb-1">Pemenang! 🎉</h3>
                  <p className="text-3xl font-bold text-white">{winner.nama}</p>
                  <p className="text-white mt-2">NIS: {winner.nis}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Riwayat Pemenang</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {history.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-8">Belum ada riwayat</p>
                ) : (
                  history.map((item, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-3 border">
                      <p className="font-medium">{item.student.nama}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(item.time).toLocaleTimeString('id-ID')}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}