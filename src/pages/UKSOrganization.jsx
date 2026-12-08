import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { User, Users, Plus, Edit, Trash2, HeartPulse, Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolType from '@/hooks/useSchoolType';

const COLOR_OPTIONS = [
  { value: 'blue', label: 'Biru' },
  { value: 'green', label: 'Hijau' },
  { value: 'indigo', label: 'Indigo' },
  { value: 'purple', label: 'Ungu' },
  { value: 'pink', label: 'Pink' },
  { value: 'cyan', label: 'Cyan' },
  { value: 'amber', label: 'Kuning' },
  { value: 'teal', label: 'Teal' },
  { value: 'red', label: 'Merah' },
  { value: 'slate', label: 'Abu' },
];

const LEVEL_COLORS = { 1: 'blue', 2: 'green', 3: 'indigo', 4: 'purple', 5: 'teal' };

const defaultForm = {
  member_name: '',
  position: '',
  member_type: 'teacher',
  level: 1,
  warna: 'blue',
  description: '',
  photo_url: '',
  order: 0,
};

export default function UKSOrganization() {
  const { isViewOnly, canCreate, canEdit, canDelete } = usePageLock('uks_organization');
  const { uksWord } = useSchoolType();
  const queryClient = useQueryClient();
  const [editMode, setEditMode] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState(defaultForm);

  const { data: orgMembers = [], isLoading } = useQuery({
    queryKey: ['uksOrganization'],
    queryFn: () => base44.entities.UKSOrganization.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.UKSOrganization.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['uksOrganization'] });
      toast.success('Anggota berhasil ditambahkan');
      handleClose();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.UKSOrganization.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['uksOrganization'] });
      toast.success('Data berhasil diperbarui');
      handleClose();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.UKSOrganization.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['uksOrganization'] });
      toast.success('Anggota berhasil dihapus');
    },
  });

  const handleOpen = (member = null) => {
    if (member) {
      setEditData(member);
      setForm({
        member_name: member.member_name || '',
        position: member.position || '',
        member_type: member.member_type || 'teacher',
        level: member.level || 1,
        warna: member.warna || 'blue',
        description: member.description || '',
        photo_url: member.photo_url || '',
        order: member.order || 0,
      });
    } else {
      setEditData(null);
      setForm(defaultForm);
    }
    setShowForm(true);
  };

  const handleClose = () => {
    setShowForm(false);
    setEditData(null);
    setForm(defaultForm);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editData) {
      updateMutation.mutate({ id: editData.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const sorted = [...orgMembers].sort((a, b) => {
    if ((a.level || 1) !== (b.level || 1)) return (a.level || 1) - (b.level || 1);
    return (a.order || 0) - (b.order || 0);
  });

  const levels = [...new Set(sorted.map(m => m.level || 1))].sort((a, b) => a - b);

  const getMembersByLevel = (level) => sorted.filter(m => (m.level || 1) === level);

  const PersonCard = ({ member }) => {
    const color = member.warna || LEVEL_COLORS[member.level || 1] || 'blue';
    return (
      <motion.div whileHover={{ scale: editMode ? 1 : 1.05 }} whileTap={{ scale: 0.98 }} className="relative">
        <Card className={`border-2 hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-white to-${color}-50 border-${color}-100`}>
          <CardContent className="p-4 flex flex-col items-center text-center">
            {member.photo_url ? (
              <img
                src={member.photo_url}
                alt={member.member_name}
                className="w-16 h-16 rounded-full object-cover mb-3 shadow-lg"
              />
            ) : (
              <div className={`w-16 h-16 rounded-full bg-gradient-to-br from-${color}-400 to-${color}-600 flex items-center justify-center mb-3 shadow-lg`}>
                {member.member_type === 'student'
                  ? <Users className="w-8 h-8 text-white" />
                  : <User className="w-8 h-8 text-white" />
                }
              </div>
            )}
            <h3 className="font-bold text-sm mb-1 text-gray-800">{member.member_name}</h3>
            <p className={`text-xs font-semibold text-${color}-700 mb-1`}>{member.position}</p>
            {member.description && (
              <p className="text-xs text-gray-500">{member.description}</p>
            )}
          </CardContent>
        </Card>
        {editMode && !isViewOnly && (
          <div className="absolute -top-2 -right-2 flex gap-1">
            <Button
              size="sm"
              variant="outline"
              className="w-7 h-7 p-0 bg-blue-500 hover:bg-blue-600 text-white border-0"
              onClick={() => handleOpen(member)}
              disabled={!canEdit}
            >
              <Edit className="w-3 h-3" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="w-7 h-7 p-0 bg-red-500 hover:bg-red-600 text-white border-0"
              onClick={() => deleteMutation.mutate(member.id)}
              disabled={!canDelete}
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        )}
      </motion.div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 lg:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Struktur Organisasi {uksWord}</h1>
          <p className="text-gray-500 mt-1">Susunan kepengurusan Unit Kesehatan {uksWord === 'UKM' ? 'Madrasah' : 'Sekolah'}</p>
        </div>
        <div className="flex gap-2">
          {editMode && !isViewOnly && (
            <Button onClick={() => handleOpen()} className="bg-green-600 hover:bg-green-700 gap-2" disabled={!canCreate}>
              <Plus className="w-4 h-4" />
              Tambah Anggota
            </Button>
          )}
          {!isViewOnly && (
            <Button
              variant={editMode ? 'default' : 'outline'}
              onClick={() => setEditMode(!editMode)}
            >
              <Settings className="w-4 h-4 mr-2" />
              {editMode ? 'Selesai Edit' : 'Kelola Struktur'}
            </Button>
          )}
        </div>
      </div>

      {/* Banner */}
      <Card className="mb-8 bg-gradient-to-r from-green-600 to-teal-700 text-white">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <HeartPulse className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Unit Kesehatan {uksWord === 'UKM' ? 'Madrasah' : 'Sekolah'} ({uksWord})</h2>
              <p className="text-green-100 mt-1 text-sm">Trias {uksWord} — Pendidikan, Pelayanan &amp; Pembinaan Kesehatan</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {orgMembers.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <HeartPulse className="w-14 h-14 mx-auto mb-4 opacity-30" />
          <p className="font-medium text-lg">Belum ada data struktur organisasi UKS</p>
          <p className="text-sm mt-1">Klik "Kelola Struktur" lalu "Tambah Anggota" untuk memulai</p>
        </div>
      ) : (
        <div className="space-y-8">
          {levels.map((level, levelIdx) => {
            const members = getMembersByLevel(level);
            const lineColors = ['blue', 'green', 'indigo', 'purple', 'teal'];
            const lineColor = lineColors[(level - 1) % lineColors.length];
            return (
              <div key={level}>
                {/* Connector from previous level */}
                {levelIdx > 0 && (
                  <div className="flex flex-col items-center mb-2">
                    <div className="w-0.5 h-8 bg-gradient-to-b from-gray-300 to-gray-200" />
                  </div>
                )}
                <div className="relative">
                  {levelIdx > 0 && (
                    <div className={`absolute top-0 left-1/2 transform -translate-x-1/2 w-full h-0.5 bg-gradient-to-r from-transparent via-${lineColor}-300 to-transparent`} />
                  )}
                  <div
                    className={`flex flex-wrap justify-center gap-4 ${levelIdx > 0 ? 'pt-8' : ''}`}
                  >
                    {members.map((member, idx) => (
                      <motion.div
                        key={member.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: levelIdx * 0.2 + idx * 0.08 }}
                        className="relative flex-shrink-0"
                        style={{
                          width: level === 1
                            ? '240px'
                            : `calc(${100 / Math.min(members.length, level === 2 ? 4 : 5)}% - 16px)`,
                          minWidth: level === 1 ? '220px' : '160px',
                          maxWidth: level === 1 ? '280px' : '260px',
                        }}
                      >
                        {levelIdx > 0 && (
                          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-0.5 h-8 bg-gradient-to-b from-gray-300 to-transparent -translate-y-8" />
                        )}
                        <PersonCard member={member} />
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={handleClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editData ? 'Edit Anggota' : 'Tambah Anggota UKS'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div>
              <Label>Nama Lengkap *</Label>
              <Input
                value={form.member_name}
                onChange={e => setForm({ ...form, member_name: e.target.value })}
                placeholder="Nama anggota"
                required
              />
            </div>
            <div>
              <Label>Jabatan *</Label>
              <Input
                value={form.position}
                onChange={e => setForm({ ...form, position: e.target.value })}
                placeholder="Contoh: Kepala Sekolah, Pembina UKS, Kader UKS..."
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Unsur *</Label>
                <Select value={form.member_type} onValueChange={v => setForm({ ...form, member_type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="teacher">Guru</SelectItem>
                    <SelectItem value="student">Siswa</SelectItem>
                    <SelectItem value="other">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Level Hierarki *</Label>
                <Select value={String(form.level)} onValueChange={v => setForm({ ...form, level: Number(v) })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Level 1 (Teratas)</SelectItem>
                    <SelectItem value="2">Level 2</SelectItem>
                    <SelectItem value="3">Level 3</SelectItem>
                    <SelectItem value="4">Level 4</SelectItem>
                    <SelectItem value="5">Level 5</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Warna Kartu</Label>
                <Select value={form.warna} onValueChange={v => setForm({ ...form, warna: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {COLOR_OPTIONS.map(c => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Urutan Tampilan</Label>
                <Input
                  type="number"
                  value={form.order}
                  onChange={e => setForm({ ...form, order: Number(e.target.value) })}
                  placeholder="0"
                />
              </div>
            </div>
            <div>
              <Label>Deskripsi / Tugas</Label>
              <Input
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Contoh: Pembina UKS, bertanggung jawab atas..."
              />
            </div>
            <div>
              <Label>URL Foto (opsional)</Label>
              <Input
                value={form.photo_url}
                onChange={e => setForm({ ...form, photo_url: e.target.value })}
                placeholder="https://..."
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={handleClose}>Batal</Button>
              <Button type="submit" className="bg-green-600 hover:bg-green-700">
                {editData ? 'Simpan Perubahan' : 'Tambah Anggota'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}