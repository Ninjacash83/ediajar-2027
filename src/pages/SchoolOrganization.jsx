import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolType from '@/hooks/useSchoolType';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Mail, Phone, Award, BookOpen, Users, Building2, Camera, Loader2, Edit, Plus, Trash2, Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import UploadSizeHint from '@/components/ui/UploadSizeHint';
import { toast } from 'sonner';

export default function SchoolOrganization() {
  const { isViewOnly, canCreate, canEdit, canDelete } = usePageLock('school_organization');
  const { schoolWord, isMadrasah } = useSchoolType();
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingPosition, setEditingPosition] = useState(null);
  const [positionDialogOpen, setPositionDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    }
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list()
  });

  const { data: positions = [] } = useQuery({
    queryKey: ['schoolPositions'],
    queryFn: () => base44.entities.SchoolOrganizationPosition.list()
  });

  const updatePhotoMutation = useMutation({
    mutationFn: ({ id, foto_url }) => base44.entities.Teacher.update(id, { foto_url }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      toast.success('Foto berhasil diperbarui');
    },
  });

  const createPositionMutation = useMutation({
    mutationFn: (data) => base44.entities.SchoolOrganizationPosition.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schoolPositions'] });
      toast.success('Posisi berhasil ditambahkan');
      setPositionDialogOpen(false);
      setEditingPosition(null);
    },
  });

  const updatePositionMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.SchoolOrganizationPosition.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schoolPositions'] });
      toast.success('Posisi berhasil diperbarui');
      setPositionDialogOpen(false);
      setEditingPosition(null);
    },
  });

  const deletePositionMutation = useMutation({
    mutationFn: (id) => base44.entities.SchoolOrganizationPosition.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schoolPositions'] });
      toast.success('Posisi berhasil dihapus');
    },
  });

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !selectedPerson) return;

    setUploadingPhoto(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await updatePhotoMutation.mutateAsync({ 
        id: selectedPerson.id, 
        foto_url: file_url 
      });
      setSelectedPerson({ ...selectedPerson, foto_url: file_url });
    } catch (error) {
      toast.error('Gagal upload foto');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSavePosition = (data) => {
    if (editingPosition) {
      updatePositionMutation.mutate({ id: editingPosition.id, data });
    } else {
      createPositionMutation.mutate(data);
    }
  };

  const getTeacherSubjects = (teacherId) => {
    return subjects.filter(s => s.guru_pengampu_id === teacherId).map(s => s.nama_mapel);
  };

  const getPositionsByLevel = (level) => {
    return positions.filter(p => p.level === level).sort((a, b) => a.urutan - b.urutan);
  };

  const getPositionsByCategory = (category) => {
    return positions.filter(p => p.kategori === category).sort((a, b) => a.urutan - b.urutan);
  };

  const PersonCard = ({ position, person }) => {
    const teacherSubjects = person ? getTeacherSubjects(person.id) : [];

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
                  {person.foto_url ? (
                    <img 
                      src={person.foto_url} 
                      alt={person.nama}
                      className="w-16 h-16 rounded-full object-cover mb-3 shadow-lg cursor-pointer"
                      onClick={() => !editMode && setSelectedPerson({ ...person, teacherSubjects })}
                    />
                  ) : (
                    <div 
                      className={`w-16 h-16 rounded-full bg-gradient-to-br from-${position.warna}-500 to-${position.warna}-600 flex items-center justify-center mb-3 shadow-lg cursor-pointer`}
                      onClick={() => !editMode && setSelectedPerson({ ...person, teacherSubjects })}
                    >
                      <User className="w-8 h-8 text-white" />
                    </div>
                  )}
                  <h3 className="font-bold text-sm mb-1">{person.nama}</h3>
                </>
              ) : (
                <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center mb-3">
                  <User className="w-8 h-8 text-gray-400" />
                </div>
              )}
              <p className={`text-xs font-semibold text-${position.warna}-700 mb-1`}>{position.posisi}</p>
              {person && teacherSubjects.length > 0 && (
                <p className="text-xs text-gray-600">{teacherSubjects.slice(0, 2).join(', ')}</p>
              )}
            </div>
          </CardContent>
        </Card>
        {editMode && !isViewOnly && (
          <div className="absolute -top-2 -right-2 flex gap-1">
            <Button
              size="sm"
              variant="outline"
              className="w-7 h-7 p-0 bg-blue-500 hover:bg-blue-600 text-white"
              onClick={() => {
                setEditingPosition(position);
                setPositionDialogOpen(true);
              }}
              disabled={!canEdit}
            >
              <Edit className="w-3 h-3" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="w-7 h-7 p-0 bg-red-500 hover:bg-red-600 text-white"
              onClick={() => deletePositionMutation.mutate(position.id)}
              disabled={!canDelete}
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        )}
      </motion.div>
    );
  };

  const PositionFormDialog = () => {
    const [formData, setFormData] = useState(
      editingPosition || {
        posisi: '',
        level: 2,
        kategori: isMadrasah ? 'Wakil Kepala Madrasah' : 'Wakil Kepala Sekolah',
        guru_id: '',
        warna: 'blue',
        urutan: 0
      }
    );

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
              <Label>Nama Posisi/Jabatan *</Label>
              <Input
                value={formData.posisi}
                onChange={(e) => setFormData({ ...formData, posisi: e.target.value })}
                placeholder="Contoh: Wakil Kepala Kurikulum"
              />
            </div>
            <div>
              <Label>Kategori *</Label>
              <Select value={formData.kategori} onValueChange={(v) => setFormData({ ...formData, kategori: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={isMadrasah ? 'Kepala Madrasah' : 'Kepala Sekolah'}>{isMadrasah ? 'Kepala Madrasah' : 'Kepala Sekolah'}</SelectItem>
                  <SelectItem value={isMadrasah ? 'Wakil Kepala Madrasah' : 'Wakil Kepala Sekolah'}>{isMadrasah ? 'Wakil Kepala Madrasah' : 'Wakil Kepala Sekolah'}</SelectItem>
                  <SelectItem value="Unit Pendukung">Unit Pendukung</SelectItem>
                  <SelectItem value="Guru">Guru</SelectItem>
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
              <Label>Guru/Staff</Label>
              <Select value={formData.guru_id} onValueChange={(v) => setFormData({ ...formData, guru_id: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih Guru/Staff" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Kosong</SelectItem>
                  {teachers.map(t => (
                    <SelectItem key={t.id} value={t.id}>{t.nama}</SelectItem>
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
  const teacherPositions = getPositionsByCategory('Guru');

  return (
    <div className="container mx-auto p-4 lg:p-6">
      <PageHeader
        title={`Struktur Organisasi ${schoolWord}`}
        description={`Susunan kepengurusan ${schoolWord.toLowerCase()} yang menggambarkan hierarki dan tanggung jawab masing-masing jabatan`}
        actions={
          !isViewOnly && (
            <div className="flex gap-2">
              {editMode && (
                <Button onClick={() => {
                  setEditingPosition(null);
                  setPositionDialogOpen(true);
                }} disabled={!canCreate}>
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Posisi
                </Button>
              )}
              <Button 
                variant={editMode ? "default" : "outline"}
                onClick={() => setEditMode(!editMode)}
              >
                <Settings className="w-4 h-4 mr-2" />
                {editMode ? 'Selesai Edit' : 'Kelola Struktur'}
              </Button>
            </div>
          )
        }
      />

      <Card className="mb-8 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Building2 className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{schoolProfile?.nama_sekolah}</h2>
              <p className="text-blue-100 mt-1">NPSN: {schoolProfile?.npsn}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-8">
        {/* Level 1 */}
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
                    person={teachers.find(t => t.id === pos.guru_id)} 
                  />
                </motion.div>
              ))}
            </div>
            {level2.length > 0 && (
              <div className="w-0.5 h-12 bg-gradient-to-b from-blue-400 to-blue-200 my-2" />
            )}
          </div>
        )}

        {/* Level 2 */}
        {level2.length > 0 && (
          <div className="relative">
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-full h-0.5 bg-gradient-to-r from-transparent via-indigo-300 to-transparent" />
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
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-0.5 h-8 bg-gradient-to-b from-indigo-300 to-transparent -translate-y-8" />
                  <PersonCard 
                    position={pos} 
                    person={teachers.find(t => t.id === pos.guru_id)} 
                  />
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Level 3 */}
        {level3.length > 0 && (
          <div className="relative mt-8">
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-full h-0.5 bg-gradient-to-r from-transparent via-green-300 to-transparent" />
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
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-0.5 h-8 bg-gradient-to-b from-green-300 to-transparent -translate-y-8" />
                  <PersonCard 
                    position={pos} 
                    person={teachers.find(t => t.id === pos.guru_id)} 
                  />
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Level 4 */}
        {level4.length > 0 && (
          <div className="relative mt-8">
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-full h-0.5 bg-gradient-to-r from-transparent via-purple-300 to-transparent" />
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
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-0.5 h-8 bg-gradient-to-b from-purple-300 to-transparent -translate-y-8" />
                  <PersonCard 
                    position={pos} 
                    person={teachers.find(t => t.id === pos.guru_id)} 
                  />
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Guru & Tenaga Pendidik */}
        {teacherPositions.length > 0 && (
          <div className="mt-12">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-center mb-6"
            >
              <h3 className="text-xl font-bold text-gray-800 flex items-center justify-center gap-2">
                <BookOpen className="w-6 h-6 text-blue-600" />
                Guru &amp; Tenaga Pendidik
              </h3>
              <div className="w-24 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent mx-auto mt-2" />
            </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
              {teacherPositions.map((pos, idx) => (
                <motion.div
                  key={pos.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1 + idx * 0.05 }}
                >
                  <PersonCard 
                    position={pos} 
                    person={teachers.find(t => t.id === pos.guru_id)} 
                  />
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      <PositionFormDialog />

      {/* Detail Dialog */}
      <Dialog open={!!selectedPerson} onOpenChange={() => setSelectedPerson(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Profil Lengkap</DialogTitle>
          </DialogHeader>
          {selectedPerson && (
            <div className="space-y-4">
              <div className="flex flex-col items-center text-center pb-4 border-b">
                <div className="relative group">
                  {selectedPerson.foto_url ? (
                    <img 
                      src={selectedPerson.foto_url} 
                      alt={selectedPerson.nama}
                      className="w-24 h-24 rounded-full object-cover mb-4 shadow-lg"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mb-4 shadow-lg">
                      <User className="w-12 h-12 text-white" />
                    </div>
                  )}
                  <label 
                    htmlFor="photo-upload" 
                    className="absolute bottom-3 right-0 w-8 h-8 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center cursor-pointer shadow-lg transition-all group-hover:scale-110"
                  >
                    {uploadingPhoto ? (
                      <Loader2 className="w-4 h-4 text-white animate-spin" />
                    ) : (
                      <Camera className="w-4 h-4 text-white" />
                    )}
                  </label>
                  <input 
                    id="photo-upload" 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handlePhotoUpload}
                    disabled={uploadingPhoto}
                  />
                </div>
                <UploadSizeHint guide="org_photo" className="mt-2 justify-center" />
                <h3 className="text-xl font-bold">{selectedPerson.nama}</h3>
                <p className="text-sm text-gray-500">{selectedPerson.jabatan}</p>
                {selectedPerson.tugas_tambahan && selectedPerson.tugas_tambahan !== 'Tidak Ada' && (
                  <p className="text-sm font-semibold text-blue-600 mt-1">{selectedPerson.tugas_tambahan}</p>
                )}
              </div>

              <div className="space-y-3">
                {selectedPerson.nip && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Award className="w-5 h-5 text-gray-600" />
                    <div>
                      <p className="text-xs text-gray-500">NIP</p>
                      <p className="font-semibold">{selectedPerson.nip}</p>
                    </div>
                  </div>
                )}

                {selectedPerson.status_kepegawaian && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Users className="w-5 h-5 text-gray-600" />
                    <div>
                      <p className="text-xs text-gray-500">Status Kepegawaian</p>
                      <p className="font-semibold">{selectedPerson.status_kepegawaian}</p>
                    </div>
                  </div>
                )}

                {selectedPerson.email && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Mail className="w-5 h-5 text-gray-600" />
                    <div>
                      <p className="text-xs text-gray-500">Email</p>
                      <p className="font-semibold text-sm">{selectedPerson.email}</p>
                    </div>
                  </div>
                )}

                {selectedPerson.nomor_hp && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Phone className="w-5 h-5 text-gray-600" />
                    <div>
                      <p className="text-xs text-gray-500">Nomor HP</p>
                      <p className="font-semibold">{selectedPerson.nomor_hp}</p>
                    </div>
                  </div>
                )}

                {selectedPerson.teacherSubjects && selectedPerson.teacherSubjects.length > 0 && (
                  <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                    <BookOpen className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <p className="text-xs text-blue-700 font-semibold mb-1">Mata Pelajaran</p>
                      <div className="flex flex-wrap gap-1">
                        {selectedPerson.teacherSubjects.map((subject, idx) => (
                          <span key={idx} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                            {subject}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}