import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, GraduationCap, ArrowUpRight, X } from 'lucide-react';
import StudentNotificationBell from '@/components/student/StudentNotificationBell';
import { getDirectImageUrl } from '@/lib/utils';

function greeting() {
  const h = new Date().getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
}

export default function StudentHeader({
  schoolProfile,
  identity,
  studentData,
  kelasNama,
  studentWord,
  tahunAjaran,
  searchItems = [],
  onOpenProfile,
}) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return searchItems.filter((i) => i.name.toLowerCase().includes(q)).slice(0, 7);
  }, [query, searchItems]);

  const tanggal = new Date().toLocaleDateString('id-ID', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  });

  const inisial = identity?.name
    ? identity.name.trim().split(/\s+/).slice(0, 2).map((w) => w.charAt(0)).join('').toUpperCase()
    : 'S';
  const firstName = identity?.name ? identity.name.split(' ')[0] : studentWord;

  return (
    <header className="relative rounded-b-[2rem] bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 px-4 pt-5 pb-20 shadow-xl">
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-b-[2rem]">
        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/15" />
        <div className="absolute -left-10 top-24 h-32 w-32 rounded-full bg-amber-300/25" />
        <div className="absolute right-10 top-32 h-20 w-20 rounded-full bg-cyan-300/25" />
      </div>

      <div className="relative mx-auto max-w-5xl">
        {/* Identitas sekolah */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/25 ring-2 ring-white/40 backdrop-blur">
              {schoolProfile?.logo_url ? (
                <img src={getDirectImageUrl(schoolProfile.logo_url)} alt="Logo" className="h-full w-full object-contain p-0.5" />
              ) : (
                <GraduationCap className="h-5 w-5 text-white" />
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-extrabold leading-tight text-white">
                {schoolProfile?.nama_sekolah || 'Aplikasi Sekolah'}
              </p>
              <p className="truncate text-[11px] font-bold text-amber-200">
                Tahun ajaran {tahunAjaran || '-'}
              </p>
            </div>
          </div>

          <div className="flex flex-shrink-0 items-center gap-2">
            <StudentNotificationBell studentData={studentData} />
            <button
              onClick={onOpenProfile}
              aria-label="Profil"
              className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-white/25 text-xs font-bold text-white ring-2 ring-white/40 transition active:scale-95"
            >
              {studentData?.foto_url ? (
                <img src={getDirectImageUrl(studentData.foto_url)} alt={identity?.name || ''} className="h-full w-full object-cover" />
              ) : (
                inisial
              )}
            </button>
          </div>
        </div>

        {/* Sapaan */}
        <div className="mt-5">
          <h1 className="text-2xl font-extrabold leading-tight text-white drop-shadow-sm">{greeting()}, {firstName} 👋</h1>
          <p className="mt-1 text-[13px] font-semibold text-violet-100">
            {tanggal} · {studentWord}
            {kelasNama ? ` · ${kelasNama}` : ''}
          </p>
        </div>

        {/* Pencarian menu */}
        <div className="relative z-30 mt-4">
          <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 shadow-lg shadow-violet-900/25 ring-2 ring-amber-300/60">
            <Search className="h-4 w-4 flex-shrink-0 text-violet-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari menu atau modul"
              className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />
            {query && (
              <button onClick={() => setQuery('')} aria-label="Hapus" className="text-slate-400">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {query && (
            <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5">
              {results.length === 0 ? (
                <p className="px-4 py-4 text-sm text-slate-500">Menu tidak ditemukan.</p>
              ) : (
                results.map((item) => (
                  <Link
                    key={item.path + item.name}
                    to={item.path}
                    onClick={() => setQuery('')}
                    className="flex items-center justify-between gap-2 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-blue-50"
                  >
                    <span className="truncate">{item.name}</span>
                    <ArrowUpRight className="h-4 w-4 flex-shrink-0 text-blue-500" />
                  </Link>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}