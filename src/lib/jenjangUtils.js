// Utilitas penyesuaian jenjang sekolah untuk soal tes
// SD = setara SD/MI/Paket A
// SMP = setara SMP/MTs/Paket B
// SMA = setara SMA/SMK/MA/Paket C

export const JENJANG_LEVELS = [
  { value: '', label: 'Semua Jenjang', short: 'Universal' },
  { value: 'SD', label: 'SD / MI / Paket A', short: 'SD' },
  { value: 'SMP', label: 'SMP / MTs / Paket B', short: 'SMP' },
  { value: 'SMA', label: 'SMA / SMK / MA / Paket C', short: 'SMA' },
];

// Mapping dari jenjang sekolah (SchoolProfile) / paket kelas ke level soal
export function mapJenjangToLevel(jenjang) {
  const map = {
    'SD': 'SD',
    'MI': 'SD',
    'Paket A': 'SD',
    'SMP': 'SMP',
    'MTs': 'SMP',
    'Paket B': 'SMP',
    'SMA': 'SMA',
    'SMK': 'SMA',
    'MA': 'SMA',
    'Paket C': 'SMA',
  };
  return map[jenjang] || '';
}

// Tentukan level jenjang siswa berdasarkan profil sekolah dan kelas siswa
export function getStudentLevel(schoolProfile, studentClass) {
  if (!schoolProfile) return '';

  // PKBM: gunakan paket atau tingkat kelas
  if (schoolProfile.jenis_sekolah === 'PKBM') {
    if (studentClass?.paket) return mapJenjangToLevel(studentClass.paket);
    if (studentClass?.tingkat) return mapJenjangToLevel(studentClass.tingkat);
    return '';
  }

  // Sekolah reguler: gunakan jenjang sekolah
  return mapJenjangToLevel(schoolProfile.jenjang);
}

// Filter soal berdasarkan level siswa (soal universal selalu tampil)
export function filterByLevel(questions, studentLevel) {
  if (!studentLevel) return questions;
  return questions.filter(q => !q.jenjang || q.jenjang === studentLevel);
}

export function getJenjangLabel(jenjang) {
  const found = JENJANG_LEVELS.find(j => j.value === jenjang);
  return found ? found.short : 'Universal';
}