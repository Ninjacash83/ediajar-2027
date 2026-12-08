import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PageHeader from '@/components/ui/PageHeader';
import { Trophy, Plus, Play, Eye, Trash2, Users, AlertTriangle, Monitor, Wifi } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import TournamentForm from '@/components/tournament/TournamentForm';
import TournamentBracket from '@/components/tournament/TournamentBracket';
import TournamentMatchPlay from '@/components/tournament/TournamentMatchPlay';
import usePageLock from '@/components/utils/usePageLock';

export default function TournamentManager() {
  const { canCreate, canEdit, canDelete } = usePageLock('tournament_manager');
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [selectedTournament, setSelectedTournament] = useState(null);
  const [activeMatch, setActiveMatch] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showModeSelect, setShowModeSelect] = useState(false);

  const { data: tournaments = [] } = useQuery({
    queryKey: ['tournaments'],
    queryFn: () => base44.entities.Tournament.list('-created_date'),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Tournament.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tournaments'] }),
  });

  const statusColors = {
    draft: 'bg-gray-100 text-gray-700',
    active: 'bg-green-100 text-green-700',
    completed: 'bg-blue-100 text-blue-700',
  };

  const statusLabels = {
    draft: 'Draft',
    active: 'Berlangsung',
    completed: 'Selesai',
  };

  if (activeMatch) {
    return (
      <TournamentMatchPlay
        match={activeMatch}
        tournament={selectedTournament}
        students={students}
        onFinish={() => {
          setActiveMatch(null);
          queryClient.invalidateQueries({ queryKey: ['tournamentMatches'] });
        }}
        onBack={() => setActiveMatch(null)}
      />
    );
  }

  if (selectedTournament) {
    return (
      <TournamentBracket
        tournament={selectedTournament}
        students={students}
        onBack={() => {
          setSelectedTournament(null);
          queryClient.invalidateQueries({ queryKey: ['tournaments'] });
        }}
        onPlayMatch={(match) => setActiveMatch(match)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              Hapus Turnamen
            </AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus turnamen <strong>"{deleteTarget?.nama}"</strong>?
              Semua data pertandingan akan ikut terhapus dan tidak dapat dikembalikan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => { deleteMutation.mutate(deleteTarget.id); setDeleteTarget(null); }}
            >
              Ya, Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <PageHeader
        title="Turnamen Edukatif"
        description="Kelola turnamen game edukatif dengan sistem bracket otomatis"
        actions={
          <div className="flex gap-2">
            {canCreate && (
              <Button onClick={() => navigate('/TournamentLiveHost')} className="bg-green-600 hover:bg-green-700">
                <Wifi className="w-4 h-4 mr-2" />
                Live Host (Kahoot-style)
              </Button>
            )}
            {canCreate && (
              <Button onClick={() => setShowForm(true)} className="bg-indigo-600 hover:bg-indigo-700">
                <Monitor className="w-4 h-4 mr-2" />
                Satu Perangkat
              </Button>
            )}
          </div>
        }
      />

      {showForm && (
        <TournamentForm
          students={students}
          classes={classes}
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowForm(false);
            queryClient.invalidateQueries({ queryKey: ['tournaments'] });
          }}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tournaments.length === 0 && (
          <div className="col-span-3 text-center py-20 text-gray-400">
            <Trophy className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">Belum ada turnamen</p>
            <p className="text-sm mt-1">Klik "Buat Turnamen" untuk memulai</p>
          </div>
        )}
        {tournaments.map((t) => {
          const participants = t.participants ? JSON.parse(t.participants) : [];
          return (
            <Card key={t.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base">{t.nama}</CardTitle>
                  <Badge className={statusColors[t.status]}>{statusLabels[t.status]}</Badge>
                </div>
                <p className="text-sm text-gray-500">{t.jenis_game}</p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {participants.length} peserta
                  </span>
                  {t.status !== 'draft' && (
                    <span className="flex items-center gap-1">
                      <Trophy className="w-4 h-4" />
                      Babak {t.current_round}/{t.total_rounds}
                    </span>
                  )}
                </div>
                {t.champion_id && (
                  <div className="text-sm font-semibold text-yellow-700 bg-yellow-50 rounded px-2 py-1">
                    🏆 Juara: {students.find(s => s.id === t.champion_id)?.nama || '-'}
                  </div>
                )}
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => setSelectedTournament(t)}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    {t.status === 'draft' ? 'Setup' : 'Lihat Bracket'}
                  </Button>
                  {canDelete && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-500 hover:text-red-700"
                      onClick={() => setDeleteTarget(t)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}