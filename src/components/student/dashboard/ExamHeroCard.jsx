import React, { useEffect, useState } from 'react';
import { ArrowRight, CalendarClock, Clock3, FileQuestion } from 'lucide-react';

function useNow(interval) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!interval) return;
    const id = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(id);
  }, [interval]);
  return now;
}

const jam = (iso) => (iso ? new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '-');
const tgl = (iso) => (iso ? new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : '-');

function CountdownRing({ menit, progres }) {
  const r = 24;
  const keliling = 2 * Math.PI * r;
  return (
    <div className="relative h-[68px] w-[68px] flex-shrink-0">
      <svg viewBox="0 0 60 60" className="h-full w-full -rotate-90">
        <circle cx="30" cy="30" r={r} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="5" />
        <circle
          cx="30" cy="30" r={r} fill="none" stroke="#ffffff" strokeWidth="5" strokeLinecap="round"
          strokeDasharray={keliling}
          strokeDashoffset={keliling * (1 - Math.min(Math.max(progres, 0), 1))}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="text-base font-bold text-white">{menit}</span>
        <span className="text-[9px] font-medium text-white/80">mnt</span>
      </div>
    </div>
  );
}

export default function ExamHeroCard({ exam, nextExam, nextSubject, isDone, subjectName, onMasuk, onJadwal }) {
  const now = useNow(exam ? 1000 : 0);

  if (!exam) {
    return (
      <div className="rounded-3xl bg-gradient-to-br from-violet-500 via-purple-600 to-indigo-700 p-5 text-white shadow-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20">
            <FileQuestion className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/70">Ujian</p>
            <p className="text-base font-bold">Belum ada jadwal ujian</p>
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-white/80">
          Saat ini tidak ada ujian aktif untuk kelas ini. Jadwal ujian akan muncul di sini
          otomatis setelah dipublikasikan sekolah.
        </p>
        <button
          onClick={onJadwal}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-violet-700 transition active:scale-[0.98]"
        >
          Lihat jadwal ujian
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  const start = new Date(exam.tanggal_mulai).getTime();
  const end = exam.tanggal_selesai ? new Date(exam.tanggal_selesai).getTime() : null;
  const berlangsung = !isDone && start <= now && (!end || now <= end);
  const akanDatang = !isDone && start > now;
  const selesai = isDone || (end ? now > end : false);

  const status = berlangsung ? 'Berlangsung' : akanDatang ? 'Akan Datang' : 'Selesai';
  const sisaMs = berlangsung ? (end ? end - now : exam.durasi * 60000) : 0;
  const sisaMenit = Math.max(0, Math.ceil(sisaMs / 60000));
  const totalMs = end ? Math.max(end - start, 1) : (exam.durasi || 60) * 60000;
  const progres = sisaMs / totalMs;

  return (
    <div className="rounded-3xl bg-gradient-to-br from-violet-500 via-purple-600 to-indigo-700 p-5 text-white shadow-xl shadow-violet-900/20">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20 text-sm font-black">
            A+
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/70">Ujian</p>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
              {status}
            </span>
          </div>
        </div>

        {berlangsung ? (
          <CountdownRing menit={sisaMenit} progres={progres} />
        ) : (
          <div className="flex flex-col items-end text-right">
            <Clock3 className="h-5 w-5 text-white/80" />
            <span className="mt-1 text-sm font-bold">{jam(exam.tanggal_mulai)}</span>
            <span className="text-[10px] text-white/70">{tgl(exam.tanggal_mulai)}</span>
          </div>
        )}
      </div>

      <h2 className="mt-3 text-xl font-bold leading-tight">{exam.judul_ujian}</h2>
      <p className="mt-1 text-xs text-white/80">
        {subjectName || 'Mata pelajaran'} · {exam.durasi || 0} menit · {exam.jumlah_soal || 0} soal
      </p>

      {nextExam && (
        <p className="mt-3 rounded-xl bg-white/10 px-3 py-2 text-[11px] text-white/85">
          Berikutnya · {nextSubject || 'Ujian'} · {tgl(nextExam.tanggal_mulai)} · {jam(nextExam.tanggal_mulai)}
        </p>
      )}

      {berlangsung ? (
        <button
          onClick={onMasuk}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-bold text-violet-700 transition active:scale-[0.98]"
        >
          Masuk ujian
          <ArrowRight className="h-4 w-4" />
        </button>
      ) : akanDatang ? (
        <button
          onClick={onJadwal}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-white/15 px-4 py-3 text-sm font-bold text-white ring-1 ring-inset ring-white/40 transition active:scale-[0.98]"
        >
          <CalendarClock className="h-4 w-4" />
          Dibuka {tgl(exam.tanggal_mulai)} · {jam(exam.tanggal_mulai)}
        </button>
      ) : (
        <button
          disabled
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-white/20 px-4 py-3 text-sm font-bold text-white/70"
        >
          Ujian sudah dikerjakan
        </button>
      )}
    </div>
  );
}