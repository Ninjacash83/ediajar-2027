import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import StatCard from '@/components/ui/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, Users, BookMarked, AlertCircle, TrendingUp, Library } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolType from '@/hooks/useSchoolType';

export default function LibraryDashboard() {
  const { canCreate, canEdit, canDelete } = usePageLock('library_dashboard');
  const { schoolWord } = useSchoolType();
  const { data: books = [] } = useQuery({
    queryKey: ['books'],
    queryFn: () => base44.entities.Book.list()
  });

  const { data: members = [] } = useQuery({
    queryKey: ['libraryMembers'],
    queryFn: () => base44.entities.LibraryMember.list()
  });

  const { data: borrowings = [] } = useQuery({
    queryKey: ['borrowings'],
    queryFn: () => base44.entities.Borrowing.list()
  });

  const totalBooks = books.reduce((sum, book) => sum + (book.jumlah_total || 0), 0);
  const availableBooks = books.reduce((sum, book) => sum + (book.jumlah_tersedia || 0), 0);
  const activeMembers = members.filter(m => m.status === 'Aktif').length;
  const activeBorrowings = borrowings.filter(b => b.status === 'Dipinjam').length;
  const lateBorrowings = borrowings.filter(b => b.status === 'Terlambat').length;

  const popularBooks = books
    .sort((a, b) => (b.jumlah_total - b.jumlah_tersedia) - (a.jumlah_total - a.jumlah_tersedia))
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <PageHeader 
          title="📚 Dashboard Perpustakaan" 
          description={`Statistik dan ringkasan perpustakaan ${schoolWord.toLowerCase()}`}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Buku"
            value={totalBooks}
            subtitle={`${books.length} judul buku`}
            icon={BookOpen}
            color="blue"
          />
          <StatCard
            title="Buku Tersedia"
            value={availableBooks}
            subtitle="Siap dipinjam"
            icon={Library}
            color="teal"
          />
          <StatCard
            title="Anggota Aktif"
            value={activeMembers}
            subtitle={`Total ${members.length} anggota`}
            icon={Users}
            color="purple"
          />
          <StatCard
            title="Sedang Dipinjam"
            value={activeBorrowings}
            subtitle={`${lateBorrowings} terlambat`}
            icon={BookMarked}
            color="orange"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-lg hover:shadow-xl transition-shadow border-2">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Buku Terpopuler
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {popularBooks.length === 0 ? (
                <p className="text-gray-500 text-center py-4">Belum ada data peminjaman</p>
              ) : (
                <div className="space-y-4">
                  {popularBooks.map((book, idx) => {
                    const borrowed = book.jumlah_total - book.jumlah_tersedia;
                    return (
                      <div key={book.id} className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-200 hover:shadow-md transition-all">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white flex items-center justify-center font-bold">
                            {idx + 1}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">{book.judul}</p>
                            <p className="text-xs text-gray-600">{book.pengarang}</p>
                          </div>
                        </div>
                        <Badge className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
                          {borrowed} dipinjam
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-lg hover:shadow-xl transition-shadow border-2">
            <CardHeader className="bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Peminjaman Terlambat
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {lateBorrowings === 0 ? (
                <p className="text-gray-500 text-center py-4">Tidak ada keterlambatan</p>
              ) : (
                <div className="space-y-3">
                  {borrowings
                    .filter(b => b.status === 'Terlambat')
                    .slice(0, 5)
                    .map((borrowing) => {
                      const member = members.find(m => m.id === borrowing.anggota_id);
                      const book = books.find(b => b.id === borrowing.buku_id);
                      return (
                        <div key={borrowing.id} className="p-3 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg border border-red-200">
                          <div className="flex justify-between items-start mb-2">
                            <p className="font-semibold text-gray-800 text-sm">{book?.judul || '-'}</p>
                            <Badge variant="destructive">Terlambat</Badge>
                          </div>
                          <p className="text-xs text-gray-600">Anggota: {member?.nomor_anggota || '-'}</p>
                          <p className="text-xs text-red-600 font-semibold mt-1">Denda: Rp {borrowing.denda?.toLocaleString('id-ID') || 0}</p>
                        </div>
                      );
                    })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}