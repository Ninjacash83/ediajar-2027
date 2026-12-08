import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Pencil, Building2, MapPin, Phone, Award, User, Calendar, Upload, Mail, FileSignature, QrCode, Image } from 'lucide-react';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import UploadSizeHint from '@/components/ui/UploadSizeHint';

const initialFormState = {
  nama_sekolah: '',
  npsn: '',
  nss: '',
  email: '',
  logo_url: '',
  logo_kanan_url: '',
  logo_utama: 'kiri',
  jenis_sekolah: 'Umum',
  jenjang: 'SMP',
  gunakan_jurusan: false,
  status: 'Swasta',
  akreditasi: '',
  jalan: '',
  rt_rw: '',
  kode_pos: '',
  kelurahan: '',
  kecamatan: '',
  kabupaten: '',
  provinsi: '',
  pemerintah: '',
  kepala_sekolah: '',
  nip_type_kepala_sekolah: 'NIP',
  nip_kepala_sekolah: '',
  kontak: '',
  tahun_ajaran: '',
  tte_mode: 'none',
  ttd_manual_url: '',
  paket_aktif: '[]',
  enable_wilayah: false,
  bop_usia_min: '',
  bop_usia_max: '',
  bop_besaran_paket_a: '',
  bop_besaran_paket_b: '',
  bop_besaran_paket_c: ''
};

export default function SchoolProfile() {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingLogoKanan, setUploadingLogoKanan] = useState(false);
  const [uploadingTtd, setUploadingTtd] = useState(false);
  
  const isMadrasah = formData.jenis_sekolah === 'Madrasah';
  const isPKBM = formData.jenis_sekolah === 'PKBM';
  const formSchoolLabel = isPKBM ? 'PKBM' : isMadrasah ? 'Madrasah' : 'Sekolah';
  const formHeadLabel = isPKBM ? 'Kepala PKBM' : isMadrasah ? 'Kepala Madrasah' : 'Kepala Sekolah';
  const jenjangOptions = isMadrasah
    ? [{ value: 'MI', label: 'MI (Madrasah Ibtidaiyah)' }, { value: 'MTs', label: 'MTs (Madrasah Tsanawiyah)' }, { value: 'MA', label: 'MA (Madrasah Aliyah)' }]
    : isPKBM
    ? [{ value: 'Paket A', label: 'Paket A (Setara SD)' }, { value: 'Paket B', label: 'Paket B (Setara SMP)' }, { value: 'Paket C', label: 'Paket C (Setara SMA)' }]
    : [{ value: 'SD', label: 'SD' }, { value: 'SMP', label: 'SMP' }, { value: 'SMA', label: 'SMA' }, { value: 'SMK', label: 'SMK' }];
  const paketList = ['Paket A', 'Paket B', 'Paket C'];
  const PAKET_ORDER = ['Paket A', 'Paket B', 'Paket C'];
  const selectedPaket = (() => {
    try { return JSON.parse(formData.paket_aktif || '[]'); } catch { return []; }
  })().sort((a, b) => PAKET_ORDER.indexOf(a) - PAKET_ORDER.indexOf(b));
  const togglePaket = (paket) => {
    const current = selectedPaket.includes(paket) ? selectedPaket.filter(p => p !== paket) : [...selectedPaket, paket];
    setFormData(prev => ({ ...prev, paket_aktif: JSON.stringify(current), jenjang: current[0] || 'Paket C' }));
  };

  const queryClient = useQueryClient();
  const { canCreate, canEdit } = usePageLock('school_profile');
  const { loadingState, isProcessing, createWithProgress, updateWithProgress } = useCRUDWithProgress();

  const { data: profiles = [], isLoading } = useQuery({
    queryKey: ['schoolProfiles'],
    queryFn: () => base44.entities.SchoolProfile.list()
  });

  const { data: appSettings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => { const r = await base44.entities.AppSettings.list(); return r[0] || null; }
  });
  const lockedJenisSekolah = appSettings?.lock_jenis_sekolah || '';

  const profile = profiles[0];

  const profileIsMadrasah = profile?.jenis_sekolah === 'Madrasah';
  const profileIsPKBM = profile?.jenis_sekolah === 'PKBM';
  const schoolLabel = profileIsPKBM ? 'PKBM' : profileIsMadrasah ? 'Madrasah' : 'Sekolah';
  const headLabel = profileIsPKBM ? 'Kepala PKBM' : profileIsMadrasah ? 'Kepala Madrasah' : 'Kepala Sekolah';
  const nipTypeLabel = profile?.nip_type_kepala_sekolah || 'NIP';
  const nipLabel = `${nipTypeLabel} ${headLabel}`;
  const displayPaket = (() => {
    if (!profileIsPKBM) return profile?.jenjang;
    try { const p = JSON.parse(profile?.paket_aktif || '[]'); return p.length > 0 ? p.join(', ') : profile?.jenjang; } catch { return profile?.jenjang; }
  })();

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
  };

  const handleEdit = () => {
    if (profile) {
      setFormData(profile);
      setEditingId(profile.id);
      setIsOpen(true);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingLogo(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setFormData(prev => ({ ...prev, logo_url: file_url }));
    setUploadingLogo(false);
  };

  const handleLogoKananUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingLogoKanan(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setFormData(prev => ({ ...prev, logo_kanan_url: file_url }));
    setUploadingLogoKanan(false);
  };

  const handleTtdUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingTtd(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setFormData(prev => ({ ...prev, ttd_manual_url: file_url }));
    setUploadingTtd(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isPKBM && (formData.bop_usia_min === '' || formData.bop_usia_max === '' || formData.bop_usia_min == null || formData.bop_usia_max == null)) {
      toast.error('Rentang usia BOP (usia minimum & maksimum) wajib diisi untuk PKBM');
      return;
    }
    // Sanitasi field numerik: string kosong → null, string angka → number
    const toNum = (v) => (v === '' || v == null ? null : Number(v));
    const payload = {
      ...formData,
      bop_usia_min: toNum(formData.bop_usia_min),
      bop_usia_max: toNum(formData.bop_usia_max),
      bop_besaran_paket_a: toNum(formData.bop_besaran_paket_a),
      bop_besaran_paket_b: toNum(formData.bop_besaran_paket_b),
      bop_besaran_paket_c: toNum(formData.bop_besaran_paket_c),
    };
    if (editingId) {
      await updateWithProgress(editingId, payload, (id, data) => base44.entities.SchoolProfile.update(id, data), {
        title: 'Memperbarui Profil Sekolah',
        successMessage: 'Profil sekolah berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['schoolProfiles'] }); handleClose(); }
      });
    } else {
      await createWithProgress(payload, (data) => base44.entities.SchoolProfile.create(data), {
        title: 'Menambah Profil Sekolah',
        successMessage: 'Profil sekolah berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['schoolProfiles'] }); handleClose(); }
      });
    }
  };

  const InfoItem = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-3 py-3 border-b border-gray-100 last:border-0">
      <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5 text-emerald-600" />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="font-medium text-gray-800">{value || '-'}</p>
      </div>
    </div>
  );

  return (
    <div>
      <PageHeader 
        title={`Profil ${schoolLabel}`}
        description={`Informasi lengkap ${schoolLabel.toLowerCase()}`}
        actions={
          profile ? (
            canEdit && (
              <Button onClick={handleEdit} className="bg-emerald-600 hover:bg-emerald-700">
                <Pencil className="w-4 h-4 mr-2" />
                Edit Profil
              </Button>
            )
          ) : (
            canCreate && (
              <Button onClick={() => setIsOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Profil
              </Button>
            )
          )
        }
      />

      {isLoading ? (
        <div className="bg-white rounded-2xl p-8 animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            {[1,2,3,4,5].map(i => (
              <div key={i} className="h-12 bg-gray-100 rounded"></div>
            ))}
          </div>
        </div>
      ) : profile ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <h3 className="font-semibold text-lg text-gray-800 mb-4 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-emerald-600" />
                {`Identitas ${schoolLabel}`}
              </h3>
              <InfoItem icon={Building2} label={`Nama ${schoolLabel}`} value={profile.nama_sekolah} />
              <InfoItem icon={Building2} label="NPSN" value={profile.npsn} />
              <InfoItem icon={Building2} label={profileIsMadrasah ? 'NSM' : 'NSS'} value={profile.nss} />
              <InfoItem icon={Mail} label="Email" value={profile.email} />
              <InfoItem icon={Building2} label={profileIsPKBM ? 'Paket' : 'Jenjang'} value={displayPaket} />
              <InfoItem icon={Building2} label="Status" value={profile.status} />
              <InfoItem icon={Building2} label="Pemerintah" value={profile.pemerintah} />
              <InfoItem icon={Building2} label="Naungan" value={profile.naungan} />
              <InfoItem icon={Award} label="Akreditasi" value={profile.akreditasi} />
              <InfoItem icon={User} label={headLabel} value={profile.kepala_sekolah} />
              <InfoItem icon={User} label={nipLabel} value={profile.nip_kepala_sekolah} />
              <InfoItem icon={Phone} label="Kontak" value={profile.kontak} />
              <InfoItem icon={Calendar} label="Tahun Ajaran" value={profile.tahun_ajaran} />
              <InfoItem icon={FileSignature} label="Mode TTE" value={profile.tte_mode === 'barcode' ? 'QR Barcode (dengan logo)' : profile.tte_mode === 'manual' ? 'Tanda Tangan Manual' : 'Tanpa TTE (ruang kosong)'} />
              {profileIsPKBM && (
                <InfoItem icon={MapPin} label="Fitur Wilayah" value={profile.enable_wilayah ? 'Aktif' : 'Tidak Aktif'} />
              )}
              {profileIsPKBM && (profile.bop_usia_min != null || profile.bop_usia_max != null) && (
                <InfoItem icon={User} label="Rentang Usia BOP" value={`${profile.bop_usia_min ?? '?'} – ${profile.bop_usia_max ?? '?'} tahun`} />
              )}
              {profileIsPKBM && (() => {
                const activePaket = (() => { try { return JSON.parse(profile?.paket_aktif || '[]'); } catch { return []; } })();
                const besaranList = activePaket.map(p => {
                  const val = p === 'Paket A' ? profile.bop_besaran_paket_a : p === 'Paket B' ? profile.bop_besaran_paket_b : profile.bop_besaran_paket_c;
                  return { p, val };
                }).filter(item => item.val != null && item.val !== '');
                if (besaranList.length === 0) return null;
                return (
                  <InfoItem
                    icon={Award}
                    label="Besaran BOP per Paket"
                    value={besaranList.map(b => `${b.p}: Rp ${Number(b.val).toLocaleString('id-ID')}`).join('  |  ')}
                  />
                );
              })()}
              {['SMA', 'SMK', 'MA'].includes(profile.jenjang) && (
                <InfoItem icon={Building2} label="Fitur Jurusan" value={profile.gunakan_jurusan ? 'Aktif' : 'Tidak Aktif'} />
              )}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <h3 className="font-semibold text-lg text-gray-800 mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-600" />
                {`Alamat ${schoolLabel}`}
              </h3>
              <InfoItem icon={MapPin} label="Jalan" value={profile.jalan} />
              <InfoItem icon={MapPin} label="RT/RW" value={profile.rt_rw} />
              <InfoItem icon={MapPin} label="Kode Pos" value={profile.kode_pos} />
              <InfoItem icon={MapPin} label="Kelurahan" value={profile.kelurahan} />
              <InfoItem icon={MapPin} label="Kecamatan" value={profile.kecamatan} />
              <InfoItem icon={MapPin} label="Kabupaten/Kota" value={profile.kabupaten} />
              <InfoItem icon={MapPin} label="Provinsi" value={profile.provinsi} />
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-12 text-center">
            <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-600 mb-2">{`Belum ada data profil ${schoolLabel.toLowerCase()}`}</h3>
            <p className="text-gray-400 mb-4">Klik tombol "Tambah Profil" untuk menambahkan data</p>
          </CardContent>
        </Card>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? `Edit Profil ${formSchoolLabel}` : `Tambah Profil ${formSchoolLabel}`}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Logo Kiri (Utama)</Label>
                <div className="flex items-center gap-3 mt-1">
                  {formData.logo_url && (
                    <img src={formData.logo_url} alt="Logo Kiri" className="w-16 h-16 object-contain border rounded-lg bg-gray-50" />
                  )}
                  <label className="cursor-pointer">
                    <span className="inline-flex items-center gap-2 px-4 py-2 text-sm border border-gray-300 rounded-lg bg-white hover:bg-gray-50 text-gray-600">
                      <Upload className="w-4 h-4" />
                      {uploadingLogo ? 'Mengupload...' : 'Upload Logo Kiri'}
                    </span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} disabled={uploadingLogo} />
                  </label>
                  {formData.logo_url && (
                    <button type="button" onClick={() => setFormData(prev => ({ ...prev, logo_url: '' }))} className="text-xs text-red-500 hover:text-red-700">Hapus</button>
                  )}
                </div>
                <UploadSizeHint guide="logo" className="mt-1" />
                <label className="flex items-center gap-2 mt-2 cursor-pointer select-none">
                  <input
                    type="radio"
                    name="logo_utama"
                    checked={formData.logo_utama !== 'kanan'}
                    onChange={() => setFormData(prev => ({ ...prev, logo_utama: 'kiri' }))}
                    className="accent-blue-600"
                  />
                  <span className="text-xs text-blue-700 font-medium">Jadikan Logo Utama (sidebar, kartu)</span>
                </label>
              </div>
              <div>
                <Label>Logo Kanan (Opsional)</Label>
                <div className="flex items-center gap-3 mt-1">
                  {formData.logo_kanan_url && (
                    <img src={formData.logo_kanan_url} alt="Logo Kanan" className="w-16 h-16 object-contain border rounded-lg bg-gray-50" />
                  )}
                  <label className="cursor-pointer">
                    <span className="inline-flex items-center gap-2 px-4 py-2 text-sm border border-gray-300 rounded-lg bg-white hover:bg-gray-50 text-gray-600">
                      <Upload className="w-4 h-4" />
                      {uploadingLogoKanan ? 'Mengupload...' : 'Upload Logo Kanan'}
                    </span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleLogoKananUpload} disabled={uploadingLogoKanan} />
                  </label>
                  {formData.logo_kanan_url && (
                    <button type="button" onClick={() => setFormData(prev => ({ ...prev, logo_kanan_url: '' }))} className="text-xs text-red-500 hover:text-red-700">Hapus</button>
                  )}
                </div>
                <UploadSizeHint guide="logo" className="mt-1" />
                <label className="flex items-center gap-2 mt-2 cursor-pointer select-none">
                  <input
                    type="radio"
                    name="logo_utama"
                    checked={formData.logo_utama === 'kanan'}
                    onChange={() => setFormData(prev => ({ ...prev, logo_utama: 'kanan' }))}
                    className="accent-blue-600"
                  />
                  <span className="text-xs text-blue-700 font-medium">Jadikan Logo Utama (sidebar, kartu)</span>
                </label>
              </div>
              <div>
                <Label>Jenis Sekolah</Label>
                <Select
                  value={formData.jenis_sekolah || 'Umum'}
                  onValueChange={(v) => setFormData({...formData, jenis_sekolah: v, jenjang: v === 'Madrasah' ? 'MTs' : v === 'PKBM' ? 'Paket C' : 'SMP', paket_aktif: v === 'PKBM' ? '["Paket C"]' : '[]'})}
                  disabled={false}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {lockedJenisSekolah ? (
                      <SelectItem value={lockedJenisSekolah}>{lockedJenisSekolah}</SelectItem>
                    ) : (
                      <>
                        <SelectItem value="Umum">Umum</SelectItem>
                        <SelectItem value="Madrasah">Madrasah</SelectItem>
                        <SelectItem value="PKBM">PKBM</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={formData.status} onValueChange={(v) => setFormData({...formData, status: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Negeri">Negeri</SelectItem>
                    <SelectItem value="Swasta">Swasta</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <Label>Pemerintah</Label>
                <Input
                  value={formData.pemerintah || ''}
                  onChange={(e) => setFormData({...formData, pemerintah: e.target.value})}
                  placeholder="PEMERINTAH KABUPATEN ....."
                />
              </div>
              <div className="md:col-span-2">
                <Label>Naungan</Label>
                <Input
                  value={formData.naungan || ''}
                  onChange={(e) => setFormData({...formData, naungan: e.target.value})}
                  placeholder="Pemerintah Kabupaten..... / Yayasan....."
                />
              </div>
              <div className="md:col-span-2">
                <Label>{`Nama ${formSchoolLabel} *`}</Label>
                <Input
                  value={formData.nama_sekolah}
                  onChange={(e) => setFormData({...formData, nama_sekolah: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>NPSN *</Label>
                <Input
                  value={formData.npsn}
                  onChange={(e) => setFormData({...formData, npsn: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>{isMadrasah ? 'NSM' : 'NSS'}</Label>
                <Input
                  value={formData.nss}
                  onChange={(e) => setFormData({...formData, nss: e.target.value})}
                  placeholder={isMadrasah ? 'Nomor Statistik Madrasah' : 'Nomor Statistik Sekolah'}
                />
              </div>
              <div>
                <Label>{`Email ${formSchoolLabel}`}</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="email@sekolah.sch.id"
                />
              </div>
              <div>
                <Label>{isPKBM ? 'Paket Aktif' : 'Jenjang'}</Label>
                {isPKBM ? (
                  <div className="space-y-2 mt-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                    {paketList.map(paket => (
                      <label key={paket} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedPaket.includes(paket)}
                          onChange={() => togglePaket(paket)}
                          className="w-4 h-4 accent-emerald-600"
                        />
                        <span className="text-sm font-medium">{paket}</span>
                      </label>
                    ))}
                    <p className="text-xs text-gray-500 mt-1">Pilih satu atau lebih paket yang aktif di PKBM</p>
                  </div>
                ) : (
                  <Select value={formData.jenjang} onValueChange={(v) => setFormData({...formData, jenjang: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {jenjangOptions.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
              {isPKBM && (
                <div className="flex items-center justify-between p-3 bg-purple-50 border border-purple-200 rounded-lg">
                  <div>
                    <Label className="font-medium">Aktifkan Fitur Wilayah</Label>
                    <p className="text-xs text-gray-500 mt-0.5">Tampilkan menu Data Wilayah & filter wilayah pada kelompok belajar</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.enable_wilayah || false}
                      onChange={(e) => setFormData({...formData, enable_wilayah: e.target.checked})}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
                  </label>
                </div>
              )}
              {isPKBM && (
                <div className="md:col-span-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <Label className="font-medium block mb-2">Rentang Usia BOP (tahun)</Label>
                  <p className="text-xs text-gray-500 mb-3">Warga belajar dengan usia dalam rentang ini dikategorikan sebagai penerima BOP.</p>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <Label className="text-xs text-gray-500">Usia Minimum</Label>
                      <Input
                        type="number"
                        min="0"
                        max="99"
                        value={formData.bop_usia_min ?? ''}
                        onChange={(e) => setFormData({...formData, bop_usia_min: e.target.value === '' ? '' : Number(e.target.value)})}
                        placeholder="contoh: 15"
                        required
                      />
                    </div>
                    <span className="text-gray-500 mt-5">–</span>
                    <div className="flex-1">
                      <Label className="text-xs text-gray-500">Usia Maksimum</Label>
                      <Input
                        type="number"
                        min="0"
                        max="99"
                        value={formData.bop_usia_max ?? ''}
                        onChange={(e) => setFormData({...formData, bop_usia_max: e.target.value === '' ? '' : Number(e.target.value)})}
                        placeholder="contoh: 59"
                        required
                      />
                    </div>
                    </div>
                    </div>
                    )}
                    {isPKBM && selectedPaket.length > 0 && (
                    <div className="md:col-span-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                    <Label className="font-medium block mb-2">Besaran BOP per Paket (Rp)</Label>
                    <p className="text-xs text-gray-500 mb-3">Isi besaran dana BOP untuk masing-masing paket yang aktif.</p>
                    <div className={`grid gap-3 ${selectedPaket.length === 1 ? 'grid-cols-1' : selectedPaket.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                    {selectedPaket.map(paket => {
                      const fieldKey = paket === 'Paket A' ? 'bop_besaran_paket_a' : paket === 'Paket B' ? 'bop_besaran_paket_b' : 'bop_besaran_paket_c';
                      return (
                        <div key={paket}>
                          <Label className="text-xs text-gray-500">{paket}</Label>
                          <Input
                            type="number"
                            min="0"
                            value={formData[fieldKey] ?? ''}
                            onChange={(e) => setFormData({...formData, [fieldKey]: e.target.value === '' ? '' : Number(e.target.value)})}
                            placeholder="0"
                          />
                        </div>
                      );
                    })}
                    </div>
                    </div>
                    )}
              {['SMA', 'SMK', 'MA'].includes(formData.jenjang) && (
                <div className="flex items-center justify-between p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <div>
                    <Label className="font-medium">Aktifkan Fitur Jurusan</Label>
                    <p className="text-xs text-gray-500 mt-0.5">Tampilkan jurusan pada kelas, siswa, dan laporan</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.gunakan_jurusan || false}
                      onChange={(e) => setFormData({...formData, gunakan_jurusan: e.target.checked})}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                  </label>
                </div>
              )}
              <div>
                <Label>Akreditasi</Label>
                <Select value={formData.akreditasi} onValueChange={(v) => setFormData({...formData, akreditasi: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih Akreditasi" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A">A</SelectItem>
                    <SelectItem value="B">B</SelectItem>
                    <SelectItem value="C">C</SelectItem>
                    <SelectItem value="Belum Terakreditasi">Belum Terakreditasi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <Label>Jalan</Label>
                <Input
                  value={formData.jalan}
                  onChange={(e) => setFormData({...formData, jalan: e.target.value})}
                />
              </div>
              <div>
                <Label>RT/RW</Label>
                <Input
                  value={formData.rt_rw}
                  onChange={(e) => setFormData({...formData, rt_rw: e.target.value})}
                />
              </div>
              <div>
                <Label>Kode Pos</Label>
                <Input
                  value={formData.kode_pos}
                  onChange={(e) => setFormData({...formData, kode_pos: e.target.value})}
                />
              </div>
              <div>
                <Label>Kelurahan</Label>
                <Input
                  value={formData.kelurahan}
                  onChange={(e) => setFormData({...formData, kelurahan: e.target.value})}
                />
              </div>
              <div>
                <Label>Kecamatan</Label>
                <Input
                  value={formData.kecamatan}
                  onChange={(e) => setFormData({...formData, kecamatan: e.target.value})}
                />
              </div>
              <div>
                <Label>Kabupaten/Kota</Label>
                <Input
                  value={formData.kabupaten}
                  onChange={(e) => setFormData({...formData, kabupaten: e.target.value})}
                />
              </div>
              <div>
                <Label>Provinsi</Label>
                <Input
                  value={formData.provinsi}
                  onChange={(e) => setFormData({...formData, provinsi: e.target.value})}
                />
              </div>
              <div>
                <Label>{formHeadLabel}</Label>
                <Input
                  value={formData.kepala_sekolah}
                  onChange={(e) => setFormData({...formData, kepala_sekolah: e.target.value})}
                />
              </div>
              <div>
                <Label>{`Jenis Nomor Identitas ${formHeadLabel}`}</Label>
                <Select
                  value={formData.nip_type_kepala_sekolah || 'NIP'}
                  onValueChange={(v) => setFormData({...formData, nip_type_kepala_sekolah: v})}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NIP">NIP</SelectItem>
                    <SelectItem value="NUPTK">NUPTK</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{`${formData.nip_type_kepala_sekolah || 'NIP'} ${formHeadLabel}`}</Label>
                <Input
                  value={formData.nip_kepala_sekolah || ''}
                  onChange={(e) => setFormData({...formData, nip_kepala_sekolah: e.target.value})}
                  placeholder={`${formData.nip_type_kepala_sekolah || 'NIP'}: ...................`}
                />
              </div>
              <div>
                <Label>Kontak</Label>
                <Input
                  value={formData.kontak}
                  onChange={(e) => setFormData({...formData, kontak: e.target.value})}
                />
              </div>
              <div>
                <Label>Tahun Ajaran</Label>
                <Input
                  value={formData.tahun_ajaran}
                  onChange={(e) => setFormData({...formData, tahun_ajaran: e.target.value})}
                  placeholder="2024/2025"
                />
              </div>
            </div>
            {/* === SECTION TTE === */}
            <div className="md:col-span-2 border-t pt-4">
              <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <FileSignature className="w-4 h-4 text-emerald-600" />
                {`Tanda Tangan Elektronik (TTE) ${formHeadLabel}`}
              </h4>
              <p className="text-xs text-gray-500 mb-3">Pilih mode TTE yang akan ditampilkan di semua dokumen & surat yang dicetak.</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                {/* none */}
                <label className={`cursor-pointer border-2 rounded-xl p-4 flex flex-col items-center gap-2 transition-all ${formData.tte_mode === 'none' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 bg-white hover:border-emerald-300'}`}>
                  <input type="radio" name="tte_mode" value="none" checked={formData.tte_mode === 'none'} onChange={() => setFormData(p => ({...p, tte_mode: 'none'}))} className="hidden" />
                  <FileSignature className={`w-8 h-8 ${formData.tte_mode === 'none' ? 'text-emerald-600' : 'text-gray-400'}`} />
                  <span className={`text-sm font-semibold ${formData.tte_mode === 'none' ? 'text-emerald-700' : 'text-gray-600'}`}>Tanpa TTE</span>
                  <span className="text-xs text-gray-400 text-center">Ruang kosong untuk tanda tangan manual di kertas</span>
                </label>
                {/* barcode */}
                <label className={`cursor-pointer border-2 rounded-xl p-4 flex flex-col items-center gap-2 transition-all ${formData.tte_mode === 'barcode' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 bg-white hover:border-emerald-300'}`}>
                  <input type="radio" name="tte_mode" value="barcode" checked={formData.tte_mode === 'barcode'} onChange={() => setFormData(p => ({...p, tte_mode: 'barcode'}))} className="hidden" />
                  <QrCode className={`w-8 h-8 ${formData.tte_mode === 'barcode' ? 'text-emerald-600' : 'text-gray-400'}`} />
                  <span className={`text-sm font-semibold ${formData.tte_mode === 'barcode' ? 'text-emerald-700' : 'text-gray-600'}`}>QR Barcode</span>
                  <span className="text-xs text-gray-400 text-center">QR Code dengan logo sekolah di tengah untuk verifikasi digital</span>
                </label>
                {/* manual */}
                <label className={`cursor-pointer border-2 rounded-xl p-4 flex flex-col items-center gap-2 transition-all ${formData.tte_mode === 'manual' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 bg-white hover:border-emerald-300'}`}>
                  <input type="radio" name="tte_mode" value="manual" checked={formData.tte_mode === 'manual'} onChange={() => setFormData(p => ({...p, tte_mode: 'manual'}))} className="hidden" />
                  <Image className={`w-8 h-8 ${formData.tte_mode === 'manual' ? 'text-emerald-600' : 'text-gray-400'}`} />
                  <span className={`text-sm font-semibold ${formData.tte_mode === 'manual' ? 'text-emerald-700' : 'text-gray-600'}`}>Tanda Tangan Manual</span>
                  <span className="text-xs text-gray-400 text-center">Upload gambar/foto tanda tangan kepala sekolah</span>
                </label>
              </div>

              {formData.tte_mode === 'manual' && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <Label className="mb-2 block">Upload Gambar Tanda Tangan</Label>
                  <div className="flex items-center gap-3 flex-wrap">
                    {formData.ttd_manual_url && (
                      <div className="border rounded-lg bg-white p-2">
                        <img src={formData.ttd_manual_url} alt="TTD" className="h-16 object-contain" />
                      </div>
                    )}
                    <label className="cursor-pointer">
                      <span className="inline-flex items-center gap-2 px-4 py-2 text-sm border border-amber-400 rounded-lg bg-white hover:bg-amber-50 text-amber-700">
                        <Upload className="w-4 h-4" />
                        {uploadingTtd ? 'Mengupload...' : 'Upload Tanda Tangan'}
                      </span>
                      <input type="file" accept="image/*" className="hidden" onChange={handleTtdUpload} disabled={uploadingTtd} />
                    </label>
                    {formData.ttd_manual_url && (
                      <button type="button" onClick={() => setFormData(p => ({...p, ttd_manual_url: ''}))} className="text-xs text-red-500 hover:text-red-700">Hapus</button>
                    )}
                  </div>
                  <UploadSizeHint guide="signature" className="mt-2 text-amber-600" />
                </div>
              )}

              {formData.tte_mode === 'barcode' && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-sm text-blue-700">
                  <strong>QR Barcode</strong> akan otomatis menggunakan logo utama sekolah di tengah QR Code. Data yang diencode: nama sekolah, nama kepala sekolah, dan tanggal dokumen.
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>Batal</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={isProcessing}>
                {editingId ? 'Simpan Perubahan' : 'Tambah Profil'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <LoadingOverlay {...loadingState} />
    </div>
  );
}