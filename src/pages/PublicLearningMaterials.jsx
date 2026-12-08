import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Search, Loader2, FileText, Video, Link as LinkIcon, Eye } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import StudentBackButton from '@/components/student/StudentBackButton';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function PublicLearningMaterials() {
  const { schoolWord } = useSchoolTerminology();
  const [selectedSubject, setSelectedSubject] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Ambil identitas siswa dari localStorage
  const studentIdentity = (() => {
    try {
      const saved = localStorage.getItem('app_identity');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  })();

  // Ambil data siswa untuk mendapatkan kelas_id
  const { data: currentStudent } = useQuery({
    queryKey: ['currentStudent', studentIdentity?.id],
    queryFn: () => base44.entities.Student.filter({ id: studentIdentity?.id }),
    enabled: !!studentIdentity?.id,
    select: (data) => data[0] || null,
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; }
  });

  const { data: materials = [], isLoading } = useQuery({
    queryKey: ['publicLearningMaterials'],
    queryFn: async () => {
      const result = await base44.entities.LearningMaterial.filter({
        status: 'Aktif'
      });
      return result;
    }
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['publicSubjects'],
    queryFn: () => base44.entities.Subject.list()
  });

  const studentKelasId = currentStudent?.kelas_id;

  const filteredMaterials = materials.filter(m => {
    const matchKelas = !studentKelasId || !m.kelas_id || m.kelas_id === studentKelasId;
    const matchSubject = !selectedSubject || m.mata_pelajaran_id === selectedSubject;
    const matchSearch = !searchQuery || 
      m.judul.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.deskripsi?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchKelas && matchSubject && matchSearch;
  });

  const getSubjectName = (id) => {
    return subjects.find(s => s.id === id)?.nama_mapel || 'N/A';
  };

  const getMaterialIcon = (tipe) => {
    switch(tipe) {
      case 'Video': return <Video className="w-4 h-4" />;
      case 'Dokumen': return <FileText className="w-4 h-4" />;
      case 'Link': return <LinkIcon className="w-4 h-4" />;
      default: return <BookOpen className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8 px-4">
      <StudentBackButton />
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <BookOpen className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Materi Pelajaran</h1>
          <p className="text-xl text-gray-600">Koleksi materi pembelajaran</p>
        </div>

        <Card className="shadow-2xl border-0 mb-8">
          <CardContent className="p-8">
            <div className="space-y-4">
              {/* Search */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Cari Materi</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Cari judul atau deskripsi materi..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Filter */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Mata Pelajaran</label>
                <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                  <SelectTrigger>
                    <SelectValue placeholder="Semua mata pelajaran" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={null}>Semua mata pelajaran</SelectItem>
                    {subjects.map(subject => (
                      <SelectItem key={subject.id} value={subject.id}>
                        {subject.nama_mapel}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Materials List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : filteredMaterials.length === 0 ? (
          <Card className="shadow-lg border-0">
            <CardContent className="p-12 text-center">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">Tidak ada materi yang ditemukan</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredMaterials.map(material => (
              <Card key={material.id} className="shadow-lg border-0 hover:shadow-xl transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                          {getMaterialIcon(material.tipe_materi)}
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900 text-lg">{material.judul}</h3>
                          <p className="text-sm text-gray-500">{getSubjectName(material.mata_pelajaran_id)}</p>
                        </div>
                      </div>
                      {material.deskripsi && (
                        <p className="text-gray-600 text-sm mb-3 whitespace-pre-wrap">{material.deskripsi}</p>
                      )}
                      {material.konten && (
                        <div className="bg-gray-50 rounded-lg p-4 mb-3 border border-gray-100">
                          <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Konten Materi</p>
                          <p className="text-gray-700 text-sm whitespace-pre-wrap">{material.konten}</p>
                        </div>
                      )}
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline">{material.tipe_materi}</Badge>
                        <Badge variant="outline">
                          {material.level_kesulitan}
                        </Badge>
                        {material.durasi_menit && (
                          <Badge variant="outline">
                            {material.durasi_menit} menit
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-600 mb-2">
                        <Eye className="w-4 h-4 inline mr-1" />
                        {material.file_url && (
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => window.open(material.file_url, '_blank')}
                          >
                            Lihat
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="text-center mt-8 text-sm text-gray-500">
          <p>© {schoolProfile?.tahun_ajaran?.split('/')[0] || new Date().getFullYear()} {schoolProfile?.nama_sekolah || schoolWord} - Semua Hak Dilindungi</p>
        </div>
      </div>
    </div>
  );
}