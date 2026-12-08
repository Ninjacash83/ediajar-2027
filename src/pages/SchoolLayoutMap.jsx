import React, { useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolType from '@/hooks/useSchoolType';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import PageHeader from '@/components/ui/PageHeader';
import { Plus, Trash2, Move, ZoomIn, ZoomOut, Download } from 'lucide-react';
import { toast } from 'react-hot-toast';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';

export default function SchoolLayoutMap() {
  const { canCreate, canEdit, canDelete } = usePageLock('school_layout_map');
  const { schoolWord } = useSchoolType();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [draggedPosition, setDraggedPosition] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const mapRef = useRef(null);

  const [formData, setFormData] = useState({
    nama_ruangan: '',
    jenis: 'Kelas',
    posisi_x: 50,
    posisi_y: 50,
    lebar: 150,
    tinggi: 100,
    warna: '#3B82F6',
    keterangan: ''
  });

  const { data: rooms = [], isLoading } = useQuery({
    queryKey: ['schoolLayout'],
    queryFn: () => base44.entities.SchoolLayout.list()
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.SchoolLayout.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['schoolLayout']);
      toast.success('Ruangan berhasil ditambahkan');
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.SchoolLayout.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['schoolLayout']);
      toast.success('Ruangan berhasil diperbarui');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.SchoolLayout.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['schoolLayout']);
      toast.success('Ruangan berhasil dihapus');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingRoom) {
      updateMutation.mutate({ id: editingRoom.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (room) => {
    setEditingRoom(room);
    setFormData(room);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    setDeleteId(id);
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (deleteId) {
      deleteMutation.mutate(deleteId);
      setShowDeleteDialog(false);
      setDeleteId(null);
    }
  };

  const resetForm = () => {
    setFormData({
      nama_ruangan: '',
      jenis: 'Kelas',
      posisi_x: 50,
      posisi_y: 50,
      lebar: 150,
      tinggi: 100,
      warna: '#3B82F6',
      keterangan: ''
    });
    setEditingRoom(null);
    setShowForm(false);
  };

  const handleRoomMouseDown = (e, room) => {
    e.stopPropagation();
    setSelectedRoom(room);
    setIsDragging(true);
    setDragStart({
      x: e.clientX - room.posisi_x,
      y: e.clientY - room.posisi_y
    });
  };

  const handleMouseMove = (e) => {
    if (isDragging && selectedRoom) {
      const newX = e.clientX - dragStart.x;
      const newY = e.clientY - dragStart.y;
      
      setDraggedPosition({
        x: Math.max(0, newX),
        y: Math.max(0, newY)
      });
    }
  };

  const handleMouseUp = () => {
    if (isDragging && selectedRoom && draggedPosition) {
      updateMutation.mutate({
        id: selectedRoom.id,
        data: {
          ...selectedRoom,
          posisi_x: draggedPosition.x,
          posisi_y: draggedPosition.y
        }
      });
    }
    setIsDragging(false);
    setDraggedPosition(null);
  };

  const colorOptions = {
    'Kelas': '#3B82F6',
    'Kantor': '#8B5CF6',
    'Lab': '#10B981',
    'Perpustakaan': '#F59E0B',
    'Musholla': '#14B8A6',
    'Toilet': '#6B7280',
    'Kantin': '#EF4444',
    'Lapangan': '#84CC16',
    'Parkir': '#64748B',
    'Taman': '#22C55E',
    'Ruang Guru': '#A855F7',
    'UKS': '#EC4899',
    'Koperasi': '#F97316',
    'Lainnya': '#94A3B8'
  };

  const exportAsPNG = () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 1200;
    canvas.height = 800;

    ctx.fillStyle = '#F3F4F6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    rooms.forEach(room => {
      ctx.fillStyle = room.warna;
      ctx.fillRect(room.posisi_x, room.posisi_y, room.lebar, room.tinggi);
      ctx.strokeStyle = '#1F2937';
      ctx.lineWidth = 2;
      ctx.strokeRect(room.posisi_x, room.posisi_y, room.lebar, room.tinggi);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(room.nama_ruangan, room.posisi_x + room.lebar / 2, room.posisi_y + room.tinggi / 2);
    });

    const link = document.createElement('a');
    link.download = 'denah-sekolah.png';
    link.href = canvas.toDataURL();
    link.click();
  };

  return (
    <div>
      <PageHeader
        title={`Denah ${schoolWord}`}
        description={`Kelola tata letak dan denah ${schoolWord.toLowerCase()}`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}>
              <ZoomOut className="w-4 h-4" />
            </Button>
            <Button variant="outline" onClick={() => setZoom(Math.min(2, zoom + 0.1))}>
              <ZoomIn className="w-4 h-4" />
            </Button>
            <Button variant="outline" onClick={exportAsPNG}>
              <Download className="w-4 h-4 mr-2" />
              Ekspor
            </Button>
            {canCreate && (
              <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Ruangan
              </Button>
            )}
          </div>
        }
      />

      <Card>
        <CardContent className="p-6">
          <div
            ref={mapRef}
            className="relative bg-gray-100 rounded-lg overflow-auto border-2 border-gray-300"
            style={{ 
              minHeight: '600px',
              cursor: isDragging ? 'grabbing' : 'default',
              transform: `scale(${zoom})`,
              transformOrigin: 'top left'
            }}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            {rooms.map((room) => {
              const isBeingDragged = isDragging && selectedRoom?.id === room.id;
              const position = isBeingDragged && draggedPosition 
                ? { left: `${draggedPosition.x}px`, top: `${draggedPosition.y}px` }
                : { left: `${room.posisi_x}px`, top: `${room.posisi_y}px` };
              
              return (
              <div
                key={room.id}
                className="absolute border-2 border-gray-700 rounded shadow-lg cursor-move hover:shadow-xl transition-shadow flex items-center justify-center text-white font-semibold text-sm"
                style={{
                  ...position,
                  width: `${room.lebar}px`,
                  height: `${room.tinggi}px`,
                  backgroundColor: room.warna,
                  opacity: isBeingDragged ? 0.8 : 1,
                }}
                onMouseDown={(e) => canEdit && handleRoomMouseDown(e, room)}
              >
                <div className="text-center p-2">
                  <div>{room.nama_ruangan}</div>
                  <div className="text-xs opacity-80">{room.jenis}</div>
                </div>
                {(canEdit || canDelete) && (
                  <div className="absolute top-1 right-1 flex gap-1">
                    {canEdit && (
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6 bg-white/20 hover:bg-white/40"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(room);
                        }}
                      >
                        <Move className="w-3 h-3" />
                      </Button>
                    )}
                    {canDelete && (
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6 bg-red-500/50 hover:bg-red-500/70"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(room.id);
                        }}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )}
            )}
          </div>
          <p className="text-sm text-gray-500 mt-4">
            💡 Klik dan drag ruangan untuk memindahkan posisi. Klik tombol edit untuk mengubah ukuran dan warna.
          </p>
        </CardContent>
      </Card>

      <Dialog open={showForm && canEdit} onOpenChange={(open) => !open && resetForm()}>
         <DialogContent className="max-w-md">
           <DialogHeader>
             <DialogTitle>{editingRoom ? 'Edit Ruangan' : 'Tambah Ruangan'}</DialogTitle>
           </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Nama Ruangan</Label>
              <Input
                value={formData.nama_ruangan}
                onChange={(e) => setFormData({...formData, nama_ruangan: e.target.value})}
                required
              />
            </div>

            <div>
              <Label>Jenis</Label>
              <Select 
                value={formData.jenis} 
                onValueChange={(val) => setFormData({
                  ...formData, 
                  jenis: val,
                  warna: colorOptions[val] || formData.warna
                })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Kelas">Kelas</SelectItem>
                  <SelectItem value="Kantor">Kantor</SelectItem>
                  <SelectItem value="Lab">Lab</SelectItem>
                  <SelectItem value="Perpustakaan">Perpustakaan</SelectItem>
                  <SelectItem value="Musholla">Musholla</SelectItem>
                  <SelectItem value="Toilet">Toilet</SelectItem>
                  <SelectItem value="Kantin">Kantin</SelectItem>
                  <SelectItem value="Lapangan">Lapangan</SelectItem>
                  <SelectItem value="Parkir">Parkir</SelectItem>
                  <SelectItem value="Taman">Taman</SelectItem>
                  <SelectItem value="Ruang Guru">Ruang Guru</SelectItem>
                  <SelectItem value="UKS">UKS</SelectItem>
                  <SelectItem value="Koperasi">Koperasi</SelectItem>
                  <SelectItem value="Lainnya">Lainnya</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Posisi X (px)</Label>
                <Input
                  type="number"
                  value={formData.posisi_x}
                  onChange={(e) => setFormData({...formData, posisi_x: parseFloat(e.target.value)})}
                  required
                />
              </div>
              <div>
                <Label>Posisi Y (px)</Label>
                <Input
                  type="number"
                  value={formData.posisi_y}
                  onChange={(e) => setFormData({...formData, posisi_y: parseFloat(e.target.value)})}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Lebar (px)</Label>
                <Input
                  type="number"
                  value={formData.lebar}
                  onChange={(e) => setFormData({...formData, lebar: parseFloat(e.target.value)})}
                  required
                />
              </div>
              <div>
                <Label>Tinggi (px)</Label>
                <Input
                  type="number"
                  value={formData.tinggi}
                  onChange={(e) => setFormData({...formData, tinggi: parseFloat(e.target.value)})}
                  required
                />
              </div>
            </div>

            <div>
              <Label>Warna</Label>
              <Input
                type="color"
                value={formData.warna}
                onChange={(e) => setFormData({...formData, warna: e.target.value})}
              />
            </div>

            <div>
              <Label>Keterangan</Label>
              <Input
                value={formData.keterangan}
                onChange={(e) => setFormData({...formData, keterangan: e.target.value})}
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={resetForm}>
                Batal
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {editingRoom ? 'Update' : 'Simpan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={confirmDelete}
        title="Hapus Ruangan"
        description="Apakah Anda yakin ingin menghapus ruangan ini dari denah? Tindakan ini tidak dapat dibatalkan."
      />
    </div>
  );
}