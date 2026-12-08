import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2, ChevronDown, ChevronUp, CheckCircle, Layers, Upload, Download, X } from 'lucide-react';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';

const TEMPLATES = {
  'Matematika Dasar': [
    { type: 'multiple_choice', question: 'Berapa hasil dari 7 × 8?', options: ['54', '56', '58', '60'], answer: '56' },
    { type: 'multiple_choice', question: 'Berapa hasil dari 144 ÷ 12?', options: ['10', '11', '12', '13'], answer: '12' },
    { type: 'short_answer', question: 'Berapa hasil dari 15 + 27?', options: [], answer: '42' },
    { type: 'true_false', question: '3² + 4² = 5²', options: ['Benar', 'Salah'], answer: 'Benar' },
    { type: 'multiple_choice', question: 'Bilangan prima antara 10 dan 20 adalah...', options: ['11, 13, 17, 19', '11, 13, 15, 17', '13, 15, 17, 19', '11, 13, 17, 21'], answer: '11, 13, 17, 19' },
  ],
  'IPA Sains': [
    { type: 'multiple_choice', question: 'Planet terdekat dari Matahari adalah...', options: ['Venus', 'Merkurius', 'Bumi', 'Mars'], answer: 'Merkurius' },
    { type: 'true_false', question: 'Cahaya bergerak lebih cepat dari suara', options: ['Benar', 'Salah'], answer: 'Benar' },
    { type: 'short_answer', question: 'Apa simbol kimia untuk air?', options: [], answer: 'H2O' },
    { type: 'multiple_choice', question: 'Proses tumbuhan membuat makanan sendiri disebut...', options: ['Respirasi', 'Transpirasi', 'Fotosintesis', 'Evaporasi'], answer: 'Fotosintesis' },
    { type: 'multiple_choice', question: 'Satuan kecepatan adalah...', options: ['kg', 'm/s', 'newton', 'joule'], answer: 'm/s' },
  ],
  'Bahasa Indonesia': [
    { type: 'multiple_choice', question: 'Kata "berlari" memiliki imbuhan...', options: ['ber-', 'me-', 'di-', 'ter-'], answer: 'ber-' },
    { type: 'true_false', question: 'Pancasila terdiri dari 5 sila', options: ['Benar', 'Salah'], answer: 'Benar' },
    { type: 'short_answer', question: 'Apa nama ibu kota Indonesia?', options: [], answer: 'Jakarta' },
    { type: 'multiple_choice', question: 'Antonim kata "rajin" adalah...', options: ['Giat', 'Tekun', 'Malas', 'Pandai'], answer: 'Malas' },
    { type: 'multiple_choice', question: 'Kalimat yang mengandung makna kiasan disebut...', options: ['Kalimat langsung', 'Kalimat majemuk', 'Kalimat idiom', 'Kalimat tunggal'], answer: 'Kalimat idiom' },
  ],
  'Sejarah Indonesia': [
    { type: 'multiple_choice', question: 'Proklamasi kemerdekaan Indonesia dibacakan pada tanggal...', options: ['17 Agustus 1944', '17 Agustus 1945', '18 Agustus 1945', '15 Agustus 1945'], answer: '17 Agustus 1945' },
    { type: 'short_answer', question: 'Siapa proklamator kemerdekaan Indonesia?', options: [], answer: 'Soekarno-Hatta' },
    { type: 'true_false', question: 'Boedi Oetomo didirikan pada tahun 1908', options: ['Benar', 'Salah'], answer: 'Benar' },
    { type: 'multiple_choice', question: 'Kerajaan Hindu tertua di Indonesia adalah...', options: ['Majapahit', 'Sriwijaya', 'Kutai', 'Tarumanegara'], answer: 'Kutai' },
    { type: 'multiple_choice', question: 'Perjanjian Renville ditandatangani pada tahun...', options: ['1946', '1947', '1948', '1949'], answer: '1948' },
  ],
};

const EMPTY_QUESTION = () => ({
  id: Date.now() + Math.random(),
  type: 'multiple_choice',
  question: '',
  options: ['', '', '', ''],
  answer: '',
});

function QuestionItem({ q, index, onChange, onRemove }) {
  const [collapsed, setCollapsed] = useState(false);

  const updateOption = (i, val) => {
    const opts = [...q.options];
    opts[i] = val;
    onChange({ ...q, options: opts });
  };

  const addOption = () => {
    if (q.options.length >= 6) return;
    onChange({ ...q, options: [...q.options, ''] });
  };

  const removeOption = (i) => {
    if (q.options.length <= 2) return;
    const opts = q.options.filter((_, idx) => idx !== i);
    const newAnswer = q.answer === q.options[i] ? '' : q.answer;
    onChange({ ...q, options: opts, answer: newAnswer });
  };

  return (
    <div className="border border-gray-200 rounded-xl bg-white shadow-sm">
      <div
        className="flex items-center justify-between px-4 py-3 cursor-pointer select-none"
        onClick={() => setCollapsed(!collapsed)}
      >
        <div className="flex items-center gap-3">
          <span className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 text-sm font-bold flex items-center justify-center flex-shrink-0">
            {index + 1}
          </span>
          <span className="text-sm font-medium text-gray-700 truncate max-w-xs">
            {q.question || <span className="text-gray-400 italic">Belum ada pertanyaan</span>}
          </span>
          {q.question && q.answer && (
            <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">
            {q.type === 'multiple_choice' ? 'Pilihan Ganda' : q.type === 'short_answer' ? 'Isian Singkat' : 'Benar/Salah'}
          </span>
          <button
            onClick={(e) => { e.stopPropagation(); onRemove(); }}
            className="text-red-400 hover:text-red-600 p-1 rounded"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          {collapsed ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronUp className="w-4 h-4 text-gray-400" />}
        </div>
      </div>

      {!collapsed && (
        <div className="px-4 pb-4 space-y-3 border-t border-gray-100">
          <div>
            <Label className="text-xs">Jenis Soal</Label>
            <Select
              value={q.type}
              onValueChange={(val) => onChange({ ...q, type: val, answer: '', options: val === 'true_false' ? ['Benar', 'Salah'] : val === 'short_answer' ? [] : ['', '', '', ''] })}
            >
              <SelectTrigger className="h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="multiple_choice">Pilihan Ganda</SelectItem>
                <SelectItem value="short_answer">Isian Singkat</SelectItem>
                <SelectItem value="true_false">Benar / Salah</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-xs">Pertanyaan</Label>
            <Textarea
              value={q.question}
              onChange={(e) => onChange({ ...q, question: e.target.value })}
              placeholder="Tulis pertanyaan di sini..."
              className="text-sm min-h-[60px]"
            />
          </div>

          {q.type === 'multiple_choice' && (
            <div className="space-y-2">
              <Label className="text-xs">Pilihan Jawaban <span className="text-gray-400">(klik radio untuk jawaban benar)</span></Label>
              {q.options.map((opt, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`answer-${q.id}`}
                    checked={q.answer === opt && opt !== ''}
                    onChange={() => opt && onChange({ ...q, answer: opt })}
                    className="w-4 h-4 text-indigo-600 flex-shrink-0"
                  />
                  <span className="text-xs font-bold text-gray-400 w-5">{String.fromCharCode(65 + i)}.</span>
                  <Input
                    value={opt}
                    onChange={(e) => updateOption(i, e.target.value)}
                    placeholder={`Pilihan ${String.fromCharCode(65 + i)}`}
                    className="h-8 text-sm flex-1"
                  />
                  {q.options.length > 2 && (
                    <button onClick={() => removeOption(i)} className="text-red-400 hover:text-red-600">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
              {q.options.length < 6 && (
                <button onClick={addOption} className="text-xs text-indigo-500 hover:text-indigo-700 flex items-center gap-1">
                  <Plus className="w-3 h-3" /> Tambah pilihan
                </button>
              )}
              {q.answer && (
                <p className="text-xs text-green-600">✓ Jawaban benar: <strong>{q.answer}</strong></p>
              )}
            </div>
          )}

          {q.type === 'short_answer' && (
            <div>
              <Label className="text-xs">Jawaban Benar</Label>
              <Input
                value={q.answer}
                onChange={(e) => onChange({ ...q, answer: e.target.value })}
                placeholder="Masukkan jawaban yang benar..."
                className="h-8 text-sm"
              />
              <p className="text-xs text-gray-400 mt-1">Jawaban siswa akan dibandingkan (tidak case-sensitive)</p>
            </div>
          )}

          {q.type === 'true_false' && (
            <div>
              <Label className="text-xs">Jawaban Benar</Label>
              <div className="flex gap-3 mt-1">
                {['Benar', 'Salah'].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => onChange({ ...q, answer: opt })}
                    className={`flex-1 py-2 rounded-lg text-sm font-semibold border-2 transition-all ${
                      q.answer === opt
                        ? opt === 'Benar'
                          ? 'bg-green-100 border-green-500 text-green-700'
                          : 'bg-red-100 border-red-500 text-red-700'
                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {opt === 'Benar' ? '✓ Benar' : '✗ Salah'}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Modal Template
function TemplateModal({ onClose, onApply }) {
  const [selected, setSelected] = useState(null);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-bold text-gray-800">📋 Pilih Template Soal</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-4 space-y-2 overflow-y-auto flex-1">
          {Object.entries(TEMPLATES).map(([name, qs]) => (
            <button
              key={name}
              onClick={() => setSelected(name)}
              className={`w-full text-left p-3 rounded-xl border-2 transition-all ${selected === name ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-indigo-300'}`}
            >
              <p className="font-semibold text-sm text-gray-800">{name}</p>
              <p className="text-xs text-gray-500 mt-0.5">{qs.length} soal · Pilihan ganda, isian singkat & benar/salah</p>
            </button>
          ))}
        </div>
        <div className="p-4 border-t flex gap-2">
          <Button variant="outline" onClick={onClose} className="flex-1">Batal</Button>
          <Button
            disabled={!selected}
            onClick={() => { onApply(TEMPLATES[selected]); onClose(); }}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700"
          >
            Gunakan Template
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function ManualQuestionsEditor({ questions, onChange }) {
  const [showTemplate, setShowTemplate] = useState(false);
  const fileInputRef = useRef(null);

  const addQuestion = () => {
    onChange([...questions, EMPTY_QUESTION()]);
  };

  const updateQuestion = (index, updated) => {
    const next = [...questions];
    next[index] = updated;
    onChange(next);
  };

  const removeQuestion = (index) => {
    onChange(questions.filter((_, i) => i !== index));
  };

  const applyTemplate = (templateQs) => {
    const withIds = templateQs.map(q => ({ ...q, id: Date.now() + Math.random() }));
    onChange([...questions, ...withIds]);
    toast.success(`${templateQs.length} soal dari template berhasil ditambahkan!`);
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    const ext = file.name.split('.').pop().toLowerCase();

    if (ext === 'json') {
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          const arr = Array.isArray(parsed) ? parsed : parsed.questions || [];
          if (!arr.length) throw new Error('Data kosong');
          const normalized = arr.map(q => ({
            id: Date.now() + Math.random(),
            type: q.type || 'multiple_choice',
            question: q.question || q.pertanyaan || '',
            options: Array.isArray(q.options) ? q.options : (q.pilihan ? Object.values(q.pilihan) : []),
            answer: q.answer || q.jawaban || '',
          }));
          onChange([...questions, ...normalized]);
          toast.success(`${normalized.length} soal berhasil diimpor dari JSON!`);
        } catch {
          toast.error('Format JSON tidak valid. Pastikan array soal dengan field: question, options, answer');
        }
      };
      reader.readAsText(file);

    } else if (ext === 'xlsx' || ext === 'xls') {
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const wb = XLSX.read(ev.target.result, { type: 'array' });
          const ws = wb.Sheets[wb.SheetNames[0]];
          const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });
          // Skip header row
          const dataRows = rows.slice(1).filter(r => r[0]);
          const imported = dataRows.map(cols => {
            const question = String(cols[0] || '').trim();
            const opsiA = String(cols[1] || '').trim();
            const opsiB = String(cols[2] || '').trim();
            const opsiC = String(cols[3] || '').trim();
            const opsiD = String(cols[4] || '').trim();
            const answer = String(cols[5] || '').trim();
            const options = [opsiA, opsiB, opsiC, opsiD].filter(Boolean);
            if (!question || !answer) return null;
            return {
              id: Date.now() + Math.random(),
              type: options.length === 0 ? 'short_answer' : options.length === 2 && options.includes('Benar') && options.includes('Salah') ? 'true_false' : 'multiple_choice',
              question,
              options,
              answer,
            };
          }).filter(Boolean);
          if (!imported.length) throw new Error('Tidak ada data valid');
          onChange([...questions, ...imported]);
          toast.success(`${imported.length} soal berhasil diimpor dari Excel!`);
        } catch {
          toast.error('Format Excel tidak valid. Gunakan template yang telah disediakan.');
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      toast.error('Hanya file .xlsx atau .json yang didukung');
    }
  };

  const handleExport = () => {
    const valid = questions.filter(q => q.question.trim() && q.answer.trim());
    if (!valid.length) { toast.error('Tidak ada soal yang bisa diekspor'); return; }
    const clean = valid.map(({ id, ...rest }) => rest);
    const blob = new Blob([JSON.stringify(clean, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'soal-manual.json'; a.click();
    URL.revokeObjectURL(url);
    toast.success(`${valid.length} soal diekspor!`);
  };

  const downloadExcelTemplate = () => {
    const data = [
      ['Pertanyaan', 'Opsi A', 'Opsi B', 'Opsi C', 'Opsi D', 'Jawaban Benar'],
      ['Berapa hasil dari 7 × 8?', '54', '56', '58', '60', '56'],
      ['Ibu kota Indonesia adalah?', 'Surabaya', 'Bandung', 'Jakarta', 'Medan', 'Jakarta'],
      ['Apa simbol kimia untuk air?', '', '', '', '', 'H2O'],
      ['Cahaya lebih cepat dari suara?', 'Benar', 'Salah', '', '', 'Benar'],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    // Lebar kolom
    ws['!cols'] = [{ wch: 45 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 20 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Soal');
    XLSX.writeFile(wb, 'template-soal.xlsx');
  };

  const valid = questions.filter(q => q.question.trim() && q.answer.trim()).length;

  return (
    <div className="space-y-3">
      {showTemplate && <TemplateModal onClose={() => setShowTemplate(false)} onApply={applyTemplate} />}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <Label className="text-sm font-semibold">Daftar Soal Manual</Label>
          <p className="text-xs text-gray-500">
            {valid}/{questions.length} soal lengkap · Soal tidak lengkap akan diabaikan
          </p>
        </div>
        <Button size="sm" onClick={addQuestion} className="bg-indigo-600 hover:bg-indigo-700">
          <Plus className="w-4 h-4 mr-1" /> Tambah Soal
        </Button>
      </div>

      {/* Toolbar Template & Import */}
      <div className="flex flex-wrap gap-2 p-3 bg-gray-50 rounded-xl border border-gray-200">
        <Button size="sm" variant="outline" onClick={() => setShowTemplate(true)} className="text-xs h-8">
          <Layers className="w-3.5 h-3.5 mr-1" /> Template
        </Button>
        <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()} className="text-xs h-8">
          <Upload className="w-3.5 h-3.5 mr-1" /> Import Excel/JSON
        </Button>
        <Button size="sm" variant="outline" onClick={downloadExcelTemplate} className="text-xs h-8">
          <Download className="w-3.5 h-3.5 mr-1" /> Unduh Template Excel
        </Button>
        {questions.length > 0 && (
          <Button size="sm" variant="outline" onClick={handleExport} className="text-xs h-8">
            <Download className="w-3.5 h-3.5 mr-1" /> Ekspor JSON
          </Button>
        )}
        <input ref={fileInputRef} type="file" accept=".json,.xlsx,.xls" className="hidden" onChange={handleImport} />
        <p className="text-xs text-gray-400 self-center ml-auto">
          Format: Pertanyaan | Opsi A–D | Jawaban Benar
        </p>
      </div>

      {questions.length === 0 && (
        <div className="text-center py-8 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl">
          <p className="text-sm">Belum ada soal.</p>
          <p className="text-xs mt-1">Klik "Tambah Soal", gunakan Template, atau Import dari file.</p>
        </div>
      )}

      <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
        {questions.map((q, i) => (
          <QuestionItem
            key={q.id}
            q={q}
            index={i}
            onChange={(updated) => updateQuestion(i, updated)}
            onRemove={() => removeQuestion(i)}
          />
        ))}
      </div>
    </div>
  );
}