import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { ASPECTS, ASPECT_NAMES, DEFAULT_QUESTIONS, DEFAULT_QUESTIONS_SD, getQuestionsByJenjang } from '@/lib/psychologyData';
import { JENJANG_LEVELS, getJenjangLabel } from '@/lib/jenjangUtils';
import usePageLock from '@/components/utils/usePageLock';

const JENJANG_BADGE = {
  '': { label: 'Universal', class: 'bg-gray-100 text-gray-600' },
  'SD': { label: 'SD', class: 'bg-green-100 text-green-700' },
  'SMP': { label: 'SMP', class: 'bg-blue-100 text-blue-700' },
  'SMA': { label: 'SMA', class: 'bg-purple-100 text-purple-700' },
};

export default function QuestionBank() {
  const queryClient = useQueryClient();
  const { canCreate, canEdit, canDelete } = usePageLock('psychology_test_admin');
  const [selectedTestId, setSelectedTestId] = useState('');
  const [filterJenjang, setFilterJenjang] = useState('all');
  const [seedJenjang, setSeedJenjang] = useState('');
  const [showSeedDialog, setShowSeedDialog] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formData, setFormData] = useState({ teks_soal: '', aspek: 'Linguistik', jenjang: '' });

  const { data: tests = [] } = useQuery({
    queryKey: ['psychologyTests'],
    queryFn: () => base44.entities.PsychologyTest.list(),
  });

  useEffect(() => {
    if (tests.length > 0 && !selectedTestId) {
      setSelectedTestId(tests[0].id);
    }
  }, [tests, selectedTestId]);

  const { data: questions = [], isLoading } = useQuery({
    queryKey: ['psychologyQuestions', selectedTestId],
    queryFn: () => base44.entities.PsychologyQuestion.filter({ test_id: selectedTestId }),
    enabled: !!selectedTestId,
  });

  const filteredQuestions = filterJenjang === 'all'
    ? questions
    : questions.filter(q => !q.jenjang || q.jenjang === filterJenjang);

  const grouped = ASPECTS.map(aspect => ({
    ...aspect,
    questions: filteredQuestions.filter(q => q.aspek === aspect.name).sort((a, b) => (a.urutan || 0) - (b.urutan || 0)),
  }));

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (editing) return base44.entities.PsychologyQuestion.update(editing.id, data);
      const maxOrder = questions.length;
      return base44.entities.PsychologyQuestion.create({ ...data, test_id: selectedTestId, urutan: maxOrder + 1 });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['psychologyQuestions', selectedTestId]);
      toast.success(editing ? 'Soal diperbarui' : 'Soal ditambahkan');
      setShowForm(false);
      setEditing(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.PsychologyQuestion.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['psychologyQuestions', selectedTestId]);
      toast.success('Soal dihapus');
    },
  });

  const seedMutation = useMutation({
    mutationFn: async () => {
      const seedQuestions = getQuestionsByJenjang(seedJenjang);
      const existing = questions.length;
      const toCreate = seedQuestions.map((q, i) => ({
        test_id: selectedTestId,
        teks_soal: q.teks_soal,
        aspek: q.aspek,
        jenjang: q.jenjang || '',
        urutan: existing + i + 1,
      }));
      return base44.entities.PsychologyQuestion.bulkCreate(toCreate);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['psychologyQuestions', selectedTestId]);
      const seedQuestions = getQuestionsByJenjang(seedJenjang);
      toast.success(`${seedQuestions.length} soal berhasil ditambahkan`);
      setShowSeedDialog(false);
    },
  });

  const handleEdit = (q) => {
    setEditing(q);
    setFormData({ teks_soal: q.teks_soal, aspek: q.aspek, jenjang: q.jenjang || 'all' });
    setShowForm(true);
  };

  const handleAdd = () => {
    setEditing(null);
    setFormData({ teks_soal: '', aspek: 'Linguistik', jenjang: 'all' });
    setShowForm(true);
  };

  const handleSubmit = () => {
    if (!formData.teks_soal.trim()) { toast.error('Teks soal wajib diisi'); return; }
    const payload = { ...formData, jenjang: formData.jenjang === 'all' ? '' : formData.jenjang };
    saveMutation.mutate(payload);
  };

  const handleDelete = (q) => {
    setDeleteTarget(q);
  };

  const confirmDelete = () => {
    if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
    setDeleteTarget(null);
  };

  const seedQuestionCount = (jenjang) => getQuestionsByJenjang(jenjang).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex-1 min-w-[200px]">
          <Select value={selectedTestId} onValueChange={setSelectedTestId}>
            <SelectTrigger><SelectValue placeholder="Pilih tes..." /></SelectTrigger>
            <SelectContent>
              {tests.map(t => <SelectItem key={t.id} value={t.id}>{t.judul_tes}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        {selectedTestId && (
          <div className="flex gap-2 items-center">
            <Select value={filterJenjang} onValueChange={setFilterJenjang}>
              <SelectTrigger className="w-[140px]"><SelectValue placeholder="Semua Jenjang" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Jenjang</SelectItem>
                {JENJANG_LEVELS.filter(j => j.value).map(j => <SelectItem key={j.value} value={j.value}>{j.short}</SelectItem>)}
              </SelectContent>
            </Select>
            {questions.length === 0 && (
              <Button onClick={() => setShowSeedDialog(true)} disabled={seedMutation.isPending} variant="outline" className="gap-2">
                <Sparkles className="w-4 h-4" />
                Isi Soal Default
              </Button>
            )}
            {canCreate && (
              <Button onClick={handleAdd} className="gap-2">
                <Plus className="w-4 h-4" />
                Tambah Soal
              </Button>
            )}
          </div>
        )}
      </div>

      {filterJenjang !== 'all' && (
        <p className="text-sm text-gray-500">Menampilkan soal jenjang <b>{getJenjangLabel(filterJenjang)}</b> dan universal: {filteredQuestions.length} dari {questions.length} soal</p>
      )}

      {!selectedTestId ? (
        <Card><CardContent className="py-12 text-center text-gray-500">Belum ada tes. Buat tes terlebih dahulu di tab Manajemen Tes.</CardContent></Card>
      ) : isLoading ? (
        <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" /></div>
      ) : filteredQuestions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            <p className="mb-2">Belum ada soal{filterJenjang !== 'all' ? ` untuk jenjang ${getJenjangLabel(filterJenjang)}` : ''}.</p>
            <p className="text-sm">Klik tombol di atas untuk menambahkan soal siap pakai.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {grouped.map(aspect => aspect.questions.length > 0 && (
            <Card key={aspect.name}>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">{aspect.icon}</span>
                  <h4 className="font-semibold text-gray-800">{aspect.name}</h4>
                  <Badge variant="secondary" className="ml-auto">{aspect.questions.length} soal</Badge>
                </div>
                <div className="space-y-2">
                  {aspect.questions.map((q, i) => (
                    <div key={q.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50">
                      <span className="text-sm font-medium text-gray-400 min-w-[24px]">{i + 1}.</span>
                      <p className="text-sm text-gray-700 flex-1">{q.teks_soal}</p>
                      {q.jenjang && (
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${JENJANG_BADGE[q.jenjang]?.class || JENJANG_BADGE[''].class}`}>
                          {JENJANG_BADGE[q.jenjang]?.label || 'Universal'}
                        </span>
                      )}
                      {canEdit && (
                        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => handleEdit(q)}><Pencil className="w-3.5 h-3.5" /></Button>
                      )}
                      {canDelete && (
                        <Button size="icon" variant="ghost" className="h-7 w-7 text-red-500" onClick={() => handleDelete(q)}><Trash2 className="w-3.5 h-3.5" /></Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Seed Dialog */}
      <Dialog open={showSeedDialog} onOpenChange={setShowSeedDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Isi Soal Default per Jenjang</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-gray-500">Pilih jenjang untuk mengisi soal yang sesuai dengan tingkat sekolah Anda.</p>
            <div>
              <Label>Jenjang Soal</Label>
              <Select value={seedJenjang} onValueChange={setSeedJenjang}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Pilih jenjang..." /></SelectTrigger>
                <SelectContent>
                  {JENJANG_LEVELS.map(j => (
                    <SelectItem key={j.value || 'all'} value={j.value || 'all'}>
                      {j.label} ({seedQuestionCount(j.value || 'all')} soal)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSeedDialog(false)}>Batal</Button>
            <Button onClick={() => seedMutation.mutate()} disabled={seedMutation.isPending}>
              {seedMutation.isPending ? 'Menambah...' : `Isi ${seedQuestionCount(seedJenjang || 'all')} Soal`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Soal' : 'Tambah Soal'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Teks Soal *</Label>
              <Textarea value={formData.teks_soal} onChange={e => setFormData({ ...formData, teks_soal: e.target.value })} placeholder="Masukkan pernyataan..." rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Aspek Kecerdasan</Label>
                <Select value={formData.aspek} onValueChange={v => setFormData({ ...formData, aspek: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ASPECT_NAMES.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Jenjang</Label>
                <Select value={formData.jenjang} onValueChange={v => setFormData({ ...formData, jenjang: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {JENJANG_LEVELS.map(j => <SelectItem key={j.value || 'all'} value={j.value || 'all'}>{j.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Batal</Button>
            <Button onClick={handleSubmit} disabled={saveMutation.isPending}>{saveMutation.isPending ? 'Menyimpan...' : 'Simpan'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Soal?</AlertDialogTitle>
            <AlertDialogDescription>
              Soal akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Batal</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteMutation.isPending}
              onClick={(e) => { e.preventDefault(); confirmDelete(); }}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleteMutation.isPending ? 'Menghapus...' : 'Ya, Hapus'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}