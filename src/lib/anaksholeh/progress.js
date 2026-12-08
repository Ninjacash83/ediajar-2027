import moment from 'moment';

export const isoDate = (d = new Date()) => moment(d).format('YYYY-MM-DD');
export const monthKey = (d = new Date()) => moment(d).format('YYYY-MM');
export const today = () => isoDate();

export function rangeFor(mode, ref = new Date()) {
  const m = moment(ref);
  if (mode === 'harian') return { start: m.format('YYYY-MM-DD'), end: m.format('YYYY-MM-DD') };
  if (mode === 'mingguan') return { start: m.clone().startOf('isoWeek').format('YYYY-MM-DD'), end: m.clone().endOf('isoWeek').format('YYYY-MM-DD') };
  if (mode === 'bulanan') return { start: m.clone().startOf('month').format('YYYY-MM-DD'), end: m.clone().endOf('month').format('YYYY-MM-DD') };
  if (mode === 'semester') {
    const start = m.month() >= 6 ? m.clone().month(6).startOf('month') : m.clone().month(0).startOf('month');
    return { start: start.format('YYYY-MM-DD'), end: m.clone().add(5, 'month').endOf('month').format('YYYY-MM-DD') };
  }
  if (mode === 'tahunan') return { start: m.clone().startOf('year').format('YYYY-MM-DD'), end: m.clone().endOf('year').format('YYYY-MM-DD') };
  return { start: m.format('YYYY-MM-DD'), end: m.format('YYYY-MM-DD') };
}

export const inRange = (dateStr, range) => !!dateStr && dateStr >= range.start && dateStr <= range.end;

export const isApproved = (log) => log?.status === 'Approved';

// Progress = aktivitas TERVERIFIKASI / target. Null bila target tidak tersedia (tidak menampilkan persentase palsu).
export function progressOf(done, target) {
  if (!target || target <= 0) return null;
  return Math.min(100, Math.round((done / target) * 100));
}

export function countByHabit(logs = [], range) {
  const map = {};
  logs.forEach((log) => {
    if (!isApproved(log) || !inRange(log.tanggal, range)) return;
    const key = log.habit_kode || 'lainnya';
    map[key] = (map[key] || 0) + 1;
  });
  return map;
}

export function habitProgress(logs = [], habits = [], range) {
  const counts = countByHabit(logs, range);
  return habits.map((habit) => {
    const done = counts[habit.kode] || 0;
    const target = Number(habit.target_mingguan) || 0;
    return { habit, done, target, pct: progressOf(done, target) };
  });
}

export function totalWeeklyTarget(habits = []) {
  return habits.reduce((sum, h) => sum + (Number(h.target_mingguan) || 0), 0);
}

// Program LKS yang relevan untuk siswa pada suatu tanggal & agama
export function relevantPrograms(programs = [], { agama, date = isoDate() } = {}) {
  return programs.filter((p) => {
    if (p.aktif === false) return false;
    const isRamadan = p.tipe === 'Ramadan';
    if (isRamadan && agama && agama !== 'Islam') return false;
    if (p.tipe === 'Tahunan') return true;
    return (!p.tanggal_mulai || p.tanggal_mulai <= date) && (!p.tanggal_selesai || p.tanggal_selesai >= date);
  });
}

export function activeProgramFor(programs = [], { agama, date = isoDate() } = {}) {
  const list = relevantPrograms(programs, { agama, date });
  const ramadan = list.find((p) => p.tipe === 'Ramadan');
  if (ramadan) return ramadan;
  return list.find((p) => p.tipe === 'Reguler 11 Bulan') || list.find((p) => p.tipe === 'Tahunan') || null;
}

export function programStats(logs = [], program, range) {
  const done = logs.filter((l) => isApproved(l) && (!program || l.program_id === program.id || l.program_nama === program?.nama) && inRange(l.tanggal, range)).length;
  const pending = logs.filter((l) => !isApproved(l) && l.status !== 'Ditolak' && (!program || l.program_id === program.id || l.program_nama === program?.nama)).length;
  const target = Number(program?.target_mingguan) || 0;
  return { done, pending, target, pct: progressOf(done, target) };
}

export function habitKegiatan(program, habitKode) {
  return (program?.kegiatan || []).filter((k) => k.habit_kode === habitKode);
}