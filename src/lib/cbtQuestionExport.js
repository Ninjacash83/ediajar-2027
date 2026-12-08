import * as XLSX from 'xlsx';

export const parseBobot = (text) => {
  if (text === null || text === undefined || String(text).trim() === '') return null;
  const n = parseFloat(String(text).trim().replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};

export const formatBobot = (n) =>
  n === null || n === undefined || n === '' ? '' : String(n).replace('.', ',');

export const stripHtml = (html) => {
  if (!html) return '';
  const el = document.createElement('div');
  el.innerHTML = html;
  return (el.textContent || '').trim();
};

export const EXPORT_HEADERS = [
  'nomor_soal', 'tipe_soal', 'pertanyaan', 'pilihan_a', 'pilihan_b',
  'pilihan_c', 'pilihan_d', 'pilihan_e', 'jawaban_benar', 'pembahasan',
  'bobot', 'gunakan_timer', 'durasi_timer', 'gambar_soal'
];

const toRow = (q) => [
  q.nomor_soal, q.tipe_soal, q.pertanyaan || '', q.pilihan_a || '', q.pilihan_b || '',
  q.pilihan_c || '', q.pilihan_d || '', q.pilihan_e || '', q.jawaban_benar || '',
  q.pembahasan || '', formatBobot(q.bobot), q.gunakan_timer ? 'TRUE' : 'FALSE',
  q.durasi_timer || '', q.gambar_url || ''
];

export const questionsToRows = (questions) =>
  [...questions].sort((a, b) => a.nomor_soal - b.nomor_soal).map(toRow);

export const exportQuestionsXlsx = (questions, fileBase) => {
  const ws = XLSX.utils.aoa_to_sheet([EXPORT_HEADERS, ...questionsToRows(questions)]);
  ws['!cols'] = EXPORT_HEADERS.map(() => ({ wch: 24 }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Bank Soal');
  XLSX.writeFile(wb, `${fileBase}.xlsx`);
};

export const exportQuestionsCsv = (questions, fileBase) => {
  const ws = XLSX.utils.aoa_to_sheet([EXPORT_HEADERS, ...questionsToRows(questions)]);
  const csv = '\ufeff' + XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${fileBase}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
};

export const questionsToPdfRows = (questions) =>
  [...questions].sort((a, b) => a.nomor_soal - b.nomor_soal).map(q => [
    q.nomor_soal,
    q.tipe_soal,
    stripHtml(q.pertanyaan),
    ['a', 'b', 'c', 'd', 'e'].filter(k => q[`pilihan_${k}`]).map(k => `${k.toUpperCase()}. ${stripHtml(q[`pilihan_${k}`])}`).join('\n'),
    stripHtml(q.jawaban_benar),
    formatBobot(q.bobot ?? 1)
  ]);