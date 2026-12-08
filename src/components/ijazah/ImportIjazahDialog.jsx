import React, { useState, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Download, Upload, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';

const TEMPLATE_HEADERS = [
  'nama_siswa', 'nis', 'nisn', 'nomor_ijazah', 'nomor_shun',
  'tahun_lulus', 'tanggal_terbit', 'nilai_rata_rata',
  'status_pengambilan', 'tanggal_pengambilan', 'yang_mengambil', 'keterangan'
];

const VALID_STATUS = ['Belum Diambil', 'Sudah Diambil'];

export default function ImportIjazahDialog({ open, onOpenChange }) {
  const qc = useQueryClient();
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [processing, setProcessing] = useState(false);
  const inputRef = useRef(null);

  const reset = () => {
    setFile(null);
    setResult(null);
    setProcessing(false);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleClose = (v) => {
    if (!v) reset();
    onOpenChange(v);
  };

  const downloadTemplate = () => {
    const sample = [{
      nama_siswa: 'Contoh Siswa',
      nis: '12345',
      nisn: '0012345678',
      nomor_ijazah: 'Ijazah-001',
      nomor_shun: 'SHUN-001',
      tahun_lulus: '2025',
      tanggal_terbit: '2025-06-15',
      nilai_rata_rata: 85.5,
      status_pengambilan: 'Belum Diambil',
      tanggal_pengambilan: '',
      yang_mengambil: '',
      keterangan: ''
    }];
    const ws = XLSX.utils.json_to_sheet(sample, { header: TEMPLATE_HEADERS });
    ws['!cols'] = TEMPLATE_HEADERS.map(() => ({ wch: 18 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template Ijazah');
    XLSX.writeFile(wb, 'template_import_ijazah.xlsx');
    toast.success('Template berhasil diunduh');
  };

  const importMutation = useMutation({
    mutationFn: async (records) => {
      const BATCH = 100;
      let success = 0, fail = 0;
      for (let i = 0; i < records.length; i += BATCH) {
        const batch = records.slice(i, i + BATCH);
        try {
          await base44.entities.IjazahArchive.bulkCreate(batch);
          success += batch.length;
        } catch (e) {
          fail += batch.length;
        }
      }
      return { success, fail, total: records.length };
    },
    onSuccess: (res) => {
      setResult(res);
      setProcessing(false);
      qc.invalidateQueries({ queryKey: ['ijazahArchive'] });
      if (res.fail === 0) toast.success(`${res.success} data ijazah berhasil diimpor`);
      else toast.warning(`${res.success} berhasil, ${res.fail} gagal`);
    },
    onError: (err) => {
      setProcessing(false);
      toast.error('Gagal mengimpor data: ' + (err?.message || 'unknown error'));
    }
  });

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    setFile(f);
    setResult(null);
  };

  const handleImport = () => {
    if (!file) {
      toast.error('Pilih file Excel terlebih dahulu');
      return;
    }
    setProcessing(true);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = new Uint8Array(ev.target.result);
        const wb = XLSX.read(data, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
        if (!rows.length) {
          setProcessing(false);
          toast.error('File tidak mengandung data');
          return;
        }
        const clean = rows.map(r => {
          const nama = String(r.nama_siswa || '').trim();
          const noIjazah = String(r.nomor_ijazah || '').trim();
          const tahun = String(r.tahun_lulus || '').trim();
          if (!nama || !noIjazah || !tahun) return null;
          const status = VALID_STATUS.includes(r.status_pengambilan) ? r.status_pengambilan : 'Belum Diambil';
          let nilai = r.nilai_rata_rata;
          if (nilai === '' || nilai == null) nilai = undefined;
          else nilai = Number(nilai);
          if (isNaN(nilai)) nilai = undefined;
          return {
            nama_siswa: nama,
            nis: String(r.nis || '').trim(),
            nisn: String(r.nisn || '').trim(),
            nomor_ijazah: noIjazah,
            nomor_shun: String(r.nomor_shun || '').trim(),
            tahun_lulus: tahun,
            tanggal_terbit: r.tanggal_terbit ? String(r.tanggal_terbit).trim() : undefined,
            nilai_rata_rata: nilai,
            status_pengambilan: status,
            tanggal_pengambilan: r.tanggal_pengambilan ? String(r.tanggal_pengambilan).trim() : undefined,
            yang_mengambil: String(r.yang_mengambil || '').trim(),
            keterangan: String(r.keterangan || '').trim()
          };
        }).filter(Boolean);
        if (!clean.length) {
          setProcessing(false);
          toast.error('Tidak ada baris valid (pastikan kolom nama_siswa, nomor_ijazah, tahun_lulus terisi)');
          return;
        }
        importMutation.mutate(clean);
      } catch (err) {
        setProcessing(false);
        toast.error('Gagal membaca file: ' + (err?.message || 'unknown'));
      }
    };
    reader.onerror = () => { setProcessing(false); toast.error('Gagal membaca file'); };
    reader.readAsArrayBuffer(file);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><FileSpreadsheet className="w-5 h-5 text-green-600" />Import Arsip Ijazah dari Excel</DialogTitle>
          <DialogDescription>Unduh template, isi data, lalu unggah kembali untuk impor massal.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="flex gap-2">
            <Button variant="outline" className="w-full" onClick={downloadTemplate}>
              <Download className="w-4 h-4 mr-2" />Unduh Template Excel
            </Button>
          </div>

          <div className="border-t pt-3">
            <Input ref={inputRef} type="file" accept=".xlsx,.xls" onChange={handleFile} />
            {file && <p className="text-xs text-gray-600 mt-1">File: {file.name}</p>}
          </div>

          {result && (
            <div className="rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-800">
              <p><b>Berhasil:</b> {result.success} data</p>
              {result.fail > 0 && <p className="text-red-700"><b>Gagal:</b> {result.fail} data</p>}
              <p className="text-gray-600 mt-1">Total diproses: {result.total}</p>
            </div>
          )}

          <p className="text-xs text-gray-500">
            Kolom wajib: <b>nama_siswa</b>, <b>nomor_ijazah</b>, <b>tahun_lulus</b>.
            Status pengambilan hanya menerima &quot;Belum Diambil&quot; atau &quot;Sudah Diambil&quot;.
          </p>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleClose(false)}>Tutup</Button>
          <Button className="bg-green-600 hover:bg-green-700" disabled={!file || processing} onClick={handleImport}>
            <Upload className="w-4 h-4 mr-2" />{processing ? 'Memproses...' : 'Import Data'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}