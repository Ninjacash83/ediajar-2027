import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Printer, Trash2, Eye, Search, History } from 'lucide-react';
import { toast } from 'sonner';

function groupLabel(key) {
  const map = {
    ket_aktif: 'Keterangan Siswa', ket_lulus: 'Keterangan Siswa', skl: 'Keterangan Siswa',
    ket_pindah: 'Keterangan Siswa', kelakuan_baik: 'Keterangan Siswa', sktm: 'Keterangan Siswa',
    domisili: 'Keterangan Siswa', rekomendasi: 'Keterangan Siswa', beasiswa: 'Keterangan Siswa',
    dispensasi: 'Kesiswaan', panggilan_ortu: 'Kesiswaan', peringatan: 'Kesiswaan', izin_ortu: 'Kesiswaan',
    mutasi_masuk: 'Mutasi', mutasi_keluar: 'Mutasi',
    edaran: 'Umum', undangan_rapat: 'Umum', pemberitahuan: 'Umum', pemberitahuan_libur: 'Umum',
    balasan_kunjungan: 'Umum', balasan_pkl: 'Umum', izin_kegiatan: 'Umum', peminjaman: 'Umum',
    undangan_wali_murid: 'Orang Tua & Wali',
    surat_tugas: 'Administrasi Guru', sppd: 'Administrasi Guru', tugas_panitia: 'Administrasi Guru',
    ket_mengajar: 'Administrasi Guru', ket_pernah_bertugas: 'Administrasi Guru',
  };
  return map[key] || 'Lainnya';
}

const GROUP_COLORS = {
  'Keterangan Siswa': 'bg-blue-100 text-blue-700',
  'Kesiswaan': 'bg-amber-100 text-amber-700',
  'Mutasi': 'bg-purple-100 text-purple-700',
  'Umum': 'bg-emerald-100 text-emerald-700',
  'Orang Tua & Wali': 'bg-pink-100 text-pink-700',
  'Administrasi Guru': 'bg-slate-100 text-slate-700',
};

export default function LetterHistoryPanel() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [previewRecord, setPreviewRecord] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: history = [], isLoading } = useQuery({
    queryKey: ['letterHistory'],
    queryFn: () => base44.entities.LetterHistory.list('-created_date'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.LetterHistory.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['letterHistory'] });
      toast.success('Riwayat surat dihapus');
      setDeleteTarget(null);
    },
  });

  const filtered = history.filter(r => {
    const q = search.toLowerCase();
    return (
      (r.nomor_surat || '').toLowerCase().includes(q) ||
      (r.template_label || '').toLowerCase().includes(q) ||
      (r.nama_penerima || '').toLowerCase().includes(q) ||
      (r.perihal || '').toLowerCase().includes(q)
    );
  });

  const handleReprint = (record) => {
    if (!record.html_content) {
      toast.error('Konten HTML tidak tersimpan, tidak bisa cetak ulang');
      return;
    }
    const win = window.open('', '_blank');
    win.document.write(record.html_content);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); }, 500);
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            className="pl-9"
            placeholder="Cari nomor surat, nama, perihal..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <Badge variant="outline" className="text-gray-500">
          {filtered.length} surat
        </Badge>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="font-semibold">No</TableHead>
                  <TableHead className="font-semibold">Tanggal</TableHead>
                  <TableHead className="font-semibold">No. Surat</TableHead>
                  <TableHead className="font-semibold">Template</TableHead>
                  <TableHead className="font-semibold">Penerima / Tujuan</TableHead>
                  <TableHead className="font-semibold">Perihal</TableHead>
                  <TableHead className="font-semibold text-center">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12">Loading...</TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-gray-400">
                      <div className="flex flex-col items-center gap-2">
                        <History className="w-10 h-10 text-gray-300" />
                        <p>Belum ada riwayat surat template</p>
                        <p className="text-xs">Surat akan tersimpan otomatis saat Anda mencetak dari menu Template Surat</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((r, idx) => {
                    const grp = groupLabel(r.template_key);
                    return (
                      <TableRow key={r.id} className="hover:bg-gray-50">
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell className="text-sm">
                          {r.tanggal_surat ? format(new Date(r.tanggal_surat), 'dd MMM yyyy', { locale: id }) : '-'}
                        </TableCell>
                        <TableCell className="font-medium text-sm">{r.nomor_surat || '-'}</TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <span className="text-sm font-medium">{r.template_label}</span>
                            <Badge className={`text-xs w-fit ${GROUP_COLORS[grp] || 'bg-gray-100 text-gray-600'}`}>
                              {grp}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">
                          {r.nama_penerima || '-'}
                          {r.kelas && <span className="text-gray-400 ml-1">· {r.kelas}</span>}
                        </TableCell>
                        <TableCell className="text-sm max-w-xs truncate">{r.perihal || '-'}</TableCell>
                        <TableCell>
                          <div className="flex justify-center gap-1">
                            {r.html_content && (
                              <Button variant="ghost" size="icon" className="h-8 w-8" title="Preview" onClick={() => setPreviewRecord(r)}>
                                <Eye className="h-4 w-4 text-blue-600" />
                              </Button>
                            )}
                            <Button variant="ghost" size="icon" className="h-8 w-8" title="Cetak Ulang" onClick={() => handleReprint(r)}>
                              <Printer className="h-4 w-4 text-emerald-600" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8" title="Hapus" onClick={() => setDeleteTarget(r)}>
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Preview Modal */}
      <Dialog open={!!previewRecord} onOpenChange={() => setPreviewRecord(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-blue-600" />
              Preview — {previewRecord?.template_label}
            </DialogTitle>
          </DialogHeader>
          {previewRecord?.html_content && (
            <div
              className="border rounded-lg overflow-auto bg-white p-4 text-sm"
              style={{ minHeight: 400 }}
              dangerouslySetInnerHTML={{ __html: previewRecord.html_content }}
            />
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setPreviewRecord(null)}>Tutup</Button>
            <Button className="bg-blue-700 hover:bg-blue-800" onClick={() => handleReprint(previewRecord)}>
              <Printer className="w-4 h-4 mr-2" />Cetak Ulang
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Riwayat Surat?</AlertDialogTitle>
            <AlertDialogDescription>
              Riwayat surat "{deleteTarget?.nomor_surat || deleteTarget?.template_label}" akan dihapus permanen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={() => deleteMutation.mutate(deleteTarget?.id)}>
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}