import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GraduationCap, CheckCircle, Loader2, Search, FileText, ClipboardList } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import StudentBackButton from '@/components/student/StudentBackButton';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function PublicPPDB() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingResult, setTrackingResult] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [activeTab, setActiveTab] = useState('register');

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfiles'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0];
    }
  });

  const isPKBM = schoolProfile?.jenis_sekolah === 'PKBM';
  const activePackages = (() => {
    try {
      const raw = schoolProfile?.paket_aktif;
      if (!raw) return [];
      return JSON.parse(raw);
    } catch { return []; }
  })();

  const { studentWord, schoolWord, t } = useSchoolTerminology();

  const getNextAcademicYear = (currentYear) => {
    if (!currentYear) return '2026/2027';
    const years = currentYear.split('/');
    const startYear = parseInt(years[0]) + 1;
    const endYear = parseInt(years[1]) + 1;
    return `${startYear}/${endYear}`;
  };

  const nextAcademicYear = schoolProfile?.tahun_ajaran 
    ? getNextAcademicYear(schoolProfile.tahun_ajaran)
    : '2026/2027';

  const [formData, setFormData] = useState({
    nama_lengkap: '',
    nik: '',
    nisn: '',
    jenis_kelamin: '',
    tempat_lahir: '',
    tanggal_lahir: '',
    agama: '',
    alamat: '',
    no_hp_siswa: '',
    asal_sekolah: '',
    tahun_lulus: '',
    nama_ayah: '',
    pekerjaan_ayah: '',
    nama_ibu: '',
    pekerjaan_ibu: '',
    no_hp_ortu: '',
    email_ortu: '',
    tahun_ajaran: nextAcademicYear,
    status: 'Pending',
    tanggal_daftar: format(new Date(), 'yyyy-MM-dd'),
    paket: ''
  });

  const generateRegistrationNumber = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(100000 + Math.random() * 900000);
    return `SPMB${year}${random}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const regNumber = generateRegistrationNumber();
      const dataToSubmit = {
        ...formData,
        nomor_pendaftaran: regNumber
      };

      await base44.entities.StudentRegistration.create(dataToSubmit);

      // Send email confirmation if email provided
      if (formData.email_ortu) {
        try {
          await base44.integrations.Core.SendEmail({
            to: formData.email_ortu,
            subject: `Konfirmasi Pendaftaran - ${schoolProfile?.nama_sekolah || schoolWord}`,
            body: `
Yth. Orang Tua/Wali ${studentWord}

Terima kasih telah mendaftar di ${schoolProfile?.nama_sekolah || schoolWord}.

Detail Pendaftaran:
- Nomor Pendaftaran: ${regNumber}
- Nama ${studentWord}: ${formData.nama_lengkap}
- Tanggal Pendaftaran: ${format(new Date(), 'dd/MM/yyyy')}
- Status: Menunggu Verifikasi

Simpan nomor pendaftaran Anda untuk melacak status pendaftaran.
Anda dapat memeriksa status pendaftaran di halaman SPMB kami.

Hormat kami,
${schoolProfile?.nama_sekolah || schoolWord}
            `
          });
        } catch (emailError) {
          console.error('Email error:', emailError);
        }
      }

      setRegistrationNumber(regNumber);
      setShowSuccess(true);
      setFormData({
        nama_lengkap: '',
        nik: '',
        nisn: '',
        jenis_kelamin: '',
        tempat_lahir: '',
        tanggal_lahir: '',
        agama: '',
        alamat: '',
        no_hp_siswa: '',
        asal_sekolah: '',
        tahun_lulus: '',
        nama_ayah: '',
        pekerjaan_ayah: '',
        nama_ibu: '',
        pekerjaan_ibu: '',
        no_hp_ortu: '',
        email_ortu: '',
        tahun_ajaran: nextAcademicYear,
        status: 'Pending',
        tanggal_daftar: format(new Date(), 'yyyy-MM-dd'),
        paket: ''
      });

      toast.success('Pendaftaran berhasil!');
    } catch (error) {
      console.error('Error:', error);
      toast.error('Terjadi kesalahan saat mendaftar. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTrackStatus = async () => {
    if (!trackingNumber) {
      toast.error('Masukkan nomor pendaftaran');
      return;
    }

    setIsSearching(true);
    try {
      const registrations = await base44.entities.StudentRegistration.filter({
        nomor_pendaftaran: trackingNumber
      });

      if (registrations.length > 0) {
        setTrackingResult(registrations[0]);
      } else {
        setTrackingResult(null);
        toast.error('Nomor pendaftaran tidak ditemukan');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Terjadi kesalahan saat mencari data');
    } finally {
      setIsSearching(false);
    }
  };

  const statusColors = {
    'Pending': 'bg-yellow-100 text-yellow-700 border-yellow-300',
    'Diterima': 'bg-green-100 text-green-700 border-green-300',
    'Ditolak': 'bg-red-100 text-red-700 border-red-300'
  };

  const statusText = {
    'Pending': 'Menunggu Verifikasi',
    'Diterima': 'Diterima',
    'Ditolak': 'Ditolak'
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
        <Card className="max-w-lg w-full shadow-2xl border-0">
          <CardContent className="p-8 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Pendaftaran Berhasil!</h2>
            <p className="text-gray-600 mb-6">Terima kasih telah mendaftar di {schoolProfile?.nama_sekolah || schoolWord}</p>
            
            <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6 mb-6">
              <p className="text-sm text-gray-600 mb-2">Nomor Pendaftaran Anda:</p>
              <p className="text-3xl font-bold text-blue-600 mb-3">{registrationNumber}</p>
              <p className="text-xs text-gray-500">Simpan nomor ini untuk melacak status pendaftaran</p>
            </div>

            {formData.email_ortu && (
              <p className="text-sm text-gray-600 mb-6">
                Email konfirmasi telah dikirim ke <span className="font-semibold">{formData.email_ortu}</span>
              </p>
            )}

            <div className="space-y-3">
              <Button 
                onClick={() => { setShowSuccess(false); setActiveTab('register'); }} 
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                Daftar Lagi
              </Button>
              <Button 
                onClick={() => { setShowSuccess(false); setActiveTab('status'); }} 
                variant="outline"
                className="w-full"
              >
                Cek Status Pendaftaran
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }



  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8 px-4">
      <StudentBackButton />
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg overflow-hidden">
            {schoolProfile?.logo_url
              ? <img src={schoolProfile.logo_url} alt="Logo Sekolah" className="w-full h-full object-contain" />
              : <GraduationCap className="w-12 h-12 text-white" />}
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">{schoolProfile?.nama_sekolah || schoolWord}</h1>
          <p className="text-xl text-gray-600 mb-4">Sistem Penerimaan Murid Baru (SPMB)</p>
          <p className="text-sm text-gray-500">Tahun Ajaran {nextAcademicYear}</p>
        </div>

        <Card className="shadow-2xl border-0">
          <CardContent className="p-0">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="w-full grid grid-cols-2 rounded-none border-b">
                <TabsTrigger value="register" className="gap-2">
                  <FileText className="w-4 h-4" />
                  Daftar Baru
                </TabsTrigger>
                <TabsTrigger value="status" className="gap-2">
                  <Search className="w-4 h-4" />
                  Cek Status
                </TabsTrigger>
              </TabsList>

              <TabsContent value="register" className="p-8 mt-0">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="border-b pb-4 mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{t('Data Calon Siswa')}</h3>
              </div>

              {isPKBM && activePackages.length > 0 && (
                <div>
                  <Label className="required">Paket *</Label>
                  <Select
                    value={formData.paket}
                    onValueChange={(v) => setFormData({...formData, paket: v})}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih Paket" />
                    </SelectTrigger>
                    <SelectContent>
                      {activePackages.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div>
                <Label className="required">Nama Lengkap *</Label>
                <Input 
                  value={formData.nama_lengkap}
                  onChange={(e) => setFormData({...formData, nama_lengkap: e.target.value})}
                  placeholder="Nama lengkap sesuai akta kelahiran"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>NIK</Label>
                  <Input 
                    value={formData.nik}
                    onChange={(e) => setFormData({...formData, nik: e.target.value})}
                    placeholder="Nomor Induk Kependudukan"
                    maxLength="16"
                  />
                </div>
                <div>
                  <Label>NISN</Label>
                  <Input 
                    value={formData.nisn}
                    onChange={(e) => setFormData({...formData, nisn: e.target.value})}
                    placeholder={`Nomor Induk ${studentWord} Nasional`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="required">Jenis Kelamin *</Label>
                  <Select 
                    value={formData.jenis_kelamin}
                    onValueChange={(v) => setFormData({...formData, jenis_kelamin: v})}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih jenis kelamin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Laki-laki">Laki-laki</SelectItem>
                      <SelectItem value="Perempuan">Perempuan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Agama</Label>
                  <Select 
                    value={formData.agama}
                    onValueChange={(v) => setFormData({...formData, agama: v})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih agama" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Islam">Islam</SelectItem>
                      <SelectItem value="Kristen">Kristen</SelectItem>
                      <SelectItem value="Katolik">Katolik</SelectItem>
                      <SelectItem value="Hindu">Hindu</SelectItem>
                      <SelectItem value="Buddha">Buddha</SelectItem>
                      <SelectItem value="Konghucu">Konghucu</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Tempat Lahir</Label>
                  <Input 
                    value={formData.tempat_lahir}
                    onChange={(e) => setFormData({...formData, tempat_lahir: e.target.value})}
                    placeholder="Kota/Kabupaten"
                  />
                </div>
                <div>
                  <Label>Tanggal Lahir</Label>
                  <Input 
                    type="date"
                    value={formData.tanggal_lahir}
                    onChange={(e) => setFormData({...formData, tanggal_lahir: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <Label>Alamat Lengkap</Label>
                <Input 
                  value={formData.alamat}
                  onChange={(e) => setFormData({...formData, alamat: e.target.value})}
                  placeholder="Alamat tempat tinggal lengkap"
                />
              </div>

              <div>
                <Label>{`No. HP ${studentWord}`}</Label>
                <Input 
                  value={formData.no_hp_siswa}
                  onChange={(e) => setFormData({...formData, no_hp_siswa: e.target.value})}
                  placeholder="08xxxxxxxxxx"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Asal Sekolah</Label>
                  <Input 
                    value={formData.asal_sekolah}
                    onChange={(e) => setFormData({...formData, asal_sekolah: e.target.value})}
                    placeholder="Nama sekolah asal"
                  />
                </div>
                <div>
                  <Label>Tahun Lulus</Label>
                  <Input 
                    value={formData.tahun_lulus}
                    onChange={(e) => setFormData({...formData, tahun_lulus: e.target.value})}
                    placeholder="2025"
                  />
                </div>
              </div>

              <div className="border-b pb-4 mb-4 mt-8">
                <h3 className="text-lg font-semibold text-gray-900">Data Orang Tua/Wali</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Nama Ayah</Label>
                  <Input 
                    value={formData.nama_ayah}
                    onChange={(e) => setFormData({...formData, nama_ayah: e.target.value})}
                    placeholder="Nama lengkap ayah"
                  />
                </div>
                <div>
                  <Label>Pekerjaan Ayah</Label>
                  <Input 
                    value={formData.pekerjaan_ayah}
                    onChange={(e) => setFormData({...formData, pekerjaan_ayah: e.target.value})}
                    placeholder="Pekerjaan ayah"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Nama Ibu</Label>
                  <Input 
                    value={formData.nama_ibu}
                    onChange={(e) => setFormData({...formData, nama_ibu: e.target.value})}
                    placeholder="Nama lengkap ibu"
                  />
                </div>
                <div>
                  <Label>Pekerjaan Ibu</Label>
                  <Input 
                    value={formData.pekerjaan_ibu}
                    onChange={(e) => setFormData({...formData, pekerjaan_ibu: e.target.value})}
                    placeholder="Pekerjaan ibu"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="required">No. HP/WhatsApp *</Label>
                  <Input 
                    value={formData.no_hp_ortu}
                    onChange={(e) => setFormData({...formData, no_hp_ortu: e.target.value})}
                    placeholder="08xxxxxxxxxx"
                    required
                  />
                </div>
                <div>
                  <Label>Email (Opsional)</Label>
                  <Input 
                    type="email"
                    value={formData.email_ortu}
                    onChange={(e) => setFormData({...formData, email_ortu: e.target.value})}
                    placeholder="email@contoh.com"
                  />
                  <p className="text-xs text-gray-500 mt-1">Untuk menerima konfirmasi pendaftaran</p>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
                <p className="text-sm text-gray-700">
                  <strong>Catatan:</strong> Pastikan semua data yang diisi sudah benar. 
                  Anda akan menerima nomor pendaftaran setelah submit formulir ini.
                </p>
              </div>

              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full bg-blue-600 hover:bg-blue-700 text-lg py-6"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Memproses Pendaftaran...
                  </>
                ) : (
                  'Daftar Sekarang'
                )}
              </Button>
            </form>

            <div className="bg-amber-50 border-2 border-amber-200 rounded-lg p-6 mt-6">
              <div className="flex items-start gap-3">
                <ClipboardList className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-gray-900 mb-3">Berkas yang harus dibawa apabila diterima:</p>
                  <ol className="text-sm text-gray-700 space-y-2">
                    <li>1. Formulir Pendaftaran (Bisa Diisi di sekolah)</li>
                    <li>2. Fotocopy Ijazah SD/MI</li>
                    <li>3. Fotocopy Kartu Keluarga</li>
                    <li>4. Fotocopy Akta Kelahiran</li>
                    <li>5. Fotocopy KTP Orang Tua/Wali</li>
                    <li>6. Fotocopy Rekening & KIP (Jika ada)</li>
                    <li>7. Pas Foto 3x4 (2 Lembar)</li>
                  </ol>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="status" className="p-8 mt-0">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Cek Status Pendaftaran</h2>
              <p className="text-gray-600">Masukkan nomor pendaftaran Anda</p>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <Label>Nomor Pendaftaran</Label>
                <Input 
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value.toUpperCase())}
                  placeholder="SPMB2026XXXXXX"
                  className="text-lg text-center font-mono"
                />
              </div>
              <Button 
                onClick={handleTrackStatus}
                disabled={isSearching}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {isSearching ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Mencari...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 mr-2" />
                    Cek Status
                  </>
                )}
              </Button>
            </div>

            {trackingResult && (
              <div className="border-t pt-6">
                <div className={`${statusColors[trackingResult.status]} border-2 rounded-xl p-6 mb-6`}>
                  <p className="text-sm font-medium mb-1">Status Pendaftaran</p>
                  <p className="text-2xl font-bold">{statusText[trackingResult.status]}</p>
                </div>

                <div className="space-y-3 bg-gray-50 rounded-xl p-6">
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <span className="text-gray-600">Nama:</span>
                    <span className="col-span-2 font-semibold">{trackingResult.nama_lengkap}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <span className="text-gray-600">Nomor:</span>
                    <span className="col-span-2 font-mono font-semibold">{trackingResult.nomor_pendaftaran}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <span className="text-gray-600">Tgl Daftar:</span>
                    <span className="col-span-2">{format(new Date(trackingResult.tanggal_daftar), 'dd/MM/yyyy')}</span>
                  </div>
                  {trackingResult.catatan && (
                    <div className="grid grid-cols-3 gap-2 text-sm pt-3 border-t">
                      <span className="text-gray-600">Catatan:</span>
                      <span className="col-span-2">{trackingResult.catatan}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="text-center mt-6 text-sm text-gray-500">
          <p>© {schoolProfile?.tahun_ajaran?.split('/')[0] || new Date().getFullYear()} {schoolProfile?.nama_sekolah || schoolWord} - Semua Hak Dilindungi</p>
        </div>
      </div>
    </div>
  );
}