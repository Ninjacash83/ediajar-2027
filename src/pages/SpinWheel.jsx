import React, { useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PageHeader from '@/components/ui/PageHeader';
import { RotateCw, Trophy, Settings } from 'lucide-react';
import { toast } from 'sonner';

export default function SpinWheel() {
  const [selectedClass, setSelectedClass] = useState('');
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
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

  const spinWheel = () => {
    if (students.length === 0) {
      toast.error('Tidak ada siswa dalam kelas yang dipilih');
      return;
    }

    setSpinning(true);
    setWinner(null);

    const randomIndex = Math.floor(Math.random() * students.length);
    const selectedStudent = students[randomIndex];
    
    const degreesPerStudent = 360 / students.length;
    const extraSpins = 5;
    
    // SVG dimulai dari atas (index 0 di posisi atas), jarum ada di atas
    // Kita perlu memutar roda agar segmen randomIndex berada di posisi atas (0 derajat)
    // Segmen index 0 awalnya di atas, kita putar CW
    const targetAngle = -(randomIndex * degreesPerStudent + degreesPerStudent / 2);
    const totalRotation = (360 * extraSpins) + targetAngle;
    
    setRotation(totalRotation);

    setTimeout(() => {
      setSpinning(false);
      setWinner(selectedStudent);
      setHistory(prev => [{ student: selectedStudent, time: new Date() }, ...prev.slice(0, 9)]);
      toast.success(`Terpilih: ${selectedStudent.nama}!`);
    }, 4000);
  };

  const resetWheel = () => {
    setRotation(0);
    setWinner(null);
  };

  return (
    <div>
      <PageHeader
        title="🎡 Spin Wheel"
        description="Pilih siswa secara acak dengan roda berputar"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Pengaturan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Pilih Kelas</label>
                <Select value={selectedClass} onValueChange={setSelectedClass}>
                  <SelectTrigger>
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
              </div>

              <div className="flex justify-center py-8">
                <div className="relative">
                  {/* Pointer at top */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 z-20">
                    <div className="w-0 h-0 border-l-[20px] border-r-[20px] border-t-[35px] border-l-transparent border-r-transparent border-t-red-600 drop-shadow-xl"></div>
                  </div>

                  <div className="w-[400px] h-[400px] relative">
                    {/* SVG Wheel */}
                    <svg 
                      className="absolute inset-0 transition-transform ease-out"
                      style={{ 
                        transform: `rotate(${rotation}deg)`,
                        transitionDuration: spinning ? '4s' : '0s'
                      }}
                      viewBox="0 0 400 400"
                    >
                      {students.map((student, index) => {
                        const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2', '#FF8C94', '#6C5CE7'];
                        const color = colors[index % colors.length];
                        const anglePerSlice = 360 / students.length;
                        const startAngle = index * anglePerSlice;
                        const endAngle = (index + 1) * anglePerSlice;
                        
                        // Convert to radians
                        const startRad = (startAngle - 90) * Math.PI / 180;
                        const endRad = (endAngle - 90) * Math.PI / 180;
                        
                        // Calculate path points
                        const radius = 200;
                        const x1 = 200 + radius * Math.cos(startRad);
                        const y1 = 200 + radius * Math.sin(startRad);
                        const x2 = 200 + radius * Math.cos(endRad);
                        const y2 = 200 + radius * Math.sin(endRad);
                        
                        const largeArcFlag = anglePerSlice > 180 ? 1 : 0;
                        
                        const pathData = `M 200 200 L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
                        
                        // Text position (middle of the slice, at 60% radius)
                        const midAngle = (startAngle + endAngle) / 2;
                        const textRad = (midAngle - 90) * Math.PI / 180;
                        const textRadius = 120;
                        const textX = 200 + textRadius * Math.cos(textRad);
                        const textY = 200 + textRadius * Math.sin(textRad);
                        
                        return (
                          <g key={student.id}>
                            <path d={pathData} fill={color} stroke="#fff" strokeWidth="3" />
                            <text
                              x={textX}
                              y={textY}
                              fill="white"
                              fontSize="13"
                              fontWeight="bold"
                              textAnchor="middle"
                              dominantBaseline="middle"
                              transform={`rotate(${midAngle + 90}, ${textX}, ${textY})`}
                              style={{ pointerEvents: 'none' }}
                            >
                              {student.nama.length > 12 ? student.nama.substring(0, 10) + '..' : student.nama}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                    
                    {/* Center Button */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-24 h-24 rounded-full bg-gray-900 shadow-2xl flex items-center justify-center border-4 border-white">
                        <span className="text-white font-bold text-lg">SPIN</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 justify-center">
                <Button
                  onClick={spinWheel}
                  disabled={!selectedClass || students.length === 0 || spinning}
                  size="lg"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  <RotateCw className="w-5 h-5 mr-2" />
                  {spinning ? 'Berputar...' : 'Putar Roda'}
                </Button>
                <Button onClick={resetWheel} variant="outline" size="lg">
                  Reset
                </Button>
              </div>

              {winner && (
                <div className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-lg p-6 text-center">
                  <Trophy className="w-12 h-12 mx-auto mb-2 text-white" />
                  <h3 className="text-2xl font-bold text-white mb-1">Pemenang!</h3>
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
              <CardTitle>Riwayat</CardTitle>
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