import { INSTRUMENTS } from './instruments';

export const indicatorKey = (sectionId, n) => `${sectionId}.${n}`;

export function getPredicate(cfg, final) {
  if (!cfg.predicates) return '';
  if (final >= 91) return 'Sangat Baik';
  if (final >= 81) return 'Baik';
  if (final >= 71) return 'Cukup';
  return 'Perlu Bimbingan';
}

// Semua nilai dihitung dari skor indikator; tidak pernah menerima total dari input manual.
export function computeScores(cfg, scores = {}) {
  const sectionScores = {};
  let total = 0;
  let answered = 0;
  let count = 0;
  const missing = [];
  cfg.sections.forEach((sec) => {
    let sub = 0;
    const miss = [];
    sec.indicators.forEach((_, i) => {
      count += 1;
      const s = Number(scores[indicatorKey(sec.id, i + 1)]?.score);
      if (s >= 1 && s <= 4) {
        sub += s;
        answered += 1;
      } else {
        miss.push(i + 1);
      }
    });
    sectionScores[sec.id] = { score: sub, max: sec.indicators.length * 4 };
    if (miss.length) missing.push({ section: sec, numbers: miss });
    total += sub;
  });
  const final = Math.round((total / cfg.maxScore) * 10000) / 100;
  return { sectionScores, total, final, predicate: getPredicate(cfg, final), answered, count, missing };
}

const filled = (v) => typeof v === 'string' && v.trim().length > 0;

export function validateRecord(cfg, rec) {
  const issues = [];
  const isSup = cfg.type === 'supervision';
  const idChecks = isSup
    ? [['teacher_id', 'Nama guru'], ['subject_id', 'Mata pelajaran'], ['class_id', 'Kelas'], ['semester', 'Semester'], ['tanggal', 'Hari/Tanggal'], ['jam_pelajaran', 'Jam pelajaran'], ['materi', 'Materi pembelajaran']]
    : [['observed_teacher_id', 'Guru yang diobservasi'], ['observer_teacher_id', 'Guru sejawat/observer'], ['subject_id', 'Mata pelajaran'], ['class_id', 'Kelas'], ['semester', 'Semester'], ['tanggal', 'Hari/Tanggal'], ['jam_pelajaran', 'Jam pelajaran'], ['materi', 'Materi/topik pembelajaran'], ['model_metode', 'Model/metode pembelajaran']];
  idChecks.forEach(([k, label]) => {
    if (!filled(rec[k])) issues.push({ step: 'identity', text: `Identitas: ${label} belum diisi` });
  });
  if (!isSup && rec.observed_teacher_id && rec.observed_teacher_id === rec.observer_teacher_id) {
    issues.push({ step: 'identity', text: 'Identitas: observer tidak boleh sama dengan guru yang diobservasi' });
  }
  const calc = computeScores(cfg, rec.scores);
  calc.missing.forEach((m) => {
    issues.push({ step: m.section.id, text: `${m.section.title}: indikator no. ${m.numbers.join(', ')} belum dinilai` });
  });
  cfg.refleksiFields.forEach((f) => {
    if (!filled(rec.refleksi?.[f.key])) issues.push({ step: 'refleksi', text: `${cfg.refleksiTitle}: "${f.label}" belum diisi` });
  });
  const fu = (rec.followups || []).filter((r) => filled(r.temuan) || filled(r.rencana));
  if (!fu.length || fu.some((r) => !filled(r.temuan) || !filled(r.rencana))) {
    issues.push({ step: 'tindak', text: `${cfg.followTitle}: minimal satu baris dengan temuan dan rencana perbaikan terisi lengkap` });
  }
  if (isSup && !(rec.catatan?.tindak_lanjut || []).length) {
    issues.push({ step: 'catatan', text: `${cfg.catatanTitle}: pilih minimal satu Tindak Lanjut` });
  }
  return issues;
}

export function scoreSummary(cfg, rec) {
  return computeScores(cfg, rec.scores || {});
}

export { INSTRUMENTS };