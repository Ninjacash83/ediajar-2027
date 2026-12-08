// Penerapan verifikasi berjenjang dengan jejak audit (siapa, kapan, status, catatan).
export const VERIFIED_STATUS = ['Approved', 'Revisi', 'Ditolak'];

export function buildVerificationPayload(log, { status, catatan = '', oleh = '', peran = 'Guru' }) {
  const waktu = new Date().toISOString();
  const riwayat = [
    ...(log.riwayat || []),
    { waktu, oleh, peran, status, catatan },
  ];
  const payload = { status, riwayat };

  if (status === 'Approved' || status === 'Revisi' || status === 'Ditolak') {
    if (peran === 'Orang Tua') {
      payload.verifikator_ortu = oleh;
      payload.waktu_ortu = waktu;
      payload.catatan_ortu = catatan;
    } else {
      payload.verifikator_guru = oleh;
      payload.waktu_guru = waktu;
      payload.catatan_guru = catatan;
    }
  }

  // Verifikasi orang tua hanya membuka tahap guru, bukan menyetujui aktivitas
  if (status === 'Pending Guru' && peran === 'Orang Tua') {
    payload.verifikator_ortu = oleh;
    payload.waktu_ortu = waktu;
    payload.catatan_ortu = catatan;
  }

  return payload;
}

// Poin hanya dihitung sekali saat status Approved, dipakai untuk pencapaian (bukan kompetisi ibadah)
export function poinFor(log) {
  return log.status === 'Approved' ? Number(log.poin) || 1 : 0;
}