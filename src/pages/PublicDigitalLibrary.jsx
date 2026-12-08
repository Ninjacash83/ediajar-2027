import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Library, Search, Loader2, Download, Eye, FileText, Video, Music, BookOpen } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import StudentBackButton from '@/components/student/StudentBackButton';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function PublicDigitalLibrary() {
  const { schoolWord } = useSchoolTerminology();
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; }
  });

  const { data: resources = [], isLoading } = useQuery({
    queryKey: ['publicDigitalResources'],
    queryFn: async () => {
      const result = await base44.entities.DigitalResource.filter({
        status: 'Aktif'
      });
      return result;
    }
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['publicSubjectsLib'],
    queryFn: () => base44.entities.Subject.list()
  });

  const filteredResources = resources.filter(r => {
    const matchCategory = !selectedCategory || r.kategori === selectedCategory;
    const matchSubject = !selectedSubject || r.mata_pelajaran_id === selectedSubject;
    const matchSearch = !searchQuery || 
      r.judul.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.deskripsi?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSubject && matchSearch;
  });

  const getSubjectName = (id) => {
    return subjects.find(s => s.id === id)?.nama_mapel || 'N/A';
  };

  const getCategoryIcon = (kategori) => {
    switch(kategori) {
      case 'Video': return <Video className="w-5 h-5" />;
      case 'Audio': return <Music className="w-5 h-5" />;
      case 'E-Book': return <BookOpen className="w-5 h-5" />;
      default: return <FileText className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8 px-4">
      <StudentBackButton />
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Library className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Pustaka Digital</h1>
          <p className="text-xl text-gray-600">Koleksi sumber belajar digital</p>
        </div>

        <Card className="shadow-2xl border-0 mb-8">
          <CardContent className="p-8">
            <div className="space-y-4">
              {/* Search */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Cari Sumber Belajar</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Cari judul atau deskripsi..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Kategori</label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Semua kategori" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>Semua kategori</SelectItem>
                      <SelectItem value="E-Book">E-Book</SelectItem>
                      <SelectItem value="Video">Video</SelectItem>
                      <SelectItem value="Audio">Audio</SelectItem>
                      <SelectItem value="Artikel">Artikel</SelectItem>
                      <SelectItem value="Presentasi">Presentasi</SelectItem>
                      <SelectItem value="Worksheet">Worksheet</SelectItem>
                      <SelectItem value="Link External">Link External</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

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
            </div>
          </CardContent>
        </Card>

        {/* Resources List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : filteredResources.length === 0 ? (
          <Card className="shadow-lg border-0">
            <CardContent className="p-12 text-center">
              <Library className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">Tidak ada sumber belajar yang ditemukan</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredResources.map(resource => (
              <Card key={resource.id} className="shadow-lg border-0 overflow-hidden hover:shadow-xl transition-shadow">
                {resource.thumbnail_url && (
                  <div className="h-40 bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center overflow-hidden">
                    <img 
                      src={resource.thumbnail_url} 
                      alt={resource.judul}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                
                <CardContent className={`p-6 ${!resource.thumbnail_url ? 'pt-8' : ''}`}>
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 shrink-0">
                      {getCategoryIcon(resource.kategori)}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900">{resource.judul}</h3>
                      <p className="text-xs text-gray-500">{getSubjectName(resource.mata_pelajaran_id)}</p>
                    </div>
                  </div>

                  {resource.deskripsi && (
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{resource.deskripsi}</p>
                  )}

                  <div className="flex flex-wrap gap-2 mb-4">
                    <Badge variant="outline">{resource.kategori}</Badge>
                    {resource.penulis && (
                      <Badge variant="outline" className="text-xs">
                        {resource.penulis}
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-600 pt-3 border-t">
                    <div className="flex gap-4">
                      {resource.jumlah_download > 0 && (
                        <div className="flex items-center gap-1">
                          <Download className="w-3 h-3" />
                          {resource.jumlah_download}
                        </div>
                      )}
                      {resource.jumlah_view > 0 && (
                        <div className="flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {resource.jumlah_view}
                        </div>
                      )}
                    </div>
                    {(resource.file_url || resource.external_url) && (
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => window.open(resource.file_url || resource.external_url, '_blank')}
                      >
                        Akses
                      </Button>
                    )}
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