/**
 * Cek apakah dua slot waktu tumpang tindih
 */
export function isTimeOverlap(start1, end1, start2, end2) {
  return (
    (start1 >= start2 && start1 < end2) ||
    (end1 > start2 && end1 <= end2) ||
    (start1 <= start2 && end1 >= end2)
  );
}

/**
 * Cek bentrok jadwal baru terhadap daftar jadwal yang sudah ada.
 * @param {Object} newData - { hari, jam_mulai, jam_selesai, kelas_id, guru_id, jenis_slot }
 * @param {Array} existingSchedules - Array jadwal pembanding
 * @param {Object} lookups - { classes, teachers } untuk pesan error ramah
 * @param {string} excludeId - ID jadwal yang sedang diedit (opsional)
 * @returns {string} Pesan error jika bentrok, string kosong jika aman
 */
export function checkScheduleConflict(newData, existingSchedules, lookups = {}, excludeId = null) {
  const isPelajaran = !newData.jenis_slot || newData.jenis_slot === 'Pelajaran';

  const conflicts = existingSchedules.filter(s => {
    if (excludeId && s.id === excludeId) return false;
    if (s.hari !== newData.hari) return false;

    if (!isTimeOverlap(newData.jam_mulai, newData.jam_selesai, s.jam_mulai, s.jam_selesai)) return false;

    const sIsPelajaran = !s.jenis_slot || s.jenis_slot === 'Pelajaran';

    const kelasConflict = isPelajaran && sIsPelajaran && s.kelas_id === newData.kelas_id;
    const guruConflict = isPelajaran && sIsPelajaran && newData.guru_id && s.guru_id && s.guru_id === newData.guru_id;

    return kelasConflict || guruConflict;
  });

  if (conflicts.length > 0) {
    const conflict = conflicts[0];
    const { classes = [], teachers = [] } = lookups;
    const conflictClass = classes.find(c => c.id === conflict.kelas_id)?.nama_kelas;
    const conflictTeacher = teachers.find(t => t.id === conflict.guru_id)?.nama;

    if (conflict.kelas_id === newData.kelas_id) {
      return `Bentrok! ${conflictClass || 'Kelas'} sudah memiliki jadwal pada waktu tersebut.`;
    }
    if (conflict.guru_id === newData.guru_id) {
      return `Bentrok! ${conflictTeacher || 'Guru'} sudah mengajar pada waktu tersebut.`;
    }
  }
  return '';
}