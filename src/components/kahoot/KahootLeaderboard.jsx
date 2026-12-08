import React from 'react';
import { Button } from '@/components/ui/button';
import { Trophy, ChevronRight, X } from 'lucide-react';

const MEDALS = ['🥇', '🥈', '🥉'];
const COLORS = ['bg-yellow-500', 'bg-gray-400', 'bg-orange-600'];

export default function KahootLeaderboard({ leaderboard, isEnd, onContinue, onEnd }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="text-6xl mb-3">{isEnd ? '🏆' : '📊'}</div>
          <h2 className="text-3xl font-extrabold text-white">{isEnd ? 'Hasil Akhir!' : 'Papan Skor'}</h2>
        </div>

        {/* Top 3 */}
        <div className="flex justify-center items-end gap-4 mb-6">
          {[leaderboard[1], leaderboard[0], leaderboard[2]].map((p, displayIdx) => {
            const rank = displayIdx === 0 ? 1 : displayIdx === 1 ? 0 : 2;
            if (!p) return <div key={displayIdx} className="w-24" />;
            const heights = ['h-24', 'h-32', 'h-20'];
            return (
              <div key={displayIdx} className="flex flex-col items-center gap-2">
                <span className="text-3xl">{MEDALS[rank]}</span>
                <div className={`w-20 ${heights[displayIdx]} ${COLORS[rank]} rounded-t-2xl flex items-end justify-center pb-2`}>
                  <span className="text-white font-bold text-sm text-center px-1 leading-tight">{p.name}</span>
                </div>
                <span className="text-yellow-400 font-extrabold text-lg">{p.score}</span>
              </div>
            );
          })}
        </div>

        {/* Full Ranking */}
        <div className="space-y-2 mb-8 max-h-64 overflow-y-auto">
          {leaderboard.map((p, i) => (
            <div key={i} className={`flex items-center gap-3 rounded-xl p-3 ${i < 3 ? 'bg-white/20' : 'bg-white/10'}`}>
              <span className="w-7 text-center font-bold text-white/70">{i < 3 ? MEDALS[i] : `${i + 1}.`}</span>
              <span className="flex-1 text-white font-semibold">{p.name}</span>
              <span className="text-green-400 text-sm">{p.correct} benar</span>
              <span className="text-yellow-400 font-bold">{p.score}</span>
            </div>
          ))}
          {leaderboard.length === 0 && (
            <p className="text-center text-white/50 py-6">Belum ada pemain yang menjawab</p>
          )}
        </div>

        <div className="flex gap-3">
          {!isEnd && (
            <Button onClick={onContinue} className="flex-1 bg-green-500 hover:bg-green-400 text-white font-bold py-3 rounded-xl text-lg">
              <ChevronRight className="w-5 h-5 mr-1" /> Lanjut
            </Button>
          )}
          <Button onClick={onEnd} className={`${isEnd ? 'flex-1' : 'w-12'} bg-white/10 hover:bg-white/20 text-white font-bold py-3 rounded-xl`}>
            {isEnd ? '✅ Selesai' : <X className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}