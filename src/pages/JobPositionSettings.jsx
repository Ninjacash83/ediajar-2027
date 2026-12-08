import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, Briefcase, ClipboardList } from 'lucide-react';
import { toast } from 'sonner';
import { Switch } from '@/components/ui/switch';

function MasterTable({ title, icon: Icon, entityName, color }) {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [formData, setFormData] = useState({ nama: '', urutan: 0, aktif: true });

  const { data: items = [], isLoading } = useQuery({
    queryKey: [entityName],
    queryFn: () => base44.entities[entityName].list('urutan', 100),
  });

  const handleOpen = (item = null) => {
    if (item) {
      setFormData({ nama: item.nama, urutan: item.urutan || 0, aktif: item.aktif !== false });
      setEditingItem(item);
    } else {
      setFormData({ nama: '', urutan: items.length + 1, aktif: true });
      setEditingItem(null);
    }
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setEditingItem(null);
    setFormData({ nama: '', urutan: 0, aktif: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nama.trim()) return;
    if (editingItem) {
      await base44.entities[entityName].update(editingItem.id, formData);
      toast.success('Data berhasil diperbarui');
    } else {
      await base44.entities[entityName].create(formData);
      toast.success('Data berhasil ditambahkan');
    }
    queryClient.invalidateQueries({ queryKey: [entityName] });
    handleClose();
  };

  const handleDelete = async () => {
    await base44.entities[entityName].delete(deleteItem.id);
    toast.success('Data berhasil dihapus');
    queryClient.invalidateQueries({ queryKey: [entityName] });
    setDeleteItem(null);
  };

  const toggleAktif = async (item) => {
    await base44.entities[entityName].update(item.id, { aktif: !item.aktif });
    queryClient.invalidateQueries({ queryKey: [entityName] });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
            <Icon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-gray-800">{title}</h2>
            <p className="text-xs text-gray-500">{items.length} data</p>
          </div>
        </div>
        <Button onClick={() => handleOpen()} size="sm" className={`${color} hover:opacity-90 text-white`}>
          <Plus className="w-4 h-4 mr-1" /> Tambah
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-gray-400">Memuat...</div>
      ) : (
        <div className="space-y-2">
          {items.sort((a, b) => (a.urutan || 0) - (b.urutan || 0)).map(item => (
            <div key={item.id} className="flex items-center justify-between py-2 px-3 rounded-lg border bg-gray-50 hover:bg-gray-100 transition-colors">
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-400 w-5 text-right">{item.urutan || '-'}</span>
                <span className="text-sm font-medium text-gray-700">{item.nama}</span>
                {item.aktif === false && <Badge variant="outline" className="text-red-500 border-red-300 text-xs">Nonaktif</Badge>}
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={item.aktif !== false} onCheckedChange={() => toggleAktif(item)} />
                <Button variant="ghost" size="icon" className="w-7 h-7" onClick={() => handleOpen(item)}>
                  <Pencil className="w-3.5 h-3.5 text-blue-500" />
                </Button>
                <Button variant="ghost" size="icon" className="w-7 h-7" onClick={() => setDeleteItem(item)}>
                  <Trash2 className="w-3.5 h-3.5 text-red-400" />
                </Button>
              </div>
            </div>
          ))}
          {items.length === 0 && <p className="text-center text-gray-400 py-6 text-sm">Belum ada data</p>}
        </div>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit' : 'Tambah'} {title}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Nama *</Label>
              <Input value={formData.nama} onChange={e => setFormData({ ...formData, nama: e.target.value })} required placeholder={`Masukkan nama ${title.toLowerCase()}...`} />
            </div>
            <div>
              <Label>Urutan Tampil</Label>
              <Input type="number" value={formData.urutan} onChange={e => setFormData({ ...formData, urutan: Number(e.target.value) })} />
            </div>
            <div className="flex items-center gap-3">
              <Switch checked={formData.aktif} onCheckedChange={v => setFormData({ ...formData, aktif: v })} />
              <Label>Status Aktif</Label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={handleClose}>Batal</Button>
              <Button type="submit" className={`${color} hover:opacity-90 text-white`}>Simpan</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteItem} onOpenChange={v => !v && setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus "{deleteItem?.nama}"?</AlertDialogTitle>
            <AlertDialogDescription>Data yang sudah tersimpan di guru tidak akan terhapus, hanya pilihan ini yang dihapus dari daftar.</AlertDialogDescription>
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

export default function JobPositionSettings() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Pengaturan Jabatan & Tugas Tambahan</h1>
        <p className="text-gray-500 text-sm mt-1">Kelola daftar jabatan dan tugas tambahan yang muncul pada form data guru</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <MasterTable title="Jabatan" icon={Briefcase} entityName="JobPosition" color="bg-blue-600" />
        <MasterTable title="Tugas Tambahan" icon={ClipboardList} entityName="AdditionalDuty" color="bg-emerald-600" />
      </div>
    </div>
  );
}