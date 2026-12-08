import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { AlertTriangle, Send } from 'lucide-react';

const SUPPORTED = {
  'Pilihan Ganda': 'Pilihan Ganda',
  'Benar/Salah': 'Benar/Salah',
  Esai: 'Essay',
};

export default function DistributeToExamDialog({ question, onClose }) {
  const [exams, setExams] = useState([]);
  const [examId, setExamId] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    base44.entities.CBTExam.list({ sort: '-created_date', limit: 200 }).then((page) => setExams(page.items || []));
  }, []);

  const tipeEngine = SUPPORTED[question?.tipe_soal];
  const opsi = question?.opsi || [];
  const kunci = question?.kunci || [];

  const handleSend = async () => {
    if (!examId) { toast.error('Pilih ujian tujuan'); return; }
    const exam = exams.find((e) => e.id === examId);
    setSaving(true);
    try {
      const nomor = (await base44.entities.CBTQuestion.count({ ujian_id: examId })) + 1;
      const payload = {
        ujian_id: examId,
        nomor_soal: nomor,
        tipe_soal: tipeEngine,
        pertanyaan: question.pertanyaan,
        gambar_url: question.gambar_url || '',
        jawaban_benar: kunci[0] || (question.jawaban_alternatif || [])[0] || 'Uraian bebas',
        pembahasan: question.pembahasan || '',
        bobot: question.bobot || 1,
      };
      ['A', 'B', 'C', 'D', 'E'].forEach((k) => {
        const o = opsi.find((x) => x.kode === k);
        payload[`pilihan_${k.toLowerCase()}`] = o?.teks || '';
      });
      await base44.entities.CBTQuestion.create(payload);
      const dipakai = Array.from(new Set([...(question.dipakai_di || []), examId]));
      await base44.entities.CBTBankQuestion.update(question.id, { dipakai_di: dipakai });
      toast.success(`Soal ditambahkan ke "${exam?.judul_ujian || 'ujian'}" pada nomor ${nomor}`);
      onClose(nomor);
    } catch (err) {
      toast.error('Gagal mendistribusikan soal ke ujian');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={() => onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Kirim ke Ujian</DialogTitle>
          <DialogDescription>Soal akan ditambahkan sebagai butir soal pada ujian yang dipilih.</DialogDescription>
        </DialogHeader>

        {!tipeEngine ? (
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <p>
              Tipe <b>{question?.tipe_soal}</b> belum didukung mesin ujian yang berjalan saat ini (baru Pilihan Ganda,
              Benar/Salah, dan Esai). Soal tetap dapat disimpan di bank soal.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <Label className="text-xs text-gray-600">Ujian Tujuan</Label>
              <Select value={examId} onValueChange={setExamId}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Pilih ujian" /></SelectTrigger>
                <SelectContent>
                  {exams.map((e) => (
                    <SelectItem key={e.id} value={e.id}>{e.judul_ujian} — {e.status}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <p className="text-xs text-gray-500">Soal masuk sebagai tipe "{tipeEngine}" dengan bobot {question?.bobot || 1}.</p>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onClose()}>Tutup</Button>
          <Button onClick={handleSend} disabled={!tipeEngine || saving}>
            {saving ? 'Mengirim…' : <><Send className="w-4 h-4 mr-1" /> Kirim</>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}