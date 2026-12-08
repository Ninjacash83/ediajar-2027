import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, BookOpen, Filter } from 'lucide-react';

const DDC_CLASSES = [
  { code: '000', label: 'Karya Umum & Komputer', color: 'bg-gray-100 text-gray-700 border-gray-300' },
  { code: '100', label: 'Filsafat & Psikologi', color: 'bg-purple-100 text-purple-700 border-purple-300' },
  { code: '200', label: 'Agama', color: 'bg-yellow-100 text-yellow-700 border-yellow-300' },
  { code: '300', label: 'Ilmu Sosial', color: 'bg-orange-100 text-orange-700 border-orange-300' },
  { code: '400', label: 'Bahasa', color: 'bg-pink-100 text-pink-700 border-pink-300' },
  { code: '500', label: 'Ilmu Pengetahuan Alam', color: 'bg-green-100 text-green-700 border-green-300' },
  { code: '600', label: 'Teknologi & Terapan', color: 'bg-blue-100 text-blue-700 border-blue-300' },
  { code: '700', label: 'Seni & Rekreasi', color: 'bg-red-100 text-red-700 border-red-300' },
  { code: '800', label: 'Sastra & Retorika', color: 'bg-indigo-100 text-indigo-700 border-indigo-300' },
  { code: '900', label: 'Sejarah & Geografi', color: 'bg-teal-100 text-teal-700 border-teal-300' },
];

const DDC_REFERENCE = [
  { code: '000', sub: [
    { code: '000-009', desc: 'Karya umum' }, { code: '020', desc: 'Ilmu perpustakaan' },
    { code: '030', desc: 'Ensiklopedia umum' }, { code: '050', desc: 'Majalah umum' },
    { code: '070', desc: 'Jurnalisme & penerbitan' }, { code: '080', desc: 'Kumpulan umum' },
    { code: '004', desc: 'Pemrosesan data & ilmu komputer' }, { code: '005', desc: 'Pemrograman komputer' },
  ]},
  { code: '100', sub: [
    { code: '100-109', desc: 'Filsafat' }, { code: '120', desc: 'Epistemologi' },
    { code: '130', desc: 'Fenomena paranormal' }, { code: '150', desc: 'Psikologi' },
    { code: '160', desc: 'Logika' }, { code: '170', desc: 'Etika & filsafat moral' },
    { code: '180', desc: 'Filsafat kuno & oriental' }, { code: '190', desc: 'Filsafat Barat modern' },
  ]},
  { code: '200', sub: [
    { code: '200-209', desc: 'Agama' }, { code: '210', desc: 'Agama alam & teologi' },
    { code: '220', desc: 'Alkitab' }, { code: '230', desc: 'Teologi Kristen' },
    { code: '250', desc: 'Gereja Kristen lokal' }, { code: '270', desc: 'Sejarah gereja Kristen' },
    { code: '280', desc: 'Denominasi Kristen' }, { code: '290', desc: 'Agama lainnya' },
    { code: '297', desc: 'Islam' }, { code: '294', desc: 'Agama Buddha, Hindu, Jain' },
  ]},
  { code: '300', sub: [
    { code: '300-309', desc: 'Ilmu sosial' }, { code: '310', desc: 'Statistik umum' },
    { code: '320', desc: 'Ilmu politik' }, { code: '330', desc: 'Ekonomi' },
    { code: '340', desc: 'Hukum' }, { code: '350', desc: 'Administrasi publik' },
    { code: '360', desc: 'Masalah sosial & layanan' }, { code: '370', desc: 'Pendidikan' },
    { code: '380', desc: 'Perdagangan' }, { code: '390', desc: 'Adat & cerita rakyat' },
  ]},
  { code: '400', sub: [
    { code: '400-409', desc: 'Bahasa umum' }, { code: '410', desc: 'Linguistik' },
    { code: '420', desc: 'Bahasa Inggris' }, { code: '430', desc: 'Bahasa Jerman' },
    { code: '440', desc: 'Bahasa Prancis' }, { code: '450', desc: 'Bahasa Italia' },
    { code: '460', desc: 'Bahasa Spanyol' }, { code: '470', desc: 'Bahasa Latin' },
    { code: '480', desc: 'Bahasa Yunani' }, { code: '490', desc: 'Bahasa lainnya' },
    { code: '499', desc: 'Bahasa Indonesia & Melayu' },
  ]},
  { code: '500', sub: [
    { code: '500-509', desc: 'Ilmu alam umum' }, { code: '510', desc: 'Matematika' },
    { code: '520', desc: 'Astronomi' }, { code: '530', desc: 'Fisika' },
    { code: '540', desc: 'Kimia' }, { code: '550', desc: 'Ilmu bumi' },
    { code: '560', desc: 'Paleontologi' }, { code: '570', desc: 'Biologi' },
    { code: '580', desc: 'Tumbuhan' }, { code: '590', desc: 'Hewan' },
  ]},
  { code: '600', sub: [
    { code: '600-609', desc: 'Teknologi umum' }, { code: '610', desc: 'Kedokteran & kesehatan' },
    { code: '620', desc: 'Teknik' }, { code: '630', desc: 'Pertanian' },
    { code: '640', desc: 'Manajemen rumah tangga' }, { code: '650', desc: 'Manajemen bisnis' },
    { code: '660', desc: 'Teknik kimia' }, { code: '670', desc: 'Manufaktur' },
    { code: '680', desc: 'Produksi khusus' }, { code: '690', desc: 'Konstruksi bangunan' },
  ]},
  { code: '700', sub: [
    { code: '700-709', desc: 'Seni umum' }, { code: '710', desc: 'Perencanaan kota & lanskap' },
    { code: '720', desc: 'Arsitektur' }, { code: '730', desc: 'Seni plastik & patung' },
    { code: '740', desc: 'Seni grafis & dekoratif' }, { code: '750', desc: 'Melukis' },
    { code: '760', desc: 'Seni grafis' }, { code: '770', desc: 'Fotografi' },
    { code: '780', desc: 'Musik' }, { code: '790', desc: 'Olahraga & rekreasi' },
  ]},
  { code: '800', sub: [
    { code: '800-809', desc: 'Sastra umum' }, { code: '810', desc: 'Sastra Amerika' },
    { code: '820', desc: 'Sastra Inggris' }, { code: '830', desc: 'Sastra Jerman' },
    { code: '840', desc: 'Sastra Prancis' }, { code: '850', desc: 'Sastra Italia' },
    { code: '860', desc: 'Sastra Spanyol' }, { code: '870', desc: 'Sastra Latin' },
    { code: '880', desc: 'Sastra Yunani' }, { code: '890', desc: 'Sastra lainnya' },
    { code: '899', desc: 'Sastra Indonesia & Melayu' },
  ]},
  { code: '900', sub: [
    { code: '900-909', desc: 'Sejarah umum' }, { code: '910', desc: 'Geografi & perjalanan' },
    { code: '920', desc: 'Biografi' }, { code: '930', desc: 'Sejarah dunia kuno' },
    { code: '940', desc: 'Sejarah Eropa' }, { code: '950', desc: 'Sejarah Asia' },
    { code: '960', desc: 'Sejarah Afrika' }, { code: '970', desc: 'Sejarah Amerika Utara' },
    { code: '980', desc: 'Sejarah Amerika Selatan' }, { code: '990', desc: 'Sejarah lainnya' },
    { code: '959.8', desc: 'Sejarah Indonesia' },
  ]},
];

function getClassColor(code) {
  if (!code) return DDC_CLASSES[0].color;
  const num = parseFloat(code);
  const cls = DDC_CLASSES.find(c => num >= parseInt(c.code) && num < parseInt(c.code) + 100);
  return cls ? cls.color : 'bg-gray-100 text-gray-700 border-gray-300';
}

function getClassName(code) {
  if (!code) return 'Tidak ada kode';
  const num = parseFloat(code);
  const cls = DDC_CLASSES.find(c => num >= parseInt(c.code) && num < parseInt(c.code) + 100);
  return cls ? cls.label : 'Lainnya';
}

export default function DDCClassification() {
  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState('all');
  const [refSearch, setRefSearch] = useState('');

  const { data: books = [], isLoading } = useQuery({
    queryKey: ['books'],
    queryFn: () => base44.entities.Book.list()
  });

  const booksWithDDC = useMemo(() => books.filter(b => b.kode_klasifikasi), [books]);

  const filteredBooks = useMemo(() => {
    return booksWithDDC.filter(b => {
      const matchSearch = !search || 
        b.judul?.toLowerCase().includes(search.toLowerCase()) ||
        b.pengarang?.toLowerCase().includes(search.toLowerCase()) ||
        b.kode_klasifikasi?.includes(search);
      const matchClass = selectedClass === 'all' || 
        (b.kode_klasifikasi && getClassName(b.kode_klasifikasi) === selectedClass);
      return matchSearch && matchClass;
    });
  }, [booksWithDDC, search, selectedClass]);

  const filteredRef = useMemo(() => {
    if (!refSearch) return DDC_REFERENCE;
    const q = refSearch.toLowerCase();
    return DDC_REFERENCE.map(cls => ({
      ...cls,
      sub: cls.sub.filter(s => s.code.includes(refSearch) || s.desc.toLowerCase().includes(q))
    })).filter(cls => cls.sub.length > 0);
  }, [refSearch]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title="📖 Kode DDC Perpustakaan"
          description="Cari dan filter buku berdasarkan kode Dewey Decimal Classification"
        />

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl p-4 shadow-sm border text-center">
            <p className="text-2xl font-bold text-blue-600">{books.length}</p>
            <p className="text-xs text-gray-500 mt-1">Total Buku</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border text-center">
            <p className="text-2xl font-bold text-green-600">{booksWithDDC.length}</p>
            <p className="text-xs text-gray-500 mt-1">Sudah Berkode DDC</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border text-center">
            <p className="text-2xl font-bold text-orange-600">{books.length - booksWithDDC.length}</p>
            <p className="text-xs text-gray-500 mt-1">Belum Berkode DDC</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border text-center">
            <p className="text-2xl font-bold text-purple-600">{new Set(booksWithDDC.map(b => Math.floor(parseFloat(b.kode_klasifikasi) / 100) * 100)).size}</p>
            <p className="text-xs text-gray-500 mt-1">Kelas DDC Terpakai</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Book list with filter */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-xl shadow-sm border p-4">
              <h2 className="font-bold text-gray-800 mb-3 flex items-center gap-2"><BookOpen className="w-5 h-5 text-blue-600" /> Daftar Buku dengan Kode DDC</h2>
              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input className="pl-9" placeholder="Cari judul, pengarang, atau kode DDC..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <select
                  className="border rounded-md px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={selectedClass}
                  onChange={e => setSelectedClass(e.target.value)}
                >
                  <option value="all">Semua Kelas DDC</option>
                  {DDC_CLASSES.map(c => <option key={c.code} value={c.label}>{c.code} - {c.label}</option>)}
                </select>
              </div>

              {isLoading ? (
                <div className="text-center py-8 text-gray-400">Memuat data...</div>
              ) : filteredBooks.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <BookOpen className="w-12 h-12 mx-auto mb-2 opacity-30" />
                  <p>Tidak ada buku ditemukan</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                  {filteredBooks.map(book => (
                    <div key={book.id} className="flex items-center gap-3 p-3 rounded-lg border hover:bg-blue-50 transition-colors">
                      <div className={`px-3 py-2 rounded-lg border font-mono font-bold text-sm min-w-[60px] text-center ${getClassColor(book.kode_klasifikasi)}`}>
                        {book.kode_klasifikasi}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-800 truncate">{book.judul}</p>
                        <p className="text-xs text-gray-500 truncate">{book.pengarang} · {getClassName(book.kode_klasifikasi)}</p>
                      </div>
                      <Badge variant="outline" className="text-xs shrink-0">{book.lokasi_rak || '-'}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Kelas DDC chips */}
            <div className="bg-white rounded-xl shadow-sm border p-4">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2"><Filter className="w-4 h-4 text-blue-600" /> Filter Cepat Kelas DDC</h3>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedClass('all')}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-all ${selectedClass === 'all' ? 'bg-blue-600 text-white border-blue-600' : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'}`}
                >
                  Semua
                </button>
                {DDC_CLASSES.map(c => {
                  const count = booksWithDDC.filter(b => getClassName(b.kode_klasifikasi) === c.label).length;
                  return (
                    <button
                      key={c.code}
                      onClick={() => setSelectedClass(selectedClass === c.label ? 'all' : c.label)}
                      className={`px-3 py-1.5 rounded-full text-sm border transition-all flex items-center gap-1.5 ${selectedClass === c.label ? 'bg-blue-600 text-white border-blue-600' : `${c.color} border`}`}
                    >
                      {c.code} · {c.label}
                      {count > 0 && <span className="bg-white/30 rounded-full px-1.5 text-xs font-bold">{count}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: DDC Reference */}
          <div className="bg-white rounded-xl shadow-sm border p-4 h-fit sticky top-4">
            <h2 className="font-bold text-gray-800 mb-3">📋 Referensi Kode DDC</h2>
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input className="pl-9 text-sm" placeholder="Cari kode atau topik..." value={refSearch} onChange={e => setRefSearch(e.target.value)} />
            </div>
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {filteredRef.map(cls => {
                const clsInfo = DDC_CLASSES.find(c => c.code === cls.code);
                return (
                  <div key={cls.code}>
                    <div className={`px-3 py-1.5 rounded-lg font-bold text-sm mb-1 ${clsInfo?.color || 'bg-gray-100'}`}>
                      {cls.code} – {clsInfo?.label}
                    </div>
                    <div className="space-y-0.5 ml-2">
                      {cls.sub.map(s => (
                        <div key={s.code} className="flex items-center gap-2 text-xs py-0.5">
                          <span className="font-mono text-blue-600 min-w-[55px]">{s.code}</span>
                          <span className="text-gray-600">{s.desc}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}