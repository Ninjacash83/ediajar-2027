import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolType from '@/hooks/useSchoolType';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, Download } from 'lucide-react';
import { toast } from 'sonner';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import { format } from 'date-fns';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const initialFormState = {
  nama_pelanggaran: '',
  kategori: 'Kedisiplinan',
  tingkat: 'Ringan',
  poin: '',
  sanksi: '',
  keterangan: ''
};

export default function TataTertib() {
  const { canCreate, canEdit, canDelete } = usePageLock('tata_tertib');
  const { schoolWord } = useSchoolType();
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedRule, setSelectedRule] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [filterKategori, setFilterKategori] = useState('');
  const [filterTingkat, setFilterTingkat] = useState('');
  
  const queryClient = useQueryClient();

  const { data: rules = [], isLoading } = useQuery({
    queryKey: ['tataTertib'],
    queryFn: () => base44.entities.TataTertib.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    }
  });

  const handleCreateOrUpdate = async (data, isEdit, id) => {
    if (isEdit) {
      await updateWithProgress(id, data, (id, data) => base44.entities.TataTertib.update(id, data), {
        title: 'Memperbarui Tata Tertib',
        successMessage: 'Tata tertib berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['tataTertib'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.TataTertib.create(data), {
        title: 'Menambah Tata Tertib',
        successMessage: 'Tata tertib berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['tataTertib'] }); handleClose(); }
      });
    }
  };

  const handleDeleteRule = async (id) => {
    setDeleteDialogOpen(false);
    await deleteWithProgress(id, (id) => base44.entities.TataTertib.delete(id), {
      title: 'Menghapus Tata Tertib',
      successMessage: 'Tata tertib berhasil dihapus',
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tataTertib'] })
    });
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
  };

  const handleEdit = (rule) => {
    setFormData({
      ...rule,
      poin: rule.poin?.toString() || ''
    });
    setEditingId(rule.id);
    setIsOpen(true);
  };

  const handleDelete = (rule) => {
    setSelectedRule(rule);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...formData,
      poin: parseFloat(formData.poin) || 0
    };
    handleCreateOrUpdate(data, !!editingId, editingId);
  };

  const filteredRules = rules.filter(r => {
    if (filterKategori && r.kategori !== filterKategori) return false;
    if (filterTingkat && r.tingkat !== filterTingkat) return false;
    return true;
  }).sort((a, b) => b.poin - a.poin);

  const exportToPDF = () => {
    const headers = ['No', 'Nama Pelanggaran', 'Kategori', 'Tingkat', 'Poin', 'Sanksi'];
    const rows = filteredRules.map((rule, idx) => [
      idx + 1,
      rule.nama_pelanggaran,
      rule.kategori,
      rule.tingkat,
      rule.poin,
      rule.sanksi || '-'
    ]);
    
    exportTableToPDF('Tata Tertib Sekolah', headers, rows, '', '', schoolProfile);
  };

  const tingkatColors = {
    'Ringan': 'bg-blue-100 text-blue-700',
    'Sedang': 'bg-yellow-100 text-yellow-700',
    'Berat': 'bg-red-100 text-red-700'
  };

  const kategoriColors = {
    'Kedisiplinan': 'bg-purple-100 text-purple-700',
    'Ketertiban': 'bg-blue-100 text-blue-700',
    'Kebersihan': 'bg-green-100 text-green-700',
    'Kesopanan': 'bg-pink-100 text-pink-700',
    'Keamanan': 'bg-red-100 text-red-700',
    'Akademik': 'bg-indigo-100 text-indigo-700'
  };

  return (
    <div>
      <PageHeader 
        title={`Tata Tertib ${schoolWord}`}
        description={`Kelola daftar pelanggaran dan poin tata tertib ${schoolWord.toLowerCase()}`}
        actions={
          <>
            <Button variant="outline" onClick={exportToPDF}>
              <Download className="w-4 h-4 mr-2" />
              Export PDF
            </Button>
            {canCreate && (
              <Button onClick={() => setIsOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Tata Tertib
              </Button>
            )}
          </>
        }
      />

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4">
            <Select value={filterKategori} onValueChange={setFilterKategori}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Kategori</SelectItem>
                <SelectItem value="Kedisiplinan">Kedisiplinan</SelectItem>
                <SelectItem value="Ketertiban">Ketertiban</SelectItem>
                <SelectItem value="Kebersihan">Kebersihan</SelectItem>
                <SelectItem value="Kesopanan">Kesopanan</SelectItem>
                <SelectItem value="Keamanan">Keamanan</SelectItem>
                <SelectItem value="Akademik">Akademik</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterTingkat} onValueChange={setFilterTingkat}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter Tingkat" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Tingkat</SelectItem>
                <SelectItem value="Ringan">Ringan</SelectItem>
                <SelectItem value="Sedang">Sedang</SelectItem>
                <SelectItem value="Berat">Berat</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="font-semibold w-12">No</TableHead>
                  <TableHead className="font-semibold">Nama Pelanggaran</TableHead>
                  <TableHead className="font-semibold">Kategori</TableHead>
                  <TableHead className="font-semibold">Tingkat</TableHead>
                  <TableHead className="font-semibold text-center">Poin</TableHead>
                  <TableHead className="font-semibold">Sanksi</TableHead>
                  <TableHead className="font-semibold text-center">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRules.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-gray-500">
                      Belum ada data tata tertib
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRules.map((rule, idx) => (
                    <TableRow key={rule.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium text-gray-500">{idx + 1}</TableCell>
                      <TableCell className="font-medium">{rule.nama_pelanggaran}</TableCell>
                      <TableCell>
                        <Badge className={kategoriColors[rule.kategori]}>
                          {rule.kategori}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={tingkatColors[rule.tingkat]}>
                          {rule.tingkat}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className="font-bold">
                          {rule.poin} poin
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">{rule.sanksi || '-'}</TableCell>
                      <TableCell>
                        {(canEdit || canDelete) && (
                          <div className="flex justify-center gap-1">
                            {canEdit && (
                              <Button variant="ghost" size="icon" onClick={() => handleEdit(rule)} className="h-8 w-8">
                                <Pencil className="h-4 w-4 text-blue-600" />
                              </Button>
                            )}
                            {canDelete && (
                              <Button variant="ghost" size="icon" onClick={() => handleDelete(rule)} className="h-8 w-8">
                                <Trash2 className="h-4 w-4 text-red-600" />
                              </Button>
                            )}
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Tata Tertib' : 'Tambah Tata Tertib'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Nama Pelanggaran *</Label>
              <Input
                value={formData.nama_pelanggaran}
                onChange={(e) => setFormData({...formData, nama_pelanggaran: e.target.value})}
                placeholder="Contoh: Terlambat masuk sekolah"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Kategori *</Label>
                <Select value={formData.kategori} onValueChange={(v) => setFormData({...formData, kategori: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Kedisiplinan">Kedisiplinan</SelectItem>
                    <SelectItem value="Ketertiban">Ketertiban</SelectItem>
                    <SelectItem value="Kebersihan">Kebersihan</SelectItem>
                    <SelectItem value="Kesopanan">Kesopanan</SelectItem>
                    <SelectItem value="Keamanan">Keamanan</SelectItem>
                    <SelectItem value="Akademik">Akademik</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tingkat *</Label>
                <Select value={formData.tingkat} onValueChange={(v) => setFormData({...formData, tingkat: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ringan">Ringan</SelectItem>
                    <SelectItem value="Sedang">Sedang</SelectItem>
                    <SelectItem value="Berat">Berat</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Poin *</Label>
              <Input
                type="number"
                min="0"
                value={formData.poin}
                onChange={(e) => setFormData({...formData, poin: e.target.value})}
                placeholder="Contoh: 5"
                required
              />
            </div>
            <div>
              <Label>Sanksi</Label>
              <Textarea
                value={formData.sanksi}
                onChange={(e) => setFormData({...formData, sanksi: e.target.value})}
                placeholder="Contoh: Teguran lisan dari wali kelas"
                rows={2}
              />
            </div>
            <div>
              <Label>Keterangan</Label>
              <Textarea
                value={formData.keterangan}
                onChange={(e) => setFormData({...formData, keterangan: e.target.value})}
                rows={2}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>Batal</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isProcessing}>
                {editingId ? 'Simpan Perubahan' : 'Tambah'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Tata Tertib?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda yakin ingin menghapus "{selectedRule?.nama_pelanggaran}"? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDeleteRule(selectedRule?.id)}
              className="bg-red-600 hover:bg-red-700"
              disabled={isProcessing}
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <LoadingOverlay {...loadingState} />
    </div>
  );
}