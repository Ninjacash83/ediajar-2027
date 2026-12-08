import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PageHeader from '@/components/ui/PageHeader';
import { Plus, Trash2, BarChart3, Users, X } from 'lucide-react';
import { toast } from 'sonner';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function PollingSystem() {
  const { studentWord, classWord } = useSchoolTerminology();
  const [selectedClass, setSelectedClass] = useState('');
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [activePoll, setActivePoll] = useState(null);
  const [votes, setVotes] = useState({});
  const [votedStudents, setVotedStudents] = useState([]);

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students', selectedClass],
    queryFn: () => selectedClass ? base44.entities.Student.filter({ kelas_id: selectedClass }) : [],
    enabled: !!selectedClass,
  });

  const addOption = () => {
    setOptions([...options, '']);
  };

  const removeOption = (index) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const updateOption = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const createPoll = () => {
    if (!question.trim()) {
      toast.error('Pertanyaan tidak boleh kosong');
      return;
    }

    if (!selectedClass) {
      toast.error('Pilih kelas terlebih dahulu');
      return;
    }

    if (students.length === 0) {
      toast.error('Tidak ada siswa dalam kelas yang dipilih');
      return;
    }

    const validOptions = options.filter(opt => opt.trim());
    if (validOptions.length < 2) {
      toast.error('Minimal harus ada 2 pilihan');
      return;
    }

    const initialVotes = {};
    validOptions.forEach(opt => {
      initialVotes[opt] = [];
    });

    setActivePoll({
      question,
      options: validOptions
    });
    setVotes(initialVotes);
    setVotedStudents([]);
    toast.success('Polling dibuat!');
  };

  const vote = (studentId, option) => {
    if (votedStudents.includes(studentId)) {
      toast.error(`${studentWord} ini sudah memberikan suara`);
      return;
    }

    setVotes(prev => ({
      ...prev,
      [option]: [...prev[option], studentId]
    }));
    setVotedStudents(prev => [...prev, studentId]);
    
    const student = students.find(s => s.id === studentId);
    toast.success(`${student?.nama} berhasil memilih!`);
  };

  const resetPoll = () => {
    setActivePoll(null);
    setVotes({});
    setVotedStudents([]);
    setQuestion('');
    setOptions(['', '']);
    setSelectedClass('');
  };

  const getPercentage = (option) => {
    const totalVotes = Object.values(votes).reduce((sum, arr) => sum + arr.length, 0);
    if (totalVotes === 0) return 0;
    return Math.round((votes[option].length / totalVotes) * 100);
  };

  const getTotalVotes = () => {
    return Object.values(votes).reduce((sum, arr) => sum + arr.length, 0);
  };

  const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500', 'bg-pink-500', 'bg-teal-500'];

  return (
    <div>
      <PageHeader
        title="📊 Polling System"
        description={`Sistem polling interaktif untuk ${classWord.toLowerCase()}`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {!activePoll ? (
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Buat Polling Baru</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Pilih {classWord}</label>
                  <Select value={selectedClass} onValueChange={setSelectedClass}>
                    <SelectTrigger>
                      <SelectValue placeholder={`Pilih ${classWord.toLowerCase()}...`} />
                    </SelectTrigger>
                    <SelectContent>
                      {classes.map((kelas) => (
                        <SelectItem key={kelas.id} value={kelas.id}>
                          {kelas.nama_kelas}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedClass && (
                    <p className="text-sm text-gray-600 mt-2">
                      {students.length} {studentWord.toLowerCase()} akan ikut polling
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Pertanyaan</label>
                  <Input
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Masukkan pertanyaan polling..."
                    className="text-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Pilihan Jawaban</label>
                  <div className="space-y-2">
                    {options.map((option, index) => (
                      <div key={index} className="flex gap-2">
                        <Input
                          value={option}
                          onChange={(e) => updateOption(index, e.target.value)}
                          placeholder={`Pilihan ${index + 1}`}
                        />
                        {options.length > 2 && (
                          <Button
                            onClick={() => removeOption(index)}
                            variant="destructive"
                            size="icon"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                  <Button
                    onClick={addOption}
                    variant="outline"
                    className="mt-2 w-full"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Tambah Pilihan
                  </Button>
                </div>

                <Button
                  onClick={createPoll}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  size="lg"
                >
                  <BarChart3 className="w-5 h-5 mr-2" />
                  Buat Polling
                </Button>
              </CardContent>
            </Card>
          </div>
        ) : (
          <>
            <div>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Polling Aktif
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="mb-6">
                    <h3 className="text-2xl font-bold mb-4">{activePoll.question}</h3>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Users className="w-4 h-4" />
                      <span>{votedStudents.length} / {students.length} {studentWord.toLowerCase()} sudah voting</span>
                    </div>
                  </div>

                  <div className="space-y-3 max-h-[500px] overflow-y-auto">
                    {students.map((student) => {
                      const hasVoted = votedStudents.includes(student.id);
                      return (
                        <div key={student.id} className={`border rounded-lg p-3 ${hasVoted ? 'bg-green-50 border-green-300' : 'bg-white'}`}>
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <p className="font-medium">{student.nama}</p>
                              <p className="text-xs text-gray-500">NIS: {student.nis}</p>
                            </div>
                            {hasVoted && (
                              <div className="text-green-600 text-sm font-semibold">✓ Sudah Vote</div>
                            )}
                          </div>
                          
                          {!hasVoted && (
                            <div className="grid grid-cols-2 gap-2 mt-3">
                              {activePoll.options.map((option, index) => (
                                <Button
                                  key={option}
                                  onClick={() => vote(student.id, option)}
                                  variant="outline"
                                  size="sm"
                                  className="text-xs"
                                >
                                  <div className={`w-5 h-5 rounded-full ${colors[index % colors.length]} text-white flex items-center justify-center font-bold mr-2 flex-shrink-0 text-xs`}>
                                    {String.fromCharCode(65 + index)}
                                  </div>
                                  {option}
                                </Button>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <Button
                    onClick={resetPoll}
                    variant="destructive"
                    className="w-full mt-6"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Hapus Polling
                  </Button>
                </CardContent>
              </Card>
            </div>

            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Hasil Real-Time</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {activePoll.options.map((option, index) => (
                      <div key={option}>
                        <div className="flex justify-between items-center mb-2">
                          <div className="flex items-center gap-2">
                            <div className={`w-6 h-6 rounded ${colors[index % colors.length]} text-white flex items-center justify-center text-xs font-bold`}>
                              {String.fromCharCode(65 + index)}
                            </div>
                            <span className="font-medium">{option}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold">{votes[option].length}</span>
                            <span className="text-sm text-gray-500">
                              ({getPercentage(option)}%)
                            </span>
                          </div>
                        </div>
                        <Progress value={getPercentage(option)} className="h-3" />
                      </div>
                    ))}
                  </div>

                  {getTotalVotes() > 0 && (
                    <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-semibold mb-2">Pemenang Sementara:</h4>
                      <div className="text-2xl font-bold text-blue-700">
                        {Object.entries(votes).reduce((a, b) => a[1].length > b[1].length ? a : b)[0]}
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        dengan {Math.max(...Object.values(votes).map(arr => arr.length))} suara
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  );
}