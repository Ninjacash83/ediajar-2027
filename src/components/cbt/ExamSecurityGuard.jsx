import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { AlertTriangle, ShieldAlert, Maximize2, Ban } from 'lucide-react';

const requestFullscreen = () => {
  const el = document.documentElement;
  const fn = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
  if (!fn) return;
  try {
    const result = fn.call(el);
    if (result && result.catch) result.catch(() => {});
  } catch { /* diabaikan */ }
};

const exitFullscreen = () => {
  if (!document.fullscreenElement && !document.webkitFullscreenElement) return;
  const fn = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen;
  if (!fn) return;
  try {
    const result = fn.call(document);
    if (result && result.catch) result.catch(() => {});
  } catch { /* diabaikan */ }
};

const isBlockedShortcut = (e) => {
  const key = (e.key || '').toLowerCase();
  const mod = e.ctrlKey || e.metaKey;
  if (e.key === 'F12') return true;
  if (mod && ['t', 'n', 'w', 'p', 's', 'u', 'o'].includes(key)) return true;
  if (mod && e.shiftKey && ['n', 'i', 'j', 'c', 't'].includes(key)) return true;
  if (mod && key === 'tab') return true;
  if (e.altKey && key === 'tab') return true;
  return false;
};

/**
 * Penjaga keamanan ujian CBT:
 * - memaksa mode layar penuh
 * - mencatat pelanggaran saat siswa pindah tab/aplikasi/jendela atau keluar layar penuh
 * - menahan layar dengan peringatan yang harus ditutup sebelum lanjut
 * - menghentikan ujian otomatis saat batas pelanggaran tercapai
 */
export default function ExamSecurityGuard({ active, violationCount = 0, maxViolations = 3, onViolation, onForceFinish }) {
  const [locked, setLocked] = useState(false);
  const [reason, setReason] = useState('');
  const lockedRef = useRef(false);
  const lastEventRef = useRef(0);
  const suppressUntilRef = useRef(0);
  const finishedRef = useRef(false);
  const onViolationRef = useRef(onViolation);
  const onForceFinishRef = useRef(onForceFinish);

  onViolationRef.current = onViolation;
  onForceFinishRef.current = onForceFinish;

  const setLock = (value) => {
    lockedRef.current = value;
    setLocked(value);
  };

  useEffect(() => {
    if (!active) {
      setLock(false);
      setReason('');
      finishedRef.current = false;
      suppressUntilRef.current = 0;
      exitFullscreen();
      return;
    }

    requestFullscreen();

    const fire = (message) => {
      const now = Date.now();
      if (lockedRef.current) return;
      if (now < suppressUntilRef.current) return;
      if (now - lastEventRef.current < 1000) return;
      lastEventRef.current = now;
      setReason(message);
      setLock(true);
      onViolationRef.current?.(message);
    };

    const handleVisibility = () => {
      if (document.hidden) fire('Kamu berpindah tab atau membuka aplikasi lain.');
    };
    const handleBlur = () => fire('Jendela ujian kehilangan fokus. Jangan membuka jendela lain.');
    const handleFullscreenChange = () => {
      const isFullscreen = document.fullscreenElement || document.webkitFullscreenElement;
      if (!isFullscreen) fire('Mode layar penuh dimatikan.');
    };
    const handleKeyDown = (e) => {
      if (isBlockedShortcut(e)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const handleContextMenu = (e) => e.preventDefault();
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
      return '';
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      exitFullscreen();
    };
  }, [active]);

  useEffect(() => {
    if (!active) return;
    if (violationCount < maxViolations || finishedRef.current) return;
    finishedRef.current = true;
    setLock(true);
    setReason('Batas pelanggaran tercapai.');
    onForceFinishRef.current?.();
  }, [active, violationCount, maxViolations]);

  if (!active || !locked) return null;

  const isFinished = violationCount >= maxViolations;

  return (
    <div className="fixed inset-0 z-[200] bg-red-950/95 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md text-center shadow-2xl">
        <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${isFinished ? 'bg-red-100' : 'bg-amber-100'}`}>
          {isFinished ? <ShieldAlert className="w-8 h-8 text-red-600" /> : <AlertTriangle className="w-8 h-8 text-amber-600" />}
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          {isFinished ? 'Ujian Dihentikan' : 'Pelanggaran Terdeteksi'}
        </h2>
        <p className="text-sm text-gray-600 mb-3">{reason}</p>
        <p className="text-sm text-gray-700 mb-5">
          Pelanggaran <span className="font-bold text-red-600">{violationCount}</span> dari batas{' '}
          <span className="font-bold">{maxViolations}</span>.
        </p>

        {isFinished ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-sm font-semibold text-red-700">Jawabanmu sedang dikumpulkan otomatis.</p>
            <p className="text-xs text-red-600 mt-1">Silakan hubungi pengawas jika ini sebuah kekeliruan.</p>
          </div>
        ) : (
          <>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5 text-left">
              <p className="text-xs font-bold text-amber-800 uppercase mb-2 flex items-center gap-1">
                <Ban className="w-3 h-3" /> Dilarang selama ujian
              </p>
              <ul className="text-xs text-amber-800 space-y-1 list-disc pl-4">
                <li>Berpindah tab atau membuka aplikasi lain</li>
                <li>Keluar dari mode layar penuh</li>
                <li>Menutup atau me-refresh halaman ujian</li>
              </ul>
            </div>
            <Button
              onClick={() => {
                suppressUntilRef.current = Date.now() + 1500;
                requestFullscreen();
                setLock(false);
              }}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              <Maximize2 className="w-4 h-4 mr-2" />
              Kembali Mengerjakan
            </Button>
          </>
        )}
      </div>
    </div>
  );
}