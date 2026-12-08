import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { Eye, Trash2 } from 'lucide-react';
import { IQ_CATEGORY_COLORS } from '@/lib/iqData';
import { toast } from 'sonner';

export default function ResultList({ onViewResult }) {
  const queryClient = useQueryClient();
  const [filterTest, setFilterTest] = useState('all');
  const [filterClass, setFilterClass] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.IQResult.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['iqResults']);
      toast.success('Hasil tes berhasil dihapus');
      setDeleteTarget(null);
    },
    onError: () => toast.error('Gagal menghapus hasil tes'),
  });

  const { data: tests = [] } = useQuery({
    queryKey: ['iqTests'],
    queryFn: () => base44.entities.IQTest.list('-created_date'),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: results = [], isLoading } = useQuery({
    queryKey: ['iqResults', filterTest, filterClass],
    queryFn: async () => {
      let data = await base44.entities.IQResult.list('-created_date');
      if (filterTest !== 'all') data = data.filter(r => r.test_id === filterTest);
      if (filterClass !== 'all') data = data.filter(r => r.kelas_id === filterClass);
      return data;
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <Select value={filterTest} onValueChange={setFilterTest}>
          <SelectTrigger className="w-full max-w-xs"><SelectValue placeholder="Semua Tes" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Tes</SelectItem>
            {tests.map(t => <SelectItem key={t.id} value={t.id}>{t.judul_tes}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterClass} onValueChange={setFilterClass}>
          <SelectTrigger className="w-full max-w-xs"><SelectValue placeholder="Semua Kelas" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kelas</SelectItem>
            {classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
          </SelectContent>
        </Select>
        <span className="text-sm text-gray-500 ml-auto">{results.length} hasil</span>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-cyan-200 border-t-cyan-600 rounded-full animate-spin" /></div>
      ) : results.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-gray-500">Belum ada hasil tes.</CardContent></Card>
      ) : (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left p-3 font-semibold text-gray-600">Siswa</th>
                  <th className="text-left p-3 font-semibold text-gray-600">Kelas</th>
                  <th className="text-left p-3 font-semibold text-gray-600">Tanggal</th>
                  <th className="text-center p-3 font-semibold text-gray-600">Skor</th>
                  <th className="text-center p-3 font-semibold text-gray-600">IQ</th>
                  <th className="text-left p-3 font-semibold text-gray-600">Kategori</th>
                  <th className="text-center p-3 font-semibold text-gray-600">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {results.map(r => (
                  <tr key={r.id} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-medium text-gray-800">{r.siswa_nama}</td>
                    <td className="p-3 text-gray-500">{r.kelas_nama || '-'}</td>
                    <td className="p-3 text-gray-500">{r.tanggal_tes}</td>
                    <td className="p-3 text-center text-gray-700">{r.skor_total}/{r.skor_maksimal}</td>
                    <td className="p-3 text-center font-bold text-gray-800">{r.estimasi_iq}</td>
                    <td className="p-3">
                      <Badge className={IQ_CATEGORY_COLORS[r.kategori_iq] || 'bg-gray-100 text-gray-600'}>{r.kategori_iq}</Badge>
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Button size="sm" variant="ghost" onClick={() => onViewResult(r.id)}><Eye className="w-4 h-4" /></Button>
                        <Button size="sm" variant="ghost" className="text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => setDeleteTarget(r)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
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