import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Users, Edit, Plus, Trash2, Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function ClassOrganization() {
  const { canCreate, canEdit, canDelete } = usePageLock('class_organization');
  const { classWord } = useSchoolTerminology();
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editingPosition, setEditingPosition] = useState(null);
  const [positionDialogOpen, setPositionDialogOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState('');
  const queryClient = useQueryClient();

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: positions = [] } = useQuery({
    queryKey: ['classOrgPositions'],
    queryFn: () => base44.entities.ClassOrganizationPosition.list()
  });

  const createPositionMutation = useMutation({
    mutationFn: (data) => base44.entities.ClassOrganizationPosition.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classOrgPositions'] });
      toast.success('Posisi berhasil ditambahkan');
      setPositionDialogOpen(false);
      setEditingPosition(null);
    },
  });

  const updatePositionMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ClassOrganizationPosition.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classOrgPositions'] });
      toast.success('Posisi berhasil diperbarui');
      setPositionDialogOpen(false);
      setEditingPosition(null);
    },
  });

  const deletePositionMutation = useMutation({
    mutationFn: (id) => base44.entities.ClassOrganizationPosition.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classOrgPositions'] });
      toast.success('Posisi berhasil dihapus');
    },
  });

  const handleSavePosition = (data) => {
    if (editingPosition) {
      updatePositionMutation.mutate({ id: editingPosition.id, data });
    } else {
      createPositionMutation.mutate(data);
    }
  };

  const filteredPositions = selectedClass 
    ? positions.filter(p => p.kelas_id === selectedClass)
    : [];

  const getPositionsByLevel = (level) => {
    return filteredPositions.filter(p => p.level === level).sort((a, b) => a.urutan - b.urutan);
  };

  const PersonCard = ({ position, person }) => {
    return (
      <motion.div
        whileHover={{ scale: editMode ? 1 : 1.05 }}
        whileTap={{ scale: editMode ? 1 : 0.98 }}
        className="relative"
      >
        <Card className={`border-2 hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-white to-${position.warna}-50 ${!person && 'border-dashed border-gray-300'}`}>
          <CardContent className="p-4">
            <div className="flex flex-col items-center text-center">
              {person ? (
                <>
                  <div 
                    className={`w-16 h-16 rounded-full bg-gradient-to-br from-${position.warna}-500 to-${position.warna}-600 flex items-center justify-center mb-3 shadow-lg cursor-pointer overflow-hidden`}
                    onClick={() => !editMode && setSelectedStudent(person)}
                  >
                    {person.foto_url ? (
                      <img src={person.foto_url} alt={person.nama} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-8 h-8 text-white" />
                    )}
                  </div>
                  <h3 className="font-bold text-sm mb-1">{person.nama}</h3>
                  <p className="text-xs text-gray-600">NIS: {person.nis}</p>
                </>
              ) : (
                <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center mb-3">
                  <User className="w-8 h-8 text-gray-400" />
                </div>
              )}
              <p className={`text-xs font-semibold text-${position.warna}-700 mb-1`}>{position.posisi}</p>
            </div>
          </CardContent>
        </Card>
        {editMode && (
          <div className="absolute -top-2 -right-2 flex gap-1">
            {canEdit && (
              <Button
                size="sm"
                variant="outline"
                className="w-7 h-7 p-0 bg-blue-500 hover:bg-blue-600 text-white"
                onClick={() => {
                  setEditingPosition(position);
                  setPositionDialogOpen(true);
                }}
              >
                <Edit className="w-3 h-3" />
              </Button>
            )}
            {canDelete && (
              <Button
                size="sm"
                variant="outline"
                className="w-7 h-7 p-0 bg-red-500 hover:bg-red-600 text-white"
                onClick={() => deletePositionMutation.mutate(position.id)}
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            )}
          </div>
        )}
      </motion.div>
    );
  };

  const PositionFormDialog = () => {
    const [formData, setFormData] = useState(
      editingPosition || {
        kelas_id: selectedClass,
        posisi: '',
        level: 4,
        kategori: 'Seksi',
        siswa_id: '',
        warna: 'blue',
        urutan: 0
      }
    );

    const classStudents = students.filter(s => s.kelas_id === formData.kelas_id && !s.tanggal_keluar && !s.alasan_keluar);

    return (
      <Dialog open={positionDialogOpen} onOpenChange={(open) => {
        setPositionDialogOpen(open);
        if (!open) setEditingPosition(null);
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingPosition ? 'Edit' : 'Tambah'} Posisi</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Kelas *</Label>
              <Select value={formData.kelas_id} onValueChange={(v) => setFormData({ ...formData, kelas_id: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih Kelas" />
                </SelectTrigger>
                <SelectContent>
                  {classes.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Nama Posisi *</Label>
              <Input
                value={formData.posisi}
                onChange={(e) => setFormData({ ...formData, posisi: e.target.value })}
                placeholder="Contoh: Ketua Kelas"
              />
            </div>
            <div>
              <Label>Kategori *</Label>
              <Select value={formData.kategori} onValueChange={(v) => setFormData({ ...formData, kategori: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Wali Kelas">Wali Kelas</SelectItem>
                  <SelectItem value="Ketua">Ketua</SelectItem>
                  <SelectItem value="Wakil Ketua">Wakil Ketua</SelectItem>
                  <SelectItem value="Sekretaris">Sekretaris</SelectItem>
                  <SelectItem value="Bendahara">Bendahara</SelectItem>
                  <SelectItem value="Seksi">Seksi</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Level Hierarki *</Label>
              <Input
                type="number"
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: Number(e.target.value) })}
              />
            </div>
            <div>
              <Label>Siswa</Label>
              <Select value={formData.siswa_id} onValueChange={(v) => setFormData({ ...formData, siswa_id: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih Siswa" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Kosong</SelectItem>
                  {classStudents.map(s => (
                    <SelectItem key={s.id} value={s.id}>{s.nama} - {s.nis}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Warna Kartu</Label>
              <Select value={formData.warna} onValueChange={(v) => setFormData({ ...formData, warna: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="blue">Biru</SelectItem>
                  <SelectItem value="indigo">Indigo</SelectItem>
                  <SelectItem value="purple">Ungu</SelectItem>
                  <SelectItem value="pink">Pink</SelectItem>
                  <SelectItem value="cyan">Cyan</SelectItem>
                  <SelectItem value="green">Hijau</SelectItem>
                  <SelectItem value="amber">Kuning</SelectItem>
                  <SelectItem value="slate">Abu</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Urutan Tampilan</Label>
              <Input
                type="number"
                value={formData.urutan}
                onChange={(e) => setFormData({ ...formData, urutan: Number(e.target.value) })}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={() => handleSavePosition(formData)} className="flex-1">
                Simpan
              </Button>
              <Button variant="outline" onClick={() => setPositionDialogOpen(false)}>
                Batal
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  };

  const level1 = getPositionsByLevel(1);
  const level2 = getPositionsByLevel(2);
  const level3 = getPositionsByLevel(3);
  const level4 = getPositionsByLevel(4);

  return (
    <div className="container mx-auto p-4 lg:p-6">
      <PageHeader
        title={`Struktur Organisasi ${classWord}`}
        description="Susunan kepengurusan kelas"
        actions={
          <div className="flex gap-2">
            {editMode && selectedClass && canCreate && (
              <Button onClick={() => {
                setEditingPosition(null);
                setPositionDialogOpen(true);
              }}>
                <Plus className="w-4 h-4 mr-2" />
                Tambah Posisi
              </Button>
            )}
            {(canEdit || canDelete) && (
              <Button 
                variant={editMode ? "default" : "outline"}
                onClick={() => setEditMode(!editMode)}
              >
                <Settings className="w-4 h-4 mr-2" />
                {editMode ? 'Selesai Edit' : 'Kelola Struktur'}
              </Button>
            )}
          </div>
        }
      />

      <Card className="mb-6">
        <CardContent className="p-6">
          <Label>Pilih Kelas</Label>
          <Select value={selectedClass} onValueChange={setSelectedClass}>
            <SelectTrigger>
              <SelectValue placeholder="Pilih kelas untuk melihat struktur organisasi" />
            </SelectTrigger>
            <SelectContent>
              {classes.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {selectedClass && (
        <>
          <Card className="mb-8 bg-gradient-to-r from-green-600 to-teal-700 text-white">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <Users className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">
                    {classes.find(c => c.id === selectedClass)?.nama_kelas}
                  </h2>
                  <p className="text-green-100 mt-1">Organisasi Kelas</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-8">
            {/* Level 1 - Ketua */}
            {level1.length > 0 && (
              <div className="flex flex-col items-center">
                <div className="grid grid-cols-1 gap-4 w-full max-w-xs">
                  {level1.map((pos, idx) => (
                    <motion.div
                      key={pos.id}
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                    >
                      <PersonCard 
                        position={pos} 
                        person={students.find(s => s.id === pos.siswa_id)} 
                      />
                    </motion.div>
                  ))}
                </div>
                {level2.length > 0 && (
                  <div className="w-0.5 h-12 bg-gradient-to-b from-green-400 to-green-200 my-2" />
                )}
              </div>
            )}

            {/* Level 2 - Wakil */}
            {level2.length > 0 && (
              <div className="relative">
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-full h-0.5 bg-gradient-to-r from-transparent via-teal-300 to-transparent" />
                <div className="flex flex-wrap justify-center gap-3 pt-8 px-4">
                  {level2.map((pos, idx) => (
                    <motion.div
                      key={pos.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="relative flex-shrink-0"
                      style={{ width: `calc(${100 / Math.min(level2.length, 4)}% - 12px)`, minWidth: '180px', maxWidth: '280px' }}
                    >
                      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-0.5 h-8 bg-gradient-to-b from-teal-300 to-transparent -translate-y-8" />
                      <PersonCard 
                        position={pos} 
                        person={students.find(s => s.id === pos.siswa_id)} 
                      />
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Level 3 - Sekretaris & Bendahara */}
            {level3.length > 0 && (
              <div className="relative mt-8">
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-full h-0.5 bg-gradient-to-r from-transparent via-emerald-300 to-transparent" />
                <div className="flex flex-wrap justify-center gap-3 pt-8 px-4">
                  {level3.map((pos, idx) => (
                    <motion.div
                      key={pos.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + idx * 0.1 }}
                      className="relative flex-shrink-0"
                      style={{ width: `calc(${100 / Math.min(level3.length, 5)}% - 12px)`, minWidth: '160px', maxWidth: '240px' }}
                    >
                      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-0.5 h-8 bg-gradient-to-b from-emerald-300 to-transparent -translate-y-8" />
                      <PersonCard 
                        position={pos} 
                        person={students.find(s => s.id === pos.siswa_id)} 
                      />
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Level 4 - Seksi */}
            {level4.length > 0 && (
              <div className="relative mt-8">
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-full h-0.5 bg-gradient-to-r from-transparent via-lime-300 to-transparent" />
                <div className="flex flex-wrap justify-center gap-3 pt-8 px-4">
                  {level4.map((pos, idx) => (
                    <motion.div
                      key={pos.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7 + idx * 0.1 }}
                      className="relative flex-shrink-0"
                      style={{ width: `calc(${100 / Math.min(level4.length, 6)}% - 12px)`, minWidth: '140px', maxWidth: '220px' }}
                    >
                      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-0.5 h-8 bg-gradient-to-b from-lime-300 to-transparent -translate-y-8" />
                      <PersonCard 
                        position={pos} 
                        person={students.find(s => s.id === pos.siswa_id)} 
                      />
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}

      <PositionFormDialog />

      {/* Detail Dialog */}
      <Dialog open={!!selectedStudent} onOpenChange={() => setSelectedStudent(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Profil Siswa</DialogTitle>
          </DialogHeader>
          {selectedStudent && (
            <div className="space-y-4">
              <div className="flex flex-col items-center text-center pb-4 border-b">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center mb-4 shadow-lg overflow-hidden">
                  {selectedStudent.foto_url ? (
                    <img src={selectedStudent.foto_url} alt={selectedStudent.nama} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-12 h-12 text-white" />
                  )}
                </div>
                <h3 className="text-xl font-bold">{selectedStudent.nama}</h3>
                <p className="text-sm text-gray-500">NIS: {selectedStudent.nis}</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-xs text-gray-500">Kelas</p>
                    <p className="font-semibold">{classes.find(c => c.id === selectedStudent.kelas_id)?.nama_kelas}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-xs text-gray-500">Jenis Kelamin</p>
                    <p className="font-semibold">{selectedStudent.jenis_kelamin}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}