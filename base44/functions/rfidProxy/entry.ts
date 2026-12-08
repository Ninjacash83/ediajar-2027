import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { secrets } from "base44:runtime";

// ===== Util: Waktu server Asia/Jakarta =====
function getJakartaNow() {
  const fmt = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  });
  const parts = fmt.formatToParts(new Date());
  const g = (t) => parts.find(p => p.type === t)?.value || '';
  return {
    date: `${g('year')}-${g('month')}-${g('day')}`,
    time: `${g('hour')}:${g('minute')}:${g('second')}`,
    hhmm: `${g('hour')}:${g('minute')}`,
  };
}

// ===== Proxy ke server API perangkat E-DIAJAR V6.3 (opsional, via secret) =====
async function proxyGet(path: string, timeoutMs = 8000) {
  const base = secrets.get("RFID_API_BASE_URL");
  if (!base) return { ok: false, status: 'offline', error: 'RFID_API_BASE_URL belum dikonfigurasi' };
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`, { signal: ctrl.signal });
    clearTimeout(t);
    const text = await res.text();
    return { ok: res.ok, status: 'online', text, code: res.status };
  } catch (e) {
    clearTimeout(t);
    return { ok: false, status: 'offline', error: e.message };
  }
}

function hashCode(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  return h;
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { action } = body;

    // ── STATUS perangkat ──
    if (action === 'status') {
      const jam = await proxyGet('mypres/jam.php', 5000);
      return Response.json({
        device_online: jam.ok,
        status: jam.ok ? 'online' : 'offline',
        server_time: jam.ok ? (jam.text || '').trim() : null,
        configured: !!secrets.get("RFID_API_BASE_URL"),
      });
    }

    // ── SERVER TIME ──
    if (action === 'server_time') {
      const jam = await proxyGet('mypres/jam.php', 5000);
      if (jam.ok && jam.text) {
        const jt = jam.text.trim();
        if (/^\d{2}:\d{2}/.test(jt)) return Response.json({ server_time: jt.slice(0, 8), source: 'device' });
      }
      const now = getJakartaNow();
      return Response.json({ server_time: now.time, source: 'fallback' });
    }

    // ── VALIDATE RFID (server = source of truth untuk identitas) ──
    if (action === 'validate_rfid') {
      const { rfid_uid } = body;
      if (!rfid_uid) return Response.json({ status: 'BELUM_DAFTAR', error: 'rfid_uid kosong' });
      const uid = String(rfid_uid).trim();
      const students = await base44.asServiceRole.entities.Student.filter({ rfid_uid: uid });
      if (students[0]) {
        const s = students[0];
        const classes = await base44.asServiceRole.entities.Class.filter({ id: s.kelas_id });
        return Response.json({
          status: 'BERHASIL', user_type: 'siswa', user_id: s.id, nama: s.nama,
          nis: s.nis || s.nisn || '', kelas: classes[0]?.nama_kelas || '',
          rfid_uid: uid, fingerprint_id: s.fingerprint_id || null,
          fingerprint_registered: !!s.fingerprint_id,
        });
      }
      const teachers = await base44.asServiceRole.entities.Teacher.filter({ rfid_uid: uid });
      if (teachers[0]) {
        const t = teachers[0];
        return Response.json({
          status: 'BERHASIL', user_type: 'guru', user_id: t.id, nama: t.nama,
          nip: t.nip || t.nuptk || '', jabatan: t.jabatan || 'Guru',
          rfid_uid: uid, fingerprint_id: t.fingerprint_id || null,
          fingerprint_registered: !!t.fingerprint_id,
        });
      }
      return Response.json({ status: 'BELUM_DAFTAR', rfid_uid: uid });
    }

    // ── VERIFY FINGERPRINT + catat presensi ──
    if (action === 'verify_fingerprint') {
      const { rfid_uid } = body;
      if (!rfid_uid) return Response.json({ status: 'GAGAL_2FA', error: 'rfid_uid kosong' });
      const uid = String(rfid_uid).trim();

      // 1. identifikasi via RFID
      const students = await base44.asServiceRole.entities.Student.filter({ rfid_uid: uid });
      const teachers = await base44.asServiceRole.entities.Teacher.filter({ rfid_uid: uid });
      let person = null, ptype = '';
      if (students[0]) { person = students[0]; ptype = 'siswa'; }
      else if (teachers[0]) { person = teachers[0]; ptype = 'guru'; }
      if (!person) return Response.json({ status: 'BELUM_DAFTAR', rfid_uid: uid });
      if (!person.fingerprint_id) return Response.json({ status: 'GAGAL_2FA', error: 'Fingerprint belum terdaftar untuk pengguna ini' });

      // 2. verifikasi fingerprint via perangkat (legacy: BERHASIL / GAGAL_2FA)
      const verify = await proxyGet(`kirimkartujari.php?uid=${encodeURIComponent(uid)}&finger=${encodeURIComponent(person.fingerprint_id)}`, 8000);
      const vtext = (verify.text || '').trim();
      if (!verify.ok || /GAGAL/i.test(vtext)) {
        return Response.json({ status: 'GAGAL_2FA', raw: vtext, error: verify.error || 'Verifikasi fingerprint ditolak perangkat' });
      }

      // 3. waktu server
      const now = getJakartaNow();
      let serverTime = now.hhmm;
      const jam = await proxyGet('mypres/jam.php', 5000);
      if (jam.ok && jam.text) {
        const jt = jam.text.trim();
        if (/^\d{2}:\d{2}/.test(jt)) serverTime = jt.slice(0, 5);
      }

      // 4. anti-tap + catat presensi (reuse entity existing)
      if (ptype === 'siswa') {
        const recs = await base44.asServiceRole.entities.StudentAttendance.filter({ siswa_id: person.id, tanggal: now.date });
        const existing = recs[0];
        if (existing && existing.jam_masuk && existing.jam_pulang) {
          return Response.json({ status: 'SUDAH_ABSEN', user_type: 'siswa', nama: person.nama, jam: serverTime });
        }
        if (existing && existing.jam_masuk && !existing.jam_pulang) {
          await base44.asServiceRole.entities.StudentAttendance.update(existing.id, { jam_pulang: serverTime, presensi_method: 'rfid_fingerprint' });
        } else {
          await base44.asServiceRole.entities.StudentAttendance.create({
            siswa_id: person.id, kelas_id: person.kelas_id, tanggal: now.date,
            status: 'Hadir', jam_masuk: serverTime, presensi_method: 'rfid_fingerprint',
          });
        }
      } else {
        const recs = await base44.asServiceRole.entities.TeacherAttendance.filter({ guru_id: person.id, tanggal: now.date });
        const existing = recs[0];
        if (existing && existing.jam_masuk && existing.jam_pulang) {
          return Response.json({ status: 'SUDAH_ABSEN', user_type: 'guru', nama: person.nama, jam: serverTime });
        }
        if (existing && existing.jam_masuk && !existing.jam_pulang) {
          await base44.asServiceRole.entities.TeacherAttendance.update(existing.id, { jam_pulang: serverTime, presensi_method: 'rfid_fingerprint' });
        } else {
          await base44.asServiceRole.entities.TeacherAttendance.create({
            guru_id: person.id, tanggal: now.date, status: 'Hadir',
            jam_masuk: serverTime, presensi_method: 'rfid_fingerprint',
          });
        }
      }
      return Response.json({
        status: 'BERHASIL', user_type: ptype, user_id: person.id, nama: person.nama,
        jam: serverTime, tanggal: now.date, rfid: true, fingerprint: true,
      });
    }

    // ── REGISTER RFID (simpan UID ke entity existing) ──
    if (action === 'register_rfid') {
      const { user_type, user_id, rfid_uid } = body;
      if (!user_type || !user_id || !rfid_uid) return Response.json({ error: 'Parameter tidak lengkap' }, { status: 400 });
      const uid = String(rfid_uid).trim();
      // cek duplikasi UID ke pengguna lain
      const sDup = await base44.asServiceRole.entities.Student.filter({ rfid_uid: uid });
      const tDup = await base44.asServiceRole.entities.Teacher.filter({ rfid_uid: uid });
      if ((user_type === 'siswa' && sDup.some(s => s.id !== user_id)) || (user_type === 'guru' && tDup.some(t => t.id !== user_id))) {
        return Response.json({ status: 'GAGAL', error: 'UID RFID sudah dipakai pengguna lain' }, { status: 409 });
      }
      if (user_type === 'siswa') await base44.asServiceRole.entities.Student.update(user_id, { rfid_uid: uid });
      else await base44.asServiceRole.entities.Teacher.update(user_id, { rfid_uid: uid });
      // sinkron ke perangkat via legacy endpoint (opsional)
      await proxyGet(`rfid/trfid.php?uid=${encodeURIComponent(uid)}&type=${user_type}&id=${user_id}`, 5000);
      return Response.json({ status: 'BERHASIL', rfid_uid: uid });
    }

    // ── DELETE RFID ──
    if (action === 'delete_rfid') {
      const { user_type, user_id } = body;
      if (!user_type || !user_id) return Response.json({ error: 'Parameter tidak lengkap' }, { status: 400 });
      if (user_type === 'siswa') await base44.asServiceRole.entities.Student.update(user_id, { rfid_uid: '' });
      else await base44.asServiceRole.entities.Teacher.update(user_id, { rfid_uid: '' });
      return Response.json({ status: 'BERHASIL' });
    }

    // ── POLL RFID TAP (untuk registrasi — menunggu kartu ditempel) ──
    if (action === 'poll_rfid_tap') {
      const poll = await proxyGet('rfid/nokartu.php', 5000);
      if (poll.ok && poll.text) {
        const uid = poll.text.trim();
        if (uid) return Response.json({ status: 'TAP', rfid_uid: uid });
      }
      return Response.json({ status: 'waiting', configured: !!secrets.get("RFID_API_BASE_URL") });
    }

    // ── ENROLL FINGERPRINT ──
    if (action === 'enroll_fingerprint') {
      const { user_type, user_id } = body;
      if (!user_type || !user_id) return Response.json({ error: 'Parameter tidak lengkap' }, { status: 400 });
      const fid = String(Math.abs(hashCode(user_id)) % 1000);
      // kirim command enroll ke perangkat (legacy: mypres/mesin.php?cmd=enroll:{id})
      const cmd = await proxyGet(`mypres/mesin.php?cmd=enroll:${fid}`, 5000);
      if (user_type === 'siswa') await base44.asServiceRole.entities.Student.update(user_id, { fingerprint_id: fid });
      else await base44.asServiceRole.entities.Teacher.update(user_id, { fingerprint_id: fid });
      return Response.json({ status: 'BERHASIL', finger_id: fid, raw: cmd.text, device_online: cmd.ok });
    }

    // ── ENROLL STATUS (polling progress enrollment) ──
    if (action === 'enroll_status') {
      const poll = await proxyGet('mypres/konfirmasi.php?poll=enroll', 5000);
      if (poll.ok && poll.text) {
        return Response.json({ status: 'progress', raw: poll.text.trim(), device_online: true });
      }
      return Response.json({ status: 'waiting', device_online: poll.ok, configured: !!secrets.get("RFID_API_BASE_URL") });
    }

    // ── DELETE FINGERPRINT ──
    if (action === 'delete_fingerprint') {
      const { user_type, user_id, finger_id } = body;
      if (!user_type || !user_id) return Response.json({ error: 'Parameter tidak lengkap' }, { status: 400 });
      if (finger_id) await proxyGet(`mypres/mesin.php?cmd=delete:${encodeURIComponent(finger_id)}`, 5000);
      if (user_type === 'siswa') await base44.asServiceRole.entities.Student.update(user_id, { fingerprint_id: '' });
      else await base44.asServiceRole.entities.Teacher.update(user_id, { fingerprint_id: '' });
      return Response.json({ status: 'BERHASIL' });
    }

    // ── ACTIVITY (presensi RFID hari ini) ──
    if (action === 'activity') {
      const now = getJakartaNow();
      const date = body.date || now.date;
      const sa = await base44.asServiceRole.entities.StudentAttendance.filter({ tanggal: date, presensi_method: 'rfid_fingerprint' });
      const ta = await base44.asServiceRole.entities.TeacherAttendance.filter({ tanggal: date, presensi_method: 'rfid_fingerprint' });
      const studentIds = [...new Set(sa.map(a => a.siswa_id))];
      const teacherIds = [...new Set(ta.map(a => a.guru_id))];
      const students = studentIds.length ? await base44.asServiceRole.entities.Student.list() : [];
      const teachers = teacherIds.length ? await base44.asServiceRole.entities.Teacher.list() : [];
      const classes = await base44.asServiceRole.entities.Class.list();
      const sMap = Object.fromEntries(students.map(s => [s.id, s]));
      const tMap = Object.fromEntries(teachers.map(t => [t.id, t]));
      const cMap = Object.fromEntries(classes.map(c => [c.id, c]));
      const items = [];
      sa.forEach(a => {
        const s = sMap[a.siswa_id];
        if (!s) return;
        items.push({
          jam: a.jam_masuk || a.jam_pulang || '', nama: s.nama, nis: s.nis || s.nisn || '',
          kelas: cMap[s.kelas_id]?.nama_kelas || '', type: 'siswa',
          rfid: true, fingerprint: true, status: a.status, masuk: a.jam_masuk, pulang: a.jam_pulang,
          created: a.created_date,
        });
      });
      ta.forEach(a => {
        const t = tMap[a.guru_id];
        if (!t) return;
        items.push({
          jam: a.jam_masuk || a.jam_pulang || '', nama: t.nama, nip: t.nip || t.nuptk || '',
          jabatan: t.jabatan || 'Guru', type: 'guru',
          rfid: true, fingerprint: true, status: a.status, masuk: a.jam_masuk, pulang: a.jam_pulang,
          created: a.created_date,
        });
      });
      items.sort((x, y) => (y.created || '').localeCompare(x.created || ''));
      return Response.json({ date, total: items.length, siswa: sa.length, guru: ta.length, items });
    }

    // ── POLL SCAN (terminal — status scan terbaru dari perangkat) ──
    if (action === 'poll_scan') {
      const poll = await proxyGet('mypres/konfirmasi.php?poll=scan', 5000);
      if (!poll.ok) return Response.json({ state: 'offline', configured: !!secrets.get("RFID_API_BASE_URL") });
      const raw = (poll.text || '').trim();
      // legacy response mapping
      if (/BERHASIL/i.test(raw)) return Response.json({ state: 'success', raw });
      if (/BELUM_DAFTAR/i.test(raw)) return Response.json({ state: 'not_registered', raw });
      if (/GAGAL_2FA/i.test(raw)) return Response.json({ state: 'failed', raw });
      if (/SUDAH_ABSEN/i.test(raw)) return Response.json({ state: 'duplicate', raw });
      if (/RFID/i.test(raw)) return Response.json({ state: 'rfid_detected', raw });
      return Response.json({ state: 'idle', raw });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}