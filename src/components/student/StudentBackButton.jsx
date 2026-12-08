import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, ChevronLeft } from 'lucide-react';

const STORAGE_KEY = 'app_identity';

export default function StudentBackButton({ global = false }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Hanya instance global yang tampil (instance lama di halaman siswa otomatis nonaktif
  // agar tombol tidak dobel).
  if (!global) return null;

  let identity = null;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    identity = saved ? JSON.parse(saved) : null;
  } catch {
    identity = null;
  }
  if (!identity || identity.type !== 'Siswa') return null;
  if (pathname === '/StudentDashboard') return null;

  return (
    <button
      onClick={() => navigate('/StudentDashboard', { replace: true })}
      className="fixed bottom-5 left-4 z-[60] flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-900/25 ring-2 ring-white/70 transition active:scale-95"
      aria-label="Kembali ke beranda"
    >
      <ChevronLeft className="h-4 w-4" />
      <Home className="h-4 w-4" />
      Beranda
    </button>
  );
}