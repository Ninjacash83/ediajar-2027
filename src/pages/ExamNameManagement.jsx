import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, FileText } from 'lucide-react';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';

const EMPTY_FORM = { nama_ujian: '', tahun_ajaran: '', keterangan: '' };

export default function ExamNameManagement() {
  const queryClient = useQueryClient();
  const { canCreate, canEdit, canDelete } = usePageLock('exam_name_management');
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [deleteItem, setDeleteItem] = useState(null);

  const { data: examNames = [], isLoading } = useQuery({
    queryKey: ['examNames'],
    queryFn: () => base44.entities.ExamName.list(),
  });

  const handleOpen = (item = null) => {
    if (item) {
      setEditingId(item.id);
      setFormData({ nama_ujian: item.nama_ujian || '', tahun_ajaran: item.tahun_ajaran || '', keterangan: item.keterangan || '' });
    } else {
      setEditingId(null);
      setFormData(EMPTY_FORM);
    }
    setIsOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await base44.entities.ExamName.update(editingId, formData);
      toast.success('Nama ujian berhasil diperbarui');
    } else {
      await base44.entities.ExamName.create(formData);
      toast.success('Nama ujian berhasil ditambahkan');
    }
    queryClient.invalidateQueries({ queryKey: ['examNames'] });
    setIsOpen(false);
  };

  const handleDelete = async () => {
    await base44.entities.ExamName.delete(deleteItem.id);
    toast.success('Nama ujian berhasil dihapus');
    queryClient.invalidateQueries({ queryKey: ['examNames'] });
    setDeleteItem(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <PageHeader
          title="📝 Manajemen Nama Ujian"
          description="Kelola daftar nama ujian yang dapat digunakan pada jadwal ujian"
          actions={
            canCreate && (
              <Button onClick={() => handleOpen()} className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800">
                <Plus className="w-4 h-4 mr-2" /> Tambah Nama Ujian
              </Button>
            )
          }
        />

        {isLoading ? (
          <div className="bg-white rounded-2xl border-2 shadow p-12 text-center text-gray-400">Memuat data...</div>
        ) : examNames.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 shadow p-12 text-center text-gray-400">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">Belum ada nama ujian</p>
            <p className="text-xs mt-1">Klik tombol "Tambah Nama Ujian" untuk memulai</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border-2 shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm min-w-[600px]">
              <thead>
                <tr className="bg-purple-700 text-white">
                  <th className="border border-purple-500 px-4 py-3 text-center w-12">No</th>
                  <th className="border border-purple-500 px-4 py-3 text-left">Nama Ujian</th>
                  <th className="border border-purple-500 px-4 py-3 text-center w-36">Tahun Ajaran</th>
                  <th className="border border-purple-500 px-4 py-3 text-left">Keterangan</th>
                  <th className="border border-purple-500 px-4 py-3 text-center w-24">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {examNames.map((item, idx) => (
                  <tr key={item.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-purple-50'}>
                    <td className="border border-gray-200 px-4 py-3 text-center font-bold text-gray-600">{idx + 1}</td>
                    <td className="border border-gray-200 px-4 py-3 font-semibold text-gray-800">{item.nama_ujian}</td>
                    <td className="border border-gray-200 px-4 py-3 text-center text-gray-600">{item.tahun_ajaran || '-'}</td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-500 text-xs">{item.keterangan || '-'}</td>
                    <td className="border border-gray-200 px-2 py-3 text-center">
                      <div className="flex gap-1 justify-center">
                        {canEdit && <Button variant="ghost" size="icon" onClick={() => handleOpen(item)} className="h-7 w-7 text-purple-600 hover:bg-purple-100"><Pencil className="h-3 w-3" /></Button>}
                        {canDelete && <Button variant="ghost" size="icon" onClick={() => setDeleteItem(item)} className="h-7 w-7 text-red-500 hover:bg-red-100"><Trash2 className="h-3 w-3" /></Button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        )}
      </div>

      <Dialog open={isOpen} onOpenChange={v => { if (!v) setIsOpen(false); }}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-purple-700">
              {editingId ? '✏️ Edit Nama Ujian' : '➕ Tambah Nama Ujian'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Nama Ujian *</Label>
              <Input
                value={formData.nama_ujian}
                onChange={e => setFormData(p => ({ ...p, nama_ujian: e.target.value }))}
                placeholder="Contoh: Ujian Tengah Semester Ganjil"
                required
              />
            </div>
            <div>
              <Label>Tahun Ajaran</Label>
              <Input
                value={formData.tahun_ajaran}
                onChange={e => setFormData(p => ({ ...p, tahun_ajaran: e.target.value }))}
                placeholder="Contoh: 2024/2025"
              />
            </div>
            <div>
              <Label>Keterangan</Label>
              <Input
                value={formData.keterangan}
                onChange={e => setFormData(p => ({ ...p, keterangan: e.target.value }))}
                placeholder="Keterangan tambahan (opsional)"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Batal</Button>
              <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
                {editingId ? '💾 Simpan' : '➕ Tambah'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteItem} onOpenChange={v => { if (!v) setDeleteItem(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>🗑️ Hapus Nama Ujian?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda yakin ingin menghapus <strong>"{deleteItem?.nama_ujian}"</strong>? Jadwal ujian yang menggunakan nama ini perlu diperbarui secara manual.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}