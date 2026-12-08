const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

export function hariOf(dateStr) {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  return Number.isNaN(d.getTime()) ? '' : HARI[d.getDay()];
}

export function formatTanggal(dateStr) {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatHariTanggal(dateStr) {
  if (!dateStr) return '';
  return `${hariOf(dateStr)}, ${formatTanggal(dateStr)}`;
}

// Field ID guru yang dinilai berbeda antara supervisi dan observasi sejawat
export const teacherIdOf = (cfg, rec) => (cfg.type === 'supervision' ? rec.teacher_id : rec.observed_teacher_id);
export const teacherField = (cfg) => (cfg.type === 'supervision' ? 'teacher_id' : 'observed_teacher_id');