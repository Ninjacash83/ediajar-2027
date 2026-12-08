import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Plus, Trash2, Save, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function KahootQuizForm({ quiz, onBack, onSaved }) {
  const [title, setTitle] = useState(quiz?.title || '');
  const [description, setDescription] = useState(quiz?.description || '');
  const [teacherName, setTeacherName] = useState(quiz?.teacher_name || '');
  const [duration, setDuration] = useState(quiz?.duration_per_question || 20);
  const [questions, setQuestions] = useState([]);
  const [saving, setSaving] = useState(false);
  const isEdit = !!quiz;

  useEffect(() => {
    if (isEdit) {
      base44.entities.KahootQuestion.filter({ quiz_id: quiz.id }).then(qs => {
        setQuestions(qs.sort((a, b) => a.order - b.order).map(q => ({
          id: q.id, text: q.question_text, a: q.option_a, b: q.option_b,
          c: q.option_c || '', d: q.option_d || '',
          correct: q.correct_answer, points: q.points || 100,
        })));
      });
    } else {
      setQuestions([newQuestion(0)]);
    }
  }, []);

  const newQuestion = (order) => ({
    id: null, text: '', a: '', b: '', c: '', d: '', correct: 'A', points: 100, order,
  });

  const addQuestion = () => setQuestions(prev => [...prev, newQuestion(prev.length)]);

  const updateQuestion = (idx, field, value) => {
    setQuestions(prev => prev.map((q, i) => i === idx ? { ...q, [field]: value } : q));
  };

  const removeQuestion = (idx) => {
    if (questions.length <= 1) return;
    setQuestions(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    if (!title.trim()) { toast.error('Judul kuis harus diisi'); return; }
    if (!teacherName.trim()) { toast.error('Nama guru harus diisi'); return; }
    const invalid = questions.find(q => !q.text.trim() || !q.a.trim() || !q.b.trim());
    if (invalid) { toast.error('Pertanyaan, opsi A dan B wajib diisi'); return; }
    setSaving(true);
    try {
      let quizId = quiz?.id;
      const quizData = { title, description, teacher_name: teacherName, duration_per_question: Number(duration) };
      if (isEdit) {
        await base44.entities.KahootQuiz.update(quizId, quizData);
        // Hapus lama
        const old = await base44.entities.KahootQuestion.filter({ quiz_id: quizId });
        await Promise.all(old.map(q => base44.entities.KahootQuestion.delete(q.id)));
      } else {
        const created = await base44.entities.KahootQuiz.create(quizData);
        quizId = created.id;
      }
      // Simpan pertanyaan
      await Promise.all(questions.map((q, i) =>
        base44.entities.KahootQuestion.create({
          quiz_id: quizId, question_text: q.text,
          option_a: q.a, option_b: q.b, option_c: q.c, option_d: q.d,
          correct_answer: q.correct, points: q.points, order: i,
        })
      ));
      toast.success(isEdit ? 'Kuis diperbarui!' : 'Kuis berhasil dibuat!');
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  const COLORS = ['bg-red-500', 'bg-blue-500', 'bg-yellow-500', 'bg-green-500'];
  const LABELS = ['A', 'B', 'C', 'D'];
  const FIELDS = ['a', 'b', 'c', 'd'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 p-4 lg:p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={onBack} className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold text-white">{isEdit ? 'Edit Kuis' : 'Buat Kuis Baru'}</h1>
        </div>

        {/* Info Kuis */}
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/20 mb-5">
          <h2 className="text-white font-bold mb-4 text-lg">📋 Info Kuis</h2>
          <div className="space-y-3">
            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Judul kuis..." className="bg-white/10 border-white/20 text-white placeholder:text-white/40" />
            <Input value={description} onChange={e => setDescription(e.target.value)} placeholder="Deskripsi (opsional)" className="bg-white/10 border-white/20 text-white placeholder:text-white/40" />
            <div className="flex gap-3">
              <Input value={teacherName} onChange={e => setTeacherName(e.target.value)} placeholder="Nama guru pembuat" className="bg-white/10 border-white/20 text-white placeholder:text-white/40 flex-1" />
              <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 border border-white/20 min-w-fit">
                <span className="text-white/60 text-sm">⏱</span>
                <input type="number" value={duration} onChange={e => setDuration(e.target.value === '' ? '' : Number(e.target.value))} min={5} max={60} className="bg-transparent text-white w-12 outline-none text-center" />
                <span className="text-white/60 text-sm">det</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pertanyaan */}
        {questions.map((q, idx) => (
          <div key={idx} className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/20 mb-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-yellow-400 font-bold">Pertanyaan {idx + 1}</span>
              <div className="flex items-center gap-2">
                <span className="text-white/60 text-xs">Poin:</span>
                <input type="number" value={q.points} onChange={e => updateQuestion(idx, 'points', e.target.value === '' ? '' : Number(e.target.value))} className="bg-white/10 text-white border border-white/20 rounded-lg w-16 text-center text-sm p-1 outline-none" />
                {questions.length > 1 && (
                  <button onClick={() => removeQuestion(idx)} className="w-7 h-7 bg-red-500/30 hover:bg-red-500/50 rounded-lg flex items-center justify-center text-red-300">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
            <textarea
              value={q.text}
              onChange={e => updateQuestion(idx, 'text', e.target.value)}
              placeholder="Tulis pertanyaan di sini..."
              className="w-full bg-white/10 border border-white/20 text-white placeholder:text-white/40 rounded-xl p-3 mb-4 outline-none resize-none min-h-[70px]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FIELDS.map((field, fi) => (
                <div key={field} className={`relative flex items-center gap-2 rounded-xl p-2 border-2 ${q.correct === LABELS[fi] ? 'border-green-400 bg-green-500/20' : 'border-transparent bg-white/10'}`}>
                  <button
                    onClick={() => updateQuestion(idx, 'correct', LABELS[fi])}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0 text-white ${COLORS[fi]}`}
                  >
                    {q.correct === LABELS[fi] ? <CheckCircle className="w-4 h-4" /> : LABELS[fi]}
                  </button>
                  <input
                    value={q[field]}
                    onChange={e => updateQuestion(idx, field, e.target.value)}
                    placeholder={`Opsi ${LABELS[fi]}${fi >= 2 ? ' (opsional)' : ''}`}
                    className="flex-1 bg-transparent text-white placeholder:text-white/40 outline-none text-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

        <button onClick={addQuestion} className="w-full py-3 rounded-2xl border-2 border-dashed border-white/30 text-white/60 hover:border-white/60 hover:text-white transition-all flex items-center justify-center gap-2 mb-5">
          <Plus className="w-5 h-5" /> Tambah Pertanyaan
        </button>

        <Button onClick={handleSave} disabled={saving} className="w-full bg-yellow-400 hover:bg-yellow-300 text-purple-900 font-bold py-3 rounded-xl text-lg">
          <Save className="w-5 h-5 mr-2" /> {saving ? 'Menyimpan...' : 'Simpan Kuis'}
        </Button>
      </div>
    </div>
  );
}