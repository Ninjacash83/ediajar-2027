import React, { useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus } from 'lucide-react';
import { formatSubjectLabel } from '@/hooks/useSubjectLabel';

export default function GradeInputDialog({
  open, onOpenChange, editingId, formData, setFormData,
  classes, subjects, filteredSubjects, students, academicYears, previousYear, activeYear,
  numTugas, setNumTugas, numUH, setNumUH, numPraktek, setNumPraktek,
  onSubmit, isProcessing, onClose, schedules = [], teachers = [], isAdmin = false
}) {
  const baseSubjectList = filteredSubjects || subjects;
  const subjectList = useMemo(() => {
    if (formData.kelas_id) {
      const scheduledMapelIds = new Set(
        schedules.filter(s => s.kelas_id === formData.kelas_id && s.mapel_id && (s.jenis_slot === 'Pelajaran' || !s.jenis_slot)).map(s => s.mapel_id)
      );
      return baseSubjectList.filter(s => scheduledMapelIds.has(s.id));
    }
    return baseSubjectList;
  }, [baseSubjectList, formData.kelas_id, schedules]);
  const classStudents = students
    .filter(s => s.kelas_id === formData.kelas_id && !s.tanggal_keluar && !s.alasan_keluar)
    .sort((a, b) => a.nama.localeCompare(b.nama));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editingId ? 'Edit Nilai Siswa' : 'Input Nilai Siswa'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Kelas *</Label>
              <Select value={formData.kelas_id} onValueChange={(v) => setFormData({ ...formData, kelas_id: v, siswa_id: '' })}>
                <SelectTrigger><SelectValue placeholder="Pilih Kelas" /></SelectTrigger>
                <SelectContent>
                  {classes.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>{cls.nama_kelas}{cls.jurusan ? ` - ${cls.jurusan}` : ''}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Siswa *</Label>
              <Select value={formData.siswa_id} onValueChange={(v) => setFormData({ ...formData, siswa_id: v })} disabled={!formData.kelas_id}>
                <SelectTrigger><SelectValue placeholder="Pilih Siswa" /></SelectTrigger>
                <SelectContent>
                  {classStudents.map((student) => (
                    <SelectItem key={student.id} value={student.id}>{student.nama}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Mata Pelajaran *</Label>
              <Select value={formData.mapel_id} onValueChange={(v) => setFormData({ ...formData, mapel_id: v })}>
                <SelectTrigger><SelectValue placeholder="Pilih Mapel" /></SelectTrigger>
                <SelectContent>
                  {subjectList.map((subj) => (
                    <SelectItem key={subj.id} value={subj.id}>{formatSubjectLabel(subj, teachers, isAdmin)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Semester *</Label>
              <Select value={formData.semester} onValueChange={(v) => setFormData({ ...formData, semester: v })}>
                <SelectTrigger><SelectValue placeholder="Pilih Semester" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Ganjil">Ganjil</SelectItem>
                  <SelectItem value="Genap">Genap</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2">
              <Label>Tahun Ajaran *</Label>
              <Select value={formData.tahun_ajaran || previousYear} onValueChange={(v) => setFormData({ ...formData, tahun_ajaran: v })}>
                <SelectTrigger><SelectValue placeholder="Pilih Tahun Ajaran" /></SelectTrigger>
                <SelectContent>
                  {academicYears.map(year => (
                    <SelectItem key={year} value={year}>{year}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500 mt-1">Tahun ajaran aktif: {activeYear}</p>
            </div>
          </div>

          <Tabs defaultValue="tugas" className="w-full border-t pt-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="tugas">Tugas</TabsTrigger>
              <TabsTrigger value="uh">UH</TabsTrigger>
              <TabsTrigger value="praktek">Praktek</TabsTrigger>
              <TabsTrigger value="ujian">Ujian</TabsTrigger>
            </TabsList>

            <TabsContent value="tugas" className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                {Array.from({ length: numTugas }).map((_, idx) => (
                  <div key={`tugas${idx + 1}`}>
                    <Label>Tugas {idx + 1}</Label>
                    <Input type="number" min="0" max="100" value={formData[`tugas${idx + 1}`]} onChange={(e) => setFormData({ ...formData, [`tugas${idx + 1}`]: e.target.value })} />
                  </div>
                ))}
                {numTugas < 10 && (
                  <div className="flex items-end">
                    <Button type="button" variant="outline" onClick={() => setNumTugas(prev => Math.min(prev + 1, 10))} className="w-full">
                      <Plus className="w-4 h-4 mr-2" />Tambah Kolom
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="uh" className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                {Array.from({ length: numUH }).map((_, idx) => (
                  <div key={`uh${idx + 1}`}>
                    <Label>UH {idx + 1}</Label>
                    <Input type="number" min="0" max="100" value={formData[`uh${idx + 1}`]} onChange={(e) => setFormData({ ...formData, [`uh${idx + 1}`]: e.target.value })} />
                  </div>
                ))}
                {numUH < 10 && (
                  <div className="flex items-end">
                    <Button type="button" variant="outline" onClick={() => setNumUH(prev => Math.min(prev + 1, 10))} className="w-full">
                      <Plus className="w-4 h-4 mr-2" />Tambah Kolom
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="praktek" className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                {Array.from({ length: numPraktek }).map((_, idx) => (
                  <div key={`praktek${idx + 1}`}>
                    <Label>Praktek {idx + 1}</Label>
                    <Input type="number" min="0" max="100" value={formData[`praktek${idx + 1}`]} onChange={(e) => setFormData({ ...formData, [`praktek${idx + 1}`]: e.target.value })} />
                  </div>
                ))}
                {numPraktek < 10 && (
                  <div className="flex items-end">
                    <Button type="button" variant="outline" onClick={() => setNumPraktek(prev => Math.min(prev + 1, 10))} className="w-full">
                      <Plus className="w-4 h-4 mr-2" />Tambah Kolom
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="ujian" className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>ASTS (Tengah Semester)</Label>
                  <Input type="number" min="0" max="100" value={formData.nilai_asts} onChange={(e) => setFormData({ ...formData, nilai_asts: e.target.value })} />
                </div>
                <div>
                  <Label>ASAS (Akhir Semester)</Label>
                  <Input type="number" min="0" max="100" value={formData.nilai_asas} onChange={(e) => setFormData({ ...formData, nilai_asas: e.target.value })} />
                </div>
                <div>
                  <Label>ASAT (Akhir Tahun)</Label>
                  <Input type="number" min="0" max="100" value={formData.nilai_asat} onChange={(e) => setFormData({ ...formData, nilai_asat: e.target.value })} />
                </div>
                <div>
                  <Label>ASAJ (Akhir Jenjang / PSAJ Kelas 9)</Label>
                  <Input type="number" min="0" max="100" value={formData.nilai_asaj} onChange={(e) => setFormData({ ...formData, nilai_asaj: e.target.value })} />
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose} disabled={isProcessing}>Batal</Button>
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={isProcessing}>
              {editingId ? 'Simpan Perubahan' : 'Simpan Nilai'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}