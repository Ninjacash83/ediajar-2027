import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';
import useJurusan from '@/hooks/useJurusan';
import { toast } from 'sonner';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import PaketFilter from '@/components/pkbm/PaketFilter';
import RegionFilter from '@/components/pkbm/RegionFilter';

const initialFormState = {
  nama_kelas: '',
  tingkat: '',
  fase: '',
  jurusan: '',
  wali_kelas_id: '',
  paket: '',
  region_id: ''
};

export default function Classes() {
  const { canCreate, canEdit, canDelete } = usePageLock('classes');
  const { jurusanEnabled } = useJurusan();
  const { isPKBM, enableWilayah, classWord, studentWord, waliKelas } = useSchoolTerminology();
  const [paketFilter, setPaketFilter] = useState('');
  const [regionFilter, setRegionFilter] = useState('all');
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  
  const queryClient = useQueryClient();

  const { data: classes = [], isLoading } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const filteredClasses = classes.filter(c => {
    if (isPKBM && paketFilter && c.tingkat !== paketFilter && c.paket !== paketFilter) return false;
    if (enableWilayah && regionFilter !== 'all' && c.region_id !== regionFilter) return false;
    return true;
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list()
  });

  const { data: regions = [] } = useQuery({
    queryKey: ['regions'],
    queryFn: () => base44.entities.Region.list()
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const handleCreateOrUpdate = async (data, isEdit, id) => {
    if (isEdit) {
      await updateWithProgress(id, data, (id, data) => base44.entities.Class.update(id, data), {
        title: `Memperbarui ${classWord}`,
        successMessage: `${classWord} berhasil diperbarui`,
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['classes'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.Class.create(data), {
        title: `Menambah ${classWord}`,
        successMessage: `${classWord} berhasil ditambahkan`,
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['classes'] }); handleClose(); }
      });
    }
  };

  const handleDeleteClass = async (id) => {
    setDeleteDialogOpen(false);
    try {
      await deleteWithProgress(id, (id) => base44.entities.Class.delete(id), {
        title: `Menghapus ${classWord}`,
        successMessage: `${classWord} berhasil dihapus`,
        errorMessage: `Gagal menghapus ${classWord.toLowerCase()}. ${classWord} ini mungkin masih memiliki ${studentWord.toLowerCase()}.`,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['classes'] })
      });
    } catch (error) {
      console.error('Error deleting class:', error);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
  };

  const handleEdit = (cls) => {
    setFormData(cls);
    setEditingId(cls.id);
    setIsOpen(true);
  };

  const handleDelete = (cls) => {
    setSelectedClass(cls);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleCreateOrUpdate(formData, !!editingId, editingId);
  };

  const getWaliKelas = (waliKelasId) => {
    const teacher = teachers.find(t => t.id === waliKelasId);
    return teacher?.nama || '-';
  };

  const getRegionName = (regionId) => {
    const region = regions.find(r => r.id === regionId);
    return region?.nama_wilayah || '';
  };

  const getStudentCount = (classId) => {
    return students.filter(s => s.kelas_id === classId && !s.tanggal_keluar && !s.alasan_keluar).length;
  };

  const columns = [
    { header: `Nama ${classWord}`, accessor: 'nama_kelas' },
    { header: 'Tingkat', render: (row) => (
      <Badge variant="outline" className="bg-emerald-50 text-emerald-700">
        {row.tingkat}
      </Badge>
    )},
    ...(isPKBM ? [{ header: 'Paket', render: (row) => (
      row.paket ? <Badge variant="outline" className="bg-blue-50 text-blue-700">{row.paket}</Badge> : <span className="text-gray-400">-</span>
    )}] : []),
    ...(jurusanEnabled ? [{ header: 'Jurusan', render: (row) => (
      row.jurusan ? <Badge variant="outline" className="bg-amber-50 text-amber-700">{row.jurusan}</Badge> : <span className="text-gray-400">-</span>
    )}] : []),
    { header: 'Fase', render: (row) => (
      <Badge variant="secondary">Fase {row.fase}</Badge>
    )},
    { header: waliKelas, render: (row) => getWaliKelas(row.wali_kelas_id) },
    ...(enableWilayah ? [{ header: 'Wilayah', render: (row) => (
      getRegionName(row.region_id) ? <Badge variant="outline" className="bg-purple-50 text-purple-700">{getRegionName(row.region_id)}</Badge> : <span className="text-gray-400">-</span>
    )}] : []),
    { header: `Jumlah ${studentWord}`, render: (row) => (
      <Badge>{getStudentCount(row.id)} {studentWord.toLowerCase()}</Badge>
    )}
  ];

  return (
    <div>
      <PageHeader 
        title={`Data ${classWord}`}
        description={`Total ${filteredClasses.length} ${classWord.toLowerCase()}`}
        actions={
          canCreate && (
            <Button onClick={() => setIsOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="w-4 h-4 mr-2" />
              {`Tambah ${classWord}`}
            </Button>
          )
        }
      />

      {isPKBM && (
        <div className="mb-4 flex flex-wrap gap-3 items-end">
          <RegionFilter value={regionFilter} onChange={setRegionFilter} />
          <PaketFilter value={paketFilter} onChange={setPaketFilter} />
        </div>
      )}
      <DataTable
        columns={columns}
        data={filteredClasses}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        emptyMessage={`Belum ada data ${classWord.toLowerCase()}`}
      />

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? `Edit ${classWord}` : `Tambah ${classWord} Baru`}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>{`Nama ${classWord} *`}</Label>
              <Input
                value={formData.nama_kelas}
                onChange={(e) => setFormData({...formData, nama_kelas: e.target.value})}
                placeholder={isPKBM ? "Paket A-1, Paket B-1, dll" : "VII A, VIII B, dll"}
                required
              />
            </div>
            <div>
              <Label>Tingkat *</Label>
              <Select value={formData.tingkat} onValueChange={(v) => setFormData({...formData, tingkat: v, paket: v.startsWith('Paket') ? v : (formData.paket || '')})}>
                <SelectTrigger><SelectValue placeholder="Pilih Tingkat" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="I">I</SelectItem>
                  <SelectItem value="II">II</SelectItem>
                  <SelectItem value="III">III</SelectItem>
                  <SelectItem value="IV">IV</SelectItem>
                  <SelectItem value="V">V</SelectItem>
                  <SelectItem value="VI">VI</SelectItem>
                  <SelectItem value="VII">VII</SelectItem>
                  <SelectItem value="VIII">VIII</SelectItem>
                  <SelectItem value="IX">IX</SelectItem>
                  <SelectItem value="X">X</SelectItem>
                  <SelectItem value="XI">XI</SelectItem>
                  <SelectItem value="XII">XII</SelectItem>
                  <SelectItem value="Paket A">Paket A</SelectItem>
                  <SelectItem value="Paket B">Paket B</SelectItem>
                  <SelectItem value="Paket C">Paket C</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {isPKBM && (
              <div>
                <Label>Paket</Label>
                <Select value={formData.paket || ''} onValueChange={(v) => setFormData({...formData, paket: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih Paket" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Paket A">Paket A</SelectItem>
                    <SelectItem value="Paket B">Paket B</SelectItem>
                    <SelectItem value="Paket C">Paket C</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            <div>
              <Label>Fase (Kurikulum Merdeka)</Label>
              <Select value={formData.fase} onValueChange={(v) => setFormData({...formData, fase: v})}>
                <SelectTrigger><SelectValue placeholder="Pilih Fase" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">{`Fase A (${classWord} I-II)`}</SelectItem>
                  <SelectItem value="B">{`Fase B (${classWord} III-IV)`}</SelectItem>
                  <SelectItem value="C">{`Fase C (${classWord} V-VI)`}</SelectItem>
                  <SelectItem value="D">{`Fase D (${classWord} VII-IX)`}</SelectItem>
                  <SelectItem value="E">{`Fase E (${classWord} X)`}</SelectItem>
                  <SelectItem value="F">{`Fase F (${classWord} XI-XII)`}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {jurusanEnabled && (
              <div>
                <Label>Jurusan</Label>
                <Input
                  value={formData.jurusan || ''}
                  onChange={(e) => setFormData({...formData, jurusan: e.target.value})}
                  placeholder="Contoh: IPA, IPS, TKJ, RPL, Akuntansi..."
                />
              </div>
            )}
            <div>
              <Label>{waliKelas}</Label>
              <Select value={formData.wali_kelas_id} onValueChange={(v) => setFormData({...formData, wali_kelas_id: v})}>
                <SelectTrigger><SelectValue placeholder={`Pilih ${waliKelas}`} /></SelectTrigger>
                <SelectContent>
                  {teachers.map((teacher) => (
                    <SelectItem key={teacher.id} value={teacher.id}>{teacher.nama}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {enableWilayah && (
              <div>
                <Label>Wilayah</Label>
                <Select value={formData.region_id || ''} onValueChange={(v) => setFormData({...formData, region_id: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih Wilayah" /></SelectTrigger>
                  <SelectContent>
                    {regions.map((region) => (
                      <SelectItem key={region.id} value={region.id}>{region.nama_wilayah}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>Batal</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={isProcessing}>
                {editingId ? 'Simpan Perubahan' : `Tambah ${classWord}`}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{`Hapus ${classWord}?`}</AlertDialogTitle>
            <AlertDialogDescription>
              {`Anda yakin ingin menghapus ${classWord.toLowerCase()}`} "{selectedClass?.nama_kelas}"? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDeleteClass(selectedClass?.id)}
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