import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, Zap } from 'lucide-react';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';
import { IQ_CATEGORIES, IQ_CATEGORY_INFO, DEFAULT_IQ_QUESTIONS, getIQQuestionsByJenjang } from '@/lib/iqData';
import { JENJANG_LEVELS, getJenjangLabel } from '@/lib/jenjangUtils';

const JENJANG_BADGE = {
  '': { label: 'Universal', class: 'bg-gray-100 text-gray-600' },
  'SD': { label: 'SD', class: 'bg-green-100 text-green-700' },
  'SMP': { label: 'SMP', class: 'bg-blue-100 text-blue-700' },
  'SMA': { label: 'SMA', class: 'bg-purple-100 text-purple-700' },
};

export default function QuestionBank() {
  const { canCreate, canEdit, canDelete } = usePageLock('iq_test_admin');
  const queryClient = useQueryClient();
  const [selectedTestId, setSelectedTestId] = useState('');
  const [filterJenjang, setFilterJenjang] = useState('all');
  const [seedJenjang, setSeedJenjang] = useState('');
  const [showSeedDialog, setShowSeedDialog] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formData, setFormData] = useState({ teks_soal: '', opsi_a: '', opsi_b: '', opsi_c: '', opsi_d: '', jawaban_benar: 'A', kategori: 'Verbal', jenjang: '' });

  const { data: tests = [] } = useQuery({
    queryKey: ['iqTests'],
    queryFn: () => base44.entities.IQTest.list('-created_date'),
  });

  const { data: questions = [], isLoading } = useQuery({
    queryKey: ['iqQuestions', selectedTestId],
    queryFn: () => base44.entities.IQQuestion.filter({ test_id: selectedTestId }),
    enabled: !!selectedTestId,
  });

  const filteredQuestions = filterJenjang === 'all'
    ? questions
    : questions.filter(q => !q.jenjang || q.jenjang === filterJenjang);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.IQQuestion.create(data),
    onSuccess: () => { queryClient.invalidateQueries(['iqQuestions', selectedTestId]); toast.success('Soal berhasil ditambahkan'); setShowForm(false); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.IQQuestion.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries(['iqQuestions', selectedTestId]); toast.success('Soal berhasil diperbarui'); setShowForm(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.IQQuestion.delete(id),
    onSuccess: () => { queryClient.invalidateQueries(['iqQuestions', selectedTestId]); toast.success('Soal berhasil dihapus'); setDeleteTarget(null); },
  });

  const seedMutation = useMutation({
    mutationFn: async () => {
      const seedQuestions = getIQQuestionsByJenjang(seedJenjang);
      await base44.entities.IQQuestion.bulkCreate(
        seedQuestions.map((q, i) => ({ ...q, test_id: selectedTestId, jenjang: q.jenjang || '', urutan: questions.length + i + 1 }))
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['iqQuestions', selectedTestId]);
      const count = getIQQuestionsByJenjang(seedJenjang).length;
      toast.success(`${count} soal siap pakai berhasil ditambahkan!`);
      setShowSeedDialog(false);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...formData, jenjang: formData.jenjang === 'all' ? '' : formData.jenjang };
    if (editingQuestion) {
      updateMutation.mutate({ id: editingQuestion.id, data: payload });
    } else {
      createMutation.mutate({ ...payload, test_id: selectedTestId, urutan: questions.length + 1 });
    }
  };

  const openEdit = (q) => {
    setEditingQuestion(q);
    setFormData({ teks_soal: q.teks_soal, opsi_a: q.opsi_a || '', opsi_b: q.opsi_b || '', opsi_c: q.opsi_c || '', opsi_d: q.opsi_d || '', jawaban_benar: q.jawaban_benar, kategori: q.kategori, jenjang: q.jenjang || 'all' });
    setShowForm(true);
  };

  const openCreate = () => {
    setEditingQuestion(null);
    setFormData({ teks_soal: '', opsi_a: '', opsi_b: '', opsi_c: '', opsi_d: '', jawaban_benar: 'A', kategori: 'Verbal', jenjang: 'all' });
    setShowForm(true);
  };

  const grouped = IQ_CATEGORIES.map(cat => ({
    kategori: cat,
    info: IQ_CATEGORY_INFO[cat],
    items: filteredQuestions.filter(q => q.kategori === cat),
  })).filter(g => g.items.length > 0);

  const seedQuestionCount = (jenjang) => getIQQuestionsByJenjang(jenjang).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <Select value={selectedTestId} onValueChange={setSelectedTestId}>
          <SelectTrigger className="w-full max-w-xs"><SelectValue placeholder="Pilih tes..." /></SelectTrigger>
          <SelectContent>{tests.map(t => <SelectItem key={t.id} value={t.id}>{t.judul_tes}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={filterJenjang} onValueChange={setFilterJenjang}>
          <SelectTrigger className="w-[140px]"><SelectValue placeholder="Semua Jenjang" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Jenjang</SelectItem>
            {JENJANG_LEVELS.filter(j => j.value).map(j => <SelectItem key={j.value} value={j.value}>{j.short}</SelectItem>)}
          </SelectContent>
        </Select>
        {selectedTestId && (
          <>
            <span className="text-sm text-gray-500">{filteredQuestions.length} soal</span>
            {questions.length === 0 && canCreate && (
              <Button onClick={() => setShowSeedDialog(true)} disabled={seedMutation.isPending} className="gap-2 bg-gradient-to-r from-cyan-600 to-blue-600">
                <Zap className="w-4 h-4" /> {seedMutation.isPending ? 'Menambahkan...' : 'Isi Soal Default'}
              </Button>
            )}
            {canCreate && (
              <Button onClick={openCreate} variant="outline" className="gap-2 ml-auto"><Plus className="w-4 h-4" /> Tambah Soal</Button>
            )}
          </>
        )}
      </div>

      {filterJenjang !== 'all' && (
        <p className="text-sm text-gray-500">Menampilkan soal jenjang <b>{getJenjangLabel(filterJenjang)}</b> dan universal: {filteredQuestions.length} dari {questions.length} soal</p>
      )}

      {!selectedTestId ? (
        <Card><CardContent className="py-12 text-center text-gray-500">Pilih tes untuk mengelola soal.</CardContent></Card>
      ) : isLoading ? (
        <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-cyan-200 border-t-cyan-600 rounded-full animate-spin" /></div>
      ) : filteredQuestions.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-gray-500">
          <p className="font-medium mb-1">Belum ada soal{filterJenjang !== 'all' ? ` untuk jenjang ${getJenjangLabel(filterJenjang)}` : ''}</p>
          <p className="text-sm">Klik "Isi Soal Default" untuk menambahkan soal otomatis per jenjang, atau tambah manual.</p>
        </CardContent></Card>
      ) : (
        <div className="space-y-4">
          {grouped.map(group => (
            <div key={group.kategori}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{group.info.icon}</span>
                <h3 className={`font-semibold ${group.info.color}`}>{group.info.label}</h3>
                <Badge variant="secondary" className="text-xs">{group.items.length} soal</Badge>
              </div>
              <div className="space-y-2">
                {group.items.map((q, i) => (
                  <Card key={q.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <p className="text-sm font-medium text-gray-800 flex-1">{q.teks_soal}</p>
                            {q.jenjang && (
                              <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${JENJANG_BADGE[q.jenjang]?.class || JENJANG_BADGE[''].class}`}>
                                {JENJANG_BADGE[q.jenjang]?.label || 'Universal'}
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-1 text-xs">
                            {['A', 'B', 'C', 'D'].map(opt => (
                              <div key={opt} className={`px-2 py-1 rounded ${q.jawaban_benar === opt ? 'bg-green-50 text-green-700 font-semibold border border-green-200' : 'text-gray-500'}`}>
                                {opt}. {q[`opsi_${opt.toLowerCase()}`]}
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-col gap-1">
                          {canEdit && <Button size="icon" variant="ghost" onClick={() => openEdit(q)}><Pencil className="w-4 h-4" /></Button>}
                          {canDelete && <Button size="icon" variant="ghost" className="text-red-600" onClick={() => setDeleteTarget(q)}><Trash2 className="w-4 h-4" /></Button>}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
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
            <p className="text-sm text-gray-500">Pilih jenjang untuk mengisi soal yang sesuai dengan tingkat sekolah Anda. Soal universal (semua jenjang) juga ikut ditambahkan.</p>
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
              {seedMutation.isPending ? 'Menambahkan...' : `Isi ${seedQuestionCount(seedJenjang || 'all')} Soal`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create/Edit Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editingQuestion ? 'Edit Soal' : 'Tambah Soal'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Kategori</Label>
                <Select value={formData.kategori} onValueChange={v => setFormData({ ...formData, kategori: v })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{IQ_CATEGORIES.map(c => <SelectItem key={c} value={c}>{IQ_CATEGORY_INFO[c].label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Jenjang</Label>
                <Select value={formData.jenjang} onValueChange={v => setFormData({ ...formData, jenjang: v })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {JENJANG_LEVELS.map(j => <SelectItem key={j.value || 'all'} value={j.value || 'all'}>{j.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Teks Soal *</Label>
              <Textarea value={formData.teks_soal} onChange={e => setFormData({ ...formData, teks_soal: e.target.value })} required className="mt-1" rows={2} />
            </div>
            {['a', 'b', 'c', 'd'].map(opt => (
              <div key={opt}>
                <Label>Opsi {opt.toUpperCase()}</Label>
                <Input value={formData[`opsi_${opt}`]} onChange={e => setFormData({ ...formData, [`opsi_${opt}`]: e.target.value })} className="mt-1" />
              </div>
            ))}
            <div>
              <Label>Jawaban Benar</Label>
              <Select value={formData.jawaban_benar} onValueChange={v => setFormData({ ...formData, jawaban_benar: v })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>{['A', 'B', 'C', 'D'].map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Batal</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>Simpan</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Soal?</AlertDialogTitle>
            <AlertDialogDescription>Soal akan dihapus permanen.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteMutation.mutate(deleteTarget.id)} className="bg-red-600 hover:bg-red-700">Ya, Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}