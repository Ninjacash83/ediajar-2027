import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const COLOR_PALETTE = ['#10b981', '#3b82f6', '#a855f7', '#f97316', '#ec4899', '#6b7280', '#14b8a6', '#6366f1', '#eab308', '#ef4444'];

export default function PaymentCategoryManager({ open, onClose }) {
  const queryClient = useQueryClient();
  const [newNama, setNewNama] = useState('');
  const [saving, setSaving] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ['paymentCategories'],
    queryFn: () => base44.entities.PaymentCategory.list('urutan')
  });

  const handleAdd = async () => {
    const nama = newNama.trim();
    if (!nama) { toast.error('Nama jenis pembayaran wajib diisi'); return; }
    if (categories.some(c => c.nama.toLowerCase() === nama.toLowerCase())) {
      toast.error('Jenis pembayaran sudah ada');
      return;
    }
    setSaving(true);
    try {
      await base44.entities.PaymentCategory.create({
        nama,
        warna: COLOR_PALETTE[categories.length % COLOR_PALETTE.length],
        urutan: categories.length
      });
      await queryClient.invalidateQueries({ queryKey: ['paymentCategories'] });
      setNewNama('');
      toast.success('Jenis pembayaran ditambahkan');
    } catch {
      toast.error('Gagal menambah jenis pembayaran');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    try {
      await base44.entities.PaymentCategory.delete(cat.id);
      await queryClient.invalidateQueries({ queryKey: ['paymentCategories'] });
      toast.success('Jenis pembayaran dihapus');
    } catch {
      toast.error('Gagal menghapus jenis pembayaran');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Kelola Jenis Pembayaran</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Nama jenis pembayaran"
              value={newNama}
              onChange={e => setNewNama(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAdd(); } }}
            />
            <Button onClick={handleAdd} disabled={saving} className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {categories.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">Belum ada jenis pembayaran</p>
            ) : categories.map(cat => (
              <div key={cat.id} className="flex items-center justify-between border rounded-lg px-3 py-2">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.warna || '#6b7280' }} />
                  <span className="font-medium">{cat.nama}</span>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDelete(cat)}>
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-400">
            Jenis pembayaran baru akan otomatis muncul sebagai card di halaman pembayaran dan sebagai opsi filter di halaman pendapatan.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}