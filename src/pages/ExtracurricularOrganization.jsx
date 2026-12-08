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
import { User, Users, Edit, Plus, Trash2, Settings, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';

const WARNA_OPTIONS = [
  { value: 'orange', label: 'Oranye' },
  { value: 'blue', label: 'Biru' },
  { value: 'green', label: 'Hijau' },
  { value: 'purple', label: 'Ungu' },
  { value: 'pink', label: 'Pink' },
  { value: 'cyan', label: 'Cyan' },
  { value: 'indigo', label: 'Indigo' },
  { value: 'amber', label: 'Kuning' },
  { value: 'red', label: 'Merah' },
  { value: 'teal', label: 'Teal' },
  { value: 'slate', label: 'Abu' },
];

const GRADIENT_MAP = {
  orange: 'from-orange-600 to-amber-700',
  blue: 'from-blue-600 to-indigo-700',
  green: 'from-green-600 to-teal-700',
  purple: 'from-purple-600 to-violet-700',
  pink: 'from-pink-600 to-rose-700',
  cyan: 'from-cyan-600 to-sky-700',
  indigo: 'from-indigo-600 to-violet-700',
  amber: 'from-amber-600 to-orange-700',
  red: 'from-red-600 to-rose-700',
  teal: 'from-teal-600 to-cyan-700',
  slate: 'from-slate-600 to-gray-700',
};

export default function ExtracurricularOrganization() {
  const { canCreate, canEdit, canDelete } = usePageLock('extracurricular_organization');
  const [selectedEkskul, setSelectedEkskul] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editingPosition, setEditingPosition] = useState(null);
  const [positionDialogOpen, setPositionDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: extracurriculars = [] } = useQuery({
    queryKey: ['extracurriculars'],
    queryFn: () => base44.entities.Extracurricular.list(),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: positions = [] } = useQuery({
    queryKey: ['extracurricularOrgPositions'],
    queryFn: () => base44.entities.ExtracurricularOrganizationPosition.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.ExtracurricularOrganizationPosition.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['extracurricularOrgPositions'] });
      toast.success('Posisi berhasil ditambahkan');
      setPositionDialogOpen(false);
      setEditingPosition(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ExtracurricularOrganizationPosition.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['extracurricularOrgPositions'] });
      toast.success('Posisi berhasil diperbarui');
      setPositionDialogOpen(false);
      setEditingPosition(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.ExtracurricularOrganizationPosition.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['extracurricularOrgPositions'] });
      toast.success('Posisi berhasil dihapus');
    },
  });

  const handleSavePosition = (data) => {
    if (editingPosition) {
      updateMutation.mutate({ id: editingPosition.id, data });
    } else {
      createMutation.mutate({ ...data, ekskul_id: selectedEkskul });
    }
  };

  const ekskulPositions = selectedEkskul
    ? positions.filter(p => p.ekskul_id === selectedEkskul)
    : [];

  const getPositionsByLevel = (level) =>
    ekskulPositions.filter(p => p.level === level).sort((a, b) => a.urutan - b.urutan);

  const currentEkskul = extracurriculars.find(e => e.id === selectedEkskul);
  const headerGradient = GRADIENT_MAP[currentEkskul ? 'orange' : 'slate'] || GRADIENT_MAP.orange;

  const PersonCard = ({ position, person }) => {
    const kelas = person ? classes.find(c => c.id === person.kelas_id) : null;
    const warna = position.warna || 'orange';

    return (
      <motion.div whileHover={{ scale: editMode ? 1 : 1.05 }} whileTap={{ scale: editMode ? 1 : 0.98 }} className="relative">
        <Card className={`border-2 hover:shadow-xl transition-all duration-300 ${!person && 'border-dashed border-gray-300'}`}>
          <CardContent className="p-4">
            <div className="flex flex-col items-center text-center">
              {person ? (
                <>
                  <div
                    className={`w-16 h-16 rounded-full bg-gradient-to-br ${GRADIENT_MAP[warna] || GRADIENT_MAP.orange} flex items-center justify-center mb-3 shadow-lg cursor-pointer overflow-hidden`}
                    onClick={() => !editMode && setSelectedStudent(person)}
                  >
                    {person.foto_url ? (
                      <img src={person.foto_url} alt={person.nama} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-8 h-8 text-white" />
                    )}
                  </div>
                  <h3 className="font-bold text-sm mb-1">{person.nama}</h3>
                  {kelas && <p className="text-xs text-gray-500">{kelas.nama_kelas}</p>}
                </>
              ) : (
                <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center mb-3">
                  <User className="w-8 h-8 text-gray-400" />
                </div>
              )}
              <p className="text-xs font-semibold text-orange-700 mt-1">{position.posisi}</p>
              <span className="text-xs text-gray-400">{position.kategori}</span>
            </div>
          </CardContent>
        </Card>
        {editMode && (
          <div className="absolute -top-2 -right-2 flex gap-1">
            {canEdit && (
              <Button size="sm" variant="outline" className="w-7 h-7 p-0 bg-blue-500 hover:bg-blue-600 text-white"
                onClick={() => { setEditingPosition(position); setPositionDialogOpen(true); }}>
                <Edit className="w-3 h-3" />
              </Button>
            )}
            {canDelete && (
              <Button size="sm" variant="outline" className="w-7 h-7 p-0 bg-red-500 hover:bg-red-600 text-white"
                onClick={() => deleteMutation.mutate(position.id)}>
                <Trash2 className="w-3 h-3" />
              </Button>
            )}
          </div>
        )}
      </motion.div>
    );
  };

  const PositionFormDialog = () => {
    const [formData, setFormData] = useState(editingPosition || {
      posisi: '',
      kategori: 'Anggota',
      level: 4,
      urutan: 0,
      siswa_id: '',
      warna: 'orange',
    });

    return (
      <Dialog open={positionDialogOpen} onOpenChange={(open) => { setPositionDialogOpen(open); if (!open) setEditingPosition(null); }}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPosition ? 'Edit' : 'Tambah'} Posisi</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nama Posisi *</Label>
              <Input value={formData.posisi} onChange={(e) => setFormData({ ...formData, posisi: e.target.value })} placeholder="Contoh: Ketua Ekskul" />
            </div>
            <div>
              <Label>Kategori *</Label>
              <Select value={formData.kategori} onValueChange={(v) => setFormData({ ...formData, kategori: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pembina">Pembina</SelectItem>
                  <SelectItem value="Ketua">Ketua</SelectItem>
                  <SelectItem value="Wakil Ketua">Wakil Ketua</SelectItem>
                  <SelectItem value="Sekretaris">Sekretaris</SelectItem>
                  <SelectItem value="Bendahara">Bendahara</SelectItem>
                  <SelectItem value="Seksi">Seksi</SelectItem>
                  <SelectItem value="Anggota">Anggota</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Level Hierarki *</Label>
              <Input type="number" value={formData.level} onChange={(e) => setFormData({ ...formData, level: Number(e.target.value) })} min={1} />
              <p className="text-xs text-gray-400 mt-1">1 = paling atas (Ketua), angka lebih besar = level bawah</p>
            </div>
            <div>
              <Label>Siswa</Label>
              <Select value={formData.siswa_id || ''} onValueChange={(v) => setFormData({ ...formData, siswa_id: v === '__kosong__' ? '' : v })}>
                <SelectTrigger><SelectValue placeholder="Pilih Siswa" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__kosong__">— Kosong —</SelectItem>
                  {students.filter(s => !s.tanggal_keluar && !s.alasan_keluar).map(s => {
                    const kelas = classes.find(c => c.id === s.kelas_id);
                    return <SelectItem key={s.id} value={s.id}>{s.nama} {kelas ? `- ${kelas.nama_kelas}` : ''}</SelectItem>;
                  })}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Warna Kartu</Label>
              <Select value={formData.warna || 'orange'} onValueChange={(v) => setFormData({ ...formData, warna: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {WARNA_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Urutan Tampilan</Label>
              <Input type="number" value={formData.urutan} onChange={(e) => setFormData({ ...formData, urutan: Number(e.target.value) })} />
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={() => handleSavePosition(formData)} className="flex-1" disabled={!formData.posisi}>Simpan</Button>
              <Button variant="outline" onClick={() => setPositionDialogOpen(false)}>Batal</Button>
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
  const allLevels = [...new Set(ekskulPositions.map(p => p.level))].sort((a, b) => a - b);

  return (
    <div className="container mx-auto p-4 lg:p-6">
      <PageHeader
        title="Organisasi Ekstrakurikuler"
        description="Struktur kepengurusan organisasi ekstrakurikuler"
        actions={
          <div className="flex gap-2">
            {editMode && selectedEkskul && canCreate && (
              <Button onClick={() => { setEditingPosition(null); setPositionDialogOpen(true); }}>
                <Plus className="w-4 h-4 mr-2" /> Tambah Posisi
              </Button>
            )}
            {(canEdit || canDelete) && (
              <Button variant={editMode ? 'default' : 'outline'} onClick={() => setEditMode(!editMode)}>
                <Settings className="w-4 h-4 mr-2" />
                {editMode ? 'Selesai Edit' : 'Kelola Struktur'}
              </Button>
            )}
          </div>
        }
      />

      {/* Pilih Ekskul */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <Label className="mb-2 block">Pilih Ekstrakurikuler</Label>
          <Select value={selectedEkskul} onValueChange={setSelectedEkskul}>
            <SelectTrigger>
              <SelectValue placeholder="Pilih ekstrakurikuler untuk melihat struktur organisasi" />
            </SelectTrigger>
            <SelectContent>
              {extracurriculars.length === 0 && (
                <SelectItem value="__none__" disabled>Belum ada data ekstrakurikuler</SelectItem>
              )}
              {extracurriculars.map(e => (
                <SelectItem key={e.id} value={e.id}>
                  {e.nama_ekskul} {e.hari ? `(${e.hari})` : ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {extracurriculars.length === 0 && (
            <p className="text-sm text-gray-400 mt-2">
              Tambahkan data ekstrakurikuler terlebih dahulu di menu <strong>Ekskul & Kokurikuler → Ekstrakurikuler</strong>.
            </p>
          )}
        </CardContent>
      </Card>

      {selectedEkskul && (
        <>
          {/* Header Banner Ekskul */}
          <Card className={`mb-8 bg-gradient-to-r ${GRADIENT_MAP.orange} text-white`}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <Star className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{currentEkskul?.nama_ekskul}</h2>
                  <p className="text-orange-100 mt-1">
                    {currentEkskul?.hari && `${currentEkskul.hari}`}
                    {currentEkskul?.jam_mulai && ` · ${currentEkskul.jam_mulai}`}
                    {currentEkskul?.jam_selesai && ` - ${currentEkskul.jam_selesai}`}
                    {currentEkskul?.tempat && ` · ${currentEkskul.tempat}`}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {ekskulPositions.length === 0 ? (
            <Card>
              <CardContent className="text-center py-16 text-gray-400">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-30" />
                <p className="font-medium">Belum ada struktur organisasi untuk ekskul ini</p>
                {canCreate && (
                  <Button className="mt-4" onClick={() => { setEditMode(true); setEditingPosition(null); setPositionDialogOpen(true); }}>
                    <Plus className="w-4 h-4 mr-2" /> Tambah Posisi Pertama
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-8">
              {allLevels.map((lvl, i) => {
                const lvlPositions = getPositionsByLevel(lvl);
                const colors = ['via-orange-300', 'via-amber-300', 'via-yellow-300', 'via-lime-300'];
                const connectorColor = colors[i % colors.length];
                return (
                  <div key={lvl}>
                    {i === 0 ? (
                      <div className="flex flex-col items-center">
                        <div className="grid grid-cols-1 gap-4 w-full max-w-xs">
                          {lvlPositions.map((pos, idx) => (
                            <motion.div key={pos.id} initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}>
                              <PersonCard position={pos} person={students.find(s => s.id === pos.siswa_id)} />
                            </motion.div>
                          ))}
                        </div>
                        {allLevels.length > 1 && <div className="w-0.5 h-12 bg-gradient-to-b from-orange-400 to-orange-200 my-2" />}
                      </div>
                    ) : (
                      <div className="relative mt-2">
                        <div className={`absolute top-0 left-1/2 transform -translate-x-1/2 w-full h-0.5 bg-gradient-to-r from-transparent ${connectorColor} to-transparent`} />
                        <div className="flex flex-wrap justify-center gap-3 pt-8 px-4">
                          {lvlPositions.map((pos, idx) => (
                            <motion.div
                              key={pos.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.2 + idx * 0.1 }}
                              className="relative flex-shrink-0"
                              style={{ width: `calc(${100 / Math.min(lvlPositions.length, 5)}% - 12px)`, minWidth: '160px', maxWidth: '250px' }}
                            >
                              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-0.5 h-8 bg-gradient-to-b from-orange-300 to-transparent -translate-y-8" />
                              <PersonCard position={pos} person={students.find(s => s.id === pos.siswa_id)} />
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      <PositionFormDialog />

      {/* Detail Dialog Siswa */}
      <Dialog open={!!selectedStudent} onOpenChange={() => setSelectedStudent(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Profil Siswa</DialogTitle></DialogHeader>
          {selectedStudent && (
            <div className="space-y-4">
              <div className="flex flex-col items-center text-center pb-4 border-b">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center mb-4 shadow-lg overflow-hidden">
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
                    <p className="font-semibold">{classes.find(c => c.id === selectedStudent.kelas_id)?.nama_kelas || '-'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-xs text-gray-500">Jenis Kelamin</p>
                    <p className="font-semibold">{selectedStudent.jenis_kelamin || '-'}</p>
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