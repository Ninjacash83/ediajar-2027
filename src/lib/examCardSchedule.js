/**
 * Utilitas penyaringan mata pelajaran pada jadwal ujian berdasarkan kelas peserta.
 * Data ExamSchedule menyimpan mapel dalam satu kolom (dipisah newline) dengan
 * penanda kelas di akhir nama, mis. "Matematika 10", "PKN 11", "Bahasa Sunda XII".
 */

const ROMAN_TO_LEVEL = {
  I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12,
};
const LEVEL_TO_ROMAN = {
  1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V', 6: 'VI', 7: 'VII', 8: 'VIII', 9: 'IX', 10: 'X', 11: 'XI', 12: 'XII',
};

// Tingkat kelas dari nama kelas: "X" -> 10, "Kelas 11" -> 11, "XII AKL 1" -> 12
export function classLevel(className) {
  const s = String(className || '').toUpperCase().trim();
  if (!s) return null;
  const roman = s.match(/\b(XII|XI|X|IX|VIII|VII|VI|IV|V|III|II|I)\b/);
  if (roman) return ROMAN_TO_LEVEL[roman[1]];
  const num = s.match(/\b(1[0-2]|[1-9])\b/);
  return num ? Number(num[1]) : null;
}

function tokensForLevel(level) {
  if (!level) return [];
  return LEVEL_TO_ROMAN[level] ? [String(level), LEVEL_TO_ROMAN[level]] : [String(level)];
}

// Kumpulan penanda kelas yang dipakai di data jadwal (diambil dari daftar kelas aplikasi)
function markerTokens(classes) {
  const set = new Set();
  (classes || []).forEach((c) => tokensForLevel(classLevel(c?.nama_kelas)).forEach((t) => set.add(t)));
  return set;
}

/**
 * Mengembalikan daftar mapel yang relevan untuk satu kelas.
 * Mapel tanpa penanda kelas dianggap berlaku untuk semua kelas.
 */
export function subjectsForClass(mataPelajaran, className, classes) {
  const lines = String(mataPelajaran || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const target = new Set(tokensForLevel(classLevel(className)));
  if (target.size === 0) return lines;

  const markers = markerTokens(classes);
  if (markers.size === 0) return lines;

  const result = [];
  for (const line of lines) {
    const words = line.split(/\s+/);
    const lastToken = words[words.length - 1].replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    if (markers.has(lastToken)) {
      if (target.has(lastToken)) {
        const name = words.slice(0, -1).join(' ').replace(/[\s,.-]+$/, '').trim();
        if (name) result.push(name);
      }
      continue;
    }
    result.push(line);
  }
  return result;
}