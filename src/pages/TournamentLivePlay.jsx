import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Trophy, Clock, CheckCircle, XCircle, Zap, ArrowLeft, ScanLine, X, Swords } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import BracketLivePlay from '@/components/tournament/BracketLivePlay';

const OPTION_COLORS = ['bg-red-500', 'bg-blue-500', 'bg-yellow-500', 'bg-green-500'];
const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export default function TournamentLivePlay() {
  const urlParams = new URLSearchParams(window.location.search);
  const [code, setCode] = useState(urlParams.get('code') || '');
  const [playerName, setPlayerName] = useState('');
  const [joined, setJoined] = useState(false);
  const [session, setSession] = useState(null);
  const [lastAnsweredQ, setLastAnsweredQ] = useState(-1);
  const [myChoice, setMyChoice] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [totalScore, setTotalScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [showScanner, setShowScanner] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const timerRef = useRef(null);
  const pollRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const animFrameRef = useRef(null);

  // QR Scanner
  useEffect(() => {
    if (!showScanner) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
      return;
    }
    let active = true;
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      .then(stream => {
        if (!active) { stream.getTracks().forEach(t => t.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play(); }
        if ('BarcodeDetector' in window) {
          const detector = new window.BarcodeDetector({ formats: ['qr_code', 'code_128', 'code_39'] });
          const scan = async () => {
            if (!active || !videoRef.current) return;
            try {
              const barcodes = await detector.detect(videoRef.current);
              if (barcodes.length > 0) {
                const raw = barcodes[0].rawValue;
                const match = raw.match(/code=([A-Z0-9]{6})/i);
                const extracted = match ? match[1].toUpperCase() : raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
                if (extracted.length >= 4) { setCode(extracted); setShowScanner(false); toast.success('Kode berhasil dipindai: ' + extracted); return; }
              }
            } catch {}
            animFrameRef.current = requestAnimationFrame(scan);
          };
          videoRef.current.onloadedmetadata = () => { animFrameRef.current = requestAnimationFrame(scan); };
        }
      })
      .catch(() => { toast.error('Gagal membuka kamera'); setShowScanner(false); });
    return () => {
      active = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    };
  }, [showScanner]);

  // Auto-fill name
  useEffect(() => {
    try {
      const saved = localStorage.getItem('app_identity');
      const id = saved ? JSON.parse(saved) : null;
      if (id?.name) setPlayerName(id.name);
    } catch {}
  }, []);

  // Real-time subscription untuk sesi (kahoot mode)
  useEffect(() => {
    if (!joined || !session?.id || session?.mode === 'bracket') return;

    // Subscribe ke perubahan sesi
    const unsubSession = base44.entities.TournamentSession.subscribe((event) => {
      if (event.id !== session.id) return;
      if (event.type === 'update' && event.data) setSession(event.data);
    });

    // Subscribe ke jawaban untuk leaderboard
    const unsubAnswers = base44.entities.TournamentSessionAnswer.subscribe(() => {
      base44.entities.TournamentSessionAnswer.filter({ session_id: session.id }).then(answers => {
        if (!answers) return;
        const scoreMap = {};
        answers.filter(a => a.answer !== '__joined__').forEach(a => {
          if (!scoreMap[a.player_name]) scoreMap[a.player_name] = 0;
          if (a.is_correct) scoreMap[a.player_name] += (a.score || 0);
        });
        const lb = Object.entries(scoreMap)
          .map(([name, score]) => ({ name, score }))
          .sort((a, b) => b.score - a.score);
        setLeaderboard(lb);
      });
    });

    // Fetch awal
    base44.entities.TournamentSession.filter({ id: session.id }).then(res => {
      if (res[0]) setSession(res[0]);
    });

    return () => { unsubSession(); unsubAnswers(); };
  }, [joined, session?.id, session?.mode]);

  // Timer (kahoot mode)
  useEffect(() => {
    clearInterval(timerRef.current);
    if (session?.status === 'question' && session?.question_started_at) {
      const elapsed = (Date.now() - new Date(session.question_started_at).getTime()) / 1000;
      const remaining = Math.max(0, (session.time_per_question || 20) - elapsed);
      setTimeLeft(Math.ceil(remaining));
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) { clearInterval(timerRef.current); return 0; }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [session?.status, session?.current_question, session?.question_started_at]);

  // Reset jawaban
  useEffect(() => {
    if (session?.status === 'question' && session?.current_question !== lastAnsweredQ) {
      setMyChoice(null);
      setShowFeedback(false);
    }
  }, [session?.status, session?.current_question]);

  const handleJoin = async () => {
    if (!code.trim()) return toast.error('Masukkan kode sesi');
    if (!playerName.trim()) return toast.error('Masukkan nama kamu');

    const sessions = await base44.entities.TournamentSession.filter({ code: code.toUpperCase().trim() });
    if (!sessions[0]) return toast.error('Kode tidak ditemukan');
    if (sessions[0].status === 'finished') return toast.error('Sesi sudah selesai');

    await base44.entities.TournamentSessionAnswer.create({
      session_id: sessions[0].id,
      player_name: playerName.trim(),
      question_index: -1,
      answer: '__joined__',
      is_correct: false,
      score: 0,
      answered_at: new Date().toISOString(),
    });

    setSession(sessions[0]);
    setJoined(true);
    toast.success(`Berhasil bergabung! Selamat datang, ${playerName}!`);
  };

  const handleAnswer = async (opt) => {
    if (myChoice !== null || lastAnsweredQ === session.current_question) return;
    const questions = JSON.parse(session.questions || '[]');
    const q = questions[session.current_question];
    const isCorrect = opt === q?.answer;
    const elapsed = (Date.now() - new Date(session.question_started_at).getTime()) / 1000;
    const maxTime = session.time_per_question || 20;
    const speedBonus = isCorrect ? Math.round(1000 * (1 - elapsed / maxTime)) : 0;
    const score = isCorrect ? 100 + Math.max(0, speedBonus) : 0;
    setMyChoice(opt);
    setFeedbackCorrect(isCorrect);
    setShowFeedback(true);
    setLastAnsweredQ(session.current_question);
    if (isCorrect) setTotalScore(t => t + score);
    await base44.entities.TournamentSessionAnswer.create({
      session_id: session.id,
      player_name: playerName,
      question_index: session.current_question,
      answer: opt,
      is_correct: isCorrect,
      score,
      answered_at: new Date().toISOString(),
    });
  };

  // ——— JOIN SCREEN ———
  if (!joined) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-700 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-0 shadow-2xl">
          <CardContent className="p-8 space-y-6">
            <div className="hidden md:flex">
              <Link to="/StudentDashboard">
                <Button variant="outline" size="sm"><ArrowLeft className="w-4 h-4 mr-2" /> Kembali</Button>
              </Link>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-full mb-3">
                <Swords className="w-8 h-8 text-indigo-600" />
              </div>
              <h1 className="text-2xl font-black text-gray-800">Turnamen Edukatif Live!</h1>
              <p className="text-gray-500 text-sm mt-1">Masukkan kode sesi dari gurumu</p>
            </div>

            {showScanner && (
              <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl p-4 w-full max-w-sm shadow-2xl">
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-bold text-gray-800">Scan QR Code Sesi</p>
                    <button onClick={() => setShowScanner(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                  </div>
                  <div className="relative rounded-xl overflow-hidden bg-black aspect-square">
                    <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-48 h-48 border-4 border-white/80 rounded-xl" />
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 text-center mt-2">Arahkan kamera ke QR code sesi</p>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kode Sesi</label>
                <div className="flex gap-2">
                  <Input value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="Contoh: ABC123" className="text-center text-2xl font-black tracking-widest h-14" maxLength={6} />
                  <button type="button" onClick={() => setShowScanner(true)} className="h-14 w-14 flex-shrink-0 bg-indigo-100 hover:bg-indigo-200 text-indigo-600 rounded-lg flex items-center justify-center transition-colors border border-indigo-200" title="Scan QR Code">
                    <ScanLine className="w-6 h-6" />
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Kamu</label>
                <Input value={playerName} onChange={e => setPlayerName(e.target.value)} placeholder="Masukkan namamu..." className="h-11" />
              </div>
            </div>

            <Button onClick={handleJoin} className="w-full bg-indigo-600 hover:bg-indigo-700 h-12 text-base font-bold">
              <Swords className="w-5 h-5 mr-2" /> Bergabung!
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ——— MODE BRACKET — delegasi ke BracketLivePlay ———
  if (session?.mode === 'bracket') {
    return <BracketLivePlay session={session} playerName={playerName} />;
  }

  // ——— MODE KAHOOT ———
  const questions = session?.questions ? JSON.parse(session.questions) : [];
  const currentQ = session?.current_question ?? -1;
  const q = questions[currentQ];

  if (session?.status === 'waiting') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-700 flex items-center justify-center p-4">
        <div className="text-center space-y-6">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto animate-pulse">
            <Zap className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-black text-white">Kamu sudah masuk!</h1>
          <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-8 py-4">
            <p className="text-white/80 text-sm">Nama kamu</p>
            <p className="text-white text-2xl font-black">{playerName}</p>
          </div>
          <div className="flex items-center gap-3 bg-white/10 rounded-xl px-6 py-3">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-ping" />
            <p className="text-white font-medium">Menunggu guru memulai...</p>
          </div>
        </div>
      </div>
    );
  }

  if (session?.status === 'question' && currentQ >= 0 && q) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-700 p-4 flex flex-col">
        <div className="flex items-center justify-between text-white mb-4">
          <span className="font-bold opacity-80">Soal {currentQ + 1}/{questions.length}</span>
          <div className={`flex items-center gap-2 text-2xl font-black ${timeLeft <= 5 ? 'text-yellow-300 animate-pulse' : ''}`}>
            <Clock className="w-5 h-5" />{timeLeft}s
          </div>
          <span className="font-bold opacity-80">{totalScore} poin</span>
        </div>
        <Card className="border-0 shadow-xl mb-4">
          <CardContent className="p-5 text-center">
            <p className="text-lg font-bold text-gray-800">{q.question}</p>
          </CardContent>
        </Card>
        {showFeedback ? (
          <div className={`flex-1 flex items-center justify-center rounded-2xl ${feedbackCorrect ? 'bg-green-500' : 'bg-red-500'}`}>
            <div className="text-center text-white space-y-3 p-8">
              {feedbackCorrect ? <CheckCircle className="w-20 h-20 mx-auto" /> : <XCircle className="w-20 h-20 mx-auto" />}
              <p className="text-2xl font-black">{feedbackCorrect ? 'Benar! 🎉' : 'Salah!'}</p>
              <p className="opacity-80 text-sm">Menunggu soal berikutnya...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 flex-1">
            {(q.options || []).map((opt, idx) => (
              <button key={idx} onClick={() => handleAnswer(opt)} disabled={myChoice !== null}
                className={`${OPTION_COLORS[idx]} text-white rounded-2xl p-4 flex flex-col items-center justify-center gap-2 shadow-lg active:scale-95 transition-transform disabled:opacity-60`}>
                <span className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-black text-lg">{OPTION_LABELS[idx]}</span>
                <span className="font-semibold text-sm text-center">{opt}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (session?.status === 'result') {
    const myRank = leaderboard.findIndex(p => p.name === playerName) + 1;
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-700 p-4 flex flex-col">
        {/* Skor sendiri */}
        <div className="text-center py-6">
          <p className="text-white/70 text-sm font-medium mb-1">Skor Kumulatifmu</p>
          <p className="text-white text-6xl font-black">{totalScore}</p>
          {myRank > 0 && (
            <p className="text-yellow-300 font-bold mt-2 text-lg">
              #{myRank} dari {leaderboard.length} pemain
            </p>
          )}
          <p className="text-white/50 text-xs mt-2 animate-pulse">Menunggu soal berikutnya...</p>
        </div>

        {/* Leaderboard */}
        {leaderboard.length > 0 && (
          <div className="flex-1 overflow-y-auto">
            <p className="text-white/70 text-xs font-bold uppercase tracking-wider text-center mb-3">🏆 Leaderboard Sementara</p>
            <div className="space-y-2 max-w-md mx-auto">
              {leaderboard.slice(0, 10).map((p, i) => {
                const isMe = p.name === playerName;
                return (
                  <div key={p.name} className={`flex items-center gap-3 rounded-xl px-4 py-3 ${isMe ? 'bg-yellow-400 text-yellow-900' : 'bg-white/15 text-white'}`}>
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0 ${
                      i === 0 ? 'bg-yellow-400 text-yellow-900' :
                      i === 1 ? 'bg-gray-300 text-gray-700' :
                      i === 2 ? 'bg-orange-400 text-white' :
                      isMe ? 'bg-yellow-500 text-white' : 'bg-white/20 text-white'
                    }`}>
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                    </span>
                    <span className={`flex-1 font-semibold text-sm truncate ${isMe ? 'font-black' : ''}`}>
                      {p.name}{isMe ? ' (Kamu)' : ''}
                    </span>
                    <span className="font-black text-sm">{p.score}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (session?.status === 'finished') {
    const myRank = leaderboard.findIndex(p => p.name === playerName) + 1;
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-700 p-4 flex flex-col">
        {/* Header */}
        <div className="text-center py-6">
          <Trophy className="w-14 h-14 text-yellow-400 mx-auto mb-2" />
          <h1 className="text-3xl font-black text-white">Turnamen Selesai!</h1>
          {myRank > 0 && (
            <p className={`mt-2 font-black text-xl ${myRank === 1 ? 'text-yellow-300' : 'text-white/80'}`}>
              Peringkatmu: #{myRank}
            </p>
          )}
          <div className="bg-white/20 rounded-xl px-6 py-3 inline-block mt-2">
            <p className="text-white/70 text-xs">Skor Akhir</p>
            <p className="text-white text-3xl font-black">{totalScore}</p>
          </div>
        </div>

        {/* Final Leaderboard */}
        {leaderboard.length > 0 && (
          <div className="flex-1 overflow-y-auto max-w-md mx-auto w-full">
            <p className="text-white/70 text-xs font-bold uppercase tracking-wider text-center mb-3">🏆 Hasil Akhir</p>
            <div className="space-y-2">
              {leaderboard.map((p, i) => {
                const isMe = p.name === playerName;
                return (
                  <div key={p.name} className={`flex items-center gap-3 rounded-xl px-4 py-3 ${
                    i === 0 ? 'bg-yellow-400 text-yellow-900 shadow-lg' :
                    i === 1 ? 'bg-white/25 text-white' :
                    i === 2 ? 'bg-white/20 text-white' :
                    isMe ? 'bg-white/30 text-white ring-2 ring-yellow-400' : 'bg-white/10 text-white'
                  }`}>
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0 ${
                      i === 0 ? 'bg-yellow-500 text-white' :
                      i === 1 ? 'bg-gray-300 text-gray-700' :
                      i === 2 ? 'bg-orange-400 text-white' : 'bg-white/20 text-white'
                    }`}>
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                    </span>
                    <span className={`flex-1 font-semibold text-sm truncate ${isMe ? 'font-black' : ''}`}>
                      {p.name}{isMe ? ' (Kamu)' : ''}
                    </span>
                    <span className="font-black text-sm">{p.score} poin</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-indigo-600 flex items-center justify-center">
      <div className="text-white text-center">
        <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-3" />
        <p>Menyambungkan...</p>
      </div>
    </div>
  );
}