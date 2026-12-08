import React, { useState, useEffect, useMemo, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Maximize, Minimize, Volume2, VolumeX, QrCode, ExternalLink, Link as LinkIcon } from 'lucide-react';
import moment from 'moment';
import { QRCodeSVG } from 'qrcode.react';
import { speakCall, primeVoices } from '@/lib/queueVoice';
import { createPageUrl } from '@/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const formatDateID = (date) => {
  const d = moment(date);
  const day = DAYS_ID[d.day()];
  const month = MONTHS_ID[d.month()];
  return `${day}, ${d.format('DD')} ${month} ${d.format('YYYY')}`;
};

export default function DisplayBoard() {
  const [tickets, setTickets] = useState([]);
  const [counters, setCounters] = useState([]);
  const [fullscreen, setFullscreen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(moment().format('HH:mm:ss'));
  const [lastCalled, setLastCalled] = useState(null);
  const [savedRate, setSavedRate] = useState(0.85);
  const [showQR, setShowQR] = useState(false);
  const countersRef = useRef([]);
  const savedRateRef = useRef(0.85);

  useEffect(() => { countersRef.current = counters; }, [counters]);
  useEffect(() => { savedRateRef.current = savedRate; }, [savedRate]);

  const publicUrl = window.location.origin + createPageUrl('PublicDisplayBoard');

  const today = moment().format('YYYY-MM-DD');

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(moment().format('HH:mm:ss')), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    base44.entities.AppSettings.list().then(r => {
      if (r[0]?.queue_sound) {
        try { setSavedRate(JSON.parse(r[0].queue_sound).rate || 0.85); } catch {}
      }
    });
    primeVoices();
  }, []);

  useEffect(() => {
    loadData();
    const unsubTicket = base44.entities.QueueTicket.subscribe((event) => {
      loadData();
      if (event.type === 'update' && event.data?.status === 'Dipanggil') {
        setLastCalled(event.data);
        if (!muted) {
          const cName = countersRef.current.find(c => c.id === event.data.loket_id)?.nama || '-';
          speakCall(event.data.nomor_antrian, cName, savedRateRef.current);
        }
      }
    });
    const unsubCounter = base44.entities.QueueCounter.subscribe(() => loadData());
    return () => { unsubTicket(); unsubCounter(); };
  }, [muted]);

  const loadData = async () => {
    const [t, c] = await Promise.all([
      base44.entities.QueueTicket.filter({ tanggal: today }, '-created_date', 50),
      base44.entities.QueueCounter.list(),
    ]);
    setTickets(t);
    setCounters(c);
  };

  const calledTickets = useMemo(() => {
    const called = tickets.filter(t => t.status === 'Dipanggil');
    return called.slice(0, 5);
  }, [tickets]);

  const upcomingTickets = useMemo(() => tickets.filter(t => t.status === 'Menunggu').slice(0, 10), [tickets]);

  const getCounterName = (id) => counters.find(c => c.id === id)?.nama || '-';


  const toggleFullscreen = () => {
    if (!fullscreen) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
    setFullscreen(!fullscreen);
  };

  return (
    <div className={`${fullscreen ? 'fixed inset-0 z-50 bg-slate-900' : 'min-h-[80vh]'} flex flex-col relative`}>
      {/* Floating controls */}
      <div className="absolute top-2 right-2 z-10 flex gap-1">
        <button onClick={() => setShowQR(true)} className={`p-2 rounded-lg ${fullscreen ? 'bg-white/10 text-white' : 'bg-white shadow'} hover:opacity-80`}>
          <QrCode className="w-5 h-5" />
        </button>
        <button onClick={() => setMuted(!muted)} className={`p-2 rounded-lg ${fullscreen ? 'bg-white/10 text-white' : 'bg-white shadow'} hover:opacity-80`}>
          {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        <button onClick={toggleFullscreen} className={`p-2 rounded-lg ${fullscreen ? 'bg-white/10 text-white' : 'bg-white shadow'} hover:opacity-80`}>
          {fullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
        </button>
      </div>

      <div className={`flex-1 flex flex-col items-center justify-center gap-6 p-8 ${fullscreen ? 'text-white' : ''}`}>
        {/* Header: Date & Time */}
        <div className="text-center">
          <p className={`text-lg ${fullscreen ? 'text-slate-300' : 'text-muted-foreground'}`}>{formatDateID(today)}</p>
          <h1 className={`text-6xl font-black ${fullscreen ? 'text-white' : 'text-slate-800'} tracking-widest`} style={{ fontFamily: 'monospace' }}>{currentTime}</h1>
        </div>

        {/* Currently Called */}
        <div className="w-full max-w-3xl">
          <h2 className={`text-center text-sm font-semibold mb-3 uppercase tracking-wider ${fullscreen ? 'text-slate-400' : 'text-muted-foreground'}`}>
            Sedang Dipanggil
          </h2>
          {calledTickets.length === 0 ? (
            <div className={`text-center p-12 rounded-2xl ${fullscreen ? 'bg-slate-800' : 'bg-muted'}`}>
              <p className={`text-xl ${fullscreen ? 'text-slate-400' : 'text-muted-foreground'}`}>Menunggu antrian...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {calledTickets.map((t, i) => (
                <div key={t.id} className={`rounded-2xl p-6 text-center ${i === 0
                  ? fullscreen ? 'bg-amber-500 text-slate-900 scale-105 shadow-2xl' : 'bg-primary text-primary-foreground scale-105 shadow-xl'
                  : fullscreen ? 'bg-slate-800' : 'bg-muted'}`}>
                  <p className={`text-5xl font-black tracking-widest ${i === 0 && !fullscreen ? '' : fullscreen ? 'text-white' : ''}`}>
                    {t.nomor_antrian}
                  </p>
                  <p className={`text-lg font-semibold mt-2`}>
                    {getCounterName(t.loket_id)}
                  </p>
                  {t.nama_pengunjung && (
                    <p className={`text-sm ${i === 0 ? (fullscreen ? 'text-slate-700' : 'opacity-80') : (fullscreen ? 'text-slate-400' : 'text-muted-foreground')}`}>
                      {t.nama_pengunjung}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Queue */}
        {upcomingTickets.length > 0 && (
          <div className="w-full max-w-3xl">
            <h3 className={`text-center text-xs font-semibold mb-2 uppercase tracking-wider ${fullscreen ? 'text-slate-500' : 'text-muted-foreground'}`}>
              Antrian Berikutnya
            </h3>
            <div className="flex gap-2 justify-center flex-wrap">
              {upcomingTickets.map(t => (
                <div key={t.id} className={`px-4 py-2 rounded-lg font-semibold ${fullscreen ? 'bg-slate-800 text-slate-300' : 'bg-muted'}`}>
                  {t.nomor_antrian}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Running text */}
        <div className={`w-full max-w-3xl overflow-hidden ${fullscreen ? 'text-amber-400' : 'text-primary'}`}>
          <p className="animate-marquee whitespace-nowrap text-sm font-medium">
            Selamat datang di Sistem Antrian • Mohon perhatikan nomor antrian Anda • Pastikan dokumen Anda lengkap sebelum dipanggil • Terima kasih atas kesabaran Anda
          </p>
        </div>
      </div>

      <Dialog open={showQR} onOpenChange={setShowQR}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Halaman Display Antrian Publik</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex justify-center p-6 bg-white rounded-lg border-2 border-gray-200">
              <QRCodeSVG id="qr-code-display" value={publicUrl} size={200} level="H" includeMargin />
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-600 text-center">Scan QR code atau gunakan link untuk mengakses display antrian</p>
              <div className="flex gap-2">
                <Button onClick={() => {
                  const svg = document.getElementById('qr-code-display');
                  const svgData = new XMLSerializer().serializeToString(svg);
                  const canvas = document.createElement('canvas');
                  const ctx = canvas.getContext('2d');
                  const img = new Image();
                  img.onload = () => {
                    canvas.width = img.width;
                    canvas.height = img.height;
                    ctx.drawImage(img, 0, 0);
                    const a = document.createElement('a');
                    a.download = 'qr-display-antrian.png';
                    a.href = canvas.toDataURL('image/png');
                    a.click();
                    toast.success('QR Code berhasil diunduh!');
                  };
                  img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
                }} variant="outline" className="flex-1">
                  <QrCode className="w-4 h-4 mr-2" /> Unduh QR
                </Button>
                <Button onClick={() => { navigator.clipboard.writeText(publicUrl); toast.success('Link berhasil disalin!'); }} variant="outline" className="flex-1">
                  <LinkIcon className="w-4 h-4 mr-2" /> Copy Link
                </Button>
              </div>
              <Button onClick={() => window.open(publicUrl, '_blank')} className="w-full bg-blue-600 hover:bg-blue-700">
                <ExternalLink className="w-4 h-4 mr-2" /> Buka Halaman
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}