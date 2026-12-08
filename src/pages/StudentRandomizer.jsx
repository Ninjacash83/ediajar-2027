import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import PageHeader from '@/components/ui/PageHeader';
import { Shuffle, Users as UsersIcon } from 'lucide-react';
import { toast } from 'sonner';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function StudentRandomizer() {
  const [selectedClass, setSelectedClass] = useState('');
  const { studentWord } = useSchoolTerminology();
  const [numGroupsInput, setNumGroupsInput] = useState('');
  const [groups, setGroups] = useState([]);

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students', selectedClass],
    queryFn: () => selectedClass ? base44.entities.Student.filter({ kelas_id: selectedClass }) : [],
    enabled: !!selectedClass,
  });

  const shuffleStudents = () => {
    const numGroups = parseInt(numGroupsInput);

    if (students.length === 0) {
      toast.error('Tidak ada siswa dalam kelas yang dipilih');
      return;
    }

    if (!numGroups || numGroups < 2 || numGroups > students.length) {
      toast.error('Jumlah kelompok tidak valid (minimal 2)');
      return;
    }

    const shuffled = [...students].sort(() => Math.random() - 0.5);
    const groupSize = Math.ceil(shuffled.length / numGroups);
    const newGroups = [];

    for (let i = 0; i < numGroups; i++) {
      newGroups.push({
        name: `Kelompok ${i + 1}`,
        members: shuffled.slice(i * groupSize, (i + 1) * groupSize)
      });
    }

    setGroups(newGroups);
    toast.success('Kelompok berhasil dibuat!');
  };

  const groupColors = [
    'from-blue-500 to-cyan-500',
    'from-purple-500 to-pink-500',
    'from-green-500 to-teal-500',
    'from-orange-500 to-red-500',
    'from-indigo-500 to-blue-500',
    'from-pink-500 to-rose-500',
    'from-teal-500 to-cyan-500',
    'from-amber-500 to-orange-500'
  ];

  const numGroups = parseInt(numGroupsInput);

  return (
    <div>
      <PageHeader
        title={`🎲 Pengacak ${studentWord}`}
        description={`Buat kelompok ${studentWord.toLowerCase()} secara acak`}
      />

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Pengaturan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

            <div>
              <label className="block text-sm font-medium mb-2">Jumlah Kelompok</label>
              <Input
                type="number"
                min="2"
                max={students.length || 10}
                placeholder="minimal 2 kelompok"
                value={numGroupsInput}
                onChange={(e) => setNumGroupsInput(e.target.value)}
              />
            </div>

            <div className="flex items-end">
              <Button
                onClick={shuffleStudents}
                disabled={!selectedClass || students.length === 0}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
              >
                <Shuffle className="w-4 h-4 mr-2" />
                Acak Kelompok
              </Button>
            </div>
          </div>

          {selectedClass && numGroups >= 2 && (
            <div className="mt-4 text-sm text-gray-600">
              Total siswa: {students.length} • Anggota per kelompok: ~{Math.ceil(students.length / numGroups)}
            </div>
          )}
        </CardContent>
      </Card>

      {groups.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {groups.map((group, index) => (
            <Card key={index} className="overflow-hidden">
              <div className={`bg-gradient-to-r ${groupColors[index % groupColors.length]} p-4 text-white`}>
                <div className="flex items-center gap-2">
                  <UsersIcon className="w-5 h-5" />
                  <h3 className="font-bold text-lg">{group.name}</h3>
                </div>
                <p className="text-sm opacity-90">{group.members.length} anggota</p>
              </div>
              <CardContent className="pt-4">
                <div className="space-y-2">
                  {group.members.map((student, idx) => (
                    <div key={student.id} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                      <div className="w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center text-xs font-bold">
                        {idx + 1}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{student.nama}</p>
                        <p className="text-xs text-gray-500">NIS: {student.nis}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {groups.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            <Shuffle className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>Pilih kelas dan klik "Acak Kelompok" untuk membuat kelompok</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}