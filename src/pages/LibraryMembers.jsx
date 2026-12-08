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
import { Plus, CreditCard, Users } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import MemberCardPrint from '@/components/library/MemberCardPrint';
import BulkMemberDialog from '@/components/library/BulkMemberDialog';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const initialFormState = {
  nomor_anggota: '',
  tipe_anggota: 'Siswa',
  siswa_id: '',
  guru_id: '',
  tanggal_daftar: format(new Date(), 'yyyy-MM-dd'),
  status: 'Aktif'
};

export default function LibraryMembers() {
  const { canCreate, canEdit, canDelete } = usePageLock('library_members');
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [showCardDialog, setShowCardDialog] = useState(false);
  const [selectedCardMember, setSelectedCardMember] = useState(null);
  const [showBulkDialog, setShowBulkDialog] = useState(false);
  const { studentWord, teacherWord, classWord } = useSchoolTerminology();
  
  const queryClient = useQueryClient();

  const { data: members = [], isLoading } = useQuery({
    queryKey: ['libraryMembers'],
    queryFn: () => base44.entities.LibraryMember.list()
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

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

  const handleCreateOrUpdate = async (data, isEdit, id) => {
    if (isEdit) {
      await updateWithProgress(id, data, (id, data) => base44.entities.LibraryMember.update(id, data), {
        title: 'Memperbarui Anggota',
        successMessage: 'Anggota berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['libraryMembers'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.LibraryMember.create(data), {
        title: 'Menambah Anggota',
        successMessage: 'Anggota berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['libraryMembers'] }); handleClose(); }
      });
    }
  };

  const handleDeleteMember = async (id) => {
    setDeleteDialogOpen(false);
    try {
      await deleteWithProgress(id, (id) => base44.entities.LibraryMember.delete(id), {
        title: 'Menghapus Anggota',
        successMessage: 'Anggota berhasil dihapus',
        errorMessage: 'Gagal menghapus anggota. Anggota ini mungkin masih memiliki peminjaman aktif.',
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['libraryMembers'] })
      });
    } catch (error) {
      console.error('Error deleting member:', error);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
  };

  const handleEdit = (member) => {
    setFormData(member);
    setEditingId(member.id);
    setIsOpen(true);
  };

  const handleDelete = (member) => {
    setSelectedMember(member);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleCreateOrUpdate(formData, !!editingId, editingId);
  };

  const getMemberName = (member) => {
    if (member.tipe_anggota === 'Siswa') {
      const student = students.find(s => s.id === member.siswa_id);
      return student?.nama || '-';
    } else {
      const teacher = teachers.find(t => t.id === member.guru_id);
      return teacher?.nama || '-';
    }
  };

  const filteredMembers = members.filter(m => {
    if (filterType !== 'all' && m.tipe_anggota !== filterType) return false;
    return true;
  });

  const handleShowCard = (member) => {
    setSelectedCardMember(member);
    setShowCardDialog(true);
  };

  const printMemberCard = (member) => {
    const printWindow = window.open('', '_blank');
    const memberName = getMemberName(member);
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Kartu Anggota Perpustakaan</title>
        <style>
          @page { size: 85.6mm 53.98mm; margin: 0; }
          body { 
            font-family: 'Segoe UI', Arial, sans-serif; 
            margin: 0;
            padding: 10mm;
            background: #f5f5f5;
          }
          .card-container {
            width: 85.6mm;
            height: 53.98mm;
            margin-bottom: 5mm;
          }
          .card {
            width: 100%;
            height: 100%;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            position: relative;
            page-break-after: always;
          }
          /* DEPAN KARTU */
          .card-front {
            background: linear-gradient(135deg, #0f766e 0%, #047857 50%, #065f46 100%);
            color: white;
            padding: 12px;
            position: relative;
          }
          .card-front::before {
            content: '';
            position: absolute;
            top: 0;
            right: 0;
            width: 150px;
            height: 150px;
            background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
            border-radius: 50%;
            transform: translate(30%, -30%);
          }
          .card-header {
            text-align: center;
            margin-bottom: 10px;
            position: relative;
            z-index: 1;
          }
          .logo {
            width: 35px;
            height: 35px;
            background: white;
            border-radius: 50%;
            margin: 0 auto 6px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
          }
          .card-header h1 {
            margin: 0;
            font-size: 11px;
            font-weight: bold;
            letter-spacing: 0.5px;
            text-shadow: 1px 1px 2px rgba(0,0,0,0.2);
          }
          .card-header h2 {
            margin: 2px 0 0 0;
            font-size: 13px;
            font-weight: 800;
            letter-spacing: 1px;
            text-shadow: 1px 1px 2px rgba(0,0,0,0.2);
          }
          .card-body {
            background: white;
            border-radius: 6px;
            padding: 10px;
            position: relative;
            z-index: 1;
          }
          .member-info {
            color: #1f2937;
            font-size: 9px;
            line-height: 1.6;
          }
          .info-row {
            display: flex;
            margin-bottom: 4px;
          }
          .info-label {
            width: 70px;
            font-weight: 600;
            color: #047857;
          }
          .info-value {
            flex: 1;
            color: #1f2937;
            font-weight: 500;
          }
          .member-id {
            background: linear-gradient(135deg, #047857 0%, #065f46 100%);
            color: white;
            padding: 6px 10px;
            border-radius: 4px;
            text-align: center;
            font-weight: bold;
            font-size: 14px;
            letter-spacing: 1px;
            margin-top: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          }
          .barcode-container {
            text-align: center;
            margin-top: 8px;
            padding: 6px;
            background: white;
            border-radius: 4px;
          }
          .barcode {
            width: 160px;
            height: 35px;
            margin: 0 auto;
            background: repeating-linear-gradient(90deg, #000 0px, #000 2px, #fff 2px, #fff 4px);
            border: 1px solid #ddd;
          }
          .barcode-text {
            font-size: 8px;
            color: #666;
            margin-top: 2px;
            font-family: monospace;
            letter-spacing: 2px;
          }
          
          /* BELAKANG KARTU */
          .card-back {
            background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
            padding: 12px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
          }
          .rules-title {
            text-align: center;
            color: #047857;
            font-size: 12px;
            font-weight: bold;
            margin-bottom: 8px;
            padding-bottom: 6px;
            border-bottom: 2px solid #047857;
          }
          .rules-list {
            list-style: none;
            padding: 0;
            margin: 0;
            color: #1f2937;
            font-size: 8px;
            line-height: 1.5;
          }
          .rules-list li {
            margin-bottom: 4px;
            padding-left: 12px;
            position: relative;
          }
          .rules-list li::before {
            content: '✓';
            position: absolute;
            left: 0;
            color: #047857;
            font-weight: bold;
            font-size: 10px;
          }
          .card-footer {
            text-align: center;
            margin-top: 8px;
            padding-top: 8px;
            border-top: 1px solid #047857;
          }
          .footer-text {
            font-size: 7px;
            color: #047857;
            font-weight: 600;
          }
          .footer-logo {
            font-size: 18px;
            margin-top: 4px;
          }
          
          @media print {
            body { 
              padding: 0;
              background: white;
            }
            .card {
              box-shadow: none;
            }
          }
        </style>
      </head>
      <body>
        <!-- DEPAN KARTU -->
        <div class="card-container">
          <div class="card card-front">
            <div class="card-header">
              <div class="logo">📚</div>
              <h1>KARTU ANGGOTA PERPUSTAKAAN</h1>
              <h2>SMP ADZ DZAKIRIN</h2>
            </div>
            <div class="card-body">
              <div class="member-info">
                <div class="info-row">
                  <span class="info-label">Nama</span>
                  <span class="info-value">: ${memberName || '-'}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Tipe</span>
                  <span class="info-value">: ${member.tipe_anggota}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Tgl Daftar</span>
                  <span class="info-value">: ${format(new Date(member.tanggal_daftar), 'dd/MM/yyyy')}</span>
                </div>
              </div>
              <div class="member-id">${member.nomor_anggota}</div>
            </div>
            <div class="barcode-container">
              <div class="barcode"></div>
              <div class="barcode-text">${member.nomor_anggota}</div>
            </div>
          </div>
        </div>

        <!-- BELAKANG KARTU -->
        <div class="card-container">
          <div class="card card-back">
            <div>
              <div class="rules-title">PERATURAN PEMINJAMAN</div>
              <ul class="rules-list">
                <li>Kartu anggota wajib dibawa saat berkunjung ke perpustakaan</li>
                <li>Peminjaman maksimal 3 buku dalam waktu bersamaan</li>
                <li>Masa peminjaman buku adalah 7 hari kerja</li>
                <li>Perpanjangan peminjaman dapat dilakukan 1 kali dengan maksimal 7 hari</li>
                <li>Denda keterlambatan Rp 1.000 per hari per buku</li>
                <li>Buku yang hilang atau rusak wajib diganti dengan buku yang sama atau senilai</li>
                <li>Menjaga ketenangan dan kebersihan di area perpustakaan</li>
                <li>Dilarang makan dan minum di dalam perpustakaan</li>
                <li>Kartu anggota tidak dapat dipinjamkan kepada orang lain</li>
                <li>Anggota yang menunggak akan diblokir hingga menyelesaikan kewajibannya</li>
              </ul>
            </div>
            <div class="card-footer">
              <div class="footer-logo">📖</div>
              <div class="footer-text">
                "Membaca Adalah Jendela Dunia"<br>
                Perpustakaan SMP Adz Dzakirin
              </div>
            </div>
          </div>
        </div>
        
        <script>
          window.onload = function() {
            window.print();
          }
        </script>
      </body>
      </html>
    `);
    
    printWindow.document.close();
  };

  const columns = [
    { header: 'No. Anggota', render: (row) => (
      <span className="font-bold text-purple-700">{row.nomor_anggota}</span>
    )},
    { header: 'Nama', render: (row) => getMemberName(row) },
    { header: 'Tipe', render: (row) => (
      <Badge className={row.tipe_anggota === 'Siswa' ? 'bg-blue-600' : 'bg-green-600'}>
        {row.tipe_anggota}
      </Badge>
    )},
    { header: 'Tanggal Daftar', render: (row) => format(new Date(row.tanggal_daftar), 'dd/MM/yyyy') },
    { header: 'Status', render: (row) => (
      <Badge variant={row.status === 'Aktif' ? 'default' : 'secondary'}>{row.status}</Badge>
    )}
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <PageHeader 
          title="👥 Manajemen Anggota" 
          description="Kelola anggota perpustakaan"
          actions={
            canCreate && (
              <div className="flex gap-2">
                <Button onClick={() => setShowBulkDialog(true)} variant="outline" className="border-blue-300 text-blue-700 hover:bg-blue-50">
                  <Users className="w-4 h-4 mr-2" />
                  Tambah per {classWord}
                </Button>
                <Button onClick={() => setIsOpen(true)} className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-md">
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Anggota
                </Button>
              </div>
            )
          }
        />

        <div className="mb-6">
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-56 bg-white shadow-sm border-2">
              <SelectValue placeholder="Filter Tipe" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Tipe</SelectItem>
              <SelectItem value="Siswa">{studentWord}</SelectItem>
              <SelectItem value="Guru">{teacherWord}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <DataTable
          columns={columns}
          data={filteredMembers}
          isLoading={isLoading}
          onEdit={canEdit ? handleEdit : undefined}
          onDelete={canDelete ? handleDelete : undefined}
          actions={(row) => (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleShowCard(row)}
              className="h-8 w-8 text-purple-600 hover:text-purple-700 hover:bg-purple-50"
            >
              <CreditCard className="h-4 w-4" />
            </Button>
          )}
          emptyMessage="Belum ada anggota perpustakaan"
        />

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                {editingId ? '✏️ Edit Anggota' : '➕ Tambah Anggota Baru'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Nomor Anggota *</Label>
                <Input value={formData.nomor_anggota} onChange={(e) => setFormData({...formData, nomor_anggota: e.target.value})} required placeholder="Contoh: A001" />
              </div>
              <div>
                <Label>Tipe Anggota *</Label>
                <Select value={formData.tipe_anggota} onValueChange={(v) => setFormData({...formData, tipe_anggota: v, siswa_id: '', guru_id: ''})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Siswa">Siswa</SelectItem>
                    <SelectItem value="Guru">Guru</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {formData.tipe_anggota === 'Siswa' ? (
                <div>
                  <Label>Pilih {studentWord} *</Label>
                  <Select value={formData.siswa_id} onValueChange={(v) => setFormData({...formData, siswa_id: v})}>
                    <SelectTrigger><SelectValue placeholder={`Pilih ${studentWord.toLowerCase()}`} /></SelectTrigger>
                    <SelectContent>
                      {students.filter(s => !s.tanggal_keluar && !s.alasan_keluar).map((student) => (
                        <SelectItem key={student.id} value={student.id}>{student.nama} - {student.nis}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <div>
                  <Label>Pilih {teacherWord} *</Label>
                  <Select value={formData.guru_id} onValueChange={(v) => setFormData({...formData, guru_id: v})}>
                    <SelectTrigger><SelectValue placeholder={`Pilih ${teacherWord.toLowerCase()}`} /></SelectTrigger>
                    <SelectContent>
                      {teachers.map((teacher) => (
                        <SelectItem key={teacher.id} value={teacher.id}>{teacher.nama} - {teacher.nip}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div>
                <Label>Tanggal Daftar *</Label>
                <Input type="date" value={formData.tanggal_daftar} onChange={(e) => setFormData({...formData, tanggal_daftar: e.target.value})} required />
              </div>
              <div>
                <Label>Status</Label>
                <Select value={formData.status} onValueChange={(v) => setFormData({...formData, status: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Aktif">Aktif</SelectItem>
                    <SelectItem value="Tidak Aktif">Tidak Aktif</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>Batal</Button>
                <Button type="submit" className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800" disabled={isProcessing}>
                  {editingId ? '💾 Simpan' : '➕ Tambah'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>🗑️ Hapus Anggota?</AlertDialogTitle>
              <AlertDialogDescription>
                Anda yakin ingin menghapus anggota ini? Tindakan ini tidak dapat dibatalkan.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => handleDeleteMember(selectedMember?.id)}
                className="bg-gradient-to-r from-red-600 to-red-700"
                disabled={isProcessing}
              >
                Hapus
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {selectedCardMember && (
          <MemberCardPrint
            member={selectedCardMember}
            memberName={getMemberName(selectedCardMember)}
            schoolName={schoolProfile?.nama_sekolah}
            isOpen={showCardDialog}
            onClose={() => {
              setShowCardDialog(false);
              setSelectedCardMember(null);
            }}
          />
        )}
        <BulkMemberDialog
          isOpen={showBulkDialog}
          onClose={() => setShowBulkDialog(false)}
          students={students}
          classes={classes}
          existingMembers={members}
          onSuccess={() => queryClient.invalidateQueries({ queryKey: ['libraryMembers'] })}
        />
        <LoadingOverlay {...loadingState} />
      </div>
    </div>
  );
}