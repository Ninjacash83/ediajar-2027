'use client';

import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import * as XLSX from 'xlsx';
import {
  QrCode,
  Printer,
  Download,
  CheckCircle2,
  UserPlus,
  Building2,
  ClipboardList,
  Clock,
  ArrowLeft,
} from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';

interface GuestRecord {
  id: string;
  nama: string;
  instansi: string;
  no_hp: string;
  menemui: string;
  keperluan: string;
  tanggal: string;
  jam_masuk: string;
}

export default function BukuTamuQRPage() {
  const [activeView, setActiveView] = useState<'form' | 'poster' | 'log'>('form');
  const [schoolName, setSchoolName] = useState<string>('SMK Kimia Dharma Bhakti');
  const [guests, setGuests] = useState<GuestRecord[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submittedGuest, setSubmittedGuest] = useState<GuestRecord | null>(null);

  const [form, setForm] = useState({
    nama: '',
    instansi: '',
    no_hp: '',
    menemui: '',
    keperluan: '',
  });

  const checkinUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/buku-tamu` : 'https://sekolah.ediajar.id/buku-tamu';

  useEffect(() => {
    (async () => {
      try {
        const [profiles, list] = await Promise.all([
          base44.entities.SchoolProfile.list().catch(() => []),
          base44.entities.GuestBook.list('-created_date', 100).catch(() => []),
        ]);
        if (Array.isArray(profiles) && profiles[0]?.nama_sekolah) {
          setSchoolName(profiles[0].nama_sekolah);
        }
        if (Array.isArray(list)) {
          setGuests(list as GuestRecord[]);
        }
      } catch {
        // Fallback silently
      }
    })();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nama.trim() || !form.keperluan.trim()) {
      toast.error('Nama lengkap dan keperluan wajib diisi');
      return;
    }

    setSubmitting(true);
    const now = new Date();
    const recordPayload = {
      nama: form.nama.trim(),
      instansi: form.instansi.trim() || 'Umum / Orang Tua',
      no_hp: form.no_hp.trim(),
      menemui: form.menemui.trim() || 'Meja Piket / Tata Usaha',
      keperluan: form.keperluan.trim(),
      tanggal: now.toISOString().split('T')[0],
      jam_masuk: now.toTimeString().slice(0, 5),
    };

    try {
      const created = await base44.entities.GuestBook.create(recordPayload);
      const saved: GuestRecord = {
        id: created?.id || `guest-${Date.now()}`,
        ...recordPayload,
      };
      setGuests((prev) => [saved, ...prev]);
      setSubmittedGuest(saved);
      setForm({ nama: '', instansi: '', no_hp: '', menemui: '', keperluan: '' });
      toast.success('Check-in Buku Tamu berhasil tercatat!');
    } catch {
      const fallback: GuestRecord = { id: `guest-${Date.now()}`, ...recordPayload };
      setGuests((prev) => [fallback, ...prev]);
      setSubmittedGuest(fallback);
      toast.success('Check-in tercatat di sesi lokal');
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportLog = () => {
    if (guests.length === 0) {
      toast.info('Belum ada data tamu untuk diekspor');
      return;
    }
    const ws = XLSX.utils.json_to_sheet(
      guests.map((g, i) => ({
        No: i + 1,
        Tanggal: g.tanggal,
        'Jam Masuk': g.jam_masuk,
        'Nama Tamu': g.nama,
        'Instansi / Asal': g.instansi,
        'No. HP / WA': g.no_hp,
        Menemui: g.menemui,
        Keperluan: g.keperluan,
      }))
    );
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'BukuTamu');
    XLSX.writeFile(wb, `buku_tamu_qr_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('Log Buku Tamu berhasil diekspor ke Excel');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Top Bar (hidden when printing QR Poster) */}
      <header className="print:hidden bg-white border-b border-slate-200/80 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <a
              href="/demo-sekolah"
              className="p-2 rounded-xl hover:bg-slate-100 text-slate-600"
              title="Kembali ke Website Sekolah"
            >
              <ArrowLeft className="w-4 h-4" />
            </a>
            <div className="min-w-0">
              <p className="font-extrabold text-sm sm:text-base truncate">Buku Tamu Digital QR</p>
              <p className="text-[11px] text-slate-500 truncate">{schoolName}</p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setActiveView('form')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                activeView === 'form' ? 'bg-white text-[#2563EB] shadow-xs' : 'text-slate-600'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Form Tamu</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView('poster')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                activeView === 'poster' ? 'bg-white text-[#2563EB] shadow-xs' : 'text-slate-600'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Poster QR Piket</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView('log')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                activeView === 'log' ? 'bg-white text-[#2563EB] shadow-xs' : 'text-slate-600'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Log ({guests.length})</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* VIEW 1: MOBILE-FRIENDLY CHECK-IN FORM */}
        {activeView === 'form' && (
          <div className="max-w-lg mx-auto">
            {submittedGuest ? (
              <div className="rounded-3xl bg-white border border-emerald-200 p-7 text-center shadow-sm space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-[#10B981] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h1 className="text-xl font-extrabold text-slate-900">
                  Selamat Datang, {submittedGuest.nama}!
                </h1>
                <p className="text-sm text-slate-600">
                  Kunjungan Anda telah tercatat otomatis pada{' '}
                  <strong>
                    {submittedGuest.tanggal} pukul {submittedGuest.jam_masuk}
                  </strong>
                  . Silakan menuju ruang tunggu atau petugas piket.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedGuest(null)}
                  className="w-full py-3 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold"
                >
                  Catat Tamu Berikutnya
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-7 shadow-sm space-y-4"
              >
                <div className="text-center pb-3 border-b border-slate-100">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] mb-2">
                    <Building2 className="w-3.5 h-3.5" />
                    Check-In Meja Piket
                  </span>
                  <h1 className="text-xl font-extrabold text-slate-900">Buku Tamu Digital</h1>
                  <p className="text-xs text-slate-500 mt-1">{schoolName}</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.nama}
                    onChange={(e) => setForm({ ...form, nama: e.target.value })}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Instansi / Asal / Orang Tua
                    </label>
                    <input
                      type="text"
                      value={form.instansi}
                      onChange={(e) => setForm({ ...form, instansi: e.target.value })}
                      placeholder="Orang Tua / Dinas / Mitra"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      No. HP / WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={form.no_hp}
                      onChange={(e) => setForm({ ...form, no_hp: e.target.value })}
                      placeholder="08xxxxxxxxxx"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ingin Menemui
                  </label>
                  <input
                    type="text"
                    value={form.menemui}
                    onChange={(e) => setForm({ ...form, menemui: e.target.value })}
                    placeholder="Kepala Sekolah / Wali Kelas / Tata Usaha"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Keperluan Kunjungan *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={form.keperluan}
                    onChange={(e) => setForm({ ...form, keperluan: e.target.value })}
                    placeholder="Tuliskan keperluan kunjungan Anda secara singkat..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-semibold text-sm shadow-sm shadow-blue-600/20"
                >
                  {submitting ? 'Mencatat Kunjungan...' : 'Check-In Sekarang'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* VIEW 2: PRINTABLE QR POSTER FOR MEJA PIKET */}
        {activeView === 'poster' && (
          <div className="max-w-xl mx-auto space-y-4">
            <div className="print:hidden flex justify-end">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm"
              >
                <Printer className="w-4 h-4" />
                Cetak Poster QR Meja Piket
              </button>
            </div>

            <div className="rounded-3xl bg-white border-2 border-[#2563EB] p-8 sm:p-10 text-center shadow-lg space-y-5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-blue-50 text-[#2563EB]">
                EDIAJAR e-Humas &middot; Meja Piket
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                BUKU TAMU DIGITAL
              </h2>
              <p className="text-sm font-semibold text-slate-600">{schoolName}</p>

              <div className="inline-block p-5 rounded-3xl bg-slate-50 border border-slate-200">
                <QRCodeSVG value={checkinUrl} size={220} level="H" />
              </div>

              <p className="text-sm text-slate-700 max-w-sm mx-auto leading-relaxed">
                Arahkan kamera ponsel Anda ke kode QR di atas untuk mengisi{' '}
                <strong>Buku Tamu Digital</strong> dengan cepat dan tanpa kertas.
              </p>
              <p className="text-xs font-mono text-slate-400 break-all">{checkinUrl}</p>
            </div>
          </div>
        )}

        {/* VIEW 3: ADMIN LOG + EXPORT */}
        {activeView === 'log' && (
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-extrabold text-base text-slate-900">Log Kunjungan Tamu</h2>
                <p className="text-xs text-slate-500">
                  Tersinkron langsung dengan entitas GuestBook EDIAJAR
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportLog}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                Ekspor Excel (.xlsx)
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-200 text-slate-600">
                    <th className="py-2.5 px-3 font-bold">Waktu</th>
                    <th className="py-2.5 px-3 font-bold">Nama Tamu</th>
                    <th className="py-2.5 px-3 font-bold">Instansi</th>
                    <th className="py-2.5 px-3 font-bold">Menemui</th>
                    <th className="py-2.5 px-3 font-bold">Keperluan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {guests.map((g) => (
                    <tr key={g.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 whitespace-nowrap text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {g.tanggal} {g.jam_masuk}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">{g.nama}</td>
                      <td className="py-2.5 px-3 text-slate-600">{g.instansi}</td>
                      <td className="py-2.5 px-3 text-slate-600">{g.menemui}</td>
                      <td className="py-2.5 px-3 text-slate-600">{g.keperluan}</td>
                    </tr>
                  ))}
                  {guests.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        Belum ada tamu yang tercatat.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
