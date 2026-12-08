import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trophy, User, TrendingUp, Radio, Lock } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function PublicVotingResults() {
  const { schoolWord } = useSchoolTerminology();
  const [selectedElection, setSelectedElection] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const queryClient = useQueryClient();

  const { data: settings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const result = await base44.entities.AppSettings.list();
      return result[0] || null;
    }
  });

  const isProtected = settings?.page_settings?.['public_voting_results']?.password_protected;
  const correctPassword = settings?.page_passwords?.['public_voting_results'] || settings?.password || '';

  const handleUnlock = () => {
    if (passwordInput === correctPassword) {
      setUnlocked(true);
      setPasswordError(false);
    } else {
      setPasswordError(true);
      setPasswordInput('');
    }
  };

  const { data: elections = [] } = useQuery({
    queryKey: ['pub_elections'],
    queryFn: () => base44.entities.Election.list('-created_date')
  });

  // Auto-select election from URL params if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const electionId = params.get('election_id');
    if (electionId) setSelectedElection(electionId);
    else if (elections.length > 0 && !selectedElection) setSelectedElection(elections[0].id);
  }, [elections]);

  const { data: candidates = [] } = useQuery({
    queryKey: ['pub_candidates', selectedElection],
    queryFn: () => {
      if (!selectedElection) return [];
      return base44.entities.Candidate.filter({ election_id: selectedElection }, 'nomor_urut');
    },
    enabled: !!selectedElection
  });

  const { data: votes = [] } = useQuery({
    queryKey: ['pub_votes', selectedElection],
    queryFn: () => {
      if (!selectedElection) return [];
      return base44.entities.Vote.filter({ election_id: selectedElection });
    },
    enabled: !!selectedElection
  });

  // Realtime subscription
  useEffect(() => {
    if (!selectedElection) return;
    const unsubscribe = base44.entities.Vote.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ['pub_votes', selectedElection] });
    });
    return () => unsubscribe();
  }, [selectedElection, queryClient]);

  const voteCount = {};
  votes.forEach(vote => {
    voteCount[vote.candidate_id] = (voteCount[vote.candidate_id] || 0) + 1;
  });

  const totalVotes = votes.length;

  const candidatesWithVotes = candidates.map(candidate => ({
    ...candidate,
    votes: voteCount[candidate.id] || 0,
    percentage: totalVotes > 0 ? ((voteCount[candidate.id] || 0) / totalVotes * 100).toFixed(1) : 0
  })).sort((a, b) => b.votes - a.votes);

  const winner = candidatesWithVotes[0];
  const currentElection = elections.find(e => e.id === selectedElection);

  if (isProtected && !unlocked) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur border border-white/20 rounded-3xl p-8 w-full max-w-sm text-center">
          <div className="w-16 h-16 bg-yellow-500/20 border border-yellow-400/40 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-yellow-300" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-1">Halaman Terlindungi</h2>
          <p className="text-blue-200 text-sm mb-6">Masukkan password untuk melihat hasil suara</p>
          <input
            type="password"
            value={passwordInput}
            onChange={(e) => { setPasswordInput(e.target.value); setPasswordError(false); }}
            onKeyDown={(e) => e.key === 'Enter' && handleUnlock()}
            placeholder="Masukkan password..."
            className={`w-full px-4 py-3 rounded-xl bg-white/10 border text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-blue-400 mb-3 ${passwordError ? 'border-red-400' : 'border-white/20'}`}
            autoFocus
          />
          {passwordError && <p className="text-red-400 text-sm mb-3">Password salah, coba lagi</p>}
          <button
            onClick={handleUnlock}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-colors"
          >
            Masuk
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 p-4 md:p-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-3">
          <Trophy className="w-10 h-10 text-yellow-400" />
          <h1 className="text-3xl md:text-5xl font-bold text-white">Hasil Suara</h1>
          <Trophy className="w-10 h-10 text-yellow-400" />
        </div>
        {currentElection && (
          <p className="text-blue-200 text-lg md:text-xl font-medium">{currentElection.nama_pemilihan}</p>
        )}
        <div className="flex items-center justify-center gap-2 mt-2">
          <span className="flex items-center gap-1 text-xs text-green-400 font-medium bg-green-900/40 border border-green-500/40 rounded-full px-3 py-1">
            <Radio className="w-3 h-3 animate-pulse" /> Live Realtime
          </span>
        </div>
      </div>

      {/* Election Selector */}
      {elections.length > 1 && (
        <div className="flex justify-center mb-6">
          <Select value={selectedElection} onValueChange={setSelectedElection}>
            <SelectTrigger className="w-72 bg-white/10 border-white/20 text-white">
              <SelectValue placeholder="Pilih Pemilihan" />
            </SelectTrigger>
            <SelectContent>
              {elections.map((election) => (
                <SelectItem key={election.id} value={election.id}>
                  {election.nama_pemilihan}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Stats */}
      {selectedElection && (
        <div className="w-full max-w-[1600px] mx-auto">
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-white/10 backdrop-blur rounded-2xl p-4 text-center border border-white/20">
              <p className="text-blue-200 text-sm mb-1">Total Pemilih {schoolWord}</p>
              <p className="text-4xl font-bold text-white">{totalVotes}</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-2xl p-4 text-center border border-white/20">
              <p className="text-blue-200 text-sm mb-1">Kandidat</p>
              <p className="text-4xl font-bold text-white">{candidates.length}</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-2xl p-4 text-center border border-white/20">
              <p className="text-blue-200 text-sm mb-1">Status</p>
              <p className="text-lg font-bold text-green-400">{currentElection?.status || '-'}</p>
            </div>
          </div>

          {/* Winner Spotlight */}
          {winner && winner.votes > 0 && (
            <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-400/50 rounded-3xl p-6 mb-8 backdrop-blur">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Trophy className="w-7 h-7 text-yellow-400" />
                <h2 className="text-xl font-bold text-yellow-300">Kandidat Terdepan</h2>
              </div>
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="relative">
                  {winner.foto_url ? (
                    <img src={winner.foto_url} alt={winner.nama} className="w-28 h-28 rounded-full object-cover border-4 border-yellow-400 shadow-2xl" />
                  ) : (
                    <div className="w-28 h-28 rounded-full bg-white/20 flex items-center justify-center border-4 border-yellow-400">
                      <User className="w-14 h-14 text-white/60" />
                    </div>
                  )}
                  <div className="absolute -top-2 -right-2 bg-yellow-500 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold text-lg shadow-lg">
                    {winner.nomor_urut}
                  </div>
                </div>
                <div className="text-center md:text-left">
                  <h3 className="text-2xl font-bold text-white mb-2">{winner.nama}</h3>
                  <div className="flex items-center justify-center md:justify-start gap-3">
                    <span className="text-5xl font-bold text-yellow-400">{winner.votes}</span>
                    <div>
                      <p className="text-white/70 text-sm">suara</p>
                      <p className="text-2xl font-bold text-yellow-300">{winner.percentage}%</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* All Candidates - 5 per baris, lebih banyak bungkus ke baris baru */}
          <div className="flex flex-wrap justify-center gap-3 overflow-x-hidden -mx-2 md:-mx-4 lg:-mx-6 px-2 md:px-4 lg:px-6 pb-4">
            {candidatesWithVotes.map((candidate, index) => (
              <div
                key={candidate.id}
                className={`min-w-0 w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(20%-0.6rem)] rounded-2xl overflow-hidden border backdrop-blur transition-all ${
                  index === 0 && candidate.votes > 0
                    ? 'border-yellow-400/60 bg-yellow-500/10'
                    : 'border-white/20 bg-white/10'
                }`}
              >
                <div className="relative bg-gradient-to-br from-white/10 to-white/5 p-3 sm:p-4">
                  <div className="absolute top-3 left-3 bg-blue-600 text-white rounded-full w-9 h-9 flex items-center justify-center font-bold text-sm shadow">
                    {candidate.nomor_urut}
                  </div>
                  {index === 0 && candidate.votes > 0 && (
                    <div className="absolute top-3 right-3">
                      <Trophy className="w-6 h-6 text-yellow-400" />
                    </div>
                  )}
                  <div className="flex justify-center pt-6">
                    {candidate.foto_url ? (
                      <img src={candidate.foto_url} alt={candidate.nama} className="w-20 h-20 rounded-full object-cover border-4 border-white/30 shadow-lg" />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center border-4 border-white/30">
                        <User className="w-10 h-10 text-white/50" />
                      </div>
                    )}
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="text-base font-bold text-center text-white mb-3 truncate">{candidate.nama}</h3>
                  <div className="bg-white/10 rounded-xl p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1 min-w-0">
                        <TrendingUp className="w-4 h-4 text-blue-300 flex-shrink-0" />
                        <span className="text-xs text-blue-200 truncate">Suara</span>
                      </div>
                      <span className="text-xl font-bold text-white">{candidate.votes}</span>
                    </div>
                    <Progress value={parseFloat(candidate.percentage)} className="h-2 mb-2 bg-white/20" />
                    <p className="text-center text-sm font-bold text-blue-200">{candidate.percentage}%</p>
                  </div>
                  {index === 0 && candidate.votes > 0 && (
                    <div className="mt-2 bg-yellow-500/20 border border-yellow-400/40 rounded-lg p-1.5 text-center">
                      <span className="text-xs font-semibold text-yellow-300">🏆 Peringkat 1</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {totalVotes === 0 && candidatesWithVotes.length > 0 && (
            <div className="text-center mt-8 text-white/50">Belum ada yang voting</div>
          )}
        </div>
      )}

      {!selectedElection && (
        <div className="text-center text-white/50 mt-20">Tidak ada pemilihan yang tersedia</div>
      )}
    </div>
  );
}