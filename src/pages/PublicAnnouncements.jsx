import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GraduationCap, Megaphone, Calendar, User, Search, Filter, Download, AlertCircle } from 'lucide-react';
import StudentBackButton from '@/components/student/StudentBackButton';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const STORAGE_KEY = 'app_identity';

export default function PublicAnnouncements() {
  const { schoolWord } = useSchoolTerminology();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterKategori, setFilterKategori] = useState('Semua');
  const [filterPrioritas, setFilterPrioritas] = useState('Semua');
  const [studentIdentity, setStudentIdentity] = useState(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const id = saved ? JSON.parse(saved) : null;
      setStudentIdentity(id);
    } catch {}
  }, []);

  const { data: announcements = [], isLoading } = useQuery({
    queryKey: ['publicAnnouncements'],
    queryFn: () => base44.entities.Announcement.filter({ status: 'Aktif' }, '-tanggal_publikasi')
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
    enabled: studentIdentity?.type === 'Siswa',
  });

  const studentData = studentIdentity?.type === 'Siswa'
    ? students.find(s => s.id === studentIdentity.id)
    : null;

  const kelasId = studentData?.kelas_id;

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const filteredAnnouncements = announcements.filter(ann => {
    // Filter by audience
    const target = ann.target_audiens || 'Semua';
    // Siswa: tampilkan Semua, Siswa, atau Kelas Tertentu yang cocok dengan kelas siswa
    const isSiswa = studentIdentity?.type === 'Siswa';
    if (isSiswa) {
      if (target === 'Guru' || target === 'Orang Tua') return false;
      if (target === 'Kelas Tertentu' && ann.target_kelas_id && ann.target_kelas_id !== kelasId) return false;
    }

    const matchSearch = ann.judul.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       ann.konten.toLowerCase().includes(searchTerm.toLowerCase());
    const matchKategori = filterKategori === 'Semua' || ann.kategori === filterKategori;
    const matchPrioritas = filterPrioritas === 'Semua' || ann.prioritas === filterPrioritas;
    
    return matchSearch && matchKategori && matchPrioritas;
  });

  const priorityColors = {
    'Rendah': 'bg-gray-100 text-gray-800',
    'Sedang': 'bg-blue-100 text-blue-800',
    'Tinggi': 'bg-orange-100 text-orange-800',
    'Mendesak': 'bg-red-100 text-red-800 animate-pulse'
  };

  const categoryColors = {
    'Akademik': 'bg-blue-100 text-blue-800',
    'Kesiswaan': 'bg-green-100 text-green-800',
    'Ekstrakurikuler': 'bg-purple-100 text-purple-800',
    'Ujian': 'bg-red-100 text-red-800',
    'Libur': 'bg-yellow-100 text-yellow-800',
    'Acara': 'bg-pink-100 text-pink-800',
    'Umum': 'bg-gray-100 text-gray-800',
    'Penting': 'bg-orange-100 text-orange-800'
  };

  const urgentAnnouncements = announcements.filter(a => a.prioritas === 'Mendesak');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <StudentBackButton />
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white shadow-xl">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm overflow-hidden">
              {schoolProfile?.logo_url
                ? <img src={schoolProfile.logo_url} alt="Logo Sekolah" className="w-full h-full object-contain" />
                : <GraduationCap className="w-10 h-10" />}
            </div>
            <div className="text-center">
              <h1 className="text-4xl font-bold">PENGUMUMAN</h1>
              <p className="text-blue-100 text-lg">{schoolProfile?.nama_sekolah || schoolWord}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Urgent Announcements Banner */}
      {urgentAnnouncements.length > 0 && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 max-w-7xl mx-auto mt-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0 animate-pulse" />
            <div>
              <h3 className="text-red-800 font-semibold mb-2">Pengumuman Mendesak!</h3>
              {urgentAnnouncements.map(ann => (
                <p key={ann.id} className="text-red-700 text-sm mb-1">• {ann.judul}</p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Search & Filter */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Cari pengumuman..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterKategori} onValueChange={setFilterKategori}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Semua">Semua Kategori</SelectItem>
                <SelectItem value="Akademik">Akademik</SelectItem>
                <SelectItem value="Kesiswaan">Kesiswaan</SelectItem>
                <SelectItem value="Ekstrakurikuler">Ekstrakurikuler</SelectItem>
                <SelectItem value="Ujian">Ujian</SelectItem>
                <SelectItem value="Libur">Libur</SelectItem>
                <SelectItem value="Acara">Acara</SelectItem>
                <SelectItem value="Umum">Umum</SelectItem>
                <SelectItem value="Penting">Penting</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterPrioritas} onValueChange={setFilterPrioritas}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Semua">Semua Prioritas</SelectItem>
                <SelectItem value="Rendah">Rendah</SelectItem>
                <SelectItem value="Sedang">Sedang</SelectItem>
                <SelectItem value="Tinggi">Tinggi</SelectItem>
                <SelectItem value="Mendesak">Mendesak</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Announcements List */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Memuat pengumuman...</p>
          </div>
        ) : filteredAnnouncements.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-lg">
            <Megaphone className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Tidak ada pengumuman</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAnnouncements.map((announcement) => (
              <Card key={announcement.id} className="hover:shadow-xl transition-shadow duration-300 border-l-4" style={{
                borderLeftColor: announcement.prioritas === 'Mendesak' ? '#dc2626' :
                                announcement.prioritas === 'Tinggi' ? '#f97316' :
                                announcement.prioritas === 'Sedang' ? '#3b82f6' : '#6b7280'
              }}>
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                    <div className="flex-1">
                      <CardTitle className="text-2xl mb-2">{announcement.judul}</CardTitle>
                      <div className="flex flex-wrap gap-2">
                        <Badge className={categoryColors[announcement.kategori]}>
                          {announcement.kategori}
                        </Badge>
                        <Badge className={priorityColors[announcement.prioritas]}>
                          {announcement.prioritas}
                        </Badge>
                        <Badge variant="outline">
                          {announcement.target_audiens}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mt-3">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>{announcement.tanggal_publikasi}</span>
                    </div>
                    {announcement.penulis && (
                      <div className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        <span>{announcement.penulis}</span>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="prose max-w-none">
                    <p className="text-gray-700 whitespace-pre-wrap">{announcement.konten}</p>
                  </div>
                  {announcement.lampiran_url && (
                    <div className="mt-4 pt-4 border-t">
                      <a
                        href={announcement.lampiran_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
                      >
                        <Download className="w-4 h-4" />
                        Lihat Lampiran
                      </a>
                    </div>
                  )}
                  {announcement.tanggal_berakhir && (
                    <div className="mt-3 text-sm text-gray-500">
                      Berlaku hingga: {announcement.tanggal_berakhir}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="bg-gray-800 text-white py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-300">© {schoolProfile?.tahun_ajaran?.split('/')[0] || new Date().getFullYear()} {schoolProfile?.nama_sekolah || schoolWord} - Sistem Informasi Manajemen Sekolah</p>
        </div>
      </div>
    </div>
  );
}