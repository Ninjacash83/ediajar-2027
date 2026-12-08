import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  BookOpen, Wifi, Server, Cpu, Fingerprint, CreditCard,
  CheckCircle2, Circle, AlertTriangle, Copy, Check, ExternalLink,
  Network, ShieldCheck, ListChecks, Terminal,
} from 'lucide-react';
import { toast } from 'sonner';

const STEPS = [
  {
    id: 'network',
    icon: Network,
    title: '1. Siapkan Jaringan',
    color: 'blue',
    content: [
      'Pastikan mesin RFID E-DIAJAR V6.3 dan komputer/server yang menjalankan aplikasi ini terhubung ke jaringan yang sama (LAN/WiFi sekolah).',
      'Catat alamat IP mesin RFID (contoh: 192.168.1.201). IP ini bisa dilihat di layar mesin atau pengaturan jaringan mesin.',
      'Pastikan firewall/router tidak memblokir port HTTP mesin (biasanya port 80 atau 8080).',
    ],
  },
  {
    id: 'secret',
    icon: Server,
    title: '2. Konfigurasi URL Server API (Secret)',
    color: 'purple',
    content: [
      'Server API mesin RFID (E-DIAJAR V6.3) harus dapat diakses dari internet agar aplikasi (yang berjalan di cloud Base44) bisa berkomunikasi dengannya.',
      'Gunakan layanan tunnel seperti Cloudflare Tunnel, ngrok, atau port-forwarding di router sekolah agar mesin lokal dapat diakses via URL publik (contoh: https://mesin-rfid.sekolah.sch.id).',
      'Set URL tersebut sebagai secret aplikasi bernama RFID_API_BASE_URL di menu Pengaturan → Secrets aplikasi (Base44).',
      'URL harus diawali dengan http:// atau https:// dan TANPA diakhiri garis miring (/). Contoh valid: http://192.168.1.201 atau https://mesin-rfid.sekolah.sch.id',
    ],
  },
  {
    id: 'machine-ip',
    icon: Cpu,
    title: '3. Atur IP Mesin di Aplikasi',
    color: 'cyan',
    content: [
      'Buka menu Pengaturan → Mesin RFID Presensi (RfidMachineSettings).',
      'Isi Nama/Lokasi Mesin (contoh: "Mesin RFID Gerbang Utama") dan Alamat IP mesin (contoh: 192.168.1.201).',
      'Klik Simpan. IP ini ditampilkan sebagai informasi status di halaman Absensi Barcode dan Presensi RFID.',
    ],
  },
  {
    id: 'register',
    icon: CreditCard,
    title: '4. Registrasi Kartu RFID',
    color: 'amber',
    content: [
      'Buka tab "Registrasi RFID" pada halaman Presensi RFID + Fingerprint.',
      'Pilih Siswa atau Guru, cari nama, lalu klik tombol "Reg RFID" pada baris yang dimaksud.',
      'Tempelkan kartu RFID ke mesin ketika sistem meminta. UID kartu akan otomatis tersimpan ke data siswa/guru.',
      'Ulangi untuk setiap siswa/guru. Satu kartu hanya bisa terhubung ke satu pengguna (anti-duplikasi otomatis).',
    ],
  },
  {
    id: 'fingerprint',
    icon: Fingerprint,
    title: '5. Daftarkan Fingerprint (2FA)',
    color: 'rose',
    content: [
      'Buka tab "Fingerprint" pada halaman Presensi RFID + Fingerprint.',
      'Pilih siswa/guru yang sudah memiliki kartu RFID, lalu klik "Enroll Fingerprint".',
      'Ikuti instruksi di mesin: tempelkan jari 2-3 kali sesuai perintah layar mesin hingga proses enroll selesai.',
      'Sistem menggunakan 2FA: kartu RFID (identitas) + Fingerprint (verifikasi). Keduanya harus terdaftar sebelum presensi bisa dicatat.',
    ],
  },
  {
    id: 'test',
    icon: Terminal,
    title: '6. Uji Presensi di Terminal',
    color: 'emerald',
    content: [
      'Buka tab "Terminal" pada halaman Presensi RFID + Fingerprint. Pastikan status perangkat menampilkan ONLINE.',
      'Tempelkan kartu RFID yang sudah terdaftar → mesin akan meminta fingerprint → tempelkan jari yang terdaftar.',
      'Jika berhasil, layar menampilkan "BERHASIL" dan presensi otomatis tersimpan ke Kehadiran Siswa/Guru dengan metode "rfid_fingerprint".',
      'Cek hasil di tab "Aktivitas" dan di menu Kehadiran Siswa / Kehadiran Guru.',
    ],
  },
];

const COLOR_MAP = {
  blue: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', icon: 'bg-blue-100 text-blue-600' },
  purple: { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', icon: 'bg-purple-100 text-purple-600' },
  cyan: { bg: 'bg-cyan-50', border: 'border-cyan-200', text: 'text-cyan-700', icon: 'bg-cyan-100 text-cyan-600' },
  amber: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', icon: 'bg-amber-100 text-amber-600' },
  rose: { bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700', icon: 'bg-rose-100 text-rose-600' },
  emerald: { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', icon: 'bg-emerald-100 text-emerald-600' },
};

const ENDPOINTS = [
  { path: 'mypres/jam.php', desc: 'Ambil waktu server mesin (sinkronisasi jam)' },
  { path: 'rfid/nokartu.php', desc: 'Polling UID kartu yang ditempelkan (registrasi)' },
  { path: 'rfid/trfid.php?uid={uid}&type={siswa|guru}&id={id}', desc: 'Sinkron registrasi RFID ke mesin' },
  { path: 'kirimkartujari.php?uid={uid}&finger={finger_id}', desc: 'Verifikasi fingerprint (2FA) + catat presensi' },
  { path: 'mypres/mesin.php?cmd=enroll:{finger_id}', desc: 'Perintah enroll fingerprint ke mesin' },
  { path: 'mypres/mesin.php?cmd=delete:{finger_id}', desc: 'Hapus fingerprint dari mesin' },
  { path: 'mypres/konfirmasi.php?poll=scan', desc: 'Polling status scan presensi terminal' },
  { path: 'mypres/konfirmasi.php?poll=enroll', desc: 'Polling progress enrollment fingerprint' },
];

export default function RfidSetupGuide() {
  const [completed, setCompleted] = useState(() => {
    try { return JSON.parse(localStorage.getItem('rfid_setup_progress') || '{}'); } catch { return {}; }
  });
  const [copied, setCopied] = useState(null);

  const { data: settings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => (await base44.entities.AppSettings.list())[0] || null,
  });

  const toggleStep = (id) => {
    const next = { ...completed, [id]: !completed[id] };
    setCompleted(next);
    localStorage.setItem('rfid_setup_progress', JSON.stringify(next));
  };

  const copyText = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
    toast.success('Disalin ke clipboard');
  };

  const doneCount = Object.values(completed).filter(Boolean).length;
  const machineConfigured = !!(settings?.rfid_ip_address || settings?.rfid_machine_name);

  return (
    <div className="space-y-6">
      {/* Progress Header */}
      <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-6 h-6 text-emerald-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg text-gray-900">Panduan Setup Integrasi Mesin RFID</h3>
              <p className="text-sm text-gray-600 mt-1">
                Ikuti 6 langkah berikut untuk menghubungkan mesin RFID E-DIAJAR V6.3 dengan sistem presensi.
                Centang setiap langkah yang selesai untuk melacak progres.
              </p>
              <div className="flex items-center gap-3 mt-3">
                <div className="flex-1 h-2 bg-white rounded-full overflow-hidden border border-emerald-200">
                  <div className="h-full bg-emerald-500 transition-all" style={{ width: `${(doneCount / STEPS.length) * 100}%` }} />
                </div>
                <span className="text-sm font-semibold text-emerald-700">{doneCount}/{STEPS.length} selesai</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status Cepat */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className={`p-3 rounded-lg border ${machineConfigured ? 'bg-emerald-50 border-emerald-200' : 'bg-gray-50 border-gray-200'}`}>
          <div className="flex items-center gap-2">
            {machineConfigured ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Circle className="w-4 h-4 text-gray-400" />}
            <span className="text-sm font-medium text-gray-700">IP Mesin di Aplikasi</span>
          </div>
          <p className="text-xs text-gray-500 mt-1 ml-6">
            {machineConfigured ? `${settings?.rfid_machine_name || 'Mesin'} • ${settings?.rfid_ip_address || '-'}` : 'Belum diatur'}
          </p>
        </div>
        <div className="p-3 rounded-lg border bg-gray-50 border-gray-200">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-purple-500" />
            <span className="text-sm font-medium text-gray-700">Secret RFID_API_BASE_URL</span>
          </div>
          <p className="text-xs text-gray-500 mt-1 ml-6">Atur di Pengaturan → Secrets aplikasi</p>
        </div>
        <div className="p-3 rounded-lg border bg-gray-50 border-gray-200">
          <div className="flex items-center gap-2">
            <Wifi className="w-4 h-4 text-blue-500" />
            <span className="text-sm font-medium text-gray-700">Konektivitas</span>
          </div>
          <p className="text-xs text-gray-500 mt-1 ml-6">Cek di tab Terminal (status ONLINE/OFFLINE)</p>
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-4">
        {STEPS.map((step) => {
          const c = COLOR_MAP[step.color];
          const isDone = !!completed[step.id];
          return (
            <Card key={step.id} className={isDone ? 'border-emerald-200' : ''}>
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => toggleStep(step.id)}
                    className="flex-shrink-0 mt-0.5"
                    title={isDone ? 'Tandai belum selesai' : 'Tandai selesai'}
                  >
                    {isDone
                      ? <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                      : <Circle className="w-6 h-6 text-gray-300 hover:text-gray-400" />}
                  </button>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${c.icon}`}>
                        <step.icon className="w-5 h-5" />
                      </div>
                      <h4 className={`font-semibold ${isDone ? 'text-emerald-700 line-through' : 'text-gray-900'}`}>{step.title}</h4>
                    </div>
                    <ul className="space-y-2 ml-1">
                      {step.content.map((line, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                          <span className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${c.text.replace('text-', 'bg-')}`} />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Endpoints Reference */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <ListChecks className="w-5 h-5 text-gray-600" />
            <h4 className="font-semibold text-gray-900">Referensi Endpoint Firmware E-DIAJAR V6.3</h4>
          </div>
          <p className="text-xs text-gray-500 mb-3">
            Endpoint berikut dipanggil otomatis oleh backend function <code className="px-1.5 py-0.5 bg-gray-100 rounded text-purple-600">rfidProxy</code> ke mesin.
            Pastikan firmware mesin menyediakan endpoint ini (relatif terhadap RFID_API_BASE_URL):
          </p>
          <div className="space-y-2">
            {ENDPOINTS.map((ep, i) => (
              <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                <code className="flex-1 text-xs font-mono text-gray-700 break-all">{ep.path}</code>
                <span className="text-xs text-gray-500 text-right max-w-[45%]">{ep.desc}</span>
                <button
                  onClick={() => copyText(ep.path, i)}
                  className="flex-shrink-0 p-1 rounded hover:bg-gray-200 text-gray-400 hover:text-gray-600"
                  title="Salin"
                >
                  {copied === i ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Troubleshooting */}
      <Card className="border-amber-200">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <h4 className="font-semibold text-gray-900">Troubleshooting</h4>
          </div>
          <div className="space-y-3 text-sm">
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-100">
              <p className="font-medium text-amber-800">Status perangkat OFFLINE / "Server API belum dikonfigurasi"</p>
              <p className="text-amber-700 mt-1 text-xs">
                Secret <code className="px-1 bg-amber-100 rounded">RFID_API_BASE_URL</code> belum diatur, atau URL salah/belum dapat diakses dari internet. Verifikasi URL dibuka di browser — jika muncul respons (bukan error koneksi), berarti URL benar.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-100">
              <p className="font-medium text-amber-800">GAGAL_2FA saat presensi</p>
              <p className="text-amber-700 mt-1 text-xs">
                Fingerprint belum terdaftar untuk pengguna, atau jari yang ditempel tidak cocok. Daftarkan ulang fingerprint di tab Fingerprint.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-100">
              <p className="font-medium text-amber-800">BELUM_DAFTAR saat presensi</p>
              <p className="text-amber-700 mt-1 text-xs">
                UID kartu RFID belum terhubung ke siswa/guru manapun. Lakukan registrasi di tab Registrasi RFID terlebih dahulu.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-100">
              <p className="font-medium text-amber-800">SUDAH_ABSEN</p>
              <p className="text-amber-700 mt-1 text-xs">
                Pengguna sudah mencatat jam masuk dan jam pulang hari ini. Sistem mencegah presensi ganda (anti-tap).
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security Note */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-900">Keamanan & Privasi</p>
              <p className="text-xs text-blue-700 mt-1">
                URL server API mesin disimpan sebagai secret aplikasi (tidak terekspos di frontend).
                Semua komunikasi mesin melewati backend function <code className="px-1 bg-blue-100 rounded">rfidProxy</code> yang memerlukan login pengguna terautentikasi.
                Data presensi tersimpan di entity yang sama dengan Absensi Barcode (StudentAttendance / TeacherAttendance) dengan flag <code className="px-1 bg-blue-100 rounded">presensi_method = "rfid_fingerprint"</code>.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}