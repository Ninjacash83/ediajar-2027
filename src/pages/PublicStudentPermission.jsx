import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Upload, Send, CheckCircle, XCircle, Clock } from 'lucide-react';
import StudentBackButton from '@/components/student/StudentBackButton';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import UploadSizeHint from '@/components/ui/UploadSizeHint';

export default function PublicStudentPermission() {
  const { canCreate } = usePageLock('public_student_permission');
  const { studentWord, schoolWord, t } = useSchoolTerminology();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);

  // Ambil identitas siswa yang login dari localStorage
  const [studentIdentity, setStudentIdentity] = useState(null);
  useEffect(() => {
    try {
      const saved = localStorage.getItem('app_identity');
      const id = saved ? JSON.parse(saved) : null;
      if (id && id.type === 'Siswa') setStudentIdentity(id);
    } catch { /* halaman publik, biarkan kosong */ }
  }, []);

  const [formData, setFormData] = useState({
    siswa_id: '',
    tanggal_mulai: '',
    tanggal_selesai: '',
    jenis_izin: 'Izin',
    alasan: '',
    surat_izin_url: '',
    status: 'Pending',
    catatan: '',
    disetujui_oleh: ''
  });

  // Pre-isi siswa_id saat identitas tersedia
  useEffect(() => {
    if (studentIdentity?.id && !formData.siswa_id) {
      setFormData(prev => ({ ...prev, siswa_id: studentIdentity.id }));
    }
  }, [studentIdentity, formData.siswa_id]);

  const { data: permissions = [], isLoading } = useQuery({
    queryKey: ['publicStudentPermissions'],
    queryFn: () => base44.entities.StudentPermission.list('-created_date')
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.StudentPermission.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['publicStudentPermissions'] });
      toast.success('Permohonan izin berhasil dikirim!');
      resetForm();
    },
    onError: () => {
      toast.error('Gagal mengirim permohonan');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingFile(true);
    try {
      const result = await base44.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, surat_izin_url: result.file_url });
      toast.success('File berhasil diupload');
    } catch (error) {
      toast.error('Gagal upload file');
    } finally {
      setUploadingFile(false);
    }
  };

  const resetForm = () => {
    setFormData({
      siswa_id: studentIdentity?.id || '',
      tanggal_mulai: '',
      tanggal_selesai: '',
      jenis_izin: 'Izin',
      alasan: '',
      surat_izin_url: '',
      status: 'Pending',
      catatan: '',
      disetujui_oleh: ''
    });
    setShowForm(false);
  };

  // Filter perizinan: hanya milik siswa yang login (jika ada)
  const myPermissions = studentIdentity?.id
    ? permissions.filter(p => p.siswa_id === studentIdentity.id)
    : permissions;
  const recentPermissions = myPermissions.slice(0, 10);
  const currentStudent = students.find(s => s.id === (studentIdentity?.id || formData.siswa_id));

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 md:p-8">
      <StudentBackButton />
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
            {t('Portal Perizinan Siswa')}
          </h1>
          <p className="text-gray-600">{schoolProfile?.nama_sekolah || schoolWord}</p>
          <p className="text-sm text-gray-500 mt-2">
            Ajukan permohonan izin secara online dengan mudah
          </p>
        </div>

        {/* Action Card */}
        <Card className="mb-8 border-2 border-blue-200 shadow-lg">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="bg-blue-100 p-4 rounded-full">
                  <FileText className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    Ajukan Permohonan Izin
                  </h3>
                  <p className="text-sm text-gray-600">
                    Isi formulir untuk mengajukan izin tidak masuk sekolah
                  </p>
                </div>
              </div>
              {canCreate && (
                <Button
                  onClick={() => setShowForm(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg"
                >
                  <Send className="w-5 h-5 mr-2" />
                  Ajukan Izin
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Permissions */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Riwayat Permohonan Terbaru
          </h2>
          <div className="grid gap-4">
            {isLoading ? (
              <Card>
                <CardContent className="p-8 text-center text-gray-500">
                  Memuat data...
                </CardContent>
              </Card>
            ) : recentPermissions.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-gray-500">
                  Belum ada permohonan izin
                </CardContent>
              </Card>
            ) : (
              recentPermissions.map((permission) => {
                const student = students.find(s => s.id === permission.siswa_id);
                const kelas = classes.find(c => c.id === student?.kelas_id);
                
                return (
                  <Card key={permission.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-5">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-start gap-3 mb-2">
                            <div>
                              <h4 className="font-semibold text-gray-800 text-lg">
                                {student?.nama || 'Nama tidak ditemukan'}
                              </h4>
                              <p className="text-sm text-gray-600">
                                {student?.nis} • {kelas?.nama_kelas}
                              </p>
                            </div>
                          </div>
                          
                          <div className="space-y-1 text-sm">
                            <p className="text-gray-700">
                              <span className="font-medium">Jenis:</span>{' '}
                              <span className={`px-2 py-0.5 rounded ${
                                permission.jenis_izin === 'Sakit' ? 'bg-red-100 text-red-700' :
                                permission.jenis_izin === 'Izin' ? 'bg-blue-100 text-blue-700' :
                                'bg-purple-100 text-purple-700'
                              }`}>
                                {permission.jenis_izin}
                              </span>
                            </p>
                            <p className="text-gray-700">
                              <span className="font-medium">Periode:</span> {permission.tanggal_mulai} s/d {permission.tanggal_selesai}
                            </p>
                            <p className="text-gray-700">
                              <span className="font-medium">Alasan:</span> {permission.alasan}
                            </p>
                            {permission.surat_izin_url && (
                              <a 
                                href={permission.surat_izin_url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline inline-flex items-center gap-1"
                              >
                                <FileText className="w-3 h-3" />
                                Lihat Surat
                              </a>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex flex-col items-end gap-2">
                          <div className={`px-4 py-2 rounded-full font-semibold text-sm flex items-center gap-2 ${
                            permission.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                            permission.status === 'Disetujui' ? 'bg-green-100 text-green-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {permission.status === 'Pending' && <Clock className="w-4 h-4" />}
                            {permission.status === 'Disetujui' && <CheckCircle className="w-4 h-4" />}
                            {permission.status === 'Ditolak' && <XCircle className="w-4 h-4" />}
                            {permission.status}
                          </div>
                          {permission.disetujui_oleh && (
                            <p className="text-xs text-gray-500">
                              oleh {permission.disetujui_oleh}
                            </p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </div>

        {/* Form Dialog */}
        <Dialog open={showForm} onOpenChange={(open) => !open && resetForm()}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Form Permohonan Izin</DialogTitle>
              <DialogDescription>
                Lengkapi formulir berikut untuk mengajukan permohonan izin
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>{`Nama ${studentWord} *`}</Label>
                {studentIdentity?.id ? (
                  <Input
                    value={currentStudent ? `${currentStudent.nama} (${currentStudent.nis || '-'})` : studentIdentity.name || ''}
                    readOnly
                    className="bg-gray-50 text-gray-700 cursor-not-allowed"
                  />
                ) : (
                  <Select 
                    value={formData.siswa_id} 
                    onValueChange={(val) => setFormData({...formData, siswa_id: val})}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih nama siswa" />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map(student => {
                        const kelas = classes.find(c => c.id === student.kelas_id);
                        return (
                          <SelectItem key={student.id} value={student.id}>
                            {student.nama} ({student.nis}) - {kelas?.nama_kelas}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Tanggal Mulai *</Label>
                  <Input
                    type="date"
                    value={formData.tanggal_mulai}
                    onChange={(e) => setFormData({...formData, tanggal_mulai: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label>Tanggal Selesai *</Label>
                  <Input
                    type="date"
                    value={formData.tanggal_selesai}
                    onChange={(e) => setFormData({...formData, tanggal_selesai: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div>
                <Label>Jenis Izin *</Label>
                <Select 
                  value={formData.jenis_izin} 
                  onValueChange={(val) => setFormData({...formData, jenis_izin: val})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Sakit">Sakit</SelectItem>
                    <SelectItem value="Izin">Izin</SelectItem>
                    <SelectItem value="Keperluan Keluarga">Keperluan Keluarga</SelectItem>
                    <SelectItem value="Lainnya">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Alasan *</Label>
                <Textarea
                  value={formData.alasan}
                  onChange={(e) => setFormData({...formData, alasan: e.target.value})}
                  placeholder="Jelaskan alasan izin secara detail..."
                  rows={4}
                  required
                />
              </div>

              <div>
                <Label>Upload Surat Izin/Dokumen Pendukung (Opsional)</Label>
                <div className="flex items-center gap-3">
                  <Input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileUpload}
                    disabled={uploadingFile}
                  />
                  {uploadingFile && <span className="text-sm text-gray-500">Uploading...</span>}
                </div>
                <UploadSizeHint guide="permission_file" className="mt-1" />
                {formData.surat_izin_url && (
                  <a 
                    href={formData.surat_izin_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline mt-2 inline-block"
                  >
                    ✓ File berhasil diupload
                  </a>
                )}
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-700">
                  <strong>Catatan:</strong> Permohonan izin akan diproses oleh pihak sekolah. 
                  Status persetujuan dapat dilihat pada riwayat permohonan.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={resetForm}>
                  Batal
                </Button>
                <Button 
                  type="submit" 
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={createMutation.isPending}
                >
                  <Send className="w-4 h-4 mr-2" />
                  {createMutation.isPending ? 'Mengirim...' : 'Kirim Permohonan'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}