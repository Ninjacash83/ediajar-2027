import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { Vote as VoteIcon, User, CheckCircle, QrCode, XCircle, LogIn } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Html5Qrcode } from 'html5-qrcode';
import StudentBackButton from '@/components/student/StudentBackButton';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function VotingStandalone() {
  const { schoolWord, studentWord } = useSchoolTerminology();
  const [phase, setPhase] = useState('login'); // login | voting | success
  const [loginForm, setLoginForm] = useState({ nis: '', nisn: '' });
  const [loggedInStudent, setLoggedInStudent] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [activeElection, setActiveElection] = useState(null);
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const scannerRef = useRef(null);

  const queryClient = useQueryClient();

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const { data: elections = [] } = useQuery({
    queryKey: ['elections'],
    queryFn: () => base44.entities.Election.filter({ status: 'Berlangsung' })
  });

  const { data: candidates = [] } = useQuery({
    queryKey: ['candidates', activeElection?.id],
    queryFn: () => {
      if (!activeElection) return [];
      return base44.entities.Candidate.filter({ election_id: activeElection.id }, 'nomor_urut');
    },
    enabled: !!activeElection
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    }
  });

  const { data: existingVote } = useQuery({
    queryKey: ['vote-check', activeElection?.id, loggedInStudent?.id],
    queryFn: () => {
      if (!activeElection || !loggedInStudent) return null;
      return base44.entities.Vote.filter({ 
        election_id: activeElection.id, 
        siswa_id: loggedInStudent.id 
      });
    },
    enabled: !!activeElection && !!loggedInStudent
  });

  const voteMutation = useMutation({
    mutationFn: (data) => base44.entities.Vote.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['vote-check']);
      setPhase('success');
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    },
    onError: () => {
      toast.error('Gagal menyimpan suara');
    }
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (elections.length === 0) {
      toast.error('Tidak ada pemilihan yang sedang berlangsung');
      return;
    }

    if (!loginForm.nis || !loginForm.nisn) {
      toast.error('NIS dan NISN harus diisi');
      return;
    }

    const matchedStudents = await base44.entities.Student.filter({ 
      nis: loginForm.nis, 
      nisn: loginForm.nisn 
    });
    
    if (matchedStudents.length === 0) {
      toast.error('NIS atau NISN tidak ditemukan');
      return;
    }

    const student = matchedStudents[0];
    setLoggedInStudent(student);
    setActiveElection(elections[0]);
    setPhase('voting');
    toast.success(`Selamat datang, ${student.nama}!`);
  };

  const stopBarcodeScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
        scannerRef.current = null;
      } catch (err) {
        scannerRef.current = null;
      }
    }
    setShowBarcodeScanner(false);
  };

  const startBarcodeScanner = async () => {
    if (scannerRef.current) {
      await stopBarcodeScanner();
    }

    setShowBarcodeScanner(true);

    setTimeout(async () => {
      try {
        const html5QrCode = new Html5Qrcode("barcode-reader-standalone");
        scannerRef.current = html5QrCode;

        const config = {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
          disableFlip: false
        };

        await html5QrCode.start(
          { facingMode: "environment" },
          config,
          (decodedText) => {
            onBarcodeScanSuccess(decodedText);
          },
          () => {}
        );

        toast.success('Kamera aktif, arahkan ke kartu pelajar');
      } catch (err) {
        console.error("Error starting scanner:", err);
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

  const onBarcodeScanSuccess = async (decodedText) => {
    if (isProcessing) return;
    setIsProcessing(true);

    await stopBarcodeScanner();

    if (elections.length === 0) {
      toast.error('Tidak ada pemilihan yang sedang berlangsung');
      setIsProcessing(false);
      return;
    }

    try {
      let student = null;
      if (decodedText.startsWith('STUDENT:')) {
        const parts = decodedText.split(':');
        const studentId = parts[1];
        const allStudents = await base44.entities.Student.list();
        student = allStudents.find(s => s.id === studentId);
      } else {
        const students = await base44.entities.Student.filter({ nis: decodedText.trim() });
        student = students[0] || null;
      }

      if (!student) {
        toast.error('NIS tidak ditemukan');
        setIsProcessing(false);
        return;
      }
      setLoggedInStudent(student);
      setActiveElection(elections[0]);
      setPhase('voting');
      toast.success(`Selamat datang, ${student.nama}!`);
    } catch (error) {
      toast.error('Gagal login dengan barcode');
    }
    setIsProcessing(false);
  };

  // Auto-login dari FakeLogin (app_identity)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('app_identity');
      if (saved) {
        const identity = JSON.parse(saved);
        if (identity && identity.type === 'Siswa' && identity.id) {
          base44.entities.Student.filter({ id: identity.id }).then(students => {
            if (students && students.length > 0) {
              const student = students[0];
              // Tunggu elections selesai load, set student & election
              setLoggedInStudent(student);
            }
          }).catch(() => {});
        }
      }
    } catch {}
  }, []);

  // Set activeElection & phase setelah student & elections tersedia
  useEffect(() => {
    if (loggedInStudent && elections.length > 0 && phase === 'login') {
      setActiveElection(elections[0]);
      setPhase('voting');
    }
  }, [loggedInStudent, elections]);

  useEffect(() => {
    return () => {
      stopBarcodeScanner();
    };
  }, []);

  const handleVote = () => {
    if (!selectedCandidate) {
      toast.error('Pilih kandidat terlebih dahulu');
      return;
    }

    setShowConfirmDialog(true);
  };

  const confirmVote = () => {
    voteMutation.mutate({
      election_id: activeElection.id,
      siswa_id: loggedInStudent.id,
      candidate_id: selectedCandidate.id,
      tanggal_voting: new Date().toISOString()
    });
    setShowConfirmDialog(false);
  };

  const handleLogout = () => {
    setPhase('login');
    setLoginForm({ nis: '', nisn: '' });
    setLoggedInStudent(null);
    setActiveElection(null);
    setSelectedCandidate(null);
  };

  // Cek apakah sudah voting
  const hasVoted = existingVote && existingVote.length > 0;

  if (phase === 'login') {
    return (
      <>
        <StudentBackButton />
        <div className="min-h-screen flex items-center justify-center bg-[#111b21] p-4">
          <div className="w-full max-w-sm">
            <div className="text-center mb-8">
              {schoolProfile?.logo_url ? (
                <img src={schoolProfile.logo_url} alt="Logo" className="mx-auto w-16 h-16 object-contain mb-3" />
              ) : (
                <div className="mx-auto w-16 h-16 bg-[#25d366] rounded-full flex items-center justify-center mb-3">
                  <VoteIcon className="w-8 h-8 text-white" />
                </div>
              )}
              <h1 className="text-2xl font-bold text-white">{schoolProfile?.nama_sekolah || `Aplikasi ${schoolWord}`}</h1>
              <p className="text-[#8696a0] text-sm mt-1">Masukkan NIS dan NISN {studentWord.toLowerCase()} untuk melakukan voting</p>
            </div>
            <div className="bg-[#1f2c34] rounded-2xl p-6 shadow-xl">
              <p className="text-white text-center font-bold text-lg mb-5">Pemilihan Umum</p>
              <form onSubmit={handleLogin} className="space-y-3">
                <div>
                  <Label className="text-[#8696a0] text-xs uppercase tracking-wide">NIS</Label>
                  <input
                    type="text"
                    placeholder="Masukkan NIS"
                    value={loginForm.nis}
                    onChange={(e) => setLoginForm({ ...loginForm, nis: e.target.value })}
                    autoComplete="off"
                    className="mt-1 w-full bg-[#2a3942] border-0 text-white placeholder:text-[#8696a0] rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-1 focus:ring-[#25d366]"
                  />
                </div>
                <div>
                  <Label className="text-[#8696a0] text-xs uppercase tracking-wide">NISN</Label>
                  <input
                    type="text"
                    placeholder="Masukkan NISN"
                    value={loginForm.nisn}
                    onChange={(e) => setLoginForm({ ...loginForm, nisn: e.target.value })}
                    autoComplete="off"
                    className="mt-1 w-full bg-[#2a3942] border-0 text-white placeholder:text-[#8696a0] rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-1 focus:ring-[#25d366]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#25d366] hover:bg-[#1ebe5c] text-white font-bold py-2.5 rounded-xl mt-2 flex items-center justify-center gap-2 transition-colors"
                >
                  <LogIn className="w-4 h-4" /> Login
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
                  <QrCode className="w-4 h-4" /> Login dengan Barcode
                </button>
              </form>
              {elections.length === 0 && (
                <div className="mt-4 p-3 bg-yellow-900/30 border border-yellow-600/40 rounded-lg">
                  <p className="text-sm text-yellow-300 text-center">Tidak ada pemilihan yang sedang berlangsung</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Barcode Scanner Dialog */}
        <Dialog open={showBarcodeScanner} onOpenChange={(open) => {
          if (!open) stopBarcodeScanner();
        }}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Scan Barcode NIS</DialogTitle>
            </DialogHeader>
            <div className="w-full">
              <div className="relative">
                <div 
                  id="barcode-reader-standalone" 
                  className="rounded-lg overflow-hidden border-2 border-blue-500"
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
      </>
    );
  }

  if (phase === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-900 via-emerald-900 to-teal-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Suara Berhasil Disimpan!</h1>
            <p className="text-gray-600 mb-6">
              Terima kasih telah menggunakan hak pilih Anda dalam {activeElection?.nama_pemilihan}
            </p>
            <p className="text-sm text-gray-500 mb-6">
              Suara Anda sangat berharga untuk kemajuan organisasi sekolah
            </p>
            <Button onClick={handleLogout} className="bg-green-600 hover:bg-green-700">
              Selesai
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Phase: voting
  if (hasVoted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-gray-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Anda Sudah Voting</h1>
            <p className="text-gray-600 mb-6">
              Anda telah menggunakan hak pilih untuk {activeElection?.nama_pemilihan}
            </p>
            <Button onClick={handleLogout} variant="outline">
              Keluar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 p-4">
      <div className="w-full max-w-[1600px] mx-auto">
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{activeElection?.nama_pemilihan}</h1>
                <p className="text-gray-600">Selamat datang, {loggedInStudent?.nama}</p>
              </div>
              <Button variant="outline" onClick={handleLogout}>
                Keluar
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="mb-6">
          <h2 className="text-xl font-bold text-white text-center mb-2">Surat Suara</h2>
          <p className="text-center text-gray-300">Pilih salah satu kandidat di bawah ini</p>
        </div>

        <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
          {candidates.map((candidate) => (
            <Card
              key={candidate.id}
              className={`cursor-pointer transition-all hover:shadow-xl overflow-hidden ${
                selectedCandidate?.id === candidate.id
                  ? 'ring-4 ring-blue-500 shadow-2xl'
                  : 'hover:scale-[1.03]'
              }`}
              onClick={() => setSelectedCandidate(candidate)}
            >
              <div className="relative bg-gradient-to-br from-blue-50 to-purple-50 p-4">
                <div className="absolute top-3 left-3 bg-blue-600 text-white rounded-full w-12 h-12 flex flex-col items-center justify-center font-bold shadow-lg">
                  <span className="text-[10px]">No.</span>
                  <span className="text-lg leading-none">{candidate.nomor_urut}</span>
                </div>
                {selectedCandidate?.id === candidate.id && (
                  <div className="absolute top-3 right-3">
                    <CheckCircle className="w-7 h-7 text-green-500 fill-green-100" />
                  </div>
                )}
                <div className="flex justify-center pt-8">
                  {candidate.foto_url ? (
                    <img
                      src={candidate.foto_url}
                      alt={candidate.nama}
                      className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-xl"
                    />
                  ) : (
                    <div className="w-28 h-28 rounded-full bg-gray-200 flex items-center justify-center border-4 border-white shadow-xl">
                      <User className="w-14 h-14 text-gray-400" />
                    </div>
                  )}
                </div>
              </div>
              <CardContent className="pt-3 pb-4">
                <h3 className="text-lg font-bold text-center mb-3">{candidate.nama}</h3>
                
                {candidate.visi && (
                  <div className="mb-2">
                    <p className="text-xs font-semibold text-blue-600 mb-1">VISI:</p>
                    <p className="text-sm text-gray-700 line-clamp-3">{candidate.visi}</p>
                  </div>
                )}
                
                {candidate.misi && (
                  <div>
                    <p className="text-xs font-semibold text-blue-600 mb-1">MISI:</p>
                    <p className="text-sm text-gray-700 line-clamp-3">{candidate.misi}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {candidates.length === 0 && (
          <Card className="text-center py-12">
            <p className="text-gray-500">Belum ada kandidat untuk pemilihan ini</p>
          </Card>
        )}

        {candidates.length > 0 && (
          <div className="mt-8 flex justify-center">
            <Button
              onClick={handleVote}
              disabled={!selectedCandidate || voteMutation.isPending}
              className="bg-green-600 hover:bg-green-700 text-white px-12 py-6 text-lg font-bold"
              size="lg"
            >
              <VoteIcon className="w-6 h-6 mr-2" />
              {voteMutation.isPending ? 'Menyimpan...' : 'Kirim Suara'}
            </Button>
          </div>
        )}

        {/* Confirm Vote Dialog */}
        <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Konfirmasi Pilihan</AlertDialogTitle>
              <AlertDialogDescription>
                {selectedCandidate && (
                  <div className="mt-4 space-y-3">
                    <p className="text-gray-700 font-medium">Anda akan memilih:</p>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-center gap-4">
                        <div className="bg-blue-600 text-white rounded-full w-12 h-12 flex items-center justify-center font-bold text-lg flex-shrink-0">
                          {selectedCandidate.nomor_urut}
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-gray-900">{selectedCandidate.nama}</p>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      Pilihan Anda bersifat final dan tidak dapat diubah. Yakin melanjutkan?
                    </p>
                  </div>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction 
                onClick={confirmVote}
                className="bg-green-600 hover:bg-green-700"
              >
                Ya, Kirim Suara
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}