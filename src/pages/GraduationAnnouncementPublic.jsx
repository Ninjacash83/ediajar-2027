import React, { useState, useEffect, useRef, useMemo } from 'react';
import { toast } from 'sonner';
import StudentBackButton from '@/components/student/StudentBackButton';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { GraduationCap, Search, QrCode, XCircle, Loader2, X, Clock, Lock } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Html5Qrcode } from 'html5-qrcode';
import StatusCard from '@/components/graduation/StatusCard';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

function useCountdown(targetDateTime) {
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    if (!targetDateTime) { setTimeLeft(null); return; }
    const calc = () => {
      const diff = new Date(targetDateTime) - new Date();
      setTimeLeft(diff > 0 ? diff : 0);
    };
    calc();
    const interval = setInterval(calc, 1000);
    return () => clearInterval(interval);
  }, [targetDateTime]);

  return timeLeft;
}

function CountdownTimer({ announcement }) {
  // Gabungkan tanggal + waktu menjadi datetime target
  const targetDateTime = React.useMemo(() => {
    if (!announcement?.tanggal_pengumuman) return null;
    const time = announcement.waktu_pengumuman || '00:00';
    return new Date(`${announcement.tanggal_pengumuman}T${time}:00`);
  }, [announcement]);

  const timeLeft = useCountdown(targetDateTime);

  if (timeLeft === null || !targetDateTime) return null;
  if (timeLeft === 0) return null; // sudah lewat, tidak perlu countdown

  const totalSecs = Math.floor(timeLeft / 1000);
  const days = Math.floor(totalSecs / 86400);
  const hours = Math.floor((totalSecs % 86400) / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <div className="w-full max-w-md mb-6">
      <div className="bg-gradient-to-r from-green-700 to-blue-800 rounded-2xl p-5 text-white text-center shadow-xl">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Clock className="w-5 h-5" />
          <p className="text-sm font-semibold uppercase tracking-wide opacity-90">Pengumuman dalam</p>
        </div>
        <div className="flex items-center justify-center gap-3">
          {days > 0 && (
            <>
              <div className="flex flex-col items-center">
                <span className="text-4xl font-bold leading-none">{pad(days)}</span>
                <span className="text-xs opacity-75 mt-1">Hari</span>
              </div>
              <span className="text-3xl font-bold opacity-60 mb-2">:</span>
            </>
          )}
          <div className="flex flex-col items-center">
            <span className="text-4xl font-bold leading-none">{pad(hours)}</span>
            <span className="text-xs opacity-75 mt-1">Jam</span>
          </div>
          <span className="text-3xl font-bold opacity-60 mb-2">:</span>
          <div className="flex flex-col items-center">
            <span className="text-4xl font-bold leading-none">{pad(mins)}</span>
            <span className="text-xs opacity-75 mt-1">Menit</span>
          </div>
          <span className="text-3xl font-bold opacity-60 mb-2">:</span>
          <div className="flex flex-col items-center">
            <span className="text-4xl font-bold leading-none">{pad(secs)}</span>
            <span className="text-xs opacity-75 mt-1">Detik</span>
          </div>
        </div>
        <p className="text-xs opacity-70 mt-3">
          {format(targetDateTime, 'EEEE, dd MMMM yyyy • HH:mm', { locale: id })} WIB
        </p>
      </div>
    </div>
  );
}

export default function GraduationAnnouncementPublic() {
  const { studentWord, schoolWord } = useSchoolTerminology();
  const [inputValue, setInputValue] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const scannerRef = useRef(null);

  // Auto-cari dari FakeLogin (app_identity)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('app_identity');
      if (saved) {
        const identity = JSON.parse(saved);
        if (identity && identity.type === 'Siswa' && identity.id) {
          base44.entities.Student.filter({ id: identity.id }).then(students => {
            if (students && students.length > 0) {
              const s = students[0];
              if (s.nis) {
                setInputValue(s.nis);
                doSearch(s.nis);
              }
            }
          }).catch(() => {});
        }
      }
    } catch {}
  }, []);

  const { data: appSettings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const result = await base44.entities.AppSettings.list();
      return result[0] || null;
    },
  });

  const isPasswordProtected = appSettings?.page_settings?.['graduation_announcement_public']?.password_protected || false;
  const correctPassword = appSettings?.page_passwords?.['graduation_announcement_public'] || appSettings?.password || '';

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (passwordInput === correctPassword) {
      setIsUnlocked(true);
    } else {
      toast.error('Password salah');
      setPasswordInput('');
    }
  };

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const { data: latestAnnouncement } = useQuery({
    queryKey: ['latestGraduationAnnouncement'],
    queryFn: async () => {
      const all = await base44.entities.GraduationAnnouncement.list('-tanggal_pengumuman');
      // Ambil pengumuman Dipublikasikan yang paling dekat dengan sekarang
      const published = all.filter(a => a.status === 'Dipublikasikan');
      if (!published.length) return all[0] || null;
      // Cari yang belum lewat (upcoming), urutkan ascending
      const upcoming = published.filter(a => {
        if (!a.tanggal_pengumuman) return false;
        const time = a.waktu_pengumuman || '00:00';
        return new Date(`${a.tanggal_pengumuman}T${time}:00`) > new Date();
      }).sort((a, b) => {
        const ta = new Date(`${a.tanggal_pengumuman}T${a.waktu_pengumuman || '00:00'}:00`);
        const tb = new Date(`${b.tanggal_pengumuman}T${b.waktu_pengumuman || '00:00'}:00`);
        return ta - tb;
      });
      return upcoming[0] || published[0] || null;
    },
    refetchInterval: 10000, // refresh setiap 10 detik
  });

  const stopBarcodeScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (err) {}
      scannerRef.current = null;
    }
    setShowBarcodeScanner(false);
  };

  const startBarcodeScanner = async () => {
    if (scannerRef.current) await stopBarcodeScanner();
    setShowBarcodeScanner(true);

    setTimeout(async () => {
      try {
        const html5QrCode = new Html5Qrcode('graduation-barcode-reader');
        scannerRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => onScanSuccess(decodedText),
          () => {}
        );
        toast.success('Kamera aktif, arahkan ke kartu pelajar');
      } catch (err) {
        scannerRef.current = null;
        setShowBarcodeScanner(false);
        if (err.toString().includes('NotAllowedError')) {
          toast.error('Akses kamera ditolak. Izinkan akses kamera di browser.');
        } else if (err.toString().includes('NotFoundError')) {
          toast.error('Kamera tidak ditemukan');
        } else {
          toast.error('Gagal memulai kamera.');
        }
      }
    }, 100);
  };

  const onScanSuccess = async (decodedText) => {
    if (isProcessing) return;
    setIsProcessing(true);
    await stopBarcodeScanner();

    const scanned = decodedText.trim();

    // Format QR kartu pelajar: STUDENT:{id}:{nis}:{nisn}
    let nisValue = scanned;
    let studentIdFromQR = null;
    if (scanned.startsWith('STUDENT:')) {
      const parts = scanned.split(':');
      studentIdFromQR = parts[1] || null;
      nisValue = parts[2] || scanned;
    } else if (scanned.includes('|')) {
      const parts = scanned.split('|');
      nisValue = parts[1] ? parts[1].trim() : scanned;
    }

    setInputValue(nisValue);

    setLoading(true);
    setResult(null);

    const allStudents = await base44.entities.Student.list();
    const student = allStudents.find((s) => 
      (studentIdFromQR && s.id === studentIdFromQR) ||
      (s.nis && s.nis.toString().trim() === nisValue) || 
      (s.nisn && s.nisn.toString().trim() === nisValue)
    );

    if (!student) {
      toast.error(`Data dengan NIS/NISN "${nisValue}" tidak ditemukan`);
      setResult({ found: false });
      setLoading(false);
      setIsProcessing(false);
      return;
    }

    const allGraduations = await base44.entities.StudentGraduation.list();
    const graduation = allGraduations.find((g) => g.siswa_id === student.id);

    const allAnnouncements = await base44.entities.GraduationAnnouncement.list();
    const announcement = graduation
      ? allAnnouncements.find((a) => a.tahun_ajaran === graduation.tahun_ajaran && a.status === 'Dipublikasikan')
      : allAnnouncements.find((a) => a.status === 'Dipublikasikan');

    setResult({ found: true, student, graduation: graduation || null, announcement: announcement || null });
    toast.success(`Data ${student.nama} berhasil ditemukan`);
    setLoading(false);
    setIsProcessing(false);
  };

  useEffect(() => {
    return () => { stopBarcodeScanner(); };
  }, []);

  const doSearch = async (query) => {
    const searchVal = (query || inputValue).trim();
    if (!searchVal) return;
    setLoading(true);
    setResult(null);

    const allStudents = await base44.entities.Student.list();
    const student = allStudents.find((s) => s.nis === searchVal || s.nisn === searchVal);

    if (!student) {
      setResult({ found: false });
      setLoading(false);
      return;
    }

    const allGraduations = await base44.entities.StudentGraduation.list();
    const graduation = allGraduations.find((g) => g.siswa_id === student.id);

    const allAnnouncements = await base44.entities.GraduationAnnouncement.list();
    const announcement = graduation
      ? allAnnouncements.find((a) => a.tahun_ajaran === graduation.tahun_ajaran && a.status === 'Dipublikasikan')
      : allAnnouncements.find((a) => a.status === 'Dipublikasikan');

    setResult({ found: true, student, graduation: graduation || null, announcement: announcement || null });
    setLoading(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    doSearch();
  };

  const handleReset = () => {
    setResult(null);
    setInputValue('');
  };

  // Cek apakah pengumuman belum waktunya
  const isLocked = useMemo(() => {
    if (!latestAnnouncement?.tanggal_pengumuman) return false;
    const time = latestAnnouncement.waktu_pengumuman || '00:00';
    return new Date(`${latestAnnouncement.tanggal_pengumuman}T${time}:00`) > new Date();
  }, [latestAnnouncement]);

  // Auto-unlock saat waktu tiba (re-evaluate setiap detik)
  const [, forceUpdate] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => forceUpdate(n => n + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  // ── Locked: belum waktunya ──
  if (isLocked && latestAnnouncement) {
    const targetDateTime = new Date(`${latestAnnouncement.tanggal_pengumuman}T${latestAnnouncement.waktu_pengumuman || '00:00'}:00`);
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#111b21] p-4">
        <StudentBackButton />
        <div className="w-full max-w-sm flex flex-col items-center">
          <div className="text-center mb-8">
            {schoolProfile?.logo_url ? (
              <img src={schoolProfile.logo_url} alt="Logo" className="mx-auto w-16 h-16 object-contain mb-3" />
            ) : (
              <div className="mx-auto w-16 h-16 bg-[#25d366] rounded-full flex items-center justify-center mb-3">
                <GraduationCap className="w-8 h-8 text-white" />
              </div>
            )}
            <h1 className="text-2xl font-bold text-white">{schoolProfile?.nama_sekolah || `Aplikasi ${schoolWord}`}</h1>
            <p className="text-[#8696a0] text-sm mt-1">{`Pengumuman Kelulusan ${studentWord}`}</p>
          </div>

          <div className="w-full bg-[#1f2c34] rounded-2xl p-6 shadow-xl text-center">
            <div className="w-16 h-16 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-amber-400" />
            </div>
            <h2 className="text-white font-bold text-lg mb-1">Pengumuman Belum Dibuka</h2>
            <p className="text-[#8696a0] text-sm mb-5">
              Pengumuman kelulusan akan dapat diakses pada:
            </p>
            <div className="bg-[#111b21] rounded-xl p-3 mb-5">
              <p className="text-[#25d366] font-bold text-base">
                {format(targetDateTime, 'EEEE, dd MMMM yyyy', { locale: id })}
              </p>
              <p className="text-white text-2xl font-bold">
                {format(targetDateTime, 'HH:mm', { locale: id })} WIB
              </p>
            </div>
            <CountdownTimer announcement={latestAnnouncement} />
            <p className="text-amber-400 text-xs mt-2">
              🔒 Halaman akan terbuka otomatis saat waktunya tiba
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ── Password Prompt ──
  if (isPasswordProtected && !isUnlocked) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-green-50 to-blue-100 p-4">
        <Card className="w-full max-w-md shadow-2xl">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
              <Lock className="w-8 h-8 text-purple-600" />
            </div>
            <CardTitle className="text-2xl">Halaman Terlindungi</CardTitle>
            <p className="text-gray-500 text-sm mt-2">Masukkan password untuk mengakses halaman ini</p>
          </CardHeader>
          <CardContent className="pt-2">
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <Input
                type="password"
                placeholder="Masukkan password..."
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="h-12 text-center text-lg tracking-widest"
                autoFocus
              />
              <Button type="submit" className="w-full h-12 bg-purple-600 hover:bg-purple-700 text-base font-semibold">
                Buka Halaman
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Result Screen ──
  if (result) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex flex-col">
        <div className="bg-gradient-to-r from-green-700 to-blue-800 text-white py-5 px-4 shadow-lg">
          <div className="max-w-2xl mx-auto flex items-center gap-4">
            {schoolProfile?.logo_url ? (
              <img src={schoolProfile.logo_url} alt="Logo" className="w-12 h-12 object-contain rounded-xl bg-white/20 p-1" />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                <GraduationCap className="w-7 h-7" />
              </div>
            )}
            <div>
              <h1 className="text-lg font-bold leading-tight">{schoolProfile?.nama_sekolah || schoolWord}</h1>
              <p className="text-green-100 text-sm">{`Pengumuman Kelulusan ${studentWord}`}</p>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center px-4 py-8">
          <div className="w-full max-w-xl space-y-4">
            {result.found ? (
              <>
                <StatusCard result={result} />
                {result.announcement && (
                  <Card className="shadow-lg border-0 bg-blue-50">
                    <CardContent className="p-5">
                      <h3 className="font-bold text-blue-800 mb-1">{result.announcement.judul}</h3>
                      <p className="text-xs text-blue-500 mb-3">
                        {result.announcement.tanggal_pengumuman
                          ? format(new Date(result.announcement.tanggal_pengumuman), 'dd MMMM yyyy', { locale: id })
                          : ''}
                      </p>
                      {result.announcement.pesan && (
                        <p className="text-gray-700 text-sm whitespace-pre-line">{result.announcement.pesan}</p>
                      )}
                    </CardContent>
                  </Card>
                )}
              </>
            ) : (
              <Card className="shadow-xl border-0">
                <CardContent className="py-16 text-center">
                  <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
                  <h2 className="text-xl font-bold text-gray-800 mb-2">Data Tidak Ditemukan</h2>
                  <p className="text-gray-500 text-sm">NIS atau NISN yang kamu masukkan tidak terdaftar. Hubungi pihak sekolah.</p>
                </CardContent>
              </Card>
            )}

            <Button variant="outline" onClick={handleReset} className="w-full border-red-200 text-red-600 hover:bg-red-50">
              <X className="w-4 h-4 mr-2" />
              Keluar
            </Button>
          </div>
        </div>

        <footer className="py-4 text-center text-xs text-gray-400">
          &copy; {schoolProfile?.tahun_ajaran?.split('/')[0] || new Date().getFullYear()} {schoolProfile?.nama_sekolah || schoolWord} — {`Sistem Informasi ${schoolWord}`}
        </footer>
      </div>
    );
  }

  // ── Login / Search Screen ──
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#111b21] p-4">
      <StudentBackButton />
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          {schoolProfile?.logo_url ? (
            <img src={schoolProfile.logo_url} alt="Logo" className="mx-auto w-16 h-16 object-contain mb-3" />
          ) : (
            <div className="mx-auto w-16 h-16 bg-[#25d366] rounded-full flex items-center justify-center mb-3">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
          )}
          <h1 className="text-2xl font-bold text-white">{schoolProfile?.nama_sekolah || `Aplikasi ${schoolWord}`}</h1>
          <p className="text-[#8696a0] text-sm mt-1">Masukkan NIS atau NISN untuk melihat hasil kelulusan</p>
        </div>
        <div className="bg-[#1f2c34] rounded-2xl p-6 shadow-xl">
          <p className="text-white text-center font-bold text-lg mb-5">Cek Pengumuman Kelulusan</p>
          <form onSubmit={handleSearch} className="space-y-3">
            <div>
              <Label className="text-[#8696a0] text-xs uppercase tracking-wide">NIS / NISN</Label>
              <input
                type="text"
                placeholder="Masukkan NIS atau NISN..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                autoComplete="off"
                autoFocus
                className="mt-1 w-full bg-[#2a3942] border-0 text-white placeholder:text-[#8696a0] rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-1 focus:ring-[#25d366] text-center tracking-widest"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !inputValue.trim()}
              className="w-full bg-[#25d366] hover:bg-[#1ebe5c] disabled:opacity-60 text-white font-bold py-2.5 rounded-xl mt-2 flex items-center justify-center gap-2 transition-colors"
            >
              {loading ? (
                <><Loader2 className="w-5 h-5 animate-spin" />Mencari...</>
              ) : (
                <><Search className="w-5 h-5" />Cari Pengumuman</>
              )}
            </button>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-[#2a3942]" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#1f2c34] px-2 text-[#8696a0]">Atau</span>
              </div>
            </div>
            <button
              type="button"
              onClick={startBarcodeScanner}
              className="w-full border border-[#2a3942] text-[#8696a0] hover:text-white hover:border-[#25d366] font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <QrCode className="w-4 h-4" /> Scan Barcode Kartu Pelajar
            </button>
          </form>
        </div>
      </div>

      {/* Barcode Scanner Dialog */}
      <Dialog open={showBarcodeScanner} onOpenChange={(open) => { if (!open) stopBarcodeScanner(); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Scan Barcode Kartu Pelajar</DialogTitle>
          </DialogHeader>
          <div className="w-full">
            <div className="relative">
              <div
                id="graduation-barcode-reader"
                className="rounded-lg overflow-hidden border-2 border-green-500"
                style={{ width: '100%', maxHeight: '300px' }}
              />
              <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/50 to-transparent p-3">
                <p className="text-white text-center text-sm font-semibold">
                  Arahkan ke Barcode pada Kartu Pelajar
                </p>
              </div>
            </div>
            <Button
              onClick={stopBarcodeScanner}
              variant="outline"
              className="w-full mt-4 border-red-200 text-red-600 hover:bg-red-50"
            >
              <XCircle className="w-4 h-4 mr-2" />
              Tutup
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}