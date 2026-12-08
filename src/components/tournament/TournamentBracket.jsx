import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Play, Shuffle, Trophy, CheckCircle, Clock, ChevronRight, GitBranch, List } from 'lucide-react';
import { toast } from 'sonner';
import TournamentBracketView from './TournamentBracketView';
import { generateTournamentQuestions } from './questionBank';

// Buat seed unik per match berdasarkan round dan match number
function matchSeed(roundNumber, matchNumber) {
  return (roundNumber * 1000 + matchNumber) * 7919 + Date.now() % 9973;
}

// Ambil soal: manual jika ada, atau dari bank soal
function buildMatchQuestions(tournament, roundNumber, matchNumber) {
  if (tournament.jenis_game === 'Soal Manual' && tournament.manual_questions) {
    try {
      const all = JSON.parse(tournament.manual_questions);
      const count = Math.min(tournament.questions_per_match || 5, all.length);
      // Acak urutan soal per match (pakai seed berbeda tiap babak)
      const seed = matchSeed(roundNumber, matchNumber);
      const shuffled = [...all].sort(() => (seed % 7) - 3.5 + Math.random() - 0.5);
      return shuffled.slice(0, count).map(q => ({
        question: q.question,
        answer: q.answer,
        options: q.options || [],
        type: q.type || 'multiple_choice',
      }));
    } catch { /* fallback */ }
  }
  return generateTournamentQuestions(tournament.jenis_game, tournament.questions_per_match || 5, matchSeed(roundNumber, matchNumber));
}

export default function TournamentBracket({ tournament: tournamentProp, students, onBack, onPlayMatch }) {
  const queryClient = useQueryClient();
  const [starting, setStarting] = useState(false);
  const [viewMode, setViewMode] = useState('bracket'); // 'bracket' | 'list'

  // Fetch tournament terbaru agar status selalu up-to-date
  const { data: tournamentData } = useQuery({
    queryKey: ['tournament', tournamentProp.id],
    queryFn: () => base44.entities.Tournament.filter({ id: tournamentProp.id }),
    select: (data) => data[0] || tournamentProp,
  });
  const tournament = tournamentData || tournamentProp;

  const { data: matches = [] } = useQuery({
    queryKey: ['tournamentMatches', tournamentProp.id],
    queryFn: () => base44.entities.TournamentMatch.filter({ tournament_id: tournamentProp.id }),
  });

  const startMutation = useMutation({
    mutationFn: async () => {
      // Cegah pembuatan bracket ganda
      const existing = await base44.entities.TournamentMatch.filter({ tournament_id: tournament.id });
      if (existing.length > 0) return;

      setStarting(true);
      const participants = JSON.parse(tournament.participants || '[]');
      // Shuffle participants
      const shuffled = [...participants].sort(() => Math.random() - 0.5);

      // Pad ke power of 2
      let size = 1;
      while (size < shuffled.length) size *= 2;
      const padded = [...shuffled];
      while (padded.length < size) padded.push('BYE');

      const createdMatches = [];
      for (let i = 0; i < size / 2; i++) {
        const p1 = padded[i * 2];
        const p2 = padded[i * 2 + 1];
        if (p1 === 'BYE' || p2 === 'BYE') {
          // BYE match - winner is the non-BYE player
          const winner = p1 !== 'BYE' ? p1 : p2;
          createdMatches.push(await base44.entities.TournamentMatch.create({
            tournament_id: tournament.id,
            round_number: 1,
            match_number: i + 1,
            player1_id: p1,
            player2_id: p2,
            winner_id: winner,
            status: 'completed',
            player1_score: p1 !== 'BYE' ? 1 : 0,
            player2_score: p2 !== 'BYE' ? 1 : 0,
          }));
        } else {
          const questions = buildMatchQuestions(tournament, 1, i + 1);
          createdMatches.push(await base44.entities.TournamentMatch.create({
            tournament_id: tournament.id,
            round_number: 1,
            match_number: i + 1,
            player1_id: p1,
            player2_id: p2,
            status: 'pending',
            player1_score: 0,
            player2_score: 0,
            questions: JSON.stringify(questions),
            answers: JSON.stringify({}),
          }));
        }
      }

      await base44.entities.Tournament.update(tournament.id, {
        status: 'active',
        current_round: 1,
        total_rounds: Math.ceil(Math.log2(participants.length)),
      });
    },
    onSuccess: () => {
      setStarting(false);
      queryClient.invalidateQueries({ queryKey: ['tournamentMatches', tournamentProp.id] });
      queryClient.invalidateQueries({ queryKey: ['tournament', tournamentProp.id] });
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
      toast.success('Turnamen dimulai! Bracket babak 1 sudah dibuat.');
    },
  });

  const advanceRoundMutation = useMutation({
    mutationFn: async () => {
      const currentRound = tournament.current_round;
      const totalRounds = tournament.total_rounds;

      // Cegah pembuatan babak berikutnya ganda — cek langsung dari server (bukan state lokal yang bisa stale)
      const allExisting = await base44.entities.TournamentMatch.filter({ tournament_id: tournament.id });
      const nextRoundExisting = allExisting.filter(m => m.round_number === currentRound + 1);
      if (nextRoundExisting.length > 0) {
        await base44.entities.Tournament.update(tournament.id, { current_round: currentRound + 1 });
        return;
      }

      // Ambil pemenang dari round ini, urut sesuai match_number
      const roundMatches = matches
        .filter(m => m.round_number === currentRound)
        .sort((a, b) => a.match_number - b.match_number);

      // Setiap match berkontribusi tepat 1 pemenang (winner_id bisa BYE, skip BYE)
      const winners = roundMatches.map(m => m.winner_id).filter(w => w && w !== 'BYE');

      // Cek apakah ini adalah final (babak terakhir)
      if (currentRound >= totalRounds) {
        // Turnamen selesai
        const champion = winners[0];
        if (champion) {
          await base44.entities.Tournament.update(tournament.id, {
            status: 'completed',
            champion_id: champion,
          });
          toast.success(`🏆 Turnamen selesai! Juara: ${students.find(s => s.id === champion)?.nama || '-'}`);
        }
        return;
      }

      // Buat match babak berikutnya: pasangkan winner[0] vs winner[1], winner[2] vs winner[3], dst.
      const nextRound = currentRound + 1;
      const paddedWinners = [...winners];
      if (paddedWinners.length % 2 !== 0) paddedWinners.push('BYE');

      for (let i = 0; i < paddedWinners.length / 2; i++) {
        const p1 = paddedWinners[i * 2];
        const p2 = paddedWinners[i * 2 + 1];
        if (p1 === 'BYE' || p2 === 'BYE') {
          const winner = p1 !== 'BYE' ? p1 : p2;
          await base44.entities.TournamentMatch.create({
            tournament_id: tournament.id,
            round_number: nextRound,
            match_number: i + 1,
            player1_id: p1,
            player2_id: p2,
            winner_id: winner,
            status: 'completed',
            player1_score: p1 !== 'BYE' ? 1 : 0,
            player2_score: p2 !== 'BYE' ? 1 : 0,
          });
        } else {
          const questions = buildMatchQuestions(tournament, nextRound, i + 1);
          await base44.entities.TournamentMatch.create({
            tournament_id: tournament.id,
            round_number: nextRound,
            match_number: i + 1,
            player1_id: p1,
            player2_id: p2,
            status: 'pending',
            player1_score: 0,
            player2_score: 0,
            questions: JSON.stringify(questions),
            answers: JSON.stringify({}),
          });
        }
      }
      await base44.entities.Tournament.update(tournament.id, { current_round: nextRound });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournamentMatches', tournamentProp.id] });
      queryClient.invalidateQueries({ queryKey: ['tournament', tournamentProp.id] });
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
    },
  });

  const getStudentName = (id) => {
    if (id === 'BYE') return 'BYE';
    return students.find(s => s.id === id)?.nama || 'Siswa';
  };

  const currentRound = tournament.current_round || 0;
  const rounds = [...new Set(matches.map(m => m.round_number))].sort((a, b) => a - b);
  const currentRoundMatches = matches.filter(m => m.round_number === currentRound);
  const allCurrentDone = currentRoundMatches.length > 0 && currentRoundMatches.every(m => m.status === 'completed');
  const participants = tournament.participants ? JSON.parse(tournament.participants) : [];

  // Auto-advance ketika semua match di round current selesai
  useEffect(() => {
    if (tournament.status !== 'active' || !currentRoundMatches || currentRoundMatches.length === 0) return;
    if (advanceRoundMutation.isPending || advanceRoundMutation.isSuccess) return;
    
    const allDone = currentRoundMatches.every(m => m.status === 'completed');
    if (allDone) {
      advanceRoundMutation.mutate();
    }
  }, [matches, tournament.status]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Kembali
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{tournament.nama}</h1>
          <p className="text-gray-500 text-sm">{tournament.jenis_game} · {participants.length} peserta</p>
        </div>
        {tournament.status === 'completed' && (
          <Badge className="bg-yellow-100 text-yellow-700 text-base px-4 py-1">
            🏆 Selesai
          </Badge>
        )}
      </div>

      {tournament.champion_id && (
        <Card className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white">
          <CardContent className="py-4 text-center">
            <Trophy className="w-10 h-10 mx-auto mb-2" />
            <p className="text-2xl font-bold">{getStudentName(tournament.champion_id)}</p>
            <p className="text-yellow-100">🎉 Juara Turnamen!</p>
          </CardContent>
        </Card>
      )}

      {tournament.status === 'draft' && (
        <Card>
          <CardContent className="py-8 text-center">
            <Shuffle className="w-12 h-12 mx-auto mb-4 text-indigo-400" />
            <p className="text-lg font-semibold text-gray-700 mb-2">
              {participants.length} siswa siap bertanding
            </p>
            <p className="text-gray-500 text-sm mb-6">
              Total {tournament.total_rounds} babak · Sistem akan otomatis mengacak bracket
            </p>
            <Button
              onClick={() => startMutation.mutate()}
              disabled={starting}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8"
            >
              <Play className="w-4 h-4 mr-2" />
              {starting ? 'Membuat Bracket...' : 'Mulai Turnamen'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* View toggle */}
      {rounds.length > 0 && (
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('bracket')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === 'bracket' ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'}`}
          >
            <GitBranch className="w-4 h-4" /> Bagan Turnamen
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === 'list' ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'}`}
          >
            <List className="w-4 h-4" /> Daftar Pertandingan
          </button>
        </div>
      )}

      {/* Bracket view */}
      {viewMode === 'bracket' && rounds.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <TournamentBracketView
            matches={matches}
            tournament={tournament}
            getStudentName={getStudentName}
            onPlayMatch={onPlayMatch}
          />
        </div>
      )}

      {/* List view */}
      {viewMode === 'list' && rounds.map((roundNum) => {
        const rMatches = matches.filter(m => m.round_number === roundNum);
        const roundLabel = roundNum === tournament.total_rounds ? 'FINAL' :
          roundNum === tournament.total_rounds - 1 ? 'SEMIFINAL' : `Babak ${roundNum}`;
        return (
          <div key={roundNum}>
            <div className="flex items-center gap-3 mb-3">
              <h2 className="text-lg font-bold text-gray-700">{roundLabel}</h2>
              {roundNum === currentRound && tournament.status === 'active' && (
                <Badge className="bg-green-100 text-green-700">Berlangsung</Badge>
              )}
              {roundNum < currentRound && (
                <Badge className="bg-gray-100 text-gray-500">Selesai</Badge>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {rMatches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  getStudentName={getStudentName}
                  onPlay={() => onPlayMatch(match)}
                  isCurrentRound={roundNum === currentRound && tournament.status === 'active'}
                />
              ))}
            </div>
          </div>
        );
      })}

      {allCurrentDone && tournament.status === 'active' && (
        <Card className="border-indigo-300 bg-indigo-50">
          <CardContent className="py-5 text-center">
            <CheckCircle className="w-8 h-8 mx-auto mb-2 text-indigo-500" />
            <p className="font-semibold text-indigo-800 mb-3">
              Semua pertandingan babak {currentRound} selesai!
            </p>
            <Button
              onClick={() => advanceRoundMutation.mutate()}
              disabled={advanceRoundMutation.isPending}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <ChevronRight className="w-4 h-4 mr-2" />
              {advanceRoundMutation.isPending ? 'Memproses...' : 'Lanjut ke Babak Berikutnya'}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function MatchCard({ match, getStudentName, onPlay, isCurrentRound }) {
  const p1 = getStudentName(match.player1_id);
  const p2 = getStudentName(match.player2_id);
  const isCompleted = match.status === 'completed';
  const isBye = match.player1_id === 'BYE' || match.player2_id === 'BYE';

  return (
    <Card className={`transition-all ${isCompleted ? 'opacity-80' : 'hover:shadow-md'}`}>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Badge variant="outline" className="text-xs">Pertandingan {match.match_number}</Badge>
          {isCompleted ? (
            <Badge className="bg-green-100 text-green-700 text-xs">Selesai</Badge>
          ) : (
            <Badge className="bg-yellow-100 text-yellow-700 text-xs"><Clock className="w-3 h-3 mr-1" />Menunggu</Badge>
          )}
        </div>
        <div className="space-y-2">
          {[{ name: p1, id: match.player1_id, score: match.player1_score },
            { name: p2, id: match.player2_id, score: match.player2_score }].map((p, idx) => (
            <div key={idx} className={`flex items-center justify-between px-3 py-2 rounded-lg ${
              isCompleted && match.winner_id === p.id ? 'bg-green-50 border border-green-200' : 'bg-gray-50'
            }`}>
              <span className={`text-sm font-medium truncate flex-1 ${p.id === 'BYE' ? 'text-gray-400 italic' : ''}`}>
                {isCompleted && match.winner_id === p.id && '🏆 '}{p.name}
              </span>
              {isCompleted && <span className="text-sm font-bold text-gray-700 ml-2">{p.score}</span>}
            </div>
          ))}
        </div>
        {isCurrentRound && !isCompleted && !isBye && (
          <Button onClick={onPlay} size="sm" className="w-full mt-3 bg-indigo-600 hover:bg-indigo-700">
            <Play className="w-4 h-4 mr-2" /> Mainkan
          </Button>
        )}
      </CardContent>
    </Card>
  );
}