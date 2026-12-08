import React from 'react';
import { Trophy, Clock, Swords } from 'lucide-react';

// Tampilkan bracket live (read-only) untuk host & siswa
export default function BracketLiveView({ bracket, myName }) {
  if (!bracket || !bracket.rounds) return null;

  const totalRounds = bracket.rounds.length;

  const getRoundLabel = (rIdx) => {
    const r = rIdx + 1;
    if (r === totalRounds) return 'FINAL';
    if (r === totalRounds - 1) return 'SEMIFINAL';
    if (r === totalRounds - 2) return 'PEREMPAT FINAL';
    return `Babak ${r}`;
  };

  return (
    <div className="overflow-x-auto pb-4">
      <div className="flex gap-4 min-w-max">
        {bracket.rounds.map((round, rIdx) => (
          <div key={rIdx} className="flex flex-col gap-3" style={{ minWidth: 160 }}>
            {/* Label babak */}
            <div className={`text-center text-xs font-bold px-3 py-1 rounded-full ${rIdx === bracket.currentRound ? 'bg-indigo-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
              {getRoundLabel(rIdx)}
              {rIdx === bracket.currentRound && <span className="ml-1 animate-pulse">●</span>}
            </div>

            {/* Slot kosong untuk alignment */}
            <div className="flex flex-col justify-around" style={{ flex: 1 }}>
              {round.matches.map((match, mIdx) => {
                const isMyMatch = myName && (match.p1 === myName || match.p2 === myName);
                const isActive = match.status === 'playing';
                const isDone = match.status === 'done';

                return (
                  <div
                    key={mIdx}
                    className={`rounded-xl border-2 overflow-hidden shadow-sm mb-2 ${
                      isActive && isMyMatch ? 'border-yellow-400 bg-yellow-50' :
                      isActive ? 'border-indigo-400 bg-indigo-50' :
                      isDone ? 'border-green-300 bg-green-50' :
                      'border-gray-200 bg-white'
                    }`}
                  >
                    {isActive && (
                      <div className={`text-xs font-bold text-center py-0.5 ${isMyMatch ? 'bg-yellow-400 text-yellow-900' : 'bg-indigo-500 text-white'}`}>
                        {isMyMatch ? '⚡ Giliranmu!' : '⚔ Sedang Bertanding'}
                      </div>
                    )}
                    {[
                      { name: match.p1, score: match.score1 },
                      { name: match.p2, score: match.score2 },
                    ].map((p, pIdx) => (
                      <div
                        key={pIdx}
                        className={`flex items-center justify-between px-3 py-2 text-xs ${pIdx === 0 ? 'border-b border-gray-100' : ''} ${
                          isDone && match.winner === p.name ? 'bg-green-100 font-bold text-green-800' : 'text-gray-700'
                        } ${myName && p.name === myName ? 'font-bold' : ''}`}
                      >
                        <span className="truncate max-w-[100px]">
                          {isDone && match.winner === p.name && '🏆 '}
                          {p.name || <span className="italic text-gray-400">TBD</span>}
                        </span>
                        {isDone && <span className="font-bold ml-1">{p.score ?? '-'}</span>}
                      </div>
                    ))}
                    {isDone && !match.p1 && !match.p2 && (
                      <div className="text-center text-xs text-gray-400 py-2 italic">Menunggu...</div>
                    )}
                    {match.status === 'bye' && (
                      <div className="text-center text-xs text-gray-400 py-1 italic">Lolos otomatis</div>
                    )}
                    {match.status === 'waiting' && !isActive && (
                      <div className="flex items-center justify-center gap-1 text-xs text-gray-400 py-0.5">
                        <Clock className="w-3 h-3" /> Menunggu
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* Juara */}
        {bracket.champion && (
          <div className="flex flex-col items-center justify-center" style={{ minWidth: 120 }}>
            <div className="text-xs font-bold bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full mb-2">🏆 JUARA</div>
            <div className="bg-yellow-50 border-2 border-yellow-400 rounded-xl p-3 text-center">
              <Trophy className="w-6 h-6 text-yellow-500 mx-auto mb-1" />
              <p className="font-bold text-sm text-yellow-900">{bracket.champion}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}