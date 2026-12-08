export const SESI_OPTIONS = [1, 2, 3, 4];
export const STATUS_OPTIONS = ['Terjadwal', 'Berlangsung', 'Selesai', 'Dibatalkan'];
export const JAM_LABELS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
export const RUANG_OPTIONS = ['Ruang 1', 'Ruang 2', 'Ruang 3', 'Ruang 4', 'Ruang 5', 'Ruang 6'];

export const formatTime = (t) => (t ? t.replace(':', '.') : '');
export const formatRange = (a, b) => (a && b ? `${formatTime(a)} - ${formatTime(b)}` : '-');

export const emptyJamRows = (count = 3) =>
  Array.from({ length: Math.max(1, count) }, (_, i) => ({
    label: JAM_LABELS[i] || String(i + 1),
    pairs: [{ kelas_id: '', mapel: '' }],
    mulai: '',
    selesai: '',
    rooms: [{ ruangan: '', pengawas: '' }],
  }));

// Daftar ruang + pengawas satu jam. Mendukung bentuk lama (teks dipisah koma / newline).
export const roomsOf = (row) => {
  if (Array.isArray(row?.rooms) && row.rooms.length > 0) {
    return row.rooms
      .map((r) => ({ ruangan: r.ruangan || '', pengawas: r.pengawas || '' }))
      .filter((r) => r.ruangan || r.pengawas);
  }
  const ruangList = String(row?.ruangan || '').split(',').map((s) => s.trim()).filter(Boolean);
  const pengawasList = String(row?.pengawas || '').split('\n').map((s) => s.trim()).filter(Boolean);
  const total = Math.max(ruangList.length, pengawasList.length);
  if (total === 0) return [];
  return Array.from({ length: total }, (_, i) => ({
    ruangan: ruangList[i] || '',
    pengawas: pengawasList[i] || '',
  }));
};

export const getSesiNumber = (item) => {
  if (item?.sesi) return Number(item.sesi);
  for (let n = 1; n <= 4; n++) {
    if (item?.[`sesi${n}_jam1_mulai`] || item?.[`sesi${n}_jam2_mulai`]) return n;
  }
  return 1;
};

// Baris JAM untuk satu jadwal: pakai jam_list bila ada, jika tidak turunkan dari field sesi lama
export const getJamRows = (item) => {
  if (Array.isArray(item?.jam_list) && item.jam_list.length > 0) {
    return item.jam_list.map((j, i) => {
      const rooms = roomsOf({
        rooms: j.rooms,
        ruangan: j.ruangan || item.ruangan || '',
        pengawas: j.pengawas || item.pengawas || '',
      });
      return {
        label: JAM_LABELS[i] || String(i + 1),
        mulai: j.mulai || '',
        selesai: j.selesai || '',
        mapel: j.mapel || '',
        mapel_per_kelas: j.mapel_per_kelas || {},
        kelas_id: j.kelas_id || Object.keys(j.mapel_per_kelas || {})[0] || '',
        rooms,
        ruangan: rooms.map((r) => r.ruangan).filter(Boolean).join(', ') || j.ruangan || item.ruangan || '',
        pengawas: rooms.map((r) => r.pengawas).filter(Boolean).join('\n') || j.pengawas || item.pengawas || '',
      };
    });
  }

  const n = getSesiNumber(item);
  const mapelList = (item?.mata_pelajaran || '').split('\n').filter(Boolean);
  const rows = [];
  for (let k = 1; k <= 3; k++) {
    const mulai = item?.[`sesi${n}_jam${k}_mulai`] || '';
    const selesai = item?.[`sesi${n}_jam${k}_selesai`] || '';
    if (!mulai && !selesai) continue;
    rows.push({
      label: JAM_LABELS[k - 1],
      mulai,
      selesai,
      mapel: mapelList[k - 1] || '',
      mapel_per_kelas: {},
      kelas_id: '',
      ruangan: item?.ruangan || '',
      pengawas: item?.pengawas || '',
    });
  }
  if (rows.length === 0) {
    rows.push({
      label: 'I',
      mulai: '',
      selesai: '',
      mapel: item?.mata_pelajaran || '',
      mapel_per_kelas: {},
      kelas_id: '',
      ruangan: item?.ruangan || '',
      pengawas: item?.pengawas || '',
    });
  }
  return rows;
};

export const buildJamRowsFromItem = (item) => {
  const rows = getJamRows(item);
  const total = Math.max(3, rows.length);
  return Array.from({ length: total }, (_, i) => {
    const row = rows[i];
    const per = cleanPerKelas(row?.mapel_per_kelas || {});
    const pairs = Object.keys(per).map((id) => ({ kelas_id: id, mapel: per[id] }));
    if (pairs.length === 0) pairs.push({ kelas_id: row?.kelas_id || '', mapel: row?.mapel || '' });
    const rooms = roomsOf(row || {});
    return {
      label: JAM_LABELS[i] || String(i + 1),
      pairs,
      mulai: row?.mulai || '',
      selesai: row?.selesai || '',
      rooms: rooms.length > 0 ? rooms : [{ ruangan: '', pengawas: '' }],
    };
  });
};

// Daftar mapel satu jam, dipecah per kelas. filterKelasIds dipakai siswa (hanya kelasnya).
export const mapelLinesForJam = (jam, classes = [], filterKelasIds = []) => {
  const per = jam?.mapel_per_kelas || {};
  const ids = filterKelasIds && filterKelasIds.length ? filterKelasIds : Object.keys(per);
  const lines = ids
    .map((id) => ({
      kelas: classes.find((c) => c.id === id)?.nama_kelas || '',
      mapel: per[id] || '',
    }))
    .filter((l) => l.mapel);
  if (lines.length > 0) return lines;
  return jam?.mapel ? [{ kelas: '', mapel: jam.mapel }] : [];
};

export const jamMapelText = (jam, classes = [], filterKelasIds = []) => {
  const lines = mapelLinesForJam(jam, classes, filterKelasIds);
  if (lines.length === 0) return '-';
  return lines.map((l) => (l.kelas ? `${l.kelas}: ${l.mapel}` : l.mapel)).join('\n');
};

const cleanPerKelas = (per = {}) =>
  Object.entries(per).reduce((acc, [id, val]) => {
    if (val) acc[id] = val;
    return acc;
  }, {});

// Susun payload: jam_list + field sesi lama tetap diisi agar halaman lain (kartu/daftar hadir) jalan
export const buildSchedulePayload = (form) => {
  const sesi = Number(form.sesi) || 1;
  const jamList = (form.jam_list || [])
    .map((j) => {
      const pairs = (j.pairs || [])
        .map((p) => ({ kelas_id: p.kelas_id || '', mapel: p.mapel || '' }))
        .filter((p) => p.kelas_id || p.mapel);
      const per = pairs.length > 0
        ? pairs.reduce((acc, p) => { if (p.kelas_id && p.mapel) acc[p.kelas_id] = p.mapel; return acc; }, {})
        : cleanPerKelas(j.mapel_per_kelas);
      const first = pairs.find((p) => p.mapel) || pairs[0] || {};
      const rooms = roomsOf(j);
      return {
        kelas_id: first.kelas_id || j.kelas_id || '',
        mulai: j.mulai || '',
        selesai: j.selesai || '',
        mapel: first.mapel || j.mapel || '',
        mapel_per_kelas: per,
        rooms,
        ruangan: rooms.map((r) => r.ruangan).filter(Boolean).join(', '),
        pengawas: rooms.map((r) => r.pengawas).filter(Boolean).join('\n'),
      };
    })
    .filter((j) => j.mulai || j.selesai || j.mapel || j.kelas_id || Object.keys(j.mapel_per_kelas).length > 0);

  const allMapel = [];
  jamList.forEach((j) => {
    Object.values(j.mapel_per_kelas).forEach((m) => allMapel.push(m));
    if (j.mapel) allMapel.push(j.mapel);
  });
  const uniqueMapel = [...new Set(allMapel.filter(Boolean))];

  // Kelas peserta, ruang, dan pengawas diturunkan dari tiap jam
  const kelasIds = [...new Set(jamList.map((j) => j.kelas_id).filter(Boolean))];
  const ruangan = jamList.map((j) => j.ruangan).find(Boolean) || form.ruangan || '';
  const pengawas = [...new Set(jamList.map((j) => j.pengawas).filter(Boolean))].join('\n');

  const payload = {
    ...form,
    sesi,
    status: form.status || 'Terjadwal',
    jam_list: jamList,
    kelas_ids: kelasIds.length > 0 ? kelasIds : (form.kelas_ids || []),
    ruangan,
    pengawas: pengawas || form.pengawas || '',
    mata_pelajaran: uniqueMapel.join('\n'),
  };

  for (let n = 1; n <= 4; n++) {
    for (let k = 1; k <= 3; k++) {
      payload[`sesi${n}_jam${k}_mulai`] = '';
      payload[`sesi${n}_jam${k}_selesai`] = '';
    }
  }
  jamList.slice(0, 3).forEach((j, i) => {
    payload[`sesi${sesi}_jam${i + 1}_mulai`] = j.mulai || '';
    payload[`sesi${sesi}_jam${i + 1}_selesai`] = j.selesai || '';
  });

  return payload;
};

const toMin = (t) => {
  if (!t || !/^\d{1,2}:\d{2}/.test(t)) return null;
  const [h, m] = t.split(':').map(Number);
  return h * 60 + (m || 0);
};

const pengawasOf = (item) =>
  String(item?.pengawas || '')
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean);

/**
 * Validasi form jadwal ujian.
 * Tiap jam berisi kelas, mapel, waktu, ruang, dan pengawas.
 * Mengembalikan array pesan kesalahan (kosong = valid).
 */
export const validateScheduleForm = ({ formData, jamRows, schedules = [], classes = [], editingId }) => {
  const errors = [];

  if (!formData.nama_ujian) errors.push('Nama ujian wajib dipilih.');
  if (!formData.hari) errors.push('Hari ujian wajib dipilih.');
  if (!formData.tanggal) errors.push('Tanggal ujian wajib diisi.');

  const pengawasList = pengawasOf({ pengawas: formData.pengawas });
  const duplikatPengawas = pengawasList.filter((p, i) => pengawasList.indexOf(p) !== i);
  if (duplikatPengawas.length > 0) {
    errors.push(`Pengawas ganda pada sesi ini: ${[...new Set(duplikatPengawas)].join(', ')}.`);
  }

  const slots = [];
  jamRows.forEach((row, idx) => {
    const label = JAM_LABELS[idx] || String(idx + 1);
    const pairs = (row.pairs || []).filter((p) => p.kelas_id || p.mapel);
    const hasAny = pairs.length > 0 || row.mulai || row.selesai;
    if (!hasAny) return;

    pairs.forEach((p) => {
      if (!p.kelas_id) errors.push(`Jam ${label}: kelas wajib dipilih.`);
      if (!p.mapel) errors.push(`Jam ${label}: mata pelajaran wajib dipilih.`);
    });

    const kelasSlot = pairs.map((p) => p.kelas_id).filter(Boolean);
    const ganda = kelasSlot.filter((id, i) => kelasSlot.indexOf(id) !== i);
    if (ganda.length > 0) {
      const nama = [...new Set(ganda)].map((id) => classes.find((c) => c.id === id)?.nama_kelas || 'kelas').join(', ');
      errors.push(`Jam ${label}: ${nama} dipilih lebih dari sekali.`);
    }

    const mulai = toMin(row.mulai);
    const selesai = toMin(row.selesai);
    if (mulai == null || selesai == null) {
      errors.push(`Jam ${label}: waktu mulai dan selesai wajib diisi.`);
      return;
    }
    if (mulai >= selesai) {
      errors.push(`Jam ${label}: waktu mulai harus lebih awal dari waktu selesai.`);
      return;
    }

    slots.push({ label, mulai, selesai, kelas_ids: kelasSlot, rooms: roomsOf(row) });
  });

  if (slots.length === 0) errors.push('Tambahkan minimal satu jam ujian.');

  // Tabrakan waktu yang memakai ruang yang sama di dalam jadwal ini
  const ruangDipakai = (slot) => slot.rooms.map((r) => r.ruangan).filter(Boolean);
  for (let i = 0; i < slots.length; i++) {
    for (let j = i + 1; j < slots.length; j++) {
      const sama = ruangDipakai(slots[i]).filter((r) => ruangDipakai(slots[j]).includes(r));
      const tumpang = slots[i].mulai < slots[j].selesai && slots[j].mulai < slots[i].selesai;
      if (sama.length > 0 && tumpang) {
        errors.push(`Jam ${slots[i].label} dan Jam ${slots[j].label} saling bertabrakan di ${[...new Set(sama)].join(', ')}.`);
      }
    }
  }

  // Benturan dengan jadwal lain pada tanggal + sesi yang sama
  const others = schedules.filter((s) => s.id !== editingId);
  const sameDay = others.filter((s) => {
    if (formData.tanggal && s.tanggal) return s.tanggal === formData.tanggal;
    return s.hari === formData.hari;
  });
  const sameSesi = sameDay.filter((s) => getSesiNumber(s) === Number(formData.sesi));

  sameSesi.forEach((s) => {
    const otherRows = getJamRows(s);
    const otherRooms = new Set([
      ...roomsOf(s).map((r) => r.ruangan),
      ...otherRows.flatMap((r) => (r.rooms || []).map((x) => x.ruangan)),
    ].filter(Boolean));
    const otherKelas = new Set([
      ...(s.kelas_ids || []),
      ...otherRows.map((r) => r.kelas_id),
    ].filter(Boolean));

    slots.forEach((slot) => {
      const bentrokRuang = ruangDipakai(slot).filter((r) => otherRooms.has(r));
      if (bentrokRuang.length > 0) {
        errors.push(`${[...new Set(bentrokRuang)].join(', ')} sudah dipakai pada Sesi ${formData.sesi} oleh "${s.nama_ujian || 'ujian lain'}".`);
      }
      const bentrok = slot.kelas_ids.filter((id) => otherKelas.has(id));
      if (bentrok.length > 0) {
        const nama = bentrok.map((id) => classes.find((c) => c.id === id)?.nama_kelas || 'Kelas').join(', ');
        errors.push(`${nama} (Jam ${slot.label}) sudah punya jadwal pada Sesi ${formData.sesi} di ${s.ruangan || bentrokRuang[0] || 'ruang lain'}.`);
      }
    });

    const bentrokPengawas = pengawasList.filter((p) => pengawasOf(s).includes(p));
    if (bentrokPengawas.length > 0) {
      errors.push(`Pengawas ${[...new Set(bentrokPengawas)].join(', ')} sudah bertugas pada Sesi ${formData.sesi} di ${s.ruangan || 'ruang lain'}.`);
    }
  });

  return [...new Set(errors)];
};