import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BookOpen, Search, ExternalLink, FileText, ArrowLeft, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const JENIS_KOLEKSI = [
  'Buku Teks Pelajaran', 'Buku Referensi', 'Buku Fiksi', 'Buku Non-Fiksi',
  'Jurnal & Makalah', 'Modul Pembelajaran', 'Ensiklopedia', 'Biografi',
  'Agama', 'Sains & Teknologi', 'Lainnya',
];

const JENIS_COLOR = {
  'Buku Teks Pelajaran': 'bg-blue-100 text-blue-700',
  'Buku Referensi': 'bg-indigo-100 text-indigo-700',
  'Buku Fiksi': 'bg-pink-100 text-pink-700',
  'Buku Non-Fiksi': 'bg-teal-100 text-teal-700',
  'Jurnal & Makalah': 'bg-orange-100 text-orange-700',
  'Modul Pembelajaran': 'bg-green-100 text-green-700',
  'Ensiklopedia': 'bg-yellow-100 text-yellow-700',
  'Biografi': 'bg-purple-100 text-purple-700',
  'Agama': 'bg-emerald-100 text-emerald-700',
  'Sains & Teknologi': 'bg-cyan-100 text-cyan-700',
  'Lainnya': 'bg-gray-100 text-gray-700',
};

export default function PublicDigitalBooks() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterJenis, setFilterJenis] = useState('Semua');

  const { data: books = [], isLoading } = useQuery({
    queryKey: ['digitalBooksPublic'],
    queryFn: () => base44.entities.DigitalBook.filter({ aktif: true }, '-created_date', 200),
  });

  const downloadCountMutation = useMutation({
    mutationFn: ({ id, count }) => base44.entities.DigitalBook.update(id, { jumlah_download: count }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['digitalBooksPublic'] }),
  });

  const handleOpen = (book, url) => {
    window.open(url, '_blank');
    downloadCountMutation.mutate({ id: book.id, count: (book.jumlah_download || 0) + 1 });
  };

  const filtered = books.filter(b => {
    const matchSearch = b.judul?.toLowerCase().includes(search.toLowerCase()) ||
      b.pengarang?.toLowerCase().includes(search.toLowerCase());
    const matchJenis = filterJenis === 'Semua' || b.jenis_koleksi === filterJenis;
    return matchSearch && matchJenis;
  });

  const grouped = JENIS_KOLEKSI.reduce((acc, jenis) => {
    const items = filtered.filter(b => b.jenis_koleksi === jenis);
    if (items.length > 0) acc[jenis] = items;
    return acc;
  }, {});

  const displayList = filterJenis !== 'Semua' ? { [filterJenis]: filtered } : grouped;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-4 pt-5 pb-6">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => navigate(-1)} className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-white font-bold text-lg">Buku Digital</h1>
            <p className="text-white/70 text-xs">{books.length} koleksi tersedia</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Cari judul / pengarang..."
            className="pl-9 bg-white border-0"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* Filter */}
        <Select value={filterJenis} onValueChange={setFilterJenis}>
          <SelectTrigger className="bg-white">
            <SelectValue placeholder="Semua Jenis" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Semua">Semua Jenis Koleksi</SelectItem>
            {JENIS_KOLEKSI.map(j => <SelectItem key={j} value={j}>{j}</SelectItem>)}
          </SelectContent>
        </Select>

        {/* Content */}
        {isLoading ? (
          <div className="text-center py-16 text-gray-400">Memuat koleksi buku...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <BookOpen className="w-14 h-14 mx-auto mb-3 opacity-30" />
            <p className="font-medium">Belum ada buku digital</p>
            <p className="text-sm mt-1">Coba kata kunci lain</p>
          </div>
        ) : (
          Object.entries(displayList).map(([jenis, items]) => items.length > 0 && (
            <div key={jenis}>
              <div className="flex items-center gap-2 mb-3">
                <Badge className={`${JENIS_COLOR[jenis] || 'bg-gray-100 text-gray-700'} border-0`}>{jenis}</Badge>
                <span className="text-gray-400 text-xs">({items.length} buku)</span>
              </div>
              <div className="space-y-3">
                {items.map(book => (
                  <Card key={book.id} className="border-0 shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                          <FileText className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-gray-800 text-sm leading-tight">{book.judul}</h3>
                          <p className="text-gray-500 text-xs mt-0.5">{book.pengarang}</p>
                          {(book.penerbit || book.tahun_terbit) && (
                            <p className="text-gray-400 text-xs">{[book.penerbit, book.tahun_terbit].filter(Boolean).join(' · ')}</p>
                          )}
                          {book.deskripsi && (
                            <p className="text-gray-500 text-xs mt-1 line-clamp-2">{book.deskripsi}</p>
                          )}
                          <div className="flex items-center gap-1 mt-1 text-xs text-gray-400">
                            <Eye className="w-3 h-3" />
                            <span>{book.jumlah_download || 0}x dibaca</span>
                            {book.ukuran_file && <span>· {book.ukuran_file}</span>}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-3">
                        {book.file_url && (
                          <Button
                            size="sm"
                            className="flex-1 h-8 text-xs bg-blue-600 hover:bg-blue-700"
                            onClick={() => handleOpen(book, book.file_url)}
                          >
                            <Eye className="w-3 h-3 mr-1" /> Baca Buku
                          </Button>
                        )}
                        {book.link_buku && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 h-8 text-xs border-blue-300 text-blue-600 hover:bg-blue-50"
                            onClick={() => handleOpen(book, book.link_buku)}
                          >
                            <ExternalLink className="w-3 h-3 mr-1" /> Buka Link
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}