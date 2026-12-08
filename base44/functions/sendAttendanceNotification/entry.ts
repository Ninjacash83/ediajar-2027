import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { secrets } from "base44:runtime";
import { sendWhatsApp } from "../../shared/fonnte.ts";

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const fonnteToken = secrets.get("FONNTE_TOKEN");

    const body = await req.json();
    const { type, personId, scanType, time, kelas_id, className } = body;

    if (!type || !personId || !scanType || !time) {
      return Response.json({ error: 'Parameter tidak lengkap (type, personId, scanType, time wajib)' }, { status: 400 });
    }

    // Ambil nama sekolah
    const profiles = await base44.asServiceRole.entities.SchoolProfile.list();
    const schoolName = profiles[0]?.nama_sekolah || 'Sekolah';

    const scanLabel = scanType === 'masuk' ? 'Masuk' : 'Pulang';
    const results = [];

    if (type === 'guru') {
      // Data guru/karyawan
      const teachers = await base44.asServiceRole.entities.Teacher.filter({ id: personId });
      const teacher = teachers[0];
      if (!teacher) return Response.json({ error: 'Guru tidak ditemukan' }, { status: 404 });

      const jabatanLabel = teacher.jabatan || 'Guru';

      // 1. Notif ke nomor HP guru/karyawan sendiri
      if (teacher.nomor_hp) {
        const msg =
          `*Presensi Sukses* ✅\n\n` +
          `${schoolName}\n\n` +
          `Nama: ${teacher.nama}\n` +
          `Jabatan: ${jabatanLabel}\n` +
          `Absen ${scanLabel}: ${time}\n\n` +
          `Terima kasih telah melakukan presensi.`;
        try {
          const res = await sendWhatsApp(fonnteToken, teacher.nomor_hp, msg);
          results.push({ target: 'guru', status: 'sent', response: res });
        } catch (e) {
          results.push({ target: 'guru', status: 'failed', error: e.message });
        }
      } else {
        results.push({ target: 'guru', status: 'skipped', reason: 'nomor_hp kosong' });
      }

      // 2. Notif ke nomor HP Kepala Sekolah
      const kepsekList = await base44.asServiceRole.entities.Teacher.filter({ jabatan: 'Kepala Sekolah', status_aktif: true });
      const kepsek = kepsekList[0];
      if (kepsek && kepsek.nomor_hp) {
        const msg =
          `*Notifikasi Kehadiran* 📋\n\n` +
          `${schoolName}\n\n` +
          `Nama: ${teacher.nama}\n` +
          `Jabatan: ${jabatanLabel}\n` +
          `Absen ${scanLabel}: ${time}\n\n` +
          `Kehadiran telah tercatat dalam sistem.`;
        try {
          const res = await sendWhatsApp(fonnteToken, kepsek.nomor_hp, msg);
          results.push({ target: 'kepala_sekolah', status: 'sent', response: res });
        } catch (e) {
          results.push({ target: 'kepala_sekolah', status: 'failed', error: e.message });
        }
      } else {
        results.push({ target: 'kepala_sekolah', status: 'skipped', reason: 'kepala sekolah / nomor hp tidak ditemukan' });
      }

    } else if (type === 'siswa') {
      // Data siswa
      const students = await base44.asServiceRole.entities.Student.filter({ id: personId });
      const student = students[0];
      if (!student) return Response.json({ error: 'Siswa tidak ditemukan' }, { status: 404 });

      const studentName = student.nama;
      const classLabel = className || '';

      // 1. Notif ke nomor HP orang tua / wali murid
      if (student.nomor_hp_ortu) {
        const msg =
          `*Presensi Sukses* ✅\n\n` +
          `${schoolName}\n\n` +
          `Nama Siswa: ${studentName}\n` +
          `Kelas: ${classLabel}\n` +
          `Absen ${scanLabel}: ${time}\n\n` +
          `Kehadiran putra/putri Bapak/Ibu telah tercatat.`;
        try {
          const res = await sendWhatsApp(fonnteToken, student.nomor_hp_ortu, msg);
          results.push({ target: 'orangtua', status: 'sent', response: res });
        } catch (e) {
          results.push({ target: 'orangtua', status: 'failed', error: e.message });
        }
      } else {
        results.push({ target: 'orangtua', status: 'skipped', reason: 'nomor_hp_ortu kosong' });
      }

      // 2. Notif ke nomor HP Wali Kelas
      if (kelas_id) {
        const classes = await base44.asServiceRole.entities.Class.filter({ id: kelas_id });
        const cls = classes[0];
        if (cls && cls.wali_kelas_id) {
          const waliList = await base44.asServiceRole.entities.Teacher.filter({ id: cls.wali_kelas_id });
          const wali = waliList[0];
          if (wali && wali.nomor_hp) {
            const msg =
              `*Notifikasi Kehadiran Siswa* 📋\n\n` +
              `${schoolName}\n\n` +
              `Nama Siswa: ${studentName}\n` +
              `Kelas: ${classLabel}\n` +
              `Absen ${scanLabel}: ${time}\n\n` +
              `Kehadiran siswa telah tercatat dalam sistem.`;
            try {
              const res = await sendWhatsApp(fonnteToken, wali.nomor_hp, msg);
              results.push({ target: 'walikelas', status: 'sent', response: res });
            } catch (e) {
              results.push({ target: 'walikelas', status: 'failed', error: e.message });
            }
          } else {
            results.push({ target: 'walikelas', status: 'skipped', reason: 'wali kelas / nomor hp tidak ditemukan' });
          }
        } else {
          results.push({ target: 'walikelas', status: 'skipped', reason: 'wali kelas belum diatur untuk kelas ini' });
        }
      } else {
        results.push({ target: 'walikelas', status: 'skipped', reason: 'kelas_id tidak diberikan' });
      }

    } else {
      return Response.json({ error: 'Type harus "guru" atau "siswa"' }, { status: 400 });
    }

    return Response.json({ success: true, results });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}