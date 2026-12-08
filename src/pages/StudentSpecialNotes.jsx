import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, MessageSquare, Search } from 'lucide-react';
import { toast } from 'sonner';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const colorOptions = [
  { value: 'yellow', label: 'Kuning', bg: 'bg-yellow-400' },
  { value: 'red',    label: 'Merah',  bg: 'bg-red-500' },
  { value: 'blue',   label: 'Biru',   bg: 'bg-blue-500' },
  { value: 'green',  label: 'Hijau',  bg: 'bg-green-500' },
  { value: 'purple', label: 'Ungu',   bg: 'bg-purple-500' },
];

const emptyForm = {
  student_id: '',
  note_content: '',
  is_active: true,
  start_date: '',
  end_date: '',
  color: 'yellow',
};

export default function StudentSpecialNotes() {
  const queryClient = useQueryClient();
  const { studentWord, classWord } = useSchoolTerminology();
  const { isViewOnly } = usePageLock('student_special_notes');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [filterKelas, setFilterKelas] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: notes = [], isLoading } = useQuery({
    queryKey: ['studentSpecialNotes'],
    queryFn: () => base44.entities.StudentSpecialNote.list(),
  });

  const getStudentName = (id) => students.find(s => s.id === id)?.nama || id;

  const filteredNotes = notes.filter(n => {
    const name = getStudentName(n.student_id).toLowerCase();
    const content = (n.note_content || '').toLowerCase();
    const q = search.toLowerCase();
    return name.includes(q) || content.includes(q);
  });

  const openAdd = () => {
    setForm(emptyForm);
    setFilterKelas('');
    setEditingId(null);
    setDialogOpen(true);
  };

  const openEdit = (note) => {
    // Set filter kelas dari siswa yang dipilih
    const student = students.find(s => s.id === note.student_id);
    setFilterKelas(student?.kelas_id || '');
    setForm({
      student_id: note.student_id || '',
      note_content: note.note_content || '',
      is_active: note.is_active !== false,
      start_date: note.start_date || '',
      end_date: note.end_date || '',
      color: note.color || 'yellow',
    });
    setEditingId(note.id);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.student_id || !form.note_content.trim()) {
      toast.error(`Pilih ${studentWord.toLowerCase()} dan isi catatan`);
      return;
    }
    setSaving(true);
    try {
      const data = {
        student_id: form.student_id,
        note_content: form.note_content,
        is_active: form.is_active,
        color: form.color,
        start_date: form.start_date || null,
        end_date: form.end_date || null,
      };
      if (editingId) {
        await base44.entities.StudentSpecialNote.update(editingId, data);
        toast.success('Catatan diperbarui');
      } else {
        await base44.entities.StudentSpecialNote.create(data);
        toast.success('Catatan berhasil ditambahkan');
      }
      queryClient.invalidateQueries({ queryKey: ['studentSpecialNotes'] });
      setDialogOpen(false);
    } catch (err) {
      toast.error('Gagal menyimpan: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    await base44.entities.StudentSpecialNote.delete(deleteId);
    toast.success('Catatan dihapus');
    queryClient.invalidateQueries({ queryKey: ['studentSpecialNotes'] });
    setDeleteId(null);
  };

  const today = new Date().toISOString().split('T')[0];
  const isNoteActive = (note) => {
    if (!note.is_active) return false;
    if (note.start_date && note.start_date > today) return false;
    if (note.end_date && note.end_date < today) return false;
    return true;
  };

  return (
    <div className="bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 min-h-screen p-6">
      <div className="max-w-5xl mx-auto">
        <PageHeader
          title={`Catatan Khusus ${studentWord}`}
          description={`Kelola catatan berjalan yang tampil di dashboard ${studentWord.toLowerCase()}`}
          actions={
            !isViewOnly && (
              <Button onClick={openAdd} className="bg-blue-600 hover:bg-blue-700 gap-2">
                <Plus className="w-4 h-4" /> Tambah Catatan
              </Button>
            )
          }
        />

        {/* Search */}
        <div className="relative mb-5">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder={`Cari nama ${studentWord.toLowerCase()} atau isi catatan...`}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 bg-white"
          />
        </div>

        {/* Notes List */}
        {isLoading ? (
          <div className="text-center py-10 text-gray-400">Memuat data...</div>
        ) : filteredNotes.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Belum ada catatan khusus</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredNotes.map(note => {
              const colorOpt = colorOptions.find(c => c.value === note.color) || colorOptions[0];
              const active = isNoteActive(note);
              return (
                <div key={note.id} className="bg-white rounded-xl shadow-sm p-4 flex items-start gap-4">
                  <div className={`w-3 h-3 rounded-full mt-1 flex-shrink-0 ${colorOpt.bg}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-semibold text-gray-800 text-sm">{getStudentName(note.student_id)}</span>
                      <Badge variant={active ? 'default' : 'secondary'} className="text-xs">
                        {active ? '✅ Aktif' : '⏸ Tidak Aktif'}
                      </Badge>
                      {note.start_date && <span className="text-xs text-gray-400">Mulai: {note.start_date}</span>}
                      {note.end_date && <span className="text-xs text-gray-400">Berakhir: {note.end_date}</span>}
                    </div>
                    <p className="text-gray-600 text-sm">{note.note_content}</p>
                  </div>
                  {!isViewOnly && (
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Button size="icon" variant="ghost" onClick={() => openEdit(note)} className="h-8 w-8 text-blue-500">
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => setDeleteId(note.id)} className="h-8 w-8 text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Catatan' : 'Tambah Catatan Khusus'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Filter {classWord}</Label>
              <Select
                value={filterKelas}
                onValueChange={v => {
                  setFilterKelas(v);
                  setForm(f => ({ ...f, student_id: '' }));
                }}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder={`Semua ${classWord.toLowerCase()}...`} />
                </SelectTrigger>
                <SelectContent className="max-h-60">
                  <SelectItem value="all">Semua {classWord}</SelectItem>
                  {classes.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.nama_kelas || c.nama}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Pilih {studentWord} *</Label>
              <Select value={form.student_id} onValueChange={v => setForm(f => ({ ...f, student_id: v }))}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder={`Pilih ${studentWord.toLowerCase()}...`} />
                </SelectTrigger>
                <SelectContent className="max-h-60">
                  {students
                    .filter(s => (!filterKelas || filterKelas === 'all' || s.kelas_id === filterKelas) && !s.tanggal_keluar && !s.alasan_keluar)
                    .map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.nama} {s.nis ? `(${s.nis})` : ''}</SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Isi Catatan *</Label>
              <Textarea
                placeholder="Tulis catatan yang akan tampil sebagai teks berjalan..."
                value={form.note_content}
                onChange={e => setForm(f => ({ ...f, note_content: e.target.value }))}
                className="mt-1 h-24"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Warna</Label>
                <Select value={form.color} onValueChange={v => setForm(f => ({ ...f, color: v }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {colorOptions.map(c => (
                      <SelectItem key={c.value} value={c.value}>
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${c.bg}`} />
                          {c.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col justify-end pb-1">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={form.is_active}
                    onCheckedChange={v => setForm(f => ({ ...f, is_active: v }))}
                    id="is-active"
                  />
                  <Label htmlFor="is-active">Aktif</Label>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tanggal Mulai (opsional)</Label>
                <Input type="date" value={form.start_date} onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))} className="mt-1" />
              </div>
              <div>
                <Label>Tanggal Berakhir (opsional)</Label>
                <Input type="date" value={form.end_date} onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))} className="mt-1" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700">
              {saving ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={v => !v && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Catatan?</AlertDialogTitle>
            <AlertDialogDescription>Catatan ini akan dihapus permanen.</AlertDialogDescription>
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