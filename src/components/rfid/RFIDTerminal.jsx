import React, { useEffect, useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CreditCard, Fingerprint, CheckCircle2, XCircle, AlertTriangle, Clock, ScanLine, WifiOff, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const STATES = {
  idle: { icon: CreditCard, color: 'text-blue-500', bg: 'from-blue-50 to-cyan-50', title: 'TEMPELKAN KARTU RFID', desc: 'Sistem menunggu kartu RFID ditempelkan ke mesin' },
  rfid_detected: { icon: ScanLine, color: 'text-cyan-600', bg: 'from-cyan-50 to-blue-50', title: 'RFID TERBACA', desc: 'Kartu terdeteksi — menunggu verifikasi fingerprint' },
  waiting_finger: { icon: Fingerprint, color: 'text-purple-600', bg: 'from-purple-50 to-indigo-50', title: 'TEMPELKAN JARI', desc: 'Silakan tempelkan jari pada sensor fingerprint' },
  processing: { icon: Clock, color: 'text-amber-600', bg: 'from-amber-50 to-yellow-50', title: 'MEMVERIFIKASI', desc: 'Sistem sedang memverifikasi fingerprint...' },
  success: { icon: CheckCircle2, color: 'text-emerald-600', bg: 'from-emerald-50 to-green-50', title: '✓ PRESENSI BERHASIL', desc: 'Kehadiran berhasil tercatat' },
  failed: { icon: XCircle, color: 'text-red-600', bg: 'from-red-50 to-rose-50', title: '✕ VERIFIKASI FINGERPRINT GAGAL', desc: 'Fingerprint tidak cocok — presensi dibatalkan' },
  not_registered: { icon: AlertTriangle, color: 'text-amber-600', bg: 'from-amber-50 to-orange-50', title: '⚠ KARTU RFID BELUM TERDAFTAR', desc: 'Kartu ini belum terdaftar di sistem' },
  duplicate: { icon: Clock, color: 'text-amber-600', bg: 'from-amber-50 to-yellow-50', title: '⏱ SUDAH ABSEN', desc: 'Kartu ini sudah digunakan baru saja' },
  offline: { icon: WifiOff, color: 'text-red-500', bg: 'from-red-50 to-rose-50', title: '🔴 MESIN OFFLINE', desc: 'Perangkat tidak terhubung ke server' },
};

export default function RFIDTerminal() {
  const navigate = useNavigate();
  const [state, setState] = useState('idle');
  const [lastResult, setLastResult] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    const poll = async () => {
      try {
        const res = await base44.functions.invoke('rfidProxy', { action: 'poll_scan' });
        if (res.state && res.state !== 'idle') {
          setState(res.state);
          if (res.state === 'success' || res.state === 'failed' || res.state === 'duplicate' || res.state === 'not_registered') {
            setLastResult(res);
            // kembali ke idle setelah 4 detik
            setTimeout(() => setState('idle'), 4000);
          }
        } else if (res.state === 'offline') {
          setState('offline');
        } else if (state !== 'success' && state !== 'failed' && state !== 'not_registered' && state !== 'duplicate') {
          setState('idle');
        }
      } catch {
        // biarkan state terakhir
      }
    };
    timerRef.current = setInterval(poll, 2000);
    return () => clearInterval(timerRef.current);
  }, [state]);

  const cfg = STATES[state] || STATES.idle;
  const Icon = cfg.icon;

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className={`bg-gradient-to-br ${cfg.bg} p-8 lg:p-12 flex flex-col items-center justify-center min-h-[420px]`}>
          <div className={`w-28 h-28 rounded-full bg-white/70 flex items-center justify-center mb-6 shadow-lg ${state === 'processing' ? 'animate-pulse' : ''}`}>
            <Icon className={`w-14 h-14 ${cfg.color}`} strokeWidth={1.5} />
          </div>
          <h2 className={`text-2xl lg:text-3xl font-bold text-center ${cfg.color} mb-2`}>{cfg.title}</h2>
          <p className="text-sm text-gray-600 text-center max-w-md">{cfg.desc}</p>

          {lastResult && (state === 'success' || state === 'failed' || state === 'duplicate' || state === 'not_registered') && (
            <div className="mt-6 bg-white/80 rounded-xl p-4 w-full max-w-sm shadow-sm">
              {lastResult.nama && <p className="text-sm font-semibold text-gray-800 text-center">{lastResult.nama}</p>}
              {lastResult.jam && <p className="text-xs text-gray-500 text-center mt-1">Jam: {lastResult.jam}</p>}
            </div>
          )}

          {state === 'not_registered' && (
            <Button onClick={() => navigate('/RfidFingerprintAttendance?tab=registrasi')} className="mt-6" variant="default">
              <UserPlus className="w-4 h-4 mr-2" />
              Registrasikan RFID
            </Button>
          )}
        </div>

        <div className="p-4 bg-gray-50 border-t flex items-center justify-between text-xs text-gray-500">
          <span>Terminal Presensi E-DIAJAR V6.3</span>
          <span className="font-mono">2FA: RFID + Fingerprint</span>
        </div>
      </CardContent>
    </Card>
  );
}