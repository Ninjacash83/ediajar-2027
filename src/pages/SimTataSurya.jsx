import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Info, Play, Pause, RotateCcw } from 'lucide-react';

const PLANETS = [
  { id: 'sun', name: 'Matahari', radius: 36, orbit: 0, period: 0, color: '#FCD34D', glow: '#FDE68A', fact: 'Matahari mengandung 99,86% massa tata surya. Suhunya mencapai 15 juta°C di inti.', type: 'star', moons: 0 },
  { id: 'mercury', name: 'Merkurius', radius: 5, orbit: 80, period: 0.24, color: '#9CA3AF', glow: '#D1D5DB', fact: 'Planet terkecil dan terdekat dengan Matahari. Satu hari di Merkurius = 59 hari Bumi.', type: 'planet', moons: 0 },
  { id: 'venus', name: 'Venus', radius: 9, orbit: 120, period: 0.62, color: '#FCA5A5', glow: '#FECACA', fact: 'Planet terpanas di tata surya (462°C) karena efek rumah kaca ekstrem.', type: 'planet', moons: 0 },
  { id: 'earth', name: 'Bumi', radius: 10, orbit: 165, period: 1, color: '#60A5FA', glow: '#93C5FD', fact: 'Satu-satunya planet yang diketahui memiliki kehidupan. 71% permukaannya adalah air.', type: 'planet', moons: 1 },
  { id: 'mars', name: 'Mars', radius: 7, orbit: 215, period: 1.88, color: '#F87171', glow: '#FCA5A5', fact: 'Planet Merah memiliki gunung api terbesar di tata surya: Olympus Mons (25 km tinggi).', type: 'planet', moons: 2 },
  { id: 'jupiter', name: 'Jupiter', radius: 24, orbit: 290, period: 11.86, color: '#D97706', glow: '#FCD34D', fact: 'Planet terbesar di tata surya. Bintik Merah Besarnya adalah badai yang berlangsung >300 tahun.', type: 'planet', moons: 95 },
  { id: 'saturn', name: 'Saturnus', radius: 20, orbit: 370, period: 29.46, color: '#B45309', glow: '#D97706', fact: 'Cincin Saturnus terbuat dari es dan bebatuan. Densitasnya lebih rendah dari air!', type: 'planet', hasRing: true, moons: 146 },
  { id: 'uranus', name: 'Uranus', radius: 14, orbit: 440, period: 84, color: '#67E8F9', glow: '#A5F3FC', fact: 'Uranus berotasi miring 98° sehingga berputar "miring" mengelilingi Matahari.', type: 'planet', moons: 28 },
  { id: 'neptune', name: 'Neptunus', radius: 13, orbit: 510, period: 164.8, color: '#3B82F6', glow: '#60A5FA', fact: 'Planet terjauh dengan angin tercepat (2.100 km/jam). Satu tahun = 165 tahun Bumi.', type: 'planet', moons: 16 },
];

export default function SimTataSurya() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const timeRef = useRef(0);
  const [selected, setSelected] = useState(null);
  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [zoom, setZoom] = useState(1);

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const z = zoom;

    ctx.clearRect(0, 0, W, H);
    // Background stars
    ctx.fillStyle = '#0a0f1e';
    ctx.fillRect(0, 0, W, H);

    // Draw stars
    for (let i = 0; i < 120; i++) {
      const sx = (i * 137.5 * 7) % W;
      const sy = (i * 137.5 * 11) % H;
      const sr = (i % 3 === 0) ? 1.5 : 0.8;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${0.3 + (i % 5) * 0.1})`;
      ctx.fill();
    }

    PLANETS.forEach(p => {
      if (p.orbit === 0) return;
      // orbit path
      ctx.beginPath();
      ctx.arc(cx, cy, p.orbit * z, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    PLANETS.forEach(p => {
      const t = timeRef.current;
      const angle = p.period > 0 ? (t / (p.period * 300)) * Math.PI * 2 : 0;
      const px = cx + Math.cos(angle) * p.orbit * z;
      const py = cy + Math.sin(angle) * p.orbit * z;
      const r = p.radius * z * 0.8;

      // glow
      const grd = ctx.createRadialGradient(px, py, 0, px, py, r * 2.5);
      grd.addColorStop(0, p.glow + '80');
      grd.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(px, py, r * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = grd;
      ctx.fill();

      // Planet
      const grad = ctx.createRadialGradient(px - r * 0.3, py - r * 0.3, r * 0.1, px, py, r);
      grad.addColorStop(0, p.glow);
      grad.addColorStop(1, p.color);
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Saturn ring
      if (p.hasRing) {
        ctx.beginPath();
        ctx.ellipse(px, py, r * 2.2, r * 0.4, 0.3, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(180,140,60,0.6)';
        ctx.lineWidth = r * 0.4;
        ctx.stroke();
      }

      // Label
      ctx.fillStyle = selected?.id === p.id ? '#FDE68A' : 'rgba(255,255,255,0.7)';
      ctx.font = `${Math.max(9, 11 * z)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(p.name, px, py + r + 14);
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  useEffect(() => {
    const animate = () => {
      if (running) timeRef.current += speed;
      draw();
      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [running, speed, zoom, selected]);

  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const z = zoom;
    const t = timeRef.current;

    for (const p of PLANETS) {
      const angle = p.period > 0 ? (t / (p.period * 300)) * Math.PI * 2 : 0;
      const px = cx + Math.cos(angle) * p.orbit * z;
      const py = cy + Math.sin(angle) * p.orbit * z;
      const r = p.radius * z * 0.8;
      const dist = Math.sqrt((mx - px) ** 2 + (my - py) ** 2);
      if (dist < r + 10) {
        setSelected(p);
        return;
      }
    }
    setSelected(null);
  };

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 bg-black/40 border-b border-white/10">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold">🪐 Tata Surya 3D Interaktif</h1>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={() => setRunning(r => !r)} className="p-2 rounded-lg bg-white/10 hover:bg-white/20">
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button onClick={() => { timeRef.current = 0; }} className="p-2 rounded-lg bg-white/10 hover:bg-white/20">
            <RotateCcw className="w-4 h-4" />
          </button>
          <select value={speed} onChange={e => setSpeed(Number(e.target.value))} className="bg-white/10 rounded-lg px-2 py-1 text-sm border border-white/20">
            <option value={0.5}>0.5x</option>
            <option value={1}>1x</option>
            <option value={3}>3x</option>
            <option value={8}>8x</option>
          </select>
          <select value={zoom} onChange={e => setZoom(Number(e.target.value))} className="bg-white/10 rounded-lg px-2 py-1 text-sm border border-white/20">
            <option value={0.5}>Zoom 50%</option>
            <option value={0.75}>Zoom 75%</option>
            <option value={1}>Zoom 100%</option>
          </select>
        </div>
      </div>

      <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
        {/* Canvas */}
        <div className="flex-1 relative min-h-[400px]">
          <canvas ref={canvasRef} className="w-full h-full cursor-pointer" onClick={handleCanvasClick} style={{ minHeight: 400 }} />
          <div className="absolute bottom-3 left-3 text-white/30 text-xs">Klik planet untuk info detail</div>
        </div>

        {/* Info Panel */}
        <div className="w-full lg:w-72 bg-black/60 border-t lg:border-t-0 lg:border-l border-white/10 p-4 overflow-y-auto">
          {selected ? (
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: selected.color }}>
                  <span className="text-xl">{selected.type === 'star' ? '⭐' : '🌍'}</span>
                </div>
                <div>
                  <h2 className="text-xl font-bold" style={{ color: selected.glow }}>{selected.name}</h2>
                  <span className="text-xs text-white/40">{selected.type === 'star' ? 'Bintang' : 'Planet'}</span>
                </div>
              </div>
              <div className="space-y-3 text-sm">
                <div className="p-3 bg-white/5 rounded-xl">
                  <p className="text-white/50 text-xs mb-1">Fakta Menarik</p>
                  <p className="text-white/80 leading-relaxed">{selected.fact}</p>
                </div>
                {selected.period > 0 && (
                  <div className="p-3 bg-white/5 rounded-xl">
                    <p className="text-white/50 text-xs mb-1">Periode Orbit</p>
                    <p className="font-bold text-cyan-400">{selected.period} tahun Bumi</p>
                  </div>
                )}
                {selected.moons > 0 && (
                  <div className="p-3 bg-white/5 rounded-xl">
                    <p className="text-white/50 text-xs mb-1">Jumlah Bulan</p>
                    <p className="font-bold text-yellow-400">{selected.moons} bulan</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div>
              <h2 className="font-bold text-white/70 mb-4 flex items-center gap-2"><Info className="w-4 h-4" /> Daftar Planet</h2>
              <div className="space-y-2">
                {PLANETS.map(p => (
                  <button key={p.id} onClick={() => setSelected(p)} className="w-full text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full flex-shrink-0" style={{ background: p.color }} />
                    <span className="text-sm">{p.name}</span>
                    {p.period > 0 && <span className="ml-auto text-xs text-white/30">{p.period}y</span>}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}