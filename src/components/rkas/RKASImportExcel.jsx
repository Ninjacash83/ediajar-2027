import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Upload, Download, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';

const BULAN_LIST = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const KATEGORI_LIST = ['Belanja Pegawai', 'Belanja Barang & Jasa', 'Belanja Modal', 'Belanja Pemeliharaan', 'Belanja Kegiatan Siswa', 'Belanja Lainnya'];
const SUMBER_DANA_LIST = ['BOSP Reguler', 'BOSP Kinerja', 'BOSP Afirmasi', 'BOSP Daerah (APBD)', 'Silpa BOSP Reguler', 'Silpa BOSP Kinerja', 'Silpa BOSP Afirmasi', 'Silpa BOSP Daerah (APBD)', 'Komite', 'Lainnya'];

// Kolom Excel: info umum + 12 bulan anggaran + 12 bulan realisasi
const HEADERS = [
  'tahun_ajaran', 'kategori_belanja', 'kode_rekening', 'uraian_kegiatan',
  'satuan', 'harga_satuan', 'sumber_dana', 'keterangan',
  ...BULAN_LIST.map(b => `anggaran_${b}`),
  ...BULAN_LIST.map(b => `realisasi_${b}`),
];

const HEADER_LABELS = [
  'Tahun Anggaran*', 'Kategori Belanja*', 'Kode Rekening', 'Uraian Kegiatan*',
  'Satuan', 'Harga Satuan*', 'Sumber Dana*', 'Keterangan',
  ...BULAN_LIST.map(b => `Vol Anggaran ${b}`),
  ...BULAN_LIST.map(b => `Realisasi ${b}`),
];

// Konversi index kolom ke huruf Excel (0=A, 1=B, dst)
function colLetter(n) {
  let s = '';
  n++;
  while (n > 0) {
    n--;
    s = String.fromCharCode(65 + (n % 26)) + s;
    n = Math.floor(n / 26);
  }
  return s;
}

export function downloadRKASTemplate(tahun = '') {
  const wb = XLSX.utils.book_new();

  // --- Sheet Referensi (untuk sumber dropdown) ---
  const maxRef = Math.max(KATEGORI_LIST.length, SUMBER_DANA_LIST.length);
  const refData = [
    ['Kategori Belanja', 'Sumber Dana'],
    ...Array.from({ length: maxRef }, (_, i) => [
      KATEGORI_LIST[i] || '',
      SUMBER_DANA_LIST[i] || '',
    ]),
  ];
  const wsRef = XLSX.utils.aoa_to_sheet(refData);
  wsRef['!cols'] = [{ wch: 30 }, { wch: 30 }];
  XLSX.utils.book_append_sheet(wb, wsRef, 'Referensi');

  // --- Sheet Template ---
  const templateRows = [
    HEADER_LABELS,
    [
      tahun || '2025',
      'Belanja Barang & Jasa',
      '5.2.2.01',
      'Pembelian ATK Kantor',
      'Paket',
      500000,
      'BOSP Reguler',
      'Keterangan opsional',
      ...BULAN_LIST.map((_, i) => i < 3 ? 1 : 0),
      ...BULAN_LIST.map(() => 0),
    ],
  ];
  const ws = XLSX.utils.aoa_to_sheet(templateRows);

  ws['!cols'] = [
    { wch: 14 }, { wch: 22 }, { wch: 14 }, { wch: 35 },
    { wch: 10 }, { wch: 14 }, { wch: 22 }, { wch: 20 },
    ...BULAN_LIST.map(() => ({ wch: 14 })),
    ...BULAN_LIST.map(() => ({ wch: 14 })),
  ];

  // Kolom B (index 1) = Kategori Belanja, kolom G (index 6) = Sumber Dana
  // Data validation menggunakan referensi ke sheet Referensi
  // Baris data dimulai dari baris 2 (index 1), buat untuk 100 baris
  const MAX_DATA_ROWS = 100;
  const dataValidations = [];

  for (let row = 2; row <= MAX_DATA_ROWS + 1; row++) {
    // Dropdown Kategori Belanja (kolom B = index 1)
    dataValidations.push({
      sqref: `B${row}`,
      type: 'list',
      formula1: `Referensi!$A$2:$A${KATEGORI_LIST.length + 1}`,
      showDropDown: false,
      showErrorMessage: true,
      errorTitle: 'Nilai Tidak Valid',
      error: 'Pilih kategori dari daftar dropdown yang tersedia.',
      showInputMessage: true,
      promptTitle: 'Kategori Belanja',
      prompt: 'Pilih salah satu kategori dari dropdown',
    });

    // Dropdown Sumber Dana (kolom G = index 6)
    dataValidations.push({
      sqref: `G${row}`,
      type: 'list',
      formula1: `Referensi!$B$2:$B${SUMBER_DANA_LIST.length + 1}`,
      showDropDown: false,
      showErrorMessage: true,
      errorTitle: 'Nilai Tidak Valid',
      error: 'Pilih sumber dana dari daftar dropdown yang tersedia.',
      showInputMessage: true,
      promptTitle: 'Sumber Dana',
      prompt: 'Pilih salah satu sumber dana dari dropdown',
    });
  }

  ws['!dataValidations'] = dataValidations;

  XLSX.utils.book_append_sheet(wb, ws, 'Template RKAS');

  XLSX.writeFile(wb, 'Template_RKAS.xlsx');
}

function parseExcelRows(rows) {
  const results = [];
  const errors = [];

  rows.forEach((row, idx) => {
    const rowNum = idx + 2; // baris 1 = header
    const get = (key) => {
      const colIdx = HEADERS.indexOf(key);
      return colIdx >= 0 ? row[colIdx] : undefined;
    };

    const tahun = String(get('tahun_ajaran') || '').trim();
    const kategori = String(get('kategori_belanja') || '').trim();
    const uraian = String(get('uraian_kegiatan') || '').trim();
    const harga = parseFloat(get('harga_satuan')) || 0;
    const sumber = String(get('sumber_dana') || '').trim();

    if (!tahun || !uraian || !harga) {
      errors.push(`Baris ${rowNum}: Data tidak lengkap (tahun, uraian, harga wajib diisi)`);
      return;
    }

    const detail_bulan = BULAN_LIST.map(b => {
      const vol = parseFloat(get(`anggaran_${b}`)) || 0;
      const real = parseFloat(get(`realisasi_${b}`)) || 0;
      return {
        bulan: b,
        volume_anggaran: vol,
        anggaran_bulan: vol * harga,
        volume_realisasi: real,
        realisasi_bulan: real * harga,
      };
    });

    const totalVol = detail_bulan.reduce((s, d) => s + d.volume_anggaran, 0);
    const totalAnggaran = detail_bulan.reduce((s, d) => s + d.anggaran_bulan, 0);

    results.push({
      tahun_ajaran: tahun,
      kategori_belanja: KATEGORI_LIST.includes(kategori) ? kategori : 'Belanja Lainnya',
      kode_rekening: String(get('kode_rekening') || '').trim(),
      uraian_kegiatan: uraian,
      satuan: String(get('satuan') || '').trim(),
      harga_satuan: harga,
      sumber_dana: SUMBER_DANA_LIST.includes(sumber) ? sumber : 'BOSP Reguler',
      keterangan: String(get('keterangan') || '').trim(),
      volume: totalVol,
      anggaran_total: totalAnggaran,
      detail_bulan,
    });
  });

  return { results, errors };
}

export default function RKASImportExcel({ onImported, defaultTahun }) {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState([]);
  const [parseErrors, setParseErrors] = useState([]);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const fileRef = useRef();

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImportResult(null);

    const reader = new FileReader();
    reader.onload = (ev) => {
      const wb = XLSX.read(ev.target.result, { type: 'array' });
      // Cari sheet "Template RKAS", fallback ke sheet pertama
      const sheetName = wb.SheetNames.includes('Template RKAS') ? 'Template RKAS' : wb.SheetNames[0];
      const ws = wb.Sheets[sheetName];
      const raw = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
      // Skip header row
      const dataRows = raw.slice(1).filter(row => row.some(cell => cell !== ''));
      const { results, errors } = parseExcelRows(dataRows);
      setPreview(results);
      setParseErrors(errors);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleImport = async () => {
    if (preview.length === 0) return;
    setImporting(true);
    let success = 0;
    let failed = 0;
    for (const item of preview) {
      try {
        await base44.entities.RKAS.create(item);
        success++;
      } catch {
        failed++;
      }
    }
    setImporting(false);
    setImportResult({ success, failed });
    toast.success(`Import selesai: ${success} data berhasil, ${failed} gagal`);
    onImported?.();
  };

  const handleClose = () => {
    setOpen(false);
    setPreview([]);
    setParseErrors([]);
    setImportResult(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <>
      <div className="flex gap-2">
        <Button
          variant="outline"
          className="border-2 border-green-500 text-green-700 hover:bg-green-50"
          onClick={() => downloadRKASTemplate(defaultTahun)}
        >
          <Download className="w-4 h-4 mr-2" />
          Template Excel
        </Button>
        <Button
          variant="outline"
          className="border-2 border-blue-500 text-blue-700 hover:bg-blue-50"
          onClick={() => setOpen(true)}
        >
          <Upload className="w-4 h-4 mr-2" />
          Import Excel
        </Button>
      </div>

      <Dialog open={open} onOpenChange={v => { if (!v) handleClose(); }}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-blue-700">📥 Import Data RKAS dari Excel</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Panduan */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700 space-y-1">
              <p className="font-semibold">📌 Petunjuk:</p>
              <p>1. Download template terlebih dahulu dengan tombol <strong>Template Excel</strong></p>
              <p>2. Kolom <strong>Kategori Belanja</strong> dan <strong>Sumber Dana</strong> sudah memiliki dropdown — klik sel lalu pilih dari daftar</p>
              <p>3. Kolom <strong>Vol Anggaran [Bulan]</strong> = jumlah volume di bulan tersebut (anggaran dihitung otomatis: volume × harga satuan)</p>
              <p>4. Upload file Excel yang sudah diisi, lalu klik Import</p>
            </div>

            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={() => downloadRKASTemplate(defaultTahun)} className="text-green-700 border-green-400">
                <Download className="w-4 h-4 mr-1" /> Download Template
              </Button>
              <label className="flex-1 cursor-pointer">
                <input ref={fileRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleFile} />
                <div className="border-2 border-dashed border-blue-300 rounded-lg px-4 py-3 text-center text-sm text-blue-600 hover:bg-blue-50 transition-colors">
                  <Upload className="w-5 h-5 mx-auto mb-1" />
                  Klik untuk pilih file Excel (.xlsx/.xls)
                </div>
              </label>
            </div>

            {/* Error parsing */}
            {parseErrors.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 space-y-1">
                <p className="text-xs font-semibold text-red-700 flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5" /> Peringatan ({parseErrors.length} baris dilewati):</p>
                {parseErrors.map((e, i) => <p key={i} className="text-xs text-red-600">{e}</p>)}
              </div>
            )}

            {/* Preview */}
            {preview.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">Preview Data ({preview.length} kegiatan siap import):</p>
                <div className="border rounded-lg overflow-x-auto max-h-56 overflow-y-auto">
                  <table className="text-xs w-full">
                    <thead className="bg-gray-100 sticky top-0">
                      <tr>
                        <th className="border px-2 py-1 text-left">Tahun</th>
                        <th className="border px-2 py-1 text-left">Kategori</th>
                        <th className="border px-2 py-1 text-left">Uraian Kegiatan</th>
                        <th className="border px-2 py-1 text-right">Harga Satuan</th>
                        <th className="border px-2 py-1 text-right">Total Anggaran</th>
                        <th className="border px-2 py-1 text-left">Sumber Dana</th>
                      </tr>
                    </thead>
                    <tbody>
                      {preview.map((r, i) => (
                        <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="border px-2 py-1">{r.tahun_ajaran}</td>
                          <td className="border px-2 py-1">{r.kategori_belanja}</td>
                          <td className="border px-2 py-1 max-w-xs truncate">{r.uraian_kegiatan}</td>
                          <td className="border px-2 py-1 text-right">{Number(r.harga_satuan).toLocaleString('id-ID')}</td>
                          <td className="border px-2 py-1 text-right font-semibold text-blue-700">{Number(r.anggaran_total).toLocaleString('id-ID')}</td>
                          <td className="border px-2 py-1">{r.sumber_dana}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Hasil import */}
            {importResult && (
              <div className={`rounded-lg p-3 flex items-center gap-2 text-sm font-medium ${importResult.failed === 0 ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-yellow-50 border border-yellow-200 text-yellow-700'}`}>
                {importResult.failed === 0 ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                {importResult.success} data berhasil diimport{importResult.failed > 0 ? `, ${importResult.failed} gagal` : ''}.
              </div>
            )}

            <div className="flex justify-end gap-3 pt-1">
              <Button variant="outline" onClick={handleClose}>Tutup</Button>
              {preview.length > 0 && !importResult && (
                <Button
                  onClick={handleImport}
                  disabled={importing}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {importing ? 'Mengimport...' : `Import ${preview.length} Data`}
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}