import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { Eye, Trash2 } from 'lucide-react';
import { getAspectInfo } from '@/lib/psychologyData';
import { toast } from 'sonner';
import moment from 'moment';

export default function ResultList({ onViewResult }) {
  const queryClient = useQueryClient();
  const [filterTestId, setFilterTestId] = useState('');
  const [filterClassId, setFilterClassId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.PsychologyResult.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['psychologyResults']);
      toast.success('Hasil tes berhasil dihapus');
      setDeleteTarget(null);
    },
    onError: () => toast.error('Gagal menghapus hasil tes'),
  });

  const { data: tests = [] } = useQuery({
    queryKey: ['psychologyTests'],
    queryFn: () => base44.entities.PsychologyTest.list(),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: results = [], isLoading } = useQuery({
    queryKey: ['psychologyResults'],
    queryFn: () => base44.entities.PsychologyResult.list('-tanggal_tes', 200),
  });

  const filtered = results.filter(r => {
    if (filterTestId && r.test_id !== filterTestId) return false;
    if (filterClassId && r.kelas_id !== filterClassId) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Select value={filterTestId} onValueChange={setFilterTestId}>
          <SelectTrigger className="w-[200px]"><SelectValue placeholder="Semua Tes" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Tes</SelectItem>
            {tests.map(t => <SelectItem key={t.id} value={t.id}>{t.judul_tes}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterClassId} onValueChange={setFilterClassId}>
          <SelectTrigger className="w-[200px]"><SelectValue placeholder="Semua Kelas" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kelas</SelectItem>
            {classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
          </SelectContent>
        </Select>
        <Badge variant="secondary" className="ml-auto self-center">{filtered.length} hasil</Badge>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-gray-500">Belum ada hasil tes</CardContent></Card>
      ) : (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left p-3 font-semibold text-gray-600">Nama Siswa</th>
                  <th className="text-left p-3 font-semibold text-gray-600">Kelas</th>
                  <th className="text-left p-3 font-semibold text-gray-600">Tanggal</th>
                  <th className="text-left p-3 font-semibold text-gray-600">Kecerdasan Dominan</th>
                  <th className="text-center p-3 font-semibold text-gray-600">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => {
                  const aspect = getAspectInfo(r.kecerdasan_dominan);
                  return (
                    <tr key={r.id} className="border-b hover:bg-gray-50">
                      <td className="p-3 font-medium text-gray-800">{r.siswa_nama}</td>
                      <td className="p-3 text-gray-600">{r.kelas_nama || '-'}</td>
                      <td className="p-3 text-gray-600">{r.tanggal_tes ? moment(r.tanggal_tes).format('DD MMM YYYY') : '-'}</td>
                      <td className="p-3">
                        {aspect ? (
                          <span className="inline-flex items-center gap-1">
                            <span>{aspect.icon}</span>
                            <span className="font-medium" style={{ color: aspect.color }}>{aspect.name}</span>
                          </span>
                        ) : '-'}
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Button size="sm" variant="outline" className="gap-1" onClick={() => onViewResult(r.id)}>
                            <Eye className="w-3.5 h-3.5" /> Lihat
                          </Button>
                          <Button size="sm" variant="destructive" className="gap-1" onClick={() => setDeleteTarget(r)}>
                            <Trash2 className="w-3.5 h-3.5" /> Hapus
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Hasil Tes?</AlertDialogTitle>
            <AlertDialogDescription>
              Yakin ingin menghapus hasil tes <span className="font-semibold">{deleteTarget?.siswa_nama}</span>?
              Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              disabled={deleteMutation.isPending}
              onClick={(e) => { e.preventDefault(); deleteMutation.mutate(deleteTarget.id); }}
            >
              {deleteMutation.isPending ? 'Menghapus...' : 'Ya, Hapus'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}