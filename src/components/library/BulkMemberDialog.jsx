import React, { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Users, CheckSquare, Square, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';

export default function BulkMemberDialog({ isOpen, onClose, students, classes, existingMembers, onSuccess }) {
  const [selectedKelas, setSelectedKelas] = useState('');
  const [tanggalDaftar, setTanggalDaftar] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [nomorAwalPrefix, setNomorAwalPrefix] = useState('A');
  const [nomorAwalAngka, setNomorAwalAngka] = useState('1');
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [loading, setLoading] = useState(false);

  // Siswa di kelas yang dipilih
  const studentsInClass = useMemo(() => {
    if (!selectedKelas) return [];
    return students.filter(s => s.kelas_id === selectedKelas);
  }, [students, selectedKelas]);

  // Siswa yang sudah jadi anggota
  const existingMemberSiswaIds = useMemo(() => {
    return new Set(existingMembers.filter(m => m.tipe_anggota === 'Siswa').map(m => m.siswa_id));
  }, [existingMembers]);

  // Siswa yang belum jadi anggota
  const eligibleStudents = useMemo(() => {
    return studentsInClass.filter(s => !existingMemberSiswaIds.has(s.id));
  }, [studentsInClass, existingMemberSiswaIds]);

  const alreadyMemberCount = studentsInClass.length - eligibleStudents.length;

  const handleKelasChange = (val) => {
    setSelectedKelas(val);
    setSelectedStudentIds([]);
  };

  const toggleStudent = (id) => {
    setSelectedStudentIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selectedStudentIds.length === eligibleStudents.length) {
      setSelectedStudentIds([]);
    } else {
      setSelectedStudentIds(eligibleStudents.map(s => s.id));
    }
  };

  const handleSubmit = async () => {
    if (selectedStudentIds.length === 0) {
      toast.error('Pilih minimal 1 siswa');
      return;
    }

    setLoading(true);
    try {
      const angka = parseInt(nomorAwalAngka) || 1;
      const records = selectedStudentIds.map((siswaId, idx) => ({
        nomor_anggota: `${nomorAwalPrefix}${String(angka + idx).padStart(3, '0')}`,
        tipe_anggota: 'Siswa',
        siswa_id: siswaId,
        tanggal_daftar: tanggalDaftar,
        status: 'Aktif',
      }));

      await base44.entities.LibraryMember.bulkCreate(records);
      toast.success(`${records.length} anggota berhasil ditambahkan`);
      onSuccess();
      handleClose();
    } catch (err) {
      toast.error('Gagal menambahkan anggota massal');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedKelas('');
    setSelectedStudentIds([]);
    setNomorAwalPrefix('A');
    setNomorAwalAngka('1');
    setTanggalDaftar(format(new Date(), 'yyyy-MM-dd'));
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-blue-700">
            👥 Tambah Anggota Massal per Kelas
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Pilih Kelas */}
          <div>
            <Label>Pilih Kelas *</Label>
            <Select value={selectedKelas} onValueChange={handleKelasChange}>
              <SelectTrigger><SelectValue placeholder="Pilih kelas..." /></SelectTrigger>
              <SelectContent>
                {classes.map(k => (
                  <SelectItem key={k.id} value={k.id}>{k.nama_kelas}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Tanggal Daftar */}
          <div>
            <Label>Tanggal Daftar *</Label>
            <Input type="date" value={tanggalDaftar} onChange={e => setTanggalDaftar(e.target.value)} />
          </div>

          {/* Format Nomor Anggota */}
          <div>
            <Label>Format Nomor Anggota</Label>
            <div className="flex gap-2 items-center">
              <Input
                value={nomorAwalPrefix}
                onChange={e => setNomorAwalPrefix(e.target.value)}
                placeholder="Prefix"
                className="w-24"
              />
              <span className="text-gray-400">+</span>
              <Input
                type="number"
                value={nomorAwalAngka}
                onChange={e => setNomorAwalAngka(e.target.value)}
                placeholder="Angka awal"
                className="w-32"
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Contoh: prefix "<strong>{nomorAwalPrefix}</strong>", angka awal <strong>{nomorAwalAngka}</strong> → {nomorAwalPrefix}{String(parseInt(nomorAwalAngka)||1).padStart(3,'0')}, {nomorAwalPrefix}{String((parseInt(nomorAwalAngka)||1)+1).padStart(3,'0')}, ...
            </p>
          </div>

          {/* Daftar Siswa */}
          {selectedKelas && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Pilih Siswa</Label>
                <div className="flex items-center gap-2">
                  {alreadyMemberCount > 0 && (
                    <Badge variant="secondary" className="text-xs">{alreadyMemberCount} sudah anggota</Badge>
                  )}
                  {eligibleStudents.length > 0 && (
                    <button
                      onClick={toggleAll}
                      className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                    >
                      {selectedStudentIds.length === eligibleStudents.length
                        ? <><Square className="w-3 h-3" />Batal semua</>
                        : <><CheckSquare className="w-3 h-3" />Pilih semua</>
                      }
                    </button>
                  )}
                </div>
              </div>

              {eligibleStudents.length === 0 ? (
                <div className="text-center py-6 text-gray-400 bg-gray-50 rounded-lg">
                  {studentsInClass.length === 0
                    ? 'Tidak ada siswa di kelas ini'
                    : 'Semua siswa di kelas ini sudah menjadi anggota'}
                </div>
              ) : (
                <div className="border rounded-lg overflow-hidden max-h-52 overflow-y-auto">
                  {eligibleStudents.map((student, idx) => {
                    const checked = selectedStudentIds.includes(student.id);
                    const previewNo = checked
                      ? `${nomorAwalPrefix}${String((parseInt(nomorAwalAngka)||1) + selectedStudentIds.indexOf(student.id)).padStart(3,'0')}`
                      : null;
                    return (
                      <label
                        key={student.id}
                        className={`flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-blue-50 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'} ${checked ? 'bg-blue-50' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleStudent(student.id)}
                          className="w-4 h-4 accent-blue-600"
                        />
                        <span className="flex-1 text-sm font-medium text-gray-800">{student.nama}</span>
                        <span className="text-xs text-gray-400">{student.nis}</span>
                        {previewNo && (
                          <Badge className="bg-blue-100 text-blue-700 text-xs">{previewNo}</Badge>
                        )}
                      </label>
                    );
                  })}
                </div>
              )}

              {selectedStudentIds.length > 0 && (
                <p className="text-sm text-blue-600 mt-2 font-medium">
                  {selectedStudentIds.length} siswa dipilih
                </p>
              )}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={handleClose} disabled={loading}>Batal</Button>
            <Button
              onClick={handleSubmit}
              disabled={loading || selectedStudentIds.length === 0}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Memproses...</> : <><Users className="w-4 h-4 mr-2" />Tambah {selectedStudentIds.length > 0 ? selectedStudentIds.length : ''} Anggota</>}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}