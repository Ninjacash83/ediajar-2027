import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Trophy, Users, ChevronRight, ArrowLeft, Clock, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

function getStudentName(id, students, fallbackName) {
  if (!id || id === 'BYE') return 'BYE';
  return students.find(s => s.id === id)?.nama || fallbackName;
}

function getRoundLabel(r, totalRounds) {
  if (r === totalRounds) return 'FINAL';
  if (r === totalRounds - 1) return 'SEMIFINAL';
  if (r === totalRounds - 2) return 'PEREMPAT FINAL';
  return `Babak ${r}`;
}

function MatchCard({ match, students, highlight, nextOpponent }) {
  if (!match) return null;
  const p1 = getStudentName(match.player1_id, students, '—');
  const p2 = getStudentName(match.player2_id, students, '—');
  const isCompleted = match.status === 'completed';
  const isBye = match.player1_id === 'BYE' || match.player2_id === 'BYE';

  return (
    <div className={`rounded-2xl border-2 overflow-hidden shadow-md mb-3 ${
      highlight ? 'border-yellow-400 bg-yellow-50' :
      isCompleted ? 'border-green-300 bg-green-50' :
      'border-[#2a3942] bg-[#1f2c34]'
    }`}>
      {highlight && (
        <div className="bg-yellow-400 text-yellow-900 text-xs font-bold text-center py-1">
          ⚡ Pertandinganmu
        </div>
      )}
      <div className="px-4 py-3 space-y-2">
        {[{ name: p1, id: match.player1_id, score: match.player1_score },
          { name: p2, id: match.player2_id, score: match.player2_score }].map((p, idx) => (
          <div key={idx} className={`flex items-center justify-between rounded-lg px-3 py-2 ${
            isCompleted && match.winner_id === p.id
              ? 'bg-green-500 text-white'
              : highlight
              ? 'bg-yellow-100 text-gray-800'
              : 'bg-[#2a3942] text-white'
          }`}>
            <span className="font-semibold text-sm truncate flex-1">
              {isCompleted && match.winner_id === p.id && '🏆 '}
              {p.id === 'BYE' ? <span className="opacity-50 italic">BYE</span> : p.name}
            </span>
            {isCompleted && <span className="font-bold ml-2">{p.score}</span>}
          </div>
        ))}
      </div>
      <div className="px-4 pb-3">
        {isCompleted ? (
          <div className="flex items-center gap-1 text-green-600 text-xs font-medium">
            <CheckCircle className="w-3 h-3" /> Selesai
          </div>
        ) : isBye ? (
          <div className="text-xs text-gray-400 italic">Lolos otomatis</div>
        ) : (
          <div className="flex items-center gap-1 text-yellow-500 text-xs font-medium">
            <Clock className="w-3 h-3" /> Belum dimainkan
          </div>
        )}
        {nextOpponent && (
          <div className="mt-1 text-xs text-indigo-400 font-medium">
            Jika menang → vs <span className="font-bold">{nextOpponent}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PublicTournamentBracket() {
  const urlParams = new URLSearchParams(window.location.search);
  const [myName, setMyName] = useState('');
  const [searchName, setSearchName] = useState(urlParams.get('nama') || '');
  const { studentWord } = useSchoolTerminology();

  // Load identity from localStorage
  React.useEffect(() => {
    try {
      const saved = localStorage.getItem('app_identity');
      const id = saved ? JSON.parse(saved) : null;
      if (id?.name) {
        setMyName(id.name);
        if (!searchName) setSearchName(id.name);
      }
    } catch {}
  }, []);

  const { data: tournaments = [] } = useQuery({
    queryKey: ['tournamentsPublic'],
    queryFn: () => base44.entities.Tournament.list('-created_date'),
    refetchInterval: 5000,
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });

  const { data: allMatches = [] } = useQuery({
    queryKey: ['tournamentMatchesPublic'],
    queryFn: () => base44.entities.TournamentMatch.list(),
    refetchInterval: 5000,
  });

  const activeTournaments = tournaments.filter(t => t.status === 'active' || t.status === 'completed');

  return (
    <div className="min-h-screen bg-[#111b21]">
      {/* Header */}
      <div className="bg-[#202c33] px-4 py-4 flex items-center gap-3 sticky top-0 z-10 shadow-lg">
        <Link to="/StudentDashboard" className="text-[#8696a0] hover:text-white">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <Trophy className="w-6 h-6 text-yellow-400" />
        <div>
          <p className="text-white font-bold text-sm">Bagan Turnamen</p>
          <p className="text-[#8696a0] text-xs">Lihat jadwal & lawan pertandinganmu</p>
        </div>
      </div>

      <div className="px-4 py-4 space-y-4 pb-10">
        {/* Search my name */}
        <div className="bg-[#1f2c34] rounded-2xl p-4">
          <p className="text-[#8696a0] text-xs mb-2">Cari namamu untuk highlight pertandinganmu:</p>
          <input
            value={searchName}
            onChange={e => setSearchName(e.target.value)}
            placeholder="Ketik namamu..."
            className="w-full bg-[#2a3942] text-white rounded-xl px-4 py-2.5 text-sm outline-none placeholder-[#8696a0] border border-[#3a4a52] focus:border-yellow-400 transition-colors"
          />
        </div>

        {activeTournaments.length === 0 && (
          <div className="text-center py-16">
            <Trophy className="w-16 h-16 text-[#2a3942] mx-auto mb-3" />
            <p className="text-[#8696a0]">Belum ada turnamen aktif</p>
          </div>
        )}

        {activeTournaments.map(tournament => {
          const participants = tournament.participants ? JSON.parse(tournament.participants) : [];
          const matches = allMatches.filter(m => m.tournament_id === tournament.id);

          // Deduplicate matches
          const matchMap = {};
          matches.forEach(m => {
            const key = `${m.round_number}-${m.match_number}`;
            if (!matchMap[key] || m.updated_date > matchMap[key].updated_date) {
              matchMap[key] = m;
            }
          });
          const dedupedMatches = Object.values(matchMap);

          const totalRounds = tournament.total_rounds || 1;
          const currentRound = tournament.current_round || 0;

          // Find student by name
          const myStudent = searchName
            ? students.find(s => s.nama?.toLowerCase().includes(searchName.toLowerCase()))
            : null;

          // Find my current match
          const myMatch = myStudent
            ? dedupedMatches.find(m =>
                (m.player1_id === myStudent.id || m.player2_id === myStudent.id) &&
                m.round_number === currentRound && m.status !== 'completed'
              )
            : null;

          // Find next round opponent (who won the adjacent match)
          const getNextOpponent = (match) => {
            if (!match) return null;
            // Find the sibling match (same round, adjacent match_number)
            const siblingMatchNum = match.match_number % 2 === 1
              ? match.match_number + 1
              : match.match_number - 1;
            const sibling = dedupedMatches.find(m =>
              m.round_number === match.round_number && m.match_number === siblingMatchNum
            );
            if (!sibling || !sibling.winner_id) return '?';
            return getStudentName(sibling.winner_id, students, studentWord);
          };

          // Group matches by round
          const roundNums = [...new Set(dedupedMatches.map(m => m.round_number))].sort((a, b) => a - b);

          return (
            <div key={tournament.id} className="bg-[#1f2c34] rounded-2xl overflow-hidden shadow-xl">
              {/* Tournament header */}
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-bold">{tournament.nama}</p>
                    <p className="text-indigo-200 text-xs">{tournament.jenis_game} · {participants.length} peserta</p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                    tournament.status === 'active' ? 'bg-green-400 text-green-900' : 'bg-gray-300 text-gray-700'
                  }`}>
                    {tournament.status === 'active' ? '🟢 Berlangsung' : '✅ Selesai'}
                  </div>
                </div>
                {tournament.status === 'active' && (
                  <p className="text-indigo-200 text-xs mt-1">
                    Babak {currentRound}/{totalRounds} · {getRoundLabel(currentRound, totalRounds)}
                  </p>
                )}
              </div>

              {/* Champion */}
              {tournament.champion_id && (
                <div className="bg-yellow-400 text-yellow-900 text-center py-2 font-bold text-sm">
                  🏆 Juara: {getStudentName(tournament.champion_id, students, studentWord)}
                </div>
              )}

              {/* My match highlight */}
              {myMatch && (
                <div className="px-4 pt-4">
                  <p className="text-yellow-400 text-xs font-bold uppercase tracking-wider mb-2">⚡ Pertandinganmu Sekarang</p>
                  <MatchCard
                    match={myMatch}
                    students={students}
                    highlight={true}
                    nextOpponent={getNextOpponent(myMatch)}
                  />
                </div>
              )}

              {/* All rounds */}
              <div className="px-4 pt-3 pb-4 space-y-4">
                {roundNums.map(roundNum => {
                  const roundMatches = dedupedMatches
                    .filter(m => m.round_number === roundNum)
                    .sort((a, b) => a.match_number - b.match_number);

                  return (
                    <div key={roundNum}>
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                          roundNum === currentRound && tournament.status === 'active'
                            ? 'bg-indigo-500 text-white'
                            : roundNum < currentRound
                            ? 'bg-[#2a3942] text-[#8696a0]'
                            : 'bg-[#2a3942] text-[#8696a0]'
                        }`}>
                          {getRoundLabel(roundNum, totalRounds)}
                        </span>
                        {roundNum === currentRound && tournament.status === 'active' && (
                          <span className="text-xs text-green-400 font-medium animate-pulse">● Sedang Berlangsung</span>
                        )}
                      </div>
                      {roundMatches.map((match, idx) => {
                        const isMyMatch = myStudent &&
                          (match.player1_id === myStudent.id || match.player2_id === myStudent.id);
                        return (
                          <MatchCard
                            key={match.id || idx}
                            match={match}
                            students={students}
                            highlight={isMyMatch && match.status !== 'completed'}
                            nextOpponent={isMyMatch && match.status !== 'completed' ? getNextOpponent(match) : null}
                          />
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}