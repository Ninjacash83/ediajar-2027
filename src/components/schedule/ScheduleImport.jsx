import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Upload, Download, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';
import { checkScheduleConflict } from '@/lib/scheduleUtils';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const JENIS_SLOT = ['Pelajaran', 'Upacara', 'Istirahat', 'Ekstrakurikuler', 'Olahraga', 'Kegiatan Khusus', 'Lainnya'];

export default function ScheduleImport({ open, onOpenChange }) {
  const queryClient = useQueryClient();
  const [parsedRows, setParsedRows] = useState([]);
  const [fileName, setFileName] = useState('');
  const [isImporting, setIsImporting] = useState(false);

  const { data: schedules = [] } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.Schedule.list(),
    enabled: open,
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
    enabled: open,
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: async () => {
      const data = await base44.entities.Subject.list();
      return data.sort((a, b) => a.nama_mapel.localeCompare(b.nama_mapel));
    },
    enabled: open,
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: async () => {
      const data = await base44.entities.Teacher.list();
      return data.filter(t => t.status_aktif !== false).sort((a, b) => a.nama.localeCompare(b.nama));
    },
    enabled: open,
  });

  const downloadTemplate = () => {
    const template = [
      ['Hari', 'Kelas', 'Jam Mulai', 'Jam Selesai', 'Mata Pelajaran', 'Guru Pengampu', 'Jenis Slot', 'Keterangan'],
      ['Senin', 'VII A', '07:00', '07:40', 'Matematika', 'Budi Santoso', 'Pelajaran', ''],
      ['Senin', 'VII A', '07:40', '08:20', 'Bahasa Indonesia', 'Siti Aminah', 'Pelajaran', ''],
      ['Senin', 'VII A', '09:00', '09:15', '', '', 'Istirahat', 'Istirahat 1'],
    ];
    const ws = XLSX.utils.aoa_to_sheet(template);
    ws['!cols'] = [{ wch: 10 }, { wch: 15 }, { wch: 12 }, { wch: 12 }, { wch: 25 }, { wch: 25 }, { wch: 18 }, { wch: 25 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template Jadwal');

    // Sheet referensi: daftar kelas, mapel, guru, dan jenis slot yang sudah tersimpan
    const refHeader = ['Daftar Kelas', 'Daftar Mata Pelajaran', 'Daftar Guru Pengampu', 'Daftar Jenis Slot'];
    const maxLen = Math.max(classes.length, subjects.length, teachers.length, JENIS_SLOT.length);
    const refRows = [refHeader];
    for (let i = 0; i < maxLen; i++) {
      refRows.push([
        classes[i]?.nama_kelas || '',
        subjects[i]?.nama_mapel || '',
        teachers[i]?.nama || '',
        JENIS_SLOT[i] || '',
      ]);
    }
    const wsRef = XLSX.utils.aoa_to_sheet(refRows);
    wsRef['!cols'] = [{ wch: 20 }, { wch: 30 }, { wch: 30 }, { wch: 20 }];
    XLSX.utils.book_append_sheet(wb, wsRef, 'Referensi Data');

    XLSX.writeFile(wb, 'Template_Jadwal_Pelajaran.xlsx');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const wb = XLSX.read(data, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rawRows = XLSX.utils.sheet_to_json(ws, { header: 1 });

        if (rawRows.length < 2) {
          toast.error('File kosong atau tidak memiliki data');
          return;
        }

        const dataRows = rawRows.slice(1);
        const processed = [];
        const allSchedulesForCheck = [...schedules];

        for (let i = 0; i < dataRows.length; i++) {
          const row = dataRows[i];
          if (!row || row.every(c => c === null || c === '')) continue;

          const hari = String(row[0] || '').trim();
          const kelasNama = String(row[1] || '').trim();
          const jamMulai = String(row[2] || '').trim();
          const jamSelesai = String(row[3] || '').trim();
          const mapelNama = String(row[4] || '').trim();
          const guruNama = String(row[5] || '').trim();
          const jenisSlot = String(row[6] || '').trim() || 'Pelajaran';
          const keterangan = String(row[7] || '').trim();

          const errors = [];

          if (!DAYS.includes(hari)) errors.push('Hari tidak valid');
          if (!kelasNama) errors.push('Kelas kosong');

          const kelas = classes.find(c => c.nama_kelas.toLowerCase() === kelasNama.toLowerCase());
          if (!kelas && kelasNama) errors.push(`Kelas "${kelasNama}" tidak ditemukan`);

          if (!jamMulai || !jamSelesai) errors.push('Jam tidak lengkap');
          else if (jamMulai >= jamSelesai) errors.push('Jam mulai >= jam selesai');

          const isPelajaran = jenisSlot === 'Pelajaran';
          let mapel = null;
          let guru = null;

          if (isPelajaran) {
            if (!mapelNama) errors.push('Mapel kosong');
            else {
              mapel = subjects.find(s => s.nama_mapel.toLowerCase() === mapelNama.toLowerCase());
              if (!mapel) errors.push(`Mapel "${mapelNama}" tidak ditemukan`);
            }
            if (guruNama) {
              guru = teachers.find(t => t.nama.toLowerCase() === guruNama.toLowerCase());
              if (!guru) errors.push(`Guru "${guruNama}" tidak ditemukan`);
            }
          }

          if (!JENIS_SLOT.includes(jenisSlot)) errors.push(`Jenis slot tidak valid`);

          const record = {
            hari,
            kelas_id: kelas?.id || '',
            jenis_slot: jenisSlot,
            mapel_id: mapel?.id || '',
            guru_id: guru?.id || '',
            jam_mulai: jamMulai,
            jam_selesai: jamSelesai,
            keterangan: isPelajaran ? keterangan : (keterangan || jenisSlot),
          };

          if (errors.length === 0) {
            const conflictMsg = checkScheduleConflict(record, allSchedulesForCheck, { classes, teachers });
            if (conflictMsg) errors.push(conflictMsg);
          }

          processed.push({
            rowIndex: i + 2,
            record,
            errors,
            isPelajaran,
            kelasNama,
            mapelNama,
            guruNama,
          });

          if (errors.length === 0) {
            allSchedulesForCheck.push({ ...record, id: `import_${i}` });
          }
        }

        setParsedRows(processed);
        const validCount = processed.filter(r => r.errors.length === 0).length;
        toast.success(`${validCount} dari ${processed.length} baris valid`);
      } catch (err) {
        toast.error('Gagal membaca file: ' + err.message);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const validRows = parsedRows.filter(r => r.errors.length === 0);
  const invalidRows = parsedRows.filter(r => r.errors.length > 0);

  const handleImport = async () => {
    if (validRows.length === 0) {
      toast.error('Tidak ada baris valid untuk diimpor');
      return;
    }
    setIsImporting(true);
    try {
      const records = validRows.map(r => r.record);
      await base44.entities.Schedule.bulkCreate(records);
      toast.success(`${records.length} jadwal berhasil diimpor`);
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      setParsedRows([]);
      setFileName('');
      onOpenChange(false);
    } catch (err) {
      toast.error('Gagal mengimpor: ' + err.message);
    } finally {
      setIsImporting(false);
    }
  };

  const handleReset = () => {
    setParsedRows([]);
    setFileName('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">📥 Impor Jadwal Pelajaran</DialogTitle>
        </DialogHeader>

        {parsedRows.length === 0 ? (
          <div className="space-y-4">
            <Alert>
              <AlertDescription>
                Unduh template Excel, isi data jadwal, lalu unggah kembali. Sistem akan otomatis memeriksa bentrok antar jadwal yang diimpor maupun dengan jadwal yang sudah ada.
              </AlertDescription>
            </Alert>

            <div className="flex gap-3">
              <Button variant="outline" onClick={downloadTemplate} className="flex items-center gap-2">
                <Download className="w-4 h-4" />
                Unduh Template Excel
              </Button>
              <Label className="flex-1">
                <div className="flex items-center gap-2 cursor-pointer border-2 border-dashed border-gray-300 rounded-lg p-3 hover:border-blue-400 transition-colors">
                  <Upload className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600">
                    {fileName || 'Pilih file Excel/CSV...'}
                  </span>
                  <Input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
              </Label>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <Badge variant="secondary" className="bg-green-100 text-green-700">
                  <CheckCircle className="w-3 h-3 mr-1" /> {validRows.length} Valid
                </Badge>
                {invalidRows.length > 0 && (
                  <Badge variant="secondary" className="bg-red-100 text-red-700">
                    <XCircle className="w-3 h-3 mr-1" /> {invalidRows.length} Bermasalah
                  </Badge>
                )}
              </div>
              <Button variant="ghost" size="sm" onClick={handleReset}>
                Ganti File
              </Button>
            </div>

            <div className="border rounded-lg overflow-auto max-h-[400px]">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-gray-100">
                  <tr>
                    <th className="p-2 text-left">Baris</th>
                    <th className="p-2 text-left">Hari</th>
                    <th className="p-2 text-left">Kelas</th>
                    <th className="p-2 text-left">Jam</th>
                    <th className="p-2 text-left">Mapel/Kegiatan</th>
                    <th className="p-2 text-left">Guru</th>
                    <th className="p-2 text-left">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {parsedRows.map((row, idx) => (
                    <tr key={idx} className={row.errors.length > 0 ? 'bg-red-50' : 'bg-green-50'}>
                      <td className="p-2">{row.rowIndex}</td>
                      <td className="p-2">{row.record.hari}</td>
                      <td className="p-2">{row.kelasNama || '-'}</td>
                      <td className="p-2">{row.record.jam_mulai}-{row.record.jam_selesai}</td>
                      <td className="p-2">
                        {row.isPelajaran ? row.mapelNama : (row.record.keterangan || row.record.jenis_slot)}
                      </td>
                      <td className="p-2">{row.guruNama || '-'}</td>
                      <td className="p-2">
                        {row.errors.length > 0 ? (
                          <span className="text-red-600 text-xs">
                            {row.errors.join('; ')}
                          </span>
                        ) : (
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={handleReset}>
                Batal
              </Button>
              <Button
                onClick={handleImport}
                disabled={validRows.length === 0 || isImporting}
                className="bg-gradient-to-r from-blue-600 to-blue-700"
              >
                {isImporting ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Mengimpor...</>
                ) : (
                  <>Impor {validRows.length} Jadwal</>
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}