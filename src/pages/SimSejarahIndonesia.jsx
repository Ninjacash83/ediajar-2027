import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, ChevronLeft, Trophy, BookOpen, Gamepad2, Star } from 'lucide-react';

const ERAS = [
  {
    id: 'kerajaan',
    name: 'Kerajaan Nusantara',
    icon: '👑',
    color: '#92400e',
    bg: 'from-yellow-950 to-amber-950',
    period: '400 M – 1500 M',
    events: [
      { year: '400 M', title: 'Kerajaan Kutai', desc: 'Kerajaan Hindu tertua di Indonesia, didirikan oleh Kudungga di Kalimantan Timur. Prasasti Yupa menjadi bukti tertulis tertua di Nusantara.', visual: '🏺' },
      { year: '732 M', title: 'Kerajaan Mataram Kuno', desc: 'Dibangun Wangsa Sanjaya. Candi Borobudur (824 M) dan Prambanan (850 M) adalah warisan agung era ini.', visual: '🛕' },
      { year: '1293 M', title: 'Kerajaan Majapahit', desc: 'Raden Wijaya mendirikan Majapahit yang menjadi kekaisaran terbesar di Asia Tenggara. Mahapatih Gajah Mada bersumpah Palapa untuk mempersatukan Nusantara.', visual: '⚔️' },
      { year: '1400 M', title: 'Kesultanan Malaka', desc: 'Parameswara mendirikan Malaka yang menjadi pusat perdagangan dan penyebaran Islam di Asia Tenggara.', visual: '⛵' },
    ],
    quiz: [
      { q: 'Kerajaan Hindu tertua di Indonesia adalah...', a: 'Kutai', options: ['Majapahit', 'Kutai', 'Sriwijaya', 'Tarumanagara'] },
      { q: 'Mahapatih Majapahit yang terkenal dengan Sumpah Palapa adalah...', a: 'Gajah Mada', options: ['Hayam Wuruk', 'Gajah Mada', 'Ken Arok', 'Raden Wijaya'] },
      { q: 'Candi Borobudur dibangun pada masa kerajaan...', a: 'Mataram Kuno', options: ['Kutai', 'Majapahit', 'Mataram Kuno', 'Sriwijaya'] },
    ]
  },
  {
    id: 'kolonial',
    name: 'Era Kolonial',
    icon: '⚓',
    color: '#1e3a5f',
    bg: 'from-blue-950 to-slate-950',
    period: '1500 M – 1942 M',
    events: [
      { year: '1511', title: 'Portugis di Malaka', desc: 'Alfonso de Albuquerque menaklukkan Malaka pada 1511, membuka era kolonialisme Eropa di Asia Tenggara. Mereka mencari rempah-rempah.', visual: '🚢' },
      { year: '1602', title: 'VOC Didirikan', desc: 'Vereenigde Oost-Indische Compagnie (VOC) dibentuk oleh Belanda. Ini menjadi korporasi multinasional pertama di dunia dengan armada militer sendiri.', visual: '📜' },
      { year: '1755', title: 'Perjanjian Giyanti', desc: 'Kerajaan Mataram Islam dibagi dua: Kasunanan Surakarta dan Kesultanan Yogyakarta. Ini melemahkan kekuatan Jawa.', visual: '🏰' },
      { year: '1830', title: 'Tanam Paksa', desc: 'Gubernur Jenderal Van den Bosch menerapkan Cultuurstelsel (Tanam Paksa) yang memaksa petani menanam 1/5 tanahnya untuk tanaman ekspor.', visual: '🌿' },
      { year: '1908', title: 'Kebangkitan Nasional', desc: 'Dr. Wahidin Sudirohusodo dan Soetomo mendirikan Budi Utomo (20 Mei 1908), organisasi modern pertama yang menandai Kebangkitan Nasional.', visual: '🌅' },
    ],
    quiz: [
      { q: 'VOC didirikan oleh bangsa...', a: 'Belanda', options: ['Portugis', 'Inggris', 'Belanda', 'Spanyol'] },
      { q: 'Hari Kebangkitan Nasional diperingati setiap tanggal...', a: '20 Mei', options: ['17 Agustus', '20 Mei', '28 Oktober', '2 Mei'] },
      { q: 'Tanam Paksa (Cultuurstelsel) diterapkan oleh...', a: 'Van den Bosch', options: ['Daendels', 'Raffles', 'Van den Bosch', 'Coen'] },
    ]
  },
  {
    id: 'kemerdekaan',
    name: 'Kemerdekaan Indonesia',
    icon: '🇮🇩',
    color: '#7f1d1d',
    bg: 'from-red-950 to-rose-950',
    period: '1942 M – 1949 M',
    events: [
      { year: '1942', title: 'Jepang Masuk', desc: 'Jepang mengusir Belanda dari Indonesia (Maret 1942). Awalnya disambut sebagai "saudara tua" tapi ternyata membawa penderitaan romusha.', visual: '🗾' },
      { year: '1945', title: 'Perumusan Pancasila', desc: 'Sidang BPUPKI (29 Mei – 1 Juni 1945). Ir. Soekarno menyampaikan gagasan Pancasila pada 1 Juni 1945 sebagai dasar negara.', visual: '📋' },
      { year: '17 Agustus 1945', title: 'PROKLAMASI KEMERDEKAAN', desc: 'Ir. Soekarno dan Drs. Mohammad Hatta memproklamirkan kemerdekaan Indonesia di Jalan Pegangsaan Timur 56, Jakarta, pukul 10.00 WIB.', visual: '🎉' },
      { year: '1945-1949', title: 'Perang Kemerdekaan', desc: 'Perjuangan mempertahankan kemerdekaan melalui Pertempuran Surabaya (10 Nov 1945), Bandung Lautan Api, hingga Agresi Militer Belanda I & II.', visual: '🛡️' },
      { year: '27 Des 1949', title: 'Pengakuan Kedaulatan', desc: 'Belanda mengakui kedaulatan Indonesia dalam Konferensi Meja Bundar di Den Haag. Indonesia resmi merdeka di mata internasional.', visual: '🕊️' },
    ],
    quiz: [
      { q: 'Proklamasi kemerdekaan Indonesia dibacakan pada tanggal...', a: '17 Agustus 1945', options: ['17 Agustus 1945', '20 Mei 1908', '1 Juni 1945', '28 Oktober 1928'] },
      { q: 'Proklamasi kemerdekaan dibacakan di...', a: 'Jalan Pegangsaan Timur 56', options: ['Istana Merdeka', 'Jalan Pegangsaan Timur 56', 'Monas Jakarta', 'Lapangan IKADA'] },
      { q: 'Hari Pahlawan diperingati setiap 10 November memperingati Pertempuran...', a: 'Surabaya', options: ['Ambarawa', 'Bandung', 'Surabaya', 'Yogyakarta'] },
    ]
  },
];

export default function SimSejarahIndonesia() {
  const navigate = useNavigate();
  const [activeEra, setActiveEra] = useState(ERAS[0]);
  const [eventIndex, setEventIndex] = useState(0);
  const [mode, setMode] = useState('story'); // story | quiz
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizIndex, setQuizIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const currentEvent = activeEra.events[eventIndex];
  const currentQuiz = activeEra.quiz[quizIndex];

  const handleEraChange = (era) => {
    setActiveEra(era);
    setEventIndex(0);
    setMode('story');
    setQuizAnswers({});
    setQuizIndex(0);
    setShowResult(false);
  };

  const handleAnswer = (option) => {
    if (quizAnswers[quizIndex] !== undefined) return;
    const correct = option === currentQuiz.a;
    setQuizAnswers(prev => ({ ...prev, [quizIndex]: { answer: option, correct } }));
    if (correct) setScore(s => s + 10);
    setTimeout(() => {
      if (quizIndex < activeEra.quiz.length - 1) {
        setQuizIndex(i => i + 1);
      } else {
        setShowResult(true);
      }
    }, 1000);
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${activeEra.bg} text-white flex flex-col`}>
      {/* Header */}
      <div className="flex items-center gap-3 p-4 bg-black/40 border-b border-white/10">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-white/10 hover:bg-white/20">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold">🏛️ Petualangan Sejarah Indonesia</h1>
        <div className="ml-auto flex items-center gap-2 bg-yellow-400/20 px-3 py-1.5 rounded-xl">
          <Trophy className="w-4 h-4 text-yellow-400" />
          <span className="font-bold text-yellow-400">{score} poin</span>
        </div>
      </div>

      {/* Era selector */}
      <div className="flex gap-2 p-3 bg-black/30 border-b border-white/10 overflow-x-auto">
        {ERAS.map(era => (
          <button key={era.id} onClick={() => handleEraChange(era)}
            className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${activeEra.id === era.id ? 'bg-white/20 border-white/40' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
            {era.icon} {era.name}
          </button>
        ))}
      </div>

      <div className="flex flex-1 flex-col lg:flex-row gap-0 overflow-hidden">
        {/* Story / Quiz */}
        <div className="flex-1 p-4 lg:p-8 flex flex-col">
          {/* Mode toggle */}
          <div className="flex gap-2 mb-6">
            <button onClick={() => setMode('story')} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${mode === 'story' ? 'bg-white/20' : 'bg-white/5 hover:bg-white/10'}`}>
              <BookOpen className="w-4 h-4" /> Kisah Sejarah
            </button>
            <button onClick={() => { setMode('quiz'); setShowResult(false); setQuizAnswers({}); setQuizIndex(0); }} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${mode === 'quiz' ? 'bg-yellow-400/30 border border-yellow-400/50' : 'bg-white/5 hover:bg-white/10'}`}>
              <Gamepad2 className="w-4 h-4" /> Mini Kuis
            </button>
          </div>

          {mode === 'story' ? (
            <div className="flex-1 flex flex-col">
              {/* Progress */}
              <div className="flex gap-1 mb-6">
                {activeEra.events.map((_, i) => (
                  <button key={i} onClick={() => setEventIndex(i)}
                    className={`h-1.5 flex-1 rounded-full transition-all ${i === eventIndex ? 'bg-white' : i < eventIndex ? 'bg-white/50' : 'bg-white/20'}`} />
                ))}
              </div>

              {/* Event card */}
              <div className="flex-1 bg-black/40 rounded-2xl p-6 border border-white/10 relative overflow-hidden">
                {/* Era badge */}
                <div className="flex items-center gap-2 mb-4">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/20">{currentEvent.year}</span>
                  <span className="text-white/40 text-xs">{activeEra.name} · {activeEra.period}</span>
                </div>

                {/* Visual */}
                <div className="text-7xl text-center mb-6 filter drop-shadow-lg">{currentEvent.visual}</div>

                <h2 className="text-2xl font-black mb-3">{currentEvent.title}</h2>
                <p className="text-white/75 leading-relaxed text-sm">{currentEvent.desc}</p>

                {/* Nav */}
                <div className="flex items-center justify-between mt-6">
                  <button
                    onClick={() => setEventIndex(i => Math.max(0, i - 1))}
                    disabled={eventIndex === 0}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" /> Prev
                  </button>
                  <span className="text-white/40 text-sm">{eventIndex + 1} / {activeEra.events.length}</span>
                  <button
                    onClick={() => setEventIndex(i => Math.min(activeEra.events.length - 1, i + 1))}
                    disabled={eventIndex === activeEra.events.length - 1}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 transition-all"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : showResult ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="text-7xl mb-4">🎉</div>
              <h2 className="text-3xl font-black mb-2">Selesai!</h2>
              <p className="text-white/60 mb-4">Kuis Era {activeEra.name}</p>
              <div className="text-4xl font-black text-yellow-400 mb-6">
                {Object.values(quizAnswers).filter(a => a.correct).length} / {activeEra.quiz.length} Benar
              </div>
              <div className="flex gap-3">
                <button onClick={() => { setQuizAnswers({}); setQuizIndex(0); setShowResult(false); }}
                  className="px-6 py-3 rounded-xl bg-white/20 hover:bg-white/30 font-bold transition-all">
                  Ulangi
                </button>
                <button onClick={() => setMode('story')}
                  className="px-6 py-3 rounded-xl bg-yellow-400/30 border border-yellow-400/50 hover:bg-yellow-400/40 font-bold text-yellow-300 transition-all">
                  Lanjut Belajar
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col">
              {/* Quiz progress */}
              <div className="flex gap-1 mb-6">
                {activeEra.quiz.map((_, i) => (
                  <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i < quizIndex ? (quizAnswers[i]?.correct ? 'bg-green-400' : 'bg-red-400') : i === quizIndex ? 'bg-white' : 'bg-white/20'}`} />
                ))}
              </div>

              <div className="flex-1 bg-black/40 rounded-2xl p-6 border border-white/10">
                <p className="text-white/50 text-xs mb-2">Pertanyaan {quizIndex + 1} dari {activeEra.quiz.length}</p>
                <h2 className="text-xl font-bold mb-6">{currentQuiz.q}</h2>
                <div className="space-y-3">
                  {currentQuiz.options.map(opt => {
                    const ans = quizAnswers[quizIndex];
                    let cls = 'bg-white/10 hover:bg-white/20 border-white/20';
                    if (ans) {
                      if (opt === currentQuiz.a) cls = 'bg-green-500/30 border-green-400';
                      else if (opt === ans.answer && !ans.correct) cls = 'bg-red-500/30 border-red-400';
                      else cls = 'bg-white/5 border-white/10 opacity-50';
                    }
                    return (
                      <button key={opt} onClick={() => handleAnswer(opt)}
                        className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all ${cls}`}>
                        {opt}
                        {ans && opt === currentQuiz.a && <span className="ml-2 text-green-400">✓</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Timeline sidebar */}
        <div className="w-full lg:w-64 bg-black/40 border-t lg:border-t-0 lg:border-l border-white/10 p-4 overflow-y-auto">
          <h3 className="text-sm font-bold text-white/50 uppercase tracking-wider mb-3">Timeline {activeEra.name}</h3>
          <div className="space-y-2">
            {activeEra.events.map((ev, i) => (
              <button key={i} onClick={() => { setEventIndex(i); setMode('story'); }}
                className={`w-full text-left p-3 rounded-xl border transition-all ${mode === 'story' && eventIndex === i ? 'bg-white/20 border-white/30' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
                <div className="flex items-center gap-2">
                  <span className="text-lg">{ev.visual}</span>
                  <div>
                    <div className="text-xs text-white/40">{ev.year}</div>
                    <div className="text-xs font-bold leading-tight">{ev.title}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Era info */}
          <div className="mt-4 p-3 bg-white/5 rounded-xl border border-white/10">
            <div className="text-2xl text-center mb-1">{activeEra.icon}</div>
            <div className="text-center text-xs font-bold">{activeEra.name}</div>
            <div className="text-center text-xs text-white/40">{activeEra.period}</div>
          </div>
        </div>
      </div>
    </div>
  );
}