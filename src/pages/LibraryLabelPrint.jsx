import React, { useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Printer, Search, BookOpen, Tag, CreditCard, Archive } from 'lucide-react';

export default function LibraryLabelPrint() {
  const [search, setSearch] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);
  const [printType, setPrintType] = useState('label_punggung');
  const [copies, setCopies] = useState(1);
  const printRef = useRef();

  const { data: books = [] } = useQuery({
    queryKey: ['books'],
    queryFn: () => base44.entities.Book.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const r = await base44.entities.SchoolProfile.list();
      return r[0] || null;
    }
  });

  const filteredBooks = books.filter(b =>
    b.judul?.toLowerCase().includes(search.toLowerCase()) ||
    b.pengarang?.toLowerCase().includes(search.toLowerCase())
  );

  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;
    const win = window.open('', '_blank');
    win.document.write(`
      <html>
        <head>
          <title>Cetak ${printType.replace('_', ' ')}</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { font-family: Arial, sans-serif; background: white; }
            .print-area { display: flex; flex-wrap: wrap; gap: 8px; padding: 10px; }
            .label-punggung {
              width: 40mm; height: 60mm; border: 1.5px solid #000;
              display: flex; flex-direction: column; align-items: center;
              justify-content: center; padding: 4px; page-break-inside: avoid;
              text-align: center;
            }
            .label-punggung .sekolah { font-size: 7px; font-weight: bold; margin-bottom: 2px; }
            .label-punggung .kode { font-size: 18px; font-weight: bold; border: 1px solid #000; padding: 2px 6px; margin: 4px 0; }
            .label-punggung .judul { font-size: 7px; word-break: break-word; }
            .label-punggung .klasifikasi { font-size: 8px; font-weight: bold; margin-top: 4px; border-top: 1px solid #000; padding-top: 2px; width: 100%; text-align: center; }
            .kartu-buku {
              width: 90mm; height: 130mm; border: 1.5px solid #000; padding: 6px;
              page-break-inside: avoid;
            }
            .kartu-buku .header { text-align: center; border-bottom: 1px solid #000; padding-bottom: 4px; margin-bottom: 6px; }
            .kartu-buku .header h2 { font-size: 10px; font-weight: bold; }
            .kartu-buku .title-book { font-size: 9px; font-weight: bold; margin-bottom: 4px; }
            .kartu-buku table { width: 100%; border-collapse: collapse; font-size: 8px; }
            .kartu-buku table th, .kartu-buku table td { border: 1px solid #000; padding: 2px 4px; }
            .kartu-buku table th { background: #eee; text-align: center; }
            .kantong-buku {
              width: 90mm; height: 130mm; border: 1.5px solid #000; padding: 6px;
              page-break-inside: avoid;
            }
            .kantong-buku .header { text-align: center; border-bottom: 1px solid #000; padding-bottom: 4px; margin-bottom: 6px; }
            .kantong-buku .header h2 { font-size: 10px; font-weight: bold; }
            .kantong-buku .field { font-size: 8px; margin-bottom: 4px; }
            .kantong-buku .field span { display: inline-block; border-bottom: 1px solid #000; min-width: 120px; }
            .lembar-tanggal {
              width: 90mm; height: 130mm; border: 1.5px solid #000; padding: 6px;
              page-break-inside: avoid;
            }
            .lembar-tanggal .header { text-align: center; border-bottom: 1px solid #000; padding-bottom: 4px; margin-bottom: 6px; }
            .lembar-tanggal .header h2 { font-size: 10px; font-weight: bold; }
            .lembar-tanggal table { width: 100%; border-collapse: collapse; font-size: 8px; }
            .lembar-tanggal table th, .lembar-tanggal table td { border: 1px solid #000; padding: 3px 4px; text-align: center; height: 20px; }
            .lembar-tanggal table th { background: #eee; }
            @media print { body { margin: 0; } }
          </style>
        </head>
        <body>${printContent.innerHTML}</body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); win.close(); }, 500);
  };

  const namaSekolah = schoolProfile?.nama_sekolah || 'PERPUSTAKAAN SEKOLAH';

  const renderPreview = () => {
    if (!selectedBook) return null;
    const book = selectedBook;
    const kodeIsbn = book.isbn ? book.isbn.substring(0, 3) : '000';
    const kodeKlasifikasi = book.kode_klasifikasi || '';
    const items = [];
    for (let i = 0; i < copies; i++) {
      if (printType === 'label_punggung') {
        items.push(
          <div key={i} className="label-punggung">
            <div className="sekolah">{namaSekolah}</div>
            <div className="kode">{kodeIsbn}</div>
            <div className="judul">{book.judul?.substring(0, 30)}</div>
            {kodeKlasifikasi && (
              <div className="klasifikasi">{kodeKlasifikasi}</div>
            )}
          </div>
        );
      } else if (printType === 'kartu_buku') {
        items.push(
          <div key={i} className="kartu-buku">
            <div className="header">
              <h2>KARTU BUKU</h2>
              <div style={{ fontSize: '8px' }}>{namaSekolah}</div>
            </div>
            <div className="title-book">Judul: {book.judul}</div>
            <div style={{ fontSize: '8px', marginBottom: '4px' }}>Pengarang: {book.pengarang}</div>
            <div style={{ fontSize: '8px', marginBottom: '4px' }}>Penerbit: {book.penerbit}</div>
            <div style={{ fontSize: '8px', marginBottom: '8px' }}>ISBN: {book.isbn}</div>
            <table>
              <thead>
                <tr><th>No.</th><th>Tgl Pinjam</th><th>Nama Peminjam</th><th>Tgl Kembali</th></tr>
              </thead>
              <tbody>
                {[...Array(8)].map((_, r) => (
                  <tr key={r}><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      } else if (printType === 'kantong_buku') {
        items.push(
          <div key={i} className="kantong-buku">
            <div className="header">
              <h2>KANTONG BUKU</h2>
              <div style={{ fontSize: '8px' }}>{namaSekolah}</div>
            </div>
            <div className="field">Judul: <span>{book.judul}</span></div>
            <div className="field">Pengarang: <span>{book.pengarang}</span></div>
            <div className="field">Penerbit: <span>{book.penerbit || ''}</span></div>
            <div className="field">Tahun: <span>{book.tahun_terbit || ''}</span></div>
            <div className="field">ISBN: <span>{book.isbn || ''}</span></div>
            <div className="field">Rak: <span>{book.lokasi_rak || ''}</span></div>
            <div className="field">No. Klasifikasi: <span>{kodeKlasifikasi || '-'}</span></div>
            <div style={{ marginTop: '12px', fontSize: '8px', fontStyle: 'italic', textAlign: 'center' }}>
              [Tempat Kartu Buku]
            </div>
            <div style={{ border: '1px dashed #000', height: '40mm', marginTop: '6px' }} />
          </div>
        );
      } else if (printType === 'lembar_tanggal') {
        items.push(
          <div key={i} className="lembar-tanggal">
            <div className="header">
              <h2>LEMBAR TANGGAL KEMBALI</h2>
              <div style={{ fontSize: '8px' }}>{namaSekolah}</div>
            </div>
            <div style={{ fontSize: '8px', marginBottom: '6px' }}>Judul: <b>{book.judul}</b></div>
            <table>
              <thead>
                <tr><th>No.</th><th>Tgl Pinjam</th><th>Tgl Kembali</th><th>Paraf</th></tr>
              </thead>
              <tbody>
                {[...Array(10)].map((_, r) => (
                  <tr key={r}><td>{r + 1}</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
    }
    return items;
  };

  const printTypeOptions = [
    { value: 'label_punggung', label: 'Label Punggung Buku', icon: Tag },
    { value: 'kartu_buku', label: 'Kartu Buku', icon: CreditCard },
    { value: 'kantong_buku', label: 'Kantong Buku', icon: Archive },
    { value: 'lembar_tanggal', label: 'Lembar Tanggal Kembali', icon: BookOpen },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-blue-100 rounded-lg"><Printer className="w-6 h-6 text-blue-600" /></div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cetak Perlengkapan Buku</h1>
          <p className="text-gray-500 text-sm">Label punggung, kartu buku, kantong buku, lembar tanggal kembali</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Settings */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Pengaturan Cetak</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="mb-1 block">Jenis Cetakan</Label>
                <Select value={printType} onValueChange={setPrintType}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {printTypeOptions.map(o => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1 block">Jumlah Eksemplar</Label>
                <Input
                  type="number"
                  min={1}
                  max={50}
                  value={copies}
                  onChange={e => setCopies(parseInt(e.target.value) || 1)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Cari Buku</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Cari judul atau pengarang..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="max-h-80 overflow-y-auto space-y-1">
                {filteredBooks.map(book => (
                  <div
                    key={book.id}
                    onClick={() => setSelectedBook(book)}
                    className={`p-2 rounded cursor-pointer text-sm border transition-colors ${
                      selectedBook?.id === book.id
                        ? 'bg-blue-50 border-blue-300 text-blue-900'
                        : 'bg-gray-50 border-transparent hover:bg-gray-100'
                    }`}
                  >
                    <div className="font-medium truncate">{book.judul}</div>
                    <div className="text-gray-500 text-xs">{book.pengarang}</div>
                  </div>
                ))}
                {filteredBooks.length === 0 && (
                  <p className="text-center text-gray-400 py-4 text-sm">Tidak ada buku ditemukan</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Preview */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Preview Cetakan</CardTitle>
              {selectedBook && (
                <Button onClick={handlePrint} className="flex items-center gap-2">
                  <Printer className="w-4 h-4" />
                  Cetak
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {!selectedBook ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                  <BookOpen className="w-12 h-12 mb-3 opacity-30" />
                  <p>Pilih buku terlebih dahulu</p>
                </div>
              ) : (
                <div>
                  <div className="mb-3 p-3 bg-blue-50 rounded-lg text-sm">
                    <b>Buku:</b> {selectedBook.judul} — <span className="text-gray-500">{selectedBook.pengarang}</span>
                  </div>
                  <div
                    ref={printRef}
                    style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', padding: '8px', background: '#f9f9f9', minHeight: '200px', border: '1px dashed #ccc', borderRadius: '8px' }}
                  >
                    <style>{`
                      .label-punggung { width:40mm;height:60mm;border:1.5px solid #000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:4px;text-align:center; }
                      .label-punggung .sekolah { font-size:7px;font-weight:bold;margin-bottom:2px; }
                      .label-punggung .kode { font-size:18px;font-weight:bold;border:1px solid #000;padding:2px 6px;margin:4px 0; }
                      .label-punggung .judul { font-size:7px;word-break:break-word; }
                      .label-punggung .klasifikasi { font-size:8px;font-weight:bold;margin-top:4px;border-top:1px solid #000;padding-top:2px;width:100%;text-align:center; }
                      .kartu-buku { width:90mm;min-height:130mm;border:1.5px solid #000;padding:6px; }
                      .kartu-buku .header { text-align:center;border-bottom:1px solid #000;padding-bottom:4px;margin-bottom:6px; }
                      .kartu-buku .header h2 { font-size:10px;font-weight:bold; }
                      .kartu-buku .title-book { font-size:9px;font-weight:bold;margin-bottom:4px; }
                      .kartu-buku table { width:100%;border-collapse:collapse;font-size:8px; }
                      .kartu-buku table th,.kartu-buku table td { border:1px solid #000;padding:2px 4px; }
                      .kartu-buku table th { background:#eee;text-align:center; }
                      .kantong-buku { width:90mm;min-height:130mm;border:1.5px solid #000;padding:6px; }
                      .kantong-buku .header { text-align:center;border-bottom:1px solid #000;padding-bottom:4px;margin-bottom:6px; }
                      .kantong-buku .header h2 { font-size:10px;font-weight:bold; }
                      .kantong-buku .field { font-size:8px;margin-bottom:4px; }
                      .kantong-buku .field span { display:inline-block;border-bottom:1px solid #000;min-width:120px; }
                      .lembar-tanggal { width:90mm;min-height:130mm;border:1.5px solid #000;padding:6px; }
                      .lembar-tanggal .header { text-align:center;border-bottom:1px solid #000;padding-bottom:4px;margin-bottom:6px; }
                      .lembar-tanggal .header h2 { font-size:10px;font-weight:bold; }
                      .lembar-tanggal table { width:100%;border-collapse:collapse;font-size:8px; }
                      .lembar-tanggal table th,.lembar-tanggal table td { border:1px solid #000;padding:3px 4px;text-align:center;height:20px; }
                      .lembar-tanggal table th { background:#eee; }
                    `}</style>
                    {renderPreview()}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}