import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { X, UserPlus, UserMinus, Trophy, FileText } from 'lucide-react';
import { toast } from 'sonner';
import ManualQuestionsEditor from './ManualQuestionsEditor';

export default function TournamentForm({ students, classes = [], onClose, onSuccess }) {
  const [nama, setNama] = useState('');
  const [jenisGame, setJenisGame] = useState('Matematika Cepat');
  const [questionsPerMatch, setQuestionsPerMatch] = useState(5);
  const [timePerQuestion, setTimePerQuestion] = useState(15);
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState('');
  const [filterKelas, setFilterKelas] = useState('all');
  const [manualQuestions, setManualQuestions] = useState([]);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Tournament.create(data),
    onSuccess,
  });

  const toggleStudent = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = () => {
    if (!nama.trim()) return toast.error('Masukkan nama turnamen');
    if (selectedIds.length < 2) return toast.error('Minimal 2 peserta diperlukan');

    // Jumlah peserta harus genap (tambah "BYE" jika ganjil tidak kita lakukan, minimal 2)
    const totalRounds = Math.ceil(Math.log2(selectedIds.length));

    // Validasi soal manual jika mode Soal Manual
    if (jenisGame === 'Soal Manual') {
      const validQ = manualQuestions.filter(q => q.question.trim() && q.answer.trim());
      if (validQ.length < 1) return toast.error('Masukkan minimal 1 soal manual yang lengkap');
    }

    const validManual = manualQuestions.filter(q => q.question.trim() && q.answer.trim());

    createMutation.mutate({
      nama,
      jenis_game: jenisGame,
      status: 'draft',
      participants: JSON.stringify(selectedIds),
      current_round: 0,
      total_rounds: totalRounds,
      questions_per_match: Number(questionsPerMatch),
      time_per_question: Number(timePerQuestion),
      manual_questions: validManual.length > 0 ? JSON.stringify(validManual) : undefined,
    });

    toast.success('Turnamen berhasil dibuat!');
  };

  const filtered = students.filter((s) => {
    const matchSearch = s.nama.toLowerCase().includes(search.toLowerCase()) ||
      s.nis.toLowerCase().includes(search.toLowerCase());
    const matchKelas = filterKelas === 'all' || s.kelas_id === filterKelas;
    return matchSearch && matchKelas;
  });

  return (
    <Card className="border-indigo-200 shadow-lg">
      <CardHeader className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-t-lg">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            Buat Turnamen Baru
          </CardTitle>
          <button onClick={onClose} className="hover:bg-white/20 rounded p-1">
            <X className="w-5 h-5" />
          </button>
        </div>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <Tabs defaultValue="pengaturan">
          <TabsList className="w-full">
            <TabsTrigger value="pengaturan" className="flex-1">⚙️ Pengaturan</TabsTrigger>
            <TabsTrigger value="soal" className="flex-1">📝 Soal Manual</TabsTrigger>
            <TabsTrigger value="peserta" className="flex-1">👥 Peserta</TabsTrigger>
          </TabsList>

          <TabsContent value="pengaturan" className="space-y-4 pt-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <Label>Nama Turnamen</Label>
                <Input value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Contoh: Olimpiade Matematika Kelas IX" />
              </div>
              <div>
                <Label>Jenis Game / Bank Soal</Label>
                <Select value={jenisGame} onValueChange={setJenisGame}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Matematika Cepat">⚡ Matematika Cepat</SelectItem>
                    <SelectItem value="Bahasa Indonesia">📝 Bahasa Indonesia</SelectItem>
                    <SelectItem value="Matematika">🔢 Matematika</SelectItem>
                    <SelectItem value="IPA">🔬 IPA</SelectItem>
                    <SelectItem value="IPS">🌍 IPS</SelectItem>
                    <SelectItem value="Sejarah">📜 Sejarah</SelectItem>
                    <SelectItem value="Agama & Budaya">🕌 Agama & Budaya</SelectItem>
                    <SelectItem value="Teknologi">💻 Teknologi</SelectItem>
                    <SelectItem value="Olahraga">⚽ Olahraga</SelectItem>
                    <SelectItem value="Geografi">🗺️ Geografi</SelectItem>
                    <SelectItem value="Soal Manual">✏️ Soal Manual (Input Sendiri)</SelectItem>
                  </SelectContent>
                </Select>
                {jenisGame === 'Soal Manual' && (
                  <p className="text-xs text-indigo-600 mt-1">Soal diambil dari tab "Soal Manual" yang Anda isi.</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Soal per Pertandingan</Label>
                <Input type="number" min={3} max={50} value={questionsPerMatch} onChange={(e) => setQuestionsPerMatch(e.target.value)} className="w-full" />
                {jenisGame === 'Soal Manual' && (
                  <p className="text-xs text-gray-400 mt-1">Maksimal sesuai jumlah soal yang dimasukkan</p>
                )}
              </div>
              <div>
                <Label>Waktu per Soal (detik)</Label>
                <Input type="number" min={5} max={120} value={timePerQuestion} onChange={(e) => setTimePerQuestion(e.target.value)} className="w-full" />
                <p className="text-xs text-gray-400 mt-1">Min. 5 detik, Maks. 120 detik</p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="soal" className="pt-3">
            <ManualQuestionsEditor
              questions={manualQuestions}
              onChange={setManualQuestions}
            />
            {jenisGame !== 'Soal Manual' && manualQuestions.length > 0 && (
              <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-xs text-yellow-700">
                ⚠️ Soal manual diisi, tapi jenis game bukan "Soal Manual". Ganti jenis game ke "Soal Manual" agar soal ini digunakan, atau soal manual akan diabaikan.
              </div>
            )}
          </TabsContent>

          <TabsContent value="peserta" className="pt-3">
        <div>
          <div className="flex items-center justify-between mb-3">
            <Label>Pilih Peserta ({selectedIds.length} dipilih)</Label>
            <span className="text-xs text-gray-500">Total babak: {selectedIds.length >= 2 ? Math.ceil(Math.log2(selectedIds.length)) : '-'}</span>
          </div>
          <div className="flex gap-2 mb-3">
            <Input
              placeholder="Cari siswa..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1"
            />
            <Select value={filterKelas} onValueChange={setFilterKelas}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Semua Kelas" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Kelas</SelectItem>
                {classes.map((k) => (
                  <SelectItem key={k.id} value={k.id}>{k.nama_kelas}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-60 overflow-y-auto">
            {filtered.map((s) => {
              const selected = selectedIds.includes(s.id);
              return (
                <button
                  key={s.id}
                  onClick={() => toggleStudent(s.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm text-left transition-all ${
                    selected
                      ? 'bg-indigo-50 border-indigo-400 text-indigo-800 font-medium'
                      : 'bg-white border-gray-200 hover:border-indigo-300 text-gray-700'
                  }`}
                >
                  {selected ? <UserMinus className="w-4 h-4 flex-shrink-0 text-indigo-500" /> : <UserPlus className="w-4 h-4 flex-shrink-0 text-gray-400" />}
                  <span className="truncate">{s.nama}</span>
                </button>
              );
            })}
          </div>
        </div>
          </TabsContent>
        </Tabs>

        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button
            onClick={handleSubmit}
            disabled={createMutation.isPending}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <Trophy className="w-4 h-4 mr-2" />
            Buat Turnamen
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}