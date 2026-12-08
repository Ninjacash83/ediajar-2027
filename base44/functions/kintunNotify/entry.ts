import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { sendKintunMessage } from "../../shared/kintun.ts";

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = body.action || 'schedule';

    const settingsList = await base44.asServiceRole.entities.AppSettings.list();
    const settings: any = settingsList[0] || {};
    const apiKey = settings.kintun_api_key;
    const sender = settings.kintun_sender;
    const footer = settings.kintun_footer;

    if (!apiKey || !sender) {
      return Response.json({ error: 'API Key dan Device Number KINTUN belum diatur di Pengaturan' }, { status: 400 });
    }

    const profiles = await base44.asServiceRole.entities.SchoolProfile.list();
    const schoolName = profiles[0]?.nama_sekolah || 'Sekolah';

    // --- Tes koneksi gateway ---
    if (action === 'test') {
      const number = body.number;
      if (!number) return Response.json({ error: 'Nomor tujuan tes wajib diisi' }, { status: 400 });

      const result = await sendKintunMessage({
        apiKey,
        sender,
        number,
        footer,
        message: `*Tes WhatsApp Gateway KINTUN* ✅\n\n${schoolName}\n\nKoneksi WhatsApp Gateway berhasil terhubung.\nWaktu: ${new Date().toLocaleString('id-ID')}`,
      });
      if (!result.ok || result.response?.status === false) {
        return Response.json({ error: result.response?.msg || 'Gagal mengirim pesan WhatsApp', result }, { status: 502 });
      }
      return Response.json({ status: 'sent', result });
    }

    // --- Notifikasi pergantian mata pelajaran / jadwal mengajar guru ---
    if (settings.kintun_notif_pergantian !== true) {
      return Response.json({ status: 'skipped', reason: 'Notifikasi pergantian mata pelajaran belum diaktifkan' });
    }

    if (action !== 'schedule') {
      return Response.json({ error: 'Aksi tidak dikenal' }, { status: 400 });
    }

    const schedule = body.schedule || {};
    if (!schedule.guru_id) return Response.json({ status: 'skipped', reason: 'Jadwal belum memiliki guru pengampu' });
    if (schedule.jenis_slot && schedule.jenis_slot !== 'Pelajaran') {
      return Response.json({ status: 'skipped', reason: 'Bukan slot mata pelajaran' });
    }

    const teacher = await base44.asServiceRole.entities.Teacher.get(schedule.guru_id)
      .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!teacher) return Response.json({ status: 'skipped', reason: 'Guru tidak ditemukan' });
    if (!teacher.nomor_hp) return Response.json({ status: 'skipped', reason: `${teacher.nama} belum memiliki nomor HP` });

    const kelas = schedule.kelas_id
      ? await base44.asServiceRole.entities.Class.get(schedule.kelas_id).catch((e) => (e.status === 404 ? null : Promise.reject(e)))
      : null;
    const subject = schedule.mapel_id
      ? await base44.asServiceRole.entities.Subject.get(schedule.mapel_id).catch((e) => (e.status === 404 ? null : Promise.reject(e)))
      : null;

    const jam = (t: string) => (t ? String(t).replace(':', '.') : '');
    const waktu = schedule.jam_mulai && schedule.jam_selesai
      ? `${jam(schedule.jam_mulai)} - ${jam(schedule.jam_selesai)}`
      : '-';

    const message =
      `*Pergantian Jadwal Mengajar* 🔔\n\n` +
      `${schoolName}\n\n` +
      `Halo ${teacher.nama},\n` +
      `Anda dijadwalkan mengajar:\n\n` +
      `${subject?.nama_mapel ? `Mapel : ${subject.nama_mapel}\n` : ''}` +
      `${kelas?.nama_kelas ? `Kelas : ${kelas.nama_kelas}\n` : ''}` +
      `${schedule.hari ? `Hari  : ${schedule.hari}\n` : ''}` +
      `Jam   : ${waktu}\n\n` +
      `Mohon hadir sesuai jadwal mengajar. Terima kasih.`;

    const result = await sendKintunMessage({
      apiKey,
      sender,
      number: teacher.nomor_hp,
      message,
      footer,
    });

    if (!result.ok || result.response?.status === false) {
      return Response.json({ error: result.response?.msg || 'Gagal mengirim pesan WhatsApp', target: teacher.nama, result }, { status: 502 });
    }

    return Response.json({ status: 'sent', target: teacher.nama, result });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}