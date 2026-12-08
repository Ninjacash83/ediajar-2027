/**
 * Mesin perhitungan analisis butir soal (E-DIAJAR CBT).
 * Semua fungsi murni: menerima data mentah, mengembalikan hasil hitung.
 */

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

export const parseAnswers = (raw) => {
  if (!raw) return {};
  if (typeof raw === 'object') return raw;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

export const isDichotomous = (q) => q?.tipe_soal !== 'Essay';

const mean = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);

const variance = (arr) => {
  if (!arr.length) return 0;
  const m = mean(arr);
  return arr.reduce((s, v) => s + Math.pow(v - m, 2), 0) / arr.length;
};

export const difficultyCategory = (p) => {
  if (p === null || p === undefined) return 'Data Belum Memadai';
  if (p <= 0.3) return 'Sukar';
  if (p <= 0.7) return 'Sedang';
  return 'Mudah';
};

export const discriminationCategory = (d) => {
  if (d === null || d === undefined) return 'Data Belum Memadai';
  if (d < 0) return 'Sangat Jelek';
  if (d < 0.2) return 'Jelek';
  if (d < 0.4) return 'Cukup';
  if (d < 0.7) return 'Baik';
  return 'Sangat Baik';
};

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function analyzeItem(question, participants) {
  const key = String(question?.jawaban_benar ?? '').trim().toUpperCase();
  const dichotomous = isDichotomous(question);

  const rows = participants.map((p) => {
    const raw = p.answers?.[question.id];
    const answered = raw !== undefined && raw !== null && String(raw).trim() !== '' && raw !== '__WAKTU_HABIS__';
    const value = answered ? String(raw).trim().toUpperCase() : '';
    return { ...p, answered, value, correct: answered && value === key };
  });

  const validRows = rows.filter((r) => r.answered);
  const n = validRows.length;
  const benar = validRows.filter((r) => r.correct).length;
  const p = dichotomous && n > 0 ? benar / n : null;

  let groupSize = 0;
  let upperCorrect = 0;
  let lowerCorrect = 0;
  let d = null;
  if (dichotomous && n >= 4) {
    groupSize = Math.max(1, Math.round(n * 0.27));
    if (groupSize * 2 > n) groupSize = Math.floor(n / 2);
    groupSize = Math.max(groupSize, 1);
    const ranked = [...validRows].sort((a, b) => b.nilai - a.nilai);
    const upper = ranked.slice(0, groupSize);
    const lower = ranked.slice(Math.max(ranked.length - groupSize, groupSize));
    upperCorrect = upper.filter((r) => r.correct).length;
    lowerCorrect = lower.filter((r) => r.correct).length;
    d = upperCorrect / groupSize - lowerCorrect / groupSize;
  }

  let r = null;
  let tValue = null;
  let validity = 'Data Belum Memadai';
  if (dichotomous && n >= 5 && p !== null && p > 0 && p < 1) {
    const sd = Math.sqrt(variance(validRows.map((x) => x.nilai)));
    if (sd > 0) {
      const m1 = mean(validRows.filter((x) => x.correct).map((x) => x.nilai));
      const m0 = mean(validRows.filter((x) => !x.correct).map((x) => x.nilai));
      r = ((m1 - m0) / sd) * Math.sqrt(p * (1 - p));
      if (n > 2 && Math.abs(r) < 1) tValue = r * Math.sqrt((n - 2) / (1 - r * r));
      validity = n >= 10 && tValue !== null && Math.abs(tValue) >= 1.96 ? 'Valid' : 'Tidak Valid';
    }
  }

  let options = [];
  if (question?.tipe_soal === 'Pilihan Ganda') {
    options = OPTION_LETTERS.map((letter) => {
      const text = question[`pilihan_${letter.toLowerCase()}`] || '';
      return text ? { letter, text, count: 0, percent: 0 } : null;
    }).filter(Boolean);
    validRows.forEach((row) => {
      const letter = row.value.charAt(0);
      const opt = options.find((o) => o.letter === letter);
      if (opt) opt.count += 1;
    });
    options.forEach((o) => {
      o.percent = n > 0 ? (o.count / n) * 100 : 0;
      o.isKey = o.letter === key.charAt(0);
      if (o.isKey) o.status = 'KUNCI';
      else if (o.count === 0) o.status = 'TIDAK BERFUNGSI';
      else if (o.percent < 5) o.status = 'PERLU DIEVALUASI';
      else o.status = 'BAIK';
    });
  }

  let recommendation = 'PERLU DITINJAU';
  if (!dichotomous) {
    recommendation = 'URAIAN';
  } else if (n < 4 || d === null || p === null) {
    recommendation = 'PERLU DITINJAU';
  } else if (d < 0 || (d < 0.2 && validity === 'Tidak Valid')) {
    recommendation = 'DIBUANG';
  } else if (p >= 0.31 && p <= 0.7 && d >= 0.4 && validity === 'Valid') {
    recommendation = 'DIPERTAHANKAN';
  } else {
    recommendation = 'DIREVISI';
  }

  // Pengecoh yang tidak berfungsi baru dijadikan dasar revisi bila sampel cukup besar
  const deadOptions = options.filter((o) => !o.isKey && o.status === 'TIDAK BERFUNGSI');
  if (recommendation === 'DIPERTAHANKAN' && n >= 20 && deadOptions.length > 0) recommendation = 'DIREVISI';

  return {
    id: question.id,
    nomor: question.nomor_soal,
    tipe: question.tipe_soal,
    pertanyaan: question.pertanyaan,
    kunci: question.jawaban_benar,
    bobot: num(question.bobot) || 1,
    options,
    validCount: n,
    benar,
    salah: n - benar,
    p,
    kategoriKesukaran: difficultyCategory(p),
    groupSize,
    upperCorrect,
    lowerCorrect,
    d,
    kategoriDayaPembeda: discriminationCategory(d),
    r,
    tValue,
    validity,
    recommendation,
  };
}

function calcReliability(questions, participants) {
  const dich = questions.filter(isDichotomous);
  const base = { k: dich.length, method: 'KR-20 (Kuder-Richardson 20)' };
  if (dich.length < 2) return { ...base, value: null, category: 'Data Belum Memadai', reason: 'Jumlah soal dikotomis kurang dari 2' };

  const totals = participants
    .map((p) => {
      let score = 0;
      let answeredAny = false;
      dich.forEach((q) => {
        const raw = p.answers?.[q.id];
        if (raw === undefined || raw === null || String(raw).trim() === '' || raw === '__WAKTU_HABIS__') return;
        answeredAny = true;
        if (String(raw).trim().toUpperCase() === String(q.jawaban_benar ?? '').trim().toUpperCase()) score += 1;
      });
      return { score, answeredAny };
    })
    .filter((x) => x.answeredAny)
    .map((x) => x.score);

  if (totals.length < 2) return { ...base, value: null, category: 'Data Belum Memadai', reason: 'Jawaban peserta belum memadai' };

  const st2 = variance(totals);
  if (st2 <= 0) return { ...base, value: null, category: 'Data Belum Memadai', reason: 'Variasi skor total nol' };

  let sumPQ = 0;
  dich.forEach((q) => {
    let n = 0;
    let benar = 0;
    participants.forEach((p) => {
      const raw = p.answers?.[q.id];
      if (raw === undefined || raw === null || String(raw).trim() === '' || raw === '__WAKTU_HABIS__') return;
      n += 1;
      if (String(raw).trim().toUpperCase() === String(q.jawaban_benar ?? '').trim().toUpperCase()) benar += 1;
    });
    if (n > 0) {
      const pItem = benar / n;
      sumPQ += pItem * (1 - pItem);
    }
  });

  const value = (dich.length / (dich.length - 1)) * (1 - sumPQ / st2);
  const rounded = Math.round(value * 1000) / 1000;
  let category = 'Sangat Rendah';
  if (rounded >= 0.8) category = 'Sangat Tinggi';
  else if (rounded >= 0.6) category = 'Tinggi';
  else if (rounded >= 0.4) category = 'Cukup';
  else if (rounded >= 0.2) category = 'Rendah';

  return { ...base, value: rounded, category, reason: null, n: totals.length };
}

export function analyzeExam({ exam, questions = [], results = [], students = [] }) {
  const studentMap = new Map(students.map((s) => [s.id, s]));
  const finished = results.filter((r) => r.status === 'Selesai');

  const participants = finished.map((r) => ({
    id: r.id,
    siswa_id: r.siswa_id,
    nama: studentMap.get(r.siswa_id)?.nama || r.siswa_nama || r.siswa_id || '-',
    nilai: num(r.nilai),
    answers: parseAnswers(r.jawaban),
  }));

  const sortedQuestions = [...questions].sort((a, b) => num(a.nomor_soal) - num(b.nomor_soal));
  const items = sortedQuestions.map((q) => analyzeItem(q, participants));

  const values = participants.map((p) => p.nilai);
  const passing = num(exam?.passing_grade ?? 75);
  const tuntas = values.filter((v) => v >= passing).length;

  const stats = {
    peserta: participants.length,
    jumlahSoal: sortedQuestions.length,
    rataRata: values.length ? Math.round(mean(values) * 100) / 100 : null,
    tertinggi: values.length ? Math.max(...values) : null,
    terendah: values.length ? Math.min(...values) : null,
    stdDev: values.length ? Math.round(Math.sqrt(variance(values)) * 100) / 100 : null,
    tuntas,
    ketuntasan: values.length ? Math.round((tuntas / values.length) * 10000) / 100 : null,
    passing,
  };

  const reliability = calcReliability(sortedQuestions, participants);

  const warnings = [];
  if (participants.length === 0) warnings.push('Belum ada peserta yang menyelesaikan ujian.');
  else if (participants.length < 10) warnings.push('Jumlah peserta kurang dari 10, hasil daya pembeda dan validitas kurang stabil.');
  if (sortedQuestions.length === 0) warnings.push('Ujian ini belum memiliki soal.');
  if (sortedQuestions.some((q) => !q.jawaban_benar)) warnings.push('Ada soal yang belum memiliki kunci jawaban.');

  const distribution = {
    dipertahankan: items.filter((i) => i.recommendation === 'DIPERTAHANKAN').length,
    direvisi: items.filter((i) => i.recommendation === 'DIREVISI').length,
    dibuang: items.filter((i) => i.recommendation === 'DIBUANG').length,
    ditinjau: items.filter((i) => i.recommendation === 'PERLU DITINJAU').length,
  };

  return { participants, items, stats, reliability, warnings, distribution };
}

export const RECOMMENDATION_STYLE = {
  DIPERTAHANKAN: 'bg-green-100 text-green-700 border-green-300',
  DIREVISI: 'bg-amber-100 text-amber-700 border-amber-300',
  DIBUANG: 'bg-red-100 text-red-700 border-red-300',
  'PERLU DITINJAU': 'bg-blue-100 text-blue-700 border-blue-300',
  URAIAN: 'bg-slate-100 text-slate-600 border-slate-300',
};

export const pct = (v, digits = 1) => (v === null || v === undefined || Number.isNaN(v) ? '-' : `${Number(v).toFixed(digits)}%`);
export const ratio = (v, digits = 3) => (v === null || v === undefined || Number.isNaN(v) ? '-' : Number(v).toFixed(digits));