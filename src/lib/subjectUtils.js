const TINGKAT_BY_NUM = {
  '1': 'I', '2': 'II', '3': 'III', '4': 'IV', '5': 'V', '6': 'VI',
  '7': 'VII', '8': 'VIII', '9': 'IX', '10': 'X', '11': 'XI', '12': 'XII',
  VII: 'VII', VIII: 'VIII', IX: 'IX', X: 'X', XI: 'XI', XII: 'XII',
  I: 'I', II: 'II', III: 'III', IV: 'IV', V: 'V', VI: 'VI',
};

// Akhiran kelas: "Bahasa Indonesia 10", "Matematika XI", "IPA 12"
const SUFFIX_RE = /\s+(XII|XI|X|IX|VIII|VII|VI|IV|V|III|II|I|12|11|10|[1-9])$/i;

function suffixOf(name) {
  const raw = String(name || '').replace(/\s+/g, ' ').trim();
  const match = raw.match(SUFFIX_RE);
  return match ? { token: match[1], base: raw.slice(0, match.index).trim() } : null;
}

/** Nama mapel tanpa angka/tingkat kelas di belakangnya. */
export function baseSubjectName(name) {
  const found = suffixOf(name);
  if (!found || !found.base) return String(name || '').replace(/\s+/g, ' ').trim();
  return found.base;
}

/** Kelas yang cocok dengan angka/tingkat pada nama mapel lama. */
export function classesForName(name, classes = []) {
  const found = suffixOf(name);
  if (!found) return [];
  const token = found.token.toUpperCase();
  const tingkat = TINGKAT_BY_NUM[token] || token;
  return classes.filter((c) => {
    const tingkatKelas = String(c.tingkat || '').toUpperCase();
    const namaKelas = String(c.nama_kelas || '').toUpperCase();
    return tingkatKelas === tingkat || namaKelas.startsWith(token) || namaKelas.startsWith(tingkat + ' ');
  });
}

/** Daftar entitas yang menyimpan referensi ID mata pelajaran. */
export const MAPEL_REFERENCES = [
  { entity: 'Schedule', field: 'mapel_id' },
  { entity: 'StudentGrade', field: 'mapel_id' },
  { entity: 'TeachingJournal', field: 'mapel_id' },
  { entity: 'JournalAttendance', field: 'mapel_id' },
  { entity: 'Assignment', field: 'mata_pelajaran_id' },
  { entity: 'RPP', field: 'mata_pelajaran_id' },
  { entity: 'LearningMaterial', field: 'mata_pelajaran_id' },
  { entity: 'CBTExam', field: 'mata_pelajaran_id' },
  { entity: 'CBTBankQuestion', field: 'mata_pelajaran_id' },
];