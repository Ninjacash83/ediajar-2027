import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PageHeader from '@/components/ui/PageHeader';
import { Shuffle, Heart } from 'lucide-react';
import { toast } from 'sonner';

export default function RandomPairing() {
  const [selectedClass, setSelectedClass] = useState('');
  const [pairs, setPairs] = useState([]);

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students', selectedClass],
    queryFn: () => selectedClass ? base44.entities.Student.filter({ kelas_id: selectedClass }) : [],
    enabled: !!selectedClass,
  });

  const createPairs = () => {
    if (students.length === 0) {
      toast.error('Tidak ada siswa dalam kelas yang dipilih');
      return;
    }

    const males = students.filter(s => s.jenis_kelamin === 'Laki-laki').sort(() => Math.random() - 0.5);
    const females = students.filter(s => s.jenis_kelamin === 'Perempuan').sort(() => Math.random() - 0.5);

    if (males.length === 0 || females.length === 0) {
      toast.error('Kelas harus memiliki siswa laki-laki dan perempuan');
      return;
    }

    const newPairs = [];
    const maxPairs = Math.min(males.length, females.length);

    for (let i = 0; i < maxPairs; i++) {
      newPairs.push({
        male: males[i],
        female: females[i]
      });
    }

    setPairs(newPairs);
    toast.success(`${newPairs.length} pasangan berhasil dibuat!`);
  };

  return (
    <div>
      <PageHeader
        title="💑 Pilih Pasangan Random"
        description="Pasangkan siswa laki-laki dan perempuan secara acak"
      />

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Pengaturan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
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

            <div className="flex items-end">
              <Button
                onClick={createPairs}
                disabled={!selectedClass || students.length === 0}
                className="bg-gradient-to-r from-pink-600 to-red-600 hover:from-pink-700 hover:to-red-700"
              >
                <Shuffle className="w-4 h-4 mr-2" />
                Buat Pasangan
              </Button>
            </div>
          </div>

          {selectedClass && (
            <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
              <div className="bg-blue-50 rounded p-3 text-center">
                <p className="text-blue-600 font-semibold">Laki-laki</p>
                <p className="text-2xl font-bold text-blue-700">
                  {students.filter(s => s.jenis_kelamin === 'Laki-laki').length}
                </p>
              </div>
              <div className="bg-pink-50 rounded p-3 text-center">
                <p className="text-pink-600 font-semibold">Perempuan</p>
                <p className="text-2xl font-bold text-pink-700">
                  {students.filter(s => s.jenis_kelamin === 'Perempuan').length}
                </p>
              </div>
              <div className="bg-purple-50 rounded p-3 text-center">
                <p className="text-purple-600 font-semibold">Maks. Pasangan</p>
                <p className="text-2xl font-bold text-purple-700">
                  {Math.min(
                    students.filter(s => s.jenis_kelamin === 'Laki-laki').length,
                    students.filter(s => s.jenis_kelamin === 'Perempuan').length
                  )}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {pairs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pairs.map((pair, index) => (
            <Card key={index} className="overflow-hidden">
              <div className="bg-gradient-to-r from-pink-500 to-purple-500 p-4 text-white text-center">
                <Heart className="w-8 h-8 mx-auto mb-2" />
                <h3 className="font-bold">Pasangan {index + 1}</h3>
              </div>
              <CardContent className="pt-4">
                <div className="space-y-3">
                  <div className="bg-blue-50 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-bold">
                        👨
                      </div>
                      <span className="text-xs font-semibold text-blue-600">LAKI-LAKI</span>
                    </div>
                    <p className="font-bold text-gray-900">{pair.male.nama}</p>
                    <p className="text-xs text-gray-600">NIS: {pair.male.nis}</p>
                  </div>

                  <div className="bg-pink-50 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-8 h-8 rounded-full bg-pink-500 text-white flex items-center justify-center text-sm font-bold">
                        👩
                      </div>
                      <span className="text-xs font-semibold text-pink-600">PEREMPUAN</span>
                    </div>
                    <p className="font-bold text-gray-900">{pair.female.nama}</p>
                    <p className="text-xs text-gray-600">NIS: {pair.female.nis}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {pairs.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            <Heart className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>Pilih kelas dan klik "Buat Pasangan" untuk membuat pasangan acak</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}