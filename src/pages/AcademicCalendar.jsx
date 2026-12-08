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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Plus, Pencil, Trash2, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';

const initialFormState = {
  judul_kegiatan: '',
  tanggal_mulai: '',
  tanggal_selesai: '',
  kategori: 'Kegiatan Sekolah',
  keterangan: ''
};

export default function AcademicCalendar() {
  const { canCreate, canEdit, canDelete } = usePageLock('academic_calendar');
  const { schoolWord } = useSchoolType();
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [filterKategori, setFilterKategori] = useState('all');

  const queryClient = useQueryClient();

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['academicCalendar'],
    queryFn: () => base44.entities.AcademicCalendar.list()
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
      await updateWithProgress(id, data, (id, data) => base44.entities.AcademicCalendar.update(id, data), {
        title: 'Memperbarui Kegiatan',
        successMessage: 'Kegiatan berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['academicCalendar'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.AcademicCalendar.create(data), {
        title: 'Menambah Kegiatan',
        successMessage: 'Kegiatan berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['academicCalendar'] }); handleClose(); }
      });
    }
  };

  const handleDeleteEvent = async (id) => {
    setDeleteDialogOpen(false);
    await deleteWithProgress(id, (id) => base44.entities.AcademicCalendar.delete(id), {
      title: 'Menghapus Kegiatan',
      successMessage: 'Kegiatan berhasil dihapus',
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['academicCalendar'] })
    });
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
  };

  const handleEdit = (event) => {
    setFormData(event);
    setEditingId(event.id);
    setIsOpen(true);
  };

  const handleDelete = (event) => {
    setSelectedEvent(event);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleCreateOrUpdate(formData, !!editingId, editingId);
  };

  const categoryColors = {
    'Libur': 'bg-red-100 text-red-700 border-red-300',
    'Ujian': 'bg-orange-100 text-orange-700 border-orange-300',
    'Kegiatan Sekolah': 'bg-blue-100 text-blue-700 border-blue-300',
    'Hari Besar': 'bg-purple-100 text-purple-700 border-purple-300',
    'Lainnya': 'bg-gray-100 text-gray-700 border-gray-300'
  };

  const filteredEvents = events
    .filter(e => filterKategori === 'all' || e.kategori === filterKategori)
    .sort((a, b) => new Date(a.tanggal_mulai) - new Date(b.tanggal_mulai));

  const handlePrintPDF = () => {
    const headers = ['No', 'Judul Kegiatan', 'Tanggal Mulai', 'Tanggal Selesai', 'Kategori', 'Keterangan'];
    const rows = filteredEvents.map((event, idx) => [
      idx + 1,
      event.judul_kegiatan,
      format(new Date(event.tanggal_mulai), 'dd MMMM yyyy', { locale: id }),
      format(new Date(event.tanggal_selesai), 'dd MMMM yyyy', { locale: id }),
      event.kategori,
      event.keterangan || '-'
    ]);
    exportTableToPDF('Kalender Pendidikan', headers, rows, '', '', schoolProfile);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <PageHeader 
          title="📅 Kalender Pendidikan" 
          description={`Kelola jadwal kegiatan dan kalender akademik ${schoolWord.toLowerCase()}`}
          actions={
            <>
              <Button onClick={handlePrintPDF} variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-50">
                <Printer className="w-4 h-4 mr-2" />
                Cetak PDF
              </Button>
              {canCreate && (
                <Button onClick={() => setIsOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Kegiatan
                </Button>
              )}
            </>
          }
        />

        <Card className="mb-6">
          <CardContent className="p-4">
            <Select value={filterKategori} onValueChange={setFilterKategori}>
              <SelectTrigger className="w-56">
                <SelectValue placeholder="Filter Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Kategori</SelectItem>
                <SelectItem value="Libur">Libur</SelectItem>
                <SelectItem value="Ujian">Ujian</SelectItem>
                <SelectItem value="Kegiatan Sekolah">Kegiatan Sekolah</SelectItem>
                <SelectItem value="Hari Besar">Hari Besar</SelectItem>
                <SelectItem value="Lainnya">Lainnya</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          {filteredEvents.map((event) => (
            <Card key={event.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <h3 className="text-lg font-semibold">{event.judul_kegiatan}</h3>
                      <Badge className={categoryColors[event.kategori]}>
                        {event.kategori}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      {format(new Date(event.tanggal_mulai), 'dd MMMM yyyy', { locale: id })}
                      {event.tanggal_mulai !== event.tanggal_selesai && (
                        <> - {format(new Date(event.tanggal_selesai), 'dd MMMM yyyy', { locale: id })}</>
                      )}
                    </p>
                    {event.keterangan && (
                      <p className="text-sm text-gray-500">{event.keterangan}</p>
                    )}
                  </div>
                  {(canEdit || canDelete) && (
                    <div className="flex gap-2">
                      {canEdit && (
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(event)}>
                          <Pencil className="w-4 h-4 text-blue-600" />
                        </Button>
                      )}
                      {canDelete && (
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(event)}>
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? 'Edit Kegiatan' : 'Tambah Kegiatan Baru'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Judul Kegiatan *</Label>
                <Input value={formData.judul_kegiatan} onChange={(e) => setFormData({...formData, judul_kegiatan: e.target.value})} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Tanggal Mulai *</Label>
                  <Input type="date" value={formData.tanggal_mulai} onChange={(e) => setFormData({...formData, tanggal_mulai: e.target.value})} required />
                </div>
                <div>
                  <Label>Tanggal Selesai *</Label>
                  <Input type="date" value={formData.tanggal_selesai} onChange={(e) => setFormData({...formData, tanggal_selesai: e.target.value})} required />
                </div>
              </div>
              <div>
                <Label>Kategori *</Label>
                <Select value={formData.kategori} onValueChange={(v) => setFormData({...formData, kategori: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Libur">Libur</SelectItem>
                    <SelectItem value="Ujian">Ujian</SelectItem>
                    <SelectItem value="Kegiatan Sekolah">Kegiatan Sekolah</SelectItem>
                    <SelectItem value="Hari Besar">Hari Besar</SelectItem>
                    <SelectItem value="Lainnya">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Keterangan</Label>
                <Textarea value={formData.keterangan} onChange={(e) => setFormData({...formData, keterangan: e.target.value})} />
              </div>
              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>Batal</Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isProcessing}>
                  {editingId ? 'Simpan' : 'Tambah'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus Kegiatan?</AlertDialogTitle>
              <AlertDialogDescription>
                Anda yakin ingin menghapus kegiatan "{selectedEvent?.judul_kegiatan}"?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction onClick={() => handleDeleteEvent(selectedEvent?.id)} className="bg-red-600 hover:bg-red-700" disabled={isProcessing}>
                Hapus
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <LoadingOverlay {...loadingState} />
      </div>
    </div>
  );
}