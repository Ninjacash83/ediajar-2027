'use client';

import React, { useState, useEffect } from 'react';
import {
  MessageSquareText,
  Search,
  Send,
  Ticket,
  CheckCircle2,
  Clock,
  Copy,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';

interface TicketRecord {
  id: string;
  ticket_code?: string;
  judul: string;
  kategori: string;
  isi: string;
  siswa_nama?: string;
  anonim?: boolean;
  status: string;
  tanggapan?: string;
  tanggal: string;
}

function generateTicketCode(existingCount: number): string {
  const year = new Date().getFullYear();
  const seq = String(existingCount + 1).padStart(4, '0');
  return `EDJ-${year}-${seq}`;
}

export default function AspirasiBertiketPage() {
  const [tab, setTab] = useState<'kirim' | 'lacak'>('kirim');
  const [tickets, setTickets] = useState<TicketRecord[]>([]);
  const [schoolName, setSchoolName] = useState<string>('SMK Kimia Dharma Bhakti');
  const [submitting, setSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<TicketRecord | null>(null);

  const [form, setForm] = useState({
    nama: '',
    anonim: false,
    kategori: 'Fasilitas',
    judul: '',
    isi: '',
  });

  const [searchCode, setSearchCode] = useState('');
  const [trackedResult, setTrackedResult] = useState<TicketRecord | null | 'not-found'>(null);

  useEffect(() => {
    (async () => {
      try {
        const [profiles, list] = await Promise.all([
          base44.entities.SchoolProfile.list().catch(() => []),
          base44.entities.Pengaduan.list('-created_date', 200).catch(() => []),
        ]);
        if (Array.isArray(profiles) && profiles[0]?.nama_sekolah) {
          setSchoolName(profiles[0].nama_sekolah);
        }
        if (Array.isArray(list)) {
          setTickets(list as TicketRecord[]);
        }
      } catch {
        // Fallback silently
      }
    })();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.judul.trim() || !form.isi.trim()) {
      toast.error('Judul dan uraian aspirasi wajib diisi');
      return;
    }

    setSubmitting(true);
    const ticketCode = generateTicketCode(tickets.length);
    const payload = {
      ticket_code: ticketCode,
      judul: `[${ticketCode}] ${form.judul.trim()}`,
      kategori: form.kategori,
      isi: form.isi.trim(),
      siswa_nama: form.anonim ? 'Anonim' : form.nama.trim() || 'Warga Sekolah',
      anonim: form.anonim,
      status: 'Pending',
      tanggal: new Date().toISOString().split('T')[0],
    };

    try {
      const created = await base44.entities.Pengaduan.create(payload);
      const saved: TicketRecord = {
        id: created?.id || `asp-${Date.now()}`,
        ...payload,
      };
      setTickets((prev) => [saved, ...prev]);
      setCreatedTicket(saved);
      setForm({ nama: '', anonim: false, kategori: 'Fasilitas', judul: '', isi: '' });
      toast.success(`Aspirasi terkirim dengan tiket ${ticketCode}`);
    } catch {
      const fallback: TicketRecord = { id: `asp-${Date.now()}`, ...payload };
      setTickets((prev) => [fallback, ...prev]);
      setCreatedTicket(fallback);
      toast.success(`Tiket ${ticketCode} dibuat`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const code = searchCode.trim().toUpperCase();
    if (!code) return;
    const found = tickets.find(
      (t) =>
        (t.ticket_code || '').toUpperCase() === code ||
        (t.judul || '').toUpperCase().includes(code)
    );
    setTrackedResult(found || 'not-found');
  };

  const copyTicket = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success(`Kode tiket ${code} disalin`);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <a
              href="/demo-sekolah"
              className="p-2 rounded-xl hover:bg-slate-100 text-slate-600"
              title="Kembali"
            >
              <ArrowLeft className="w-4 h-4" />
            </a>
            <div className="min-w-0">
              <p className="font-extrabold text-sm sm:text-base truncate">
                Aspirasi &amp; Pengaduan Bertiket
              </p>
              <p className="text-[11px] text-slate-500 truncate">{schoolName}</p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setTab('kirim')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                tab === 'kirim' ? 'bg-white text-[#2563EB] shadow-xs' : 'text-slate-600'
              }`}
            >
              Kirim Aspirasi
            </button>
            <button
              type="button"
              onClick={() => setTab('lacak')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                tab === 'lacak' ? 'bg-white text-[#2563EB] shadow-xs' : 'text-slate-600'
              }`}
            >
              Lacak Tiket
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        {tab === 'kirim' ? (
          createdTicket ? (
            <div className="rounded-3xl bg-white border border-emerald-200 p-7 text-center shadow-sm space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-[#10B981] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h1 className="text-xl font-extrabold text-slate-900">
                Aspirasi Berhasil Diterima
              </h1>
              <p className="text-sm text-slate-600">
                Simpan kode tiket berikut untuk memantau status tindak lanjut dari pihak sekolah:
              </p>
              <div className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-blue-50 border border-blue-200 text-[#2563EB] font-mono text-lg font-extrabold">
                <Ticket className="w-5 h-5" />
                {createdTicket.ticket_code}
                <button
                  type="button"
                  onClick={() => copyTicket(createdTicket.ticket_code || '')}
                  className="ml-2 p-1.5 rounded-lg hover:bg-blue-100"
                  title="Salin kode tiket"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSearchCode(createdTicket.ticket_code || '');
                    setTrackedResult(createdTicket);
                    setTab('lacak');
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-semibold"
                >
                  Lihat Status Tiket Ini
                </button>
                <button
                  type="button"
                  onClick={() => setCreatedTicket(null)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold"
                >
                  Kirim Laporan Lain
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-7 shadow-sm space-y-4"
            >
              <div className="pb-3 border-b border-slate-100">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] mb-2">
                  <MessageSquareText className="w-3.5 h-3.5" />
                  Layanan Publik Terdata
                </span>
                <h1 className="text-xl font-extrabold text-slate-900">
                  Sampaikan Aspirasi atau Pengaduan
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Tersambung langsung ke panel Pengaduan sekolah dengan nomor tiket pelacakan.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Pelapor
                  </label>
                  <input
                    type="text"
                    disabled={form.anonim}
                    value={form.nama}
                    onChange={(e) => setForm({ ...form, nama: e.target.value })}
                    placeholder={form.anonim ? 'Dirahasiakan (Anonim)' : 'Nama Orang Tua / Siswa'}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kategori Laporan
                  </label>
                  <select
                    value={form.kategori}
                    onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium"
                  >
                    <option value="Fasilitas">Fasilitas &amp; Sarpras</option>
                    <option value="Akademik">Akademik &amp; KBM</option>
                    <option value="Pelayanan">Pelayanan Tata Usaha</option>
                    <option value="Kesiswaan">Kesiswaan &amp; Keamanan</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.anonim}
                  onChange={(e) => setForm({ ...form, anonim: e.target.checked })}
                  className="rounded border-slate-300 text-[#2563EB]"
                />
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Kirim sebagai Anonim (identitas dirahasiakan)
              </label>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Judul Aspirasi / Pengaduan *
                </label>
                <input
                  type="text"
                  required
                  value={form.judul}
                  onChange={(e) => setForm({ ...form, judul: e.target.value })}
                  placeholder="Contoh: Usulan penambahan loker laboratorium"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Uraian Lengkap *
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.isi}
                  onChange={(e) => setForm({ ...form, isi: e.target.value })}
                  placeholder="Jelaskan detail aspirasi, saran, atau kendala yang ditemui..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-semibold text-sm shadow-sm shadow-blue-600/20"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Mengirim...' : 'Kirim & Dapatkan Nomor Tiket'}
              </button>
            </form>
          )
        ) : (
          <div className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-7 shadow-sm space-y-5">
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">Lacak Status Tiket</h1>
              <p className="text-xs text-slate-500 mt-1">
                Masukkan nomor tiket Anda (contoh: <code className="font-mono">EDJ-2026-0001</code>)
              </p>
            </div>

            <form onSubmit={handleTrack} className="flex gap-2">
              <input
                type="text"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                placeholder="EDJ-2026-0001"
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-mono uppercase"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
              >
                <Search className="w-4 h-4" />
                Lacak
              </button>
            </form>

            {trackedResult === 'not-found' && (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-700 font-medium">
                Kode tiket tidak ditemukan. Pastikan format kode sudah sesuai.
              </div>
            )}

            {trackedResult && trackedResult !== 'not-found' && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-extrabold text-[#2563EB] bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                    {trackedResult.ticket_code || 'TERDATA'}
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <Clock className="w-3.5 h-3.5" />
                    Status: {trackedResult.status}
                  </span>
                </div>
                <h2 className="font-bold text-base text-slate-900">{trackedResult.judul}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{trackedResult.isi}</p>
                <div className="pt-3 border-t border-slate-200/80 text-xs text-slate-500 flex items-center justify-between">
                  <span>Kategori: {trackedResult.kategori}</span>
                  <span>Tanggal: {trackedResult.tanggal}</span>
                </div>
                {trackedResult.tanggapan && (
                  <div className="rounded-xl bg-white border border-emerald-200 p-3.5">
                    <p className="text-[11px] font-bold uppercase text-emerald-700 mb-1">
                      Tanggapan Sekolah
                    </p>
                    <p className="text-xs text-slate-700">{trackedResult.tanggapan}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
