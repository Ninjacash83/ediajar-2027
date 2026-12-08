import React, { useState, useEffect, useMemo, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Maximize, Minimize, Volume2, VolumeX } from 'lucide-react';
import moment from 'moment';
import { speakCall, primeVoices } from '@/lib/queueVoice';

const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const formatDateID = (date) => {
  const d = moment(date);
  const day = DAYS_ID[d.day()];
  const month = MONTHS_ID[d.month()];
  return `${day}, ${d.format('DD')} ${month} ${d.format('YYYY')}`;
};

export default function PublicDisplayBoard() {
  const [tickets, setTickets] = useState([]);
  const [counters, setCounters] = useState([]);
  const [fullscreen, setFullscreen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(moment().format('HH:mm:ss'));
  const [lastCalled, setLastCalled] = useState(null);
  const [savedRate, setSavedRate] = useState(0.85);
  const countersRef = useRef([]);
  const savedRateRef = useRef(0.85);

  useEffect(() => { countersRef.current = counters; }, [counters]);
  useEffect(() => { savedRateRef.current = savedRate; }, [savedRate]);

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
    <div className={`${fullscreen ? 'fixed inset-0 z-50 bg-slate-900' : 'min-h-screen'} flex flex-col`}>
      <div className="absolute top-2 right-2 z-10 flex gap-1">
        <button onClick={() => setMuted(!muted)} className={`p-2 rounded-lg ${fullscreen ? 'bg-white/10 text-white' : 'bg-white shadow'} hover:opacity-80`}>
          {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        <button onClick={toggleFullscreen} className={`p-2 rounded-lg ${fullscreen ? 'bg-white/10 text-white' : 'bg-white shadow'} hover:opacity-80`}>
          {fullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
        </button>
      </div>

      <div className={`flex-1 flex flex-col items-center justify-center gap-6 p-8 ${fullscreen ? 'text-white' : ''}`}>
        <div className="text-center">
          <p className={`text-lg ${fullscreen ? 'text-slate-300' : 'text-muted-foreground'}`}>{formatDateID(today)}</p>
          <h1 className={`text-6xl font-black ${fullscreen ? 'text-white' : 'text-slate-800'} tracking-widest`} style={{ fontFamily: 'monospace' }}>{currentTime}</h1>
        </div>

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

        <div className={`w-full max-w-3xl overflow-hidden ${fullscreen ? 'text-amber-400' : 'text-primary'}`}>
          <p className="animate-marquee whitespace-nowrap text-sm font-medium">
            Selamat datang di Sistem Antrian • Mohon perhatikan nomor antrian Anda • Pastikan dokumen Anda lengkap sebelum dipanggil • Terima kasih atas kesabaran Anda
          </p>
        </div>
      </div>
    </div>
  );
}