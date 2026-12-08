import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import PageHeader from '@/components/ui/PageHeader';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trophy, User, TrendingUp, Radio, QrCode, Download, Link2, ExternalLink } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import QRCodeReact from 'qrcode.react';
import { createPageUrl } from '@/utils';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function VotingResults() {
  const { schoolWord } = useSchoolTerminology();
  const [selectedElection, setSelectedElection] = useState('');
  const [showQRDialog, setShowQRDialog] = useState(false);
  const qrCodeRef = useRef(null);
  const queryClient = useQueryClient();

  const publicResultsUrl = `${window.location.origin}${createPageUrl('PublicVotingResults')}`;

  const handleDownloadQR = () => {
    const canvas = qrCodeRef.current?.querySelector('canvas');
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = url;
      link.download = 'qr-hasil-suara.png';
      link.click();
      toast.success('QR Code berhasil diunduh');
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicResultsUrl);
    toast.success('Link berhasil disalin');
  };

  const { data: elections = [] } = useQuery({
    queryKey: ['elections'],
    queryFn: () => base44.entities.Election.list('-created_date')
  });

  const { data: candidates = [] } = useQuery({
    queryKey: ['candidates', selectedElection],
    queryFn: () => {
      if (!selectedElection) return [];
      return base44.entities.Candidate.filter({ election_id: selectedElection }, 'nomor_urut');
    },
    enabled: !!selectedElection
  });

  const { data: votes = [] } = useQuery({
    queryKey: ['votes', selectedElection],
    queryFn: () => {
      if (!selectedElection) return [];
      return base44.entities.Vote.filter({ election_id: selectedElection });
    },
    enabled: !!selectedElection
  });

  // Realtime subscription — update votes saat ada suara masuk
  useEffect(() => {
    if (!selectedElection) return;
    const unsubscribe = base44.entities.Vote.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ['votes', selectedElection] });
    });
    return () => unsubscribe();
  }, [selectedElection, queryClient]);

  // Hitung suara per kandidat
  const voteCount = {};
  votes.forEach(vote => {
    voteCount[vote.candidate_id] = (voteCount[vote.candidate_id] || 0) + 1;
  });

  const totalVotes = votes.length;

  // Tambahkan data suara ke kandidat dan urutkan
  const candidatesWithVotes = candidates.map(candidate => ({
    ...candidate,
    votes: voteCount[candidate.id] || 0,
    percentage: totalVotes > 0 ? ((voteCount[candidate.id] || 0) / totalVotes * 100).toFixed(1) : 0
  })).sort((a, b) => b.votes - a.votes);

  const winner = candidatesWithVotes[0];

  return (
    <div className="w-full max-w-[1600px] mx-auto p-6">
      <PageHeader
        title="Hasil Suara"
        description={
          <span className="flex items-center gap-2">
            Lihat perolehan suara setiap kandidat
            {selectedElection && (
              <span className="flex items-center gap-1 text-xs text-green-600 font-medium bg-green-50 border border-green-200 rounded-full px-2 py-0.5">
                <Radio className="w-3 h-3 animate-pulse" /> Live
              </span>
            )}
          </span>
        }
        actions={
          <>
            <Button onClick={() => setShowQRDialog(true)} variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-50">
              <QrCode className="w-4 h-4 mr-2" />
              QR Hasil Suara Publik
            </Button>
            <Select value={selectedElection} onValueChange={setSelectedElection}>
              <SelectTrigger className="w-64">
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
          </>
        }
      />

      {!selectedElection && (
        <Card className="text-center py-12">
          <p className="text-gray-500">Pilih pemilihan untuk melihat hasil suara</p>
        </Card>
      )}

      {selectedElection && (
        <>
          <Card className="mb-6 bg-gradient-to-r from-blue-50 to-purple-50">
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Pemilih {schoolWord}</p>
                  <p className="text-3xl font-bold text-blue-600">{totalVotes}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Jumlah Kandidat</p>
                  <p className="text-3xl font-bold text-purple-600">{candidates.length}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Status</p>
                  <p className="text-3xl font-bold text-green-600">
                    {elections.find(e => e.id === selectedElection)?.status}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {candidatesWithVotes.length > 0 && winner && winner.votes > 0 && (
            <Card className="mb-6 bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-300">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center gap-2 mb-4">
                  <Trophy className="w-8 h-8 text-yellow-600" />
                  <h2 className="text-2xl font-bold text-gray-800">Kandidat Terdepan</h2>
                </div>
                <div className="flex flex-col md:flex-row items-center gap-6">
                  <div className="relative">
                    {winner.foto_url ? (
                      <img
                        src={winner.foto_url}
                        alt={winner.nama}
                        className="w-32 h-32 rounded-full object-cover border-4 border-yellow-400 shadow-xl"
                      />
                    ) : (
                      <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center border-4 border-yellow-400 shadow-xl">
                        <User className="w-16 h-16 text-gray-400" />
                      </div>
                    )}
                    <div className="absolute -top-2 -right-2 bg-yellow-500 text-white rounded-full w-12 h-12 flex items-center justify-center font-bold text-lg shadow-lg">
                      {winner.nomor_urut}
                    </div>
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">{winner.nama}</h3>
                    <div className="flex items-center justify-center md:justify-start gap-4 mb-2">
                      <span className="text-4xl font-bold text-yellow-600">{winner.votes}</span>
                      <span className="text-gray-600">suara</span>
                      <span className="text-2xl font-bold text-yellow-600">({winner.percentage}%)</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex flex-wrap justify-center gap-3 overflow-x-hidden -mx-2 sm:-mx-4 lg:-mx-6 px-2 sm:px-4 lg:px-6">
            {candidatesWithVotes.map((candidate, index) => (
              <Card key={candidate.id} className="min-w-0 w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(20%-0.6rem)] hover:shadow-lg transition-shadow overflow-hidden">
                <div className="relative bg-gradient-to-br from-blue-50 to-purple-50 p-3 sm:p-4">
                  <div className="absolute top-3 left-3 bg-blue-600 text-white rounded-full w-9 h-9 flex items-center justify-center font-bold text-sm shadow-lg">
                    {candidate.nomor_urut}
                  </div>
                  {index === 0 && candidate.votes > 0 && (
                    <div className="absolute top-3 right-3">
                      <Trophy className="w-6 h-6 text-yellow-500" />
                    </div>
                  )}
                  <div className="flex justify-center pt-6">
                    {candidate.foto_url ? (
                      <img
                        src={candidate.foto_url}
                        alt={candidate.nama}
                        className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center border-4 border-white shadow-lg">
                        <User className="w-10 h-10 text-gray-400" />
                      </div>
                    )}
                  </div>
                </div>
                <CardContent className="pt-3 p-3">
                  <h3 className="text-base font-bold text-center mb-3 truncate">{candidate.nama}</h3>
                  
                  <div className="bg-gray-50 rounded-lg p-3 mb-2">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1 min-w-0">
                        <TrendingUp className="w-4 h-4 text-blue-600 flex-shrink-0" />
                        <span className="font-semibold text-gray-700 text-xs truncate">Suara</span>
                      </div>
                      <span className="text-xl font-bold text-blue-600">{candidate.votes}</span>
                    </div>
                    <Progress value={parseFloat(candidate.percentage)} className="h-2 mb-2" />
                    <p className="text-center text-sm font-bold text-gray-700">{candidate.percentage}%</p>
                  </div>

                  {index === 0 && candidate.votes > 0 && (
                    <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-1.5 text-center">
                      <span className="text-xs font-semibold text-yellow-800">🏆 Peringkat 1</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {candidatesWithVotes.length === 0 && (
            <Card className="text-center py-12">
              <p className="text-gray-500">Belum ada kandidat untuk pemilihan ini</p>
            </Card>
          )}

          {totalVotes === 0 && candidatesWithVotes.length > 0 && (
            <Card className="text-center py-12 mt-6">
              <p className="text-gray-500">Belum ada yang voting</p>
            </Card>
          )}
        </>
      )}
      {/* QR Code Dialog */}
      <Dialog open={showQRDialog} onOpenChange={setShowQRDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>QR Code Halaman Hasil Suara Publik</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex justify-center p-6 bg-white border rounded-lg" ref={qrCodeRef}>
              <QRCodeReact value={publicResultsUrl} size={256} level="H" />
            </div>
            <div className="space-y-2">
              <Button onClick={handleDownloadQR} variant="outline" className="w-full">
                <Download className="w-4 h-4 mr-2" />
                Unduh QR Code
              </Button>
              <Button onClick={handleCopyLink} variant="outline" className="w-full">
                <Link2 className="w-4 h-4 mr-2" />
                Salin Link
              </Button>
              <Button onClick={() => window.open(publicResultsUrl, '_blank')} className="w-full bg-blue-600 hover:bg-blue-700">
                <ExternalLink className="w-4 h-4 mr-2" />
                Buka Halaman Publik
              </Button>
            </div>
            <div className="bg-gray-50 border rounded-lg p-3">
              <p className="text-xs text-gray-600 break-all">{publicResultsUrl}</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}