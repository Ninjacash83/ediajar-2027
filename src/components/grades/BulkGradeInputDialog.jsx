import React, { useRef, useState, useEffect, useMemo } from 'react';
import { formatSubjectLabel } from '@/hooks/useSubjectLabel';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Save, Plus, Download, Upload } from 'lucide-react';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';

export default function BulkGradeInputDialog({
  open, onOpenChange,
  bulkData, setBulkData,
  classes, subjects, filteredSubjects, academicYears, previousYear,
  numTugas, setNumTugas,
  numUH, setNumUH,
  numPraktek, setNumPraktek,
  getUniqueStudentsByClass,
  bulkGrades, bulkInputValues,
  handleBulkInputChange,
  saveBulkUpdates, isSavingBulk, schedules = [],
  teachers = [], isAdmin = false
}) {
  const getBulkInputValue = (field, studentId) => {
    const key = `${studentId}_${field}`;
    return bulkInputValues[key] ?? '';
  };

  const importInputRef = useRef(null);
  const [importStatus, setImportStatus] = useState(null); // null | 'reading' | 'done' | 'error'
  const [importInfo, setImportInfo] = useState({ total: 0, imported: 0 });

  const baseSubjectList = filteredSubjects || subjects;
  const subjectList = useMemo(() => {
    if (bulkData.kelas_id) {
      const scheduledMapelIds = new Set(
        schedules.filter(s => s.kelas_id === bulkData.kelas_id && s.mapel_id && (s.jenis_slot === 'Pelajaran' || !s.jenis_slot)).map(s => s.mapel_id)
      );
      return baseSubjectList.filter(s => scheduledMapelIds.has(s.id));
    }
    return baseSubjectList;
  }, [baseSubjectList, bulkData.kelas_id, schedules]);
  const hasAllFilters = bulkData.kelas_id && bulkData.mapel_id && bulkData.semester && bulkData.tahun_ajaran;

  const getTabColumns = (tab) => {
    if (tab === 'tugas') return Array.from({ length: numTugas }, (_, i) => `tugas${i + 1}`);
    if (tab === 'uh') return Array.from({ length: numUH }, (_, i) => `uh${i + 1}`);
    if (tab === 'praktek') return Array.from({ length: numPraktek }, (_, i) => `praktek${i + 1}`);
    if (tab === 'ujian') return ['nilai_asts', 'nilai_asas', 'nilai_asat', 'nilai_asaj'];
    return [];
  };

  const getColumnLabel = (col) => {
    if (col.startsWith('tugas')) return `T${col.replace('tugas', '')}`;
    if (col.startsWith('uh')) return `UH${col.replace('uh', '')}`;
    if (col.startsWith('praktek')) return `P${col.replace('praktek', '')}`;
    return col.replace('nilai_', '').toUpperCase();
  };

  const handleDownloadTemplate = () => {
    const students = getUniqueStudentsByClass(bulkData.kelas_id);
    const tab = bulkData.tab || 'tugas';
    const cols = getTabColumns(tab);
    const headers = ['siswa_id', 'Nama Siswa', ...cols.map(getColumnLabel)];
    const rows = students.map(s => [s.id, s.nama, ...cols.map(() => '')]);
    const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    ws['!cols'] = [{ wch: 30 }, { wch: 30 }, ...cols.map(() => ({ wch: 10 }))];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Nilai');
    XLSX.writeFile(wb, `template_nilai_${tab}_${bulkData.semester}_${bulkData.tahun_ajaran}.xlsx`);
  };

  const handleImportExcel = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImportStatus('reading');
    setImportInfo({ total: 0, imported: 0 });
    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target.result, { type: 'binary' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const data = XLSX.utils.sheet_to_json(ws, { defval: '' });
      const tab = bulkData.tab || 'tugas';
      const cols = getTabColumns(tab);
      let imported = 0;
      const total = data.length;
      data.forEach(row => {
        const siswaId = row['siswa_id'];
        if (!siswaId) return;
        cols.forEach((field) => {
          const label = getColumnLabel(field);
          const val = row[label] ?? row[field] ?? '';
          const valStr = String(val).trim();
          if (valStr !== '' && valStr !== '0' && !isNaN(parseFloat(valStr))) {
            handleBulkInputChange(field, siswaId, valStr);
            imported++;
          }
        });
      });
      setImportInfo({ total, imported });
      setImportStatus('done');
      toast.success(`${total} siswa berhasil diimpor (${imported} nilai terisi)`);
      setTimeout(() => setImportStatus(null), 4000);
    };
    reader.onerror = () => {
      setImportStatus('error');
      toast.error('Gagal membaca file Excel');
      setTimeout(() => setImportStatus(null), 3000);
    };
    reader.readAsBinaryString(file);
    e.target.value = '';
  };

  const SaveButton = () => (
    <div className="mt-4 flex justify-end">
      <Button onClick={saveBulkUpdates} className="bg-emerald-600 hover:bg-emerald-700" disabled={isSavingBulk}>
        <Save className="w-4 h-4 mr-2" />
        {isSavingBulk ? 'Menyimpan...' : 'Simpan'}
      </Button>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Input Nilai Massal</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-4 gap-4">
            <Select value={bulkData.kelas_id} onValueChange={(v) => setBulkData({...bulkData, kelas_id: v})}>
              <SelectTrigger><SelectValue placeholder="Pilih Kelas" /></SelectTrigger>
              <SelectContent>
                {classes.map((cls) => (
                  <SelectItem key={cls.id} value={cls.id}>{cls.nama_kelas}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={bulkData.mapel_id} onValueChange={(v) => setBulkData({...bulkData, mapel_id: v})}>
              <SelectTrigger><SelectValue placeholder="Pilih Mapel" /></SelectTrigger>
              <SelectContent position="popper" side="bottom" align="start" sideOffset={4} className="max-h-52 overflow-y-auto">
                {subjectList.map((subj) => (
                   <SelectItem key={subj.id} value={subj.id}>{formatSubjectLabel(subj, teachers, isAdmin)}</SelectItem>
                 ))}
              </SelectContent>
            </Select>
            <Select value={bulkData.semester} onValueChange={(v) => setBulkData({...bulkData, semester: v})}>
              <SelectTrigger><SelectValue placeholder="Semester" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Ganjil">Ganjil</SelectItem>
                <SelectItem value="Genap">Genap</SelectItem>
              </SelectContent>
            </Select>
            <Select value={bulkData.tahun_ajaran || previousYear} onValueChange={(v) => setBulkData({...bulkData, tahun_ajaran: v})}>
              <SelectTrigger><SelectValue placeholder="Tahun Ajaran" /></SelectTrigger>
              <SelectContent>
                {academicYears.map(year => (
                  <SelectItem key={year} value={year}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {hasAllFilters && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleDownloadTemplate}>
                <Download className="w-4 h-4 mr-2" />
                Download Template
              </Button>
              <Button variant="outline" size="sm" onClick={() => importInputRef.current?.click()}>
                <Upload className="w-4 h-4 mr-2" />
                Import Excel
              </Button>
              <input ref={importInputRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleImportExcel} />
              {importStatus === 'reading' && (
                <div className="flex items-center gap-2 text-sm text-blue-600 animate-pulse">
                  <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  Membaca file...
                </div>
              )}
              {importStatus === 'done' && (
                <div className="flex items-center gap-2 text-sm text-emerald-600 font-medium">
                  <span className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center text-white text-xs">✓</span>
                  {importInfo.total} siswa diimpor · {importInfo.imported} nilai terisi
                </div>
              )}
              {importStatus === 'error' && (
                <div className="flex items-center gap-2 text-sm text-red-500">
                  <span>✕</span> Gagal membaca file
                </div>
              )}
            </div>
          )}

          {hasAllFilters && (
            <Tabs value={bulkData.tab} onValueChange={(v) => setBulkData({...bulkData, tab: v})}>
              <TabsList>
                <TabsTrigger value="tugas">Tugas</TabsTrigger>
                <TabsTrigger value="uh">UH</TabsTrigger>
                <TabsTrigger value="praktek">Praktek</TabsTrigger>
                <TabsTrigger value="ujian">Ujian</TabsTrigger>
              </TabsList>

              <TabsContent value="tugas">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">Nama</th>
                        {Array.from({ length: numTugas }).map((_, idx) => (
                          <th key={idx} className="text-center p-2">T{idx + 1}</th>
                        ))}
                        {numTugas < 10 && (
                          <th className="text-center p-2">
                            <Button type="button" variant="ghost" size="sm" onClick={() => setNumTugas(prev => Math.min(prev + 1, 10))} className="h-6 w-6 p-0">
                              <Plus className="h-4 w-4" />
                            </Button>
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {getUniqueStudentsByClass(bulkData.kelas_id).map((student) => (
                        <tr key={student.id} className="border-b">
                          <td className="p-2">{student.nama}</td>
                          {Array.from({ length: numTugas }).map((_, idx) => {
                            const field = `tugas${idx + 1}`;
                            return (
                              <td key={field} className="p-2">
                                <Input type="number" min="0" max="100" value={getBulkInputValue(field, student.id)} onChange={(e) => handleBulkInputChange(field, student.id, e.target.value)} className="w-20" />
                              </td>
                            );
                          })}
                          {numTugas < 10 && <td className="p-2"></td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <SaveButton />
              </TabsContent>

              <TabsContent value="uh">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">Nama</th>
                        {Array.from({ length: numUH }).map((_, idx) => (
                          <th key={idx} className="text-center p-2">UH{idx + 1}</th>
                        ))}
                        {numUH < 10 && (
                          <th className="text-center p-2">
                            <Button type="button" variant="ghost" size="sm" onClick={() => setNumUH(prev => Math.min(prev + 1, 10))} className="h-6 w-6 p-0">
                              <Plus className="h-4 w-4" />
                            </Button>
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {getUniqueStudentsByClass(bulkData.kelas_id).map((student) => (
                        <tr key={student.id} className="border-b">
                          <td className="p-2">{student.nama}</td>
                          {Array.from({ length: numUH }).map((_, idx) => {
                            const field = `uh${idx + 1}`;
                            return (
                              <td key={field} className="p-2">
                                <Input type="number" min="0" max="100" value={getBulkInputValue(field, student.id)} onChange={(e) => handleBulkInputChange(field, student.id, e.target.value)} className="w-20" />
                              </td>
                            );
                          })}
                          {numUH < 10 && <td className="p-2"></td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <SaveButton />
              </TabsContent>

              <TabsContent value="praktek">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">Nama</th>
                        {Array.from({ length: numPraktek }).map((_, idx) => (
                          <th key={idx} className="text-center p-2">P{idx + 1}</th>
                        ))}
                        {numPraktek < 10 && (
                          <th className="text-center p-2">
                            <Button type="button" variant="ghost" size="sm" onClick={() => setNumPraktek(prev => Math.min(prev + 1, 10))} className="h-6 w-6 p-0">
                              <Plus className="h-4 w-4" />
                            </Button>
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {getUniqueStudentsByClass(bulkData.kelas_id).map((student) => (
                        <tr key={student.id} className="border-b">
                          <td className="p-2">{student.nama}</td>
                          {Array.from({ length: numPraktek }).map((_, idx) => {
                            const field = `praktek${idx + 1}`;
                            return (
                              <td key={field} className="p-2">
                                <Input type="number" min="0" max="100" value={getBulkInputValue(field, student.id)} onChange={(e) => handleBulkInputChange(field, student.id, e.target.value)} className="w-20" />
                              </td>
                            );
                          })}
                          {numPraktek < 10 && <td className="p-2"></td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <SaveButton />
              </TabsContent>

              <TabsContent value="ujian">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">Nama</th>
                        <th className="text-center p-2">ASTS</th>
                        <th className="text-center p-2">ASAS</th>
                        <th className="text-center p-2">ASAT</th>
                        <th className="text-center p-2">ASAJ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getUniqueStudentsByClass(bulkData.kelas_id).map((student) => (
                        <tr key={student.id} className="border-b">
                          <td className="p-2">{student.nama}</td>
                          {['nilai_asts', 'nilai_asas', 'nilai_asat', 'nilai_asaj'].map(field => (
                            <td key={field} className="p-2">
                              <Input type="number" min="0" max="100" value={getBulkInputValue(field, student.id)} onChange={(e) => handleBulkInputChange(field, student.id, e.target.value)} className="w-20" />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <SaveButton />
              </TabsContent>
            </Tabs>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}