import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FlaskConical, RotateCcw, Beaker, Zap } from 'lucide-react';

const ELEMENTS = [
  { id: 'H', name: 'Hidrogen', color: '#60a5fa', bg: '#1e3a5f', atomic: 1, category: 'nonmetal' },
  { id: 'O', name: 'Oksigen', color: '#f87171', bg: '#5f1e1e', atomic: 8, category: 'nonmetal' },
  { id: 'N', name: 'Nitrogen', color: '#818cf8', bg: '#2e1e5f', atomic: 7, category: 'nonmetal' },
  { id: 'C', name: 'Karbon', color: '#6b7280', bg: '#1f2937', atomic: 6, category: 'nonmetal' },
  { id: 'Na', name: 'Natrium', color: '#fbbf24', bg: '#5f4b1e', atomic: 11, category: 'metal' },
  { id: 'Cl', name: 'Klorin', color: '#34d399', bg: '#1e5f3a', atomic: 17, category: 'nonmetal' },
  { id: 'Ca', name: 'Kalsium', color: '#f9a8d4', bg: '#5f1e3a', atomic: 20, category: 'metal' },
  { id: 'Fe', name: 'Besi', color: '#fb923c', bg: '#5f3a1e', atomic: 26, category: 'metal' },
  { id: 'Cu', name: 'Tembaga', color: '#a78bfa', bg: '#3a1e5f', atomic: 29, category: 'metal' },
  { id: 'Mg', name: 'Magnesium', color: '#67e8f9', bg: '#1e4f5f', atomic: 12, category: 'metal' },
];

const REACTIONS = [
  {
    reactants: ['H', 'O'],
    product: 'H₂O (Air)',
    equation: '2H₂ + O₂ → 2H₂O',
    color: '#38bdf8',
    effect: '💧 Air terbentuk! Reaksi pembakaran hidrogen.',
    description: 'Air adalah senyawa paling penting di bumi, terdiri dari 2 atom hidrogen dan 1 atom oksigen.'
  },
  {
    reactants: ['Na', 'Cl'],
    product: 'NaCl (Garam)',
    equation: '2Na + Cl₂ → 2NaCl',
    color: '#fbbf24',
    effect: '🧂 Garam dapur terbentuk! Reaksi ionik.',
    description: 'Natrium klorida adalah garam dapur yang digunakan sehari-hari sebagai bumbu masakan.'
  },
  {
    reactants: ['C', 'O'],
    product: 'CO₂ (Karbon Dioksida)',
    equation: 'C + O₂ → CO₂',
    color: '#94a3b8',
    effect: '💨 CO₂ terbentuk! Gas rumah kaca.',
    description: 'Karbon dioksida adalah gas yang dihasilkan dari pembakaran dan respirasi makhluk hidup.'
  },
  {
    reactants: ['H', 'N'],
    product: 'NH₃ (Amonia)',
    equation: 'N₂ + 3H₂ → 2NH₃',
    color: '#c084fc',
    effect: '🫧 Amonia terbentuk! Bau menyengat.',
    description: 'Amonia digunakan dalam pupuk, pembersih, dan berbagai industri kimia.'
  },
  {
    reactants: ['Ca', 'O'],
    product: 'CaO (Kapur Tohor)',
    equation: '2Ca + O₂ → 2CaO',
    color: '#fdba74',
    effect: '🪨 Kapur tohor terbentuk! Reaksi oksidasi.',
    description: 'Kalsium oksida digunakan dalam industri semen dan pengolahan air.'
  },
  {
    reactants: ['Fe', 'O'],
    product: 'Fe₂O₃ (Karat Besi)',
    equation: '4Fe + 3O₂ → 2Fe₂O₃',
    color: '#fb923c',
    effect: '🔶 Karat besi terbentuk! Reaksi oksidasi lambat.',
    description: 'Besi berkarat (oksidasi) terjadi ketika besi bereaksi dengan oksigen dan uap air.'
  },
];

export default function SimKimiaVirtual() {
  const navigate = useNavigate();
  const [beaker, setBeaker] = useState([]);
  const [result, setResult] = useState(null);
  const [bubbles, setBubbles] = useState([]);
  const [score, setScore] = useState(0);
  const [history, setHistory] = useState([]);

  const addElement = (el) => {
    if (beaker.find(b => b.id === el.id)) return;
    if (beaker.length >= 3) return;
    const newBeaker = [...beaker, el];
    setBeaker(newBeaker);

    // check reaction
    const ids = newBeaker.map(e => e.id).sort();
    const reaction = REACTIONS.find(r => {
      const sorted = [...r.reactants].sort();
      return sorted.length === ids.length && sorted.every((v, i) => v === ids[i]);
    });

    if (reaction && newBeaker.length === reaction.reactants.length) {
      setTimeout(() => {
        setResult(reaction);
        setScore(s => s + 10);
        setBubbles(Array.from({ length: 12 }, (_, i) => ({ id: i, x: Math.random() * 80 + 10, delay: Math.random() * 0.5 })));
        setHistory(h => [{ product: reaction.product, equation: reaction.equation }, ...h.slice(0, 4)]);
        setTimeout(() => setBubbles([]), 2000);
      }, 500);
    } else {
      setResult(null);
    }
  };

  const reset = () => { setBeaker([]); setResult(null); };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <FlaskConical className="w-6 h-6 text-cyan-400" />
            <h1 className="text-2xl font-bold">Laboratorium Kimia Virtual</h1>
          </div>
          <div className="ml-auto flex items-center gap-2 bg-yellow-400/20 px-3 py-1.5 rounded-xl">
            <Zap className="w-4 h-4 text-yellow-400" />
            <span className="font-bold text-yellow-400">Skor: {score}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Elements */}
          <div className="lg:col-span-1">
            <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
              <h2 className="font-semibold text-sm text-white/60 mb-3 uppercase tracking-wider">Unsur Kimia</h2>
              <div className="grid grid-cols-2 gap-2">
                {ELEMENTS.map(el => (
                  <button
                    key={el.id}
                    onClick={() => addElement(el)}
                    disabled={!!beaker.find(b => b.id === el.id)}
                    className="group relative p-3 rounded-xl border-2 transition-all text-left disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105"
                    style={{ borderColor: el.color + '60', background: el.bg }}
                  >
                    <div className="text-xl font-black" style={{ color: el.color }}>{el.id}</div>
                    <div className="text-xs text-white/60 truncate">{el.name}</div>
                    <div className="text-xs text-white/40">No. {el.atomic}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Lab Bench */}
          <div className="lg:col-span-2 space-y-4">
            {/* Beaker */}
            <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-sm text-white/60 uppercase tracking-wider flex items-center gap-2">
                  <Beaker className="w-4 h-4" /> Gelas Kimia (maks. 3 unsur)
                </h2>
                <button onClick={reset} className="flex items-center gap-1 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs transition-all">
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>

              {/* Beaker visual */}
              <div className="relative h-48 bg-gradient-to-b from-transparent to-blue-950/60 rounded-xl border-2 border-cyan-400/30 overflow-hidden flex items-end justify-center pb-4 mb-3">
                {/* liquid */}
                <div
                  className="absolute bottom-0 left-0 right-0 transition-all duration-700 rounded-b-xl"
                  style={{ height: `${beaker.length * 30}%`, background: result ? result.color + '40' : 'rgba(56, 189, 248, 0.15)' }}
                />
                {/* bubbles */}
                {bubbles.map(b => (
                  <div
                    key={b.id}
                    className="absolute w-3 h-3 rounded-full bg-white/40 animate-bounce"
                    style={{ left: `${b.x}%`, bottom: '10%', animationDelay: `${b.delay}s` }}
                  />
                ))}
                {/* elements in beaker */}
                <div className="relative z-10 flex gap-3 flex-wrap justify-center">
                  {beaker.map(el => (
                    <div key={el.id} className="flex flex-col items-center">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-black border-2" style={{ borderColor: el.color, background: el.bg, color: el.color }}>
                        {el.id}
                      </div>
                    </div>
                  ))}
                  {beaker.length === 0 && (
                    <p className="text-white/30 text-sm">Pilih unsur untuk dicampurkan...</p>
                  )}
                </div>
              </div>

              {/* Result */}
              {result && (
                <div className="p-4 rounded-xl border animate-pulse" style={{ borderColor: result.color + '80', background: result.color + '15' }}>
                  <div className="text-lg font-bold mb-1" style={{ color: result.color }}>✅ {result.product}</div>
                  <div className="font-mono text-sm text-white/80 mb-2">{result.equation}</div>
                  <div className="text-sm text-white/60">{result.effect}</div>
                  <div className="text-xs text-white/40 mt-2">{result.description}</div>
                  <div className="text-yellow-400 text-xs mt-2 font-bold">+10 Poin!</div>
                </div>
              )}
              {beaker.length > 0 && !result && (
                <div className="p-3 rounded-xl bg-white/5 text-white/40 text-sm text-center">
                  Tambahkan unsur lain untuk melihat reaksi...
                </div>
              )}
            </div>

            {/* Hint: possible reactions */}
            <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
              <h2 className="font-semibold text-sm text-white/60 mb-3 uppercase tracking-wider">Reaksi yang Bisa Dibuat</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {REACTIONS.map((r, i) => (
                  <div key={i} className="p-2 rounded-lg bg-white/5 border border-white/10">
                    <div className="text-xs font-mono text-white/50">{r.equation}</div>
                    <div className="text-xs font-bold mt-1" style={{ color: r.color }}>→ {r.product}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* History */}
            {history.length > 0 && (
              <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                <h2 className="font-semibold text-sm text-white/60 mb-3 uppercase tracking-wider">Riwayat Reaksi</h2>
                <div className="space-y-1">
                  {history.map((h, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-white/60">
                      <span className="text-green-400">✓</span>
                      <span className="font-mono">{h.equation}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}