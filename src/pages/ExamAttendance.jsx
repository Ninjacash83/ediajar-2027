import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Printer, ClipboardList } from 'lucide-react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function ExamAttendance() {
  const { classWord, studentWord } = useSchoolTerminology();
  const [selectedExamId, setSelectedExamId] = useState('');
  const [filterRuangan, setFilterRuangan] = useState('');
  const [filterKelasId, setFilterKelasId] = useState('');
  const [selectedScheduleId, setSelectedScheduleId] = useState('');
  const [selectedSesiNum, setSelectedSesiNum] = useState('');
  const [tanggalCetak, setTanggalCetak] = useState(format(new Date(), 'yyyy-MM-dd'));

  const { data: examNames = [] } = useQuery({
    queryKey: ['examNames'],
    queryFn: () => base44.entities.ExamName.list(),
  });

  const { data: examSchedules = [] } = useQuery({
    queryKey: ['examSchedules'],
    queryFn: () => base44.entities.ExamSchedule.list(),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });

  const { data: participants = [] } = useQuery({
    queryKey: ['examParticipants', selectedExamId],
    queryFn: async () => {
      if (!selectedExamId) return [];
      const selectedExamName = examNames.find(e => e.id === selectedExamId);
      const matchedIds = examSchedules.filter(s => s.nama_ujian === selectedExamName?.nama_ujian).map(s => s.id);
      if (matchedIds.length === 0) return [];
      const all = await Promise.all(matchedIds.map(id => base44.entities.ExamParticipant.filter({ exam_schedule_id: id })));
      return all.flat();
    },
    enabled: !!selectedExamId && examNames.length > 0,
  });

  const selectedExamName = examNames.find(e => e.id === selectedExamId);
  const matchedSchedules = examSchedules.filter(s => s.nama_ujian === selectedExamName?.nama_ujian);

  const getStudent = (id) => students.find(s => s.id === id);
  const getClassName = (classId) => classes.find(c => c.id === classId)?.nama_kelas || '-';

  const uniqueRooms = [...new Set(participants.map(p => p.ruangan).filter(Boolean))];

  // Jadwal yang cocok dengan ruangan yg dipilih (atau semua)
  const relevantSchedules = matchedSchedules.filter(s => !filterRuangan || s.ruangan === filterRuangan);
  const selectedSchedule = relevantSchedules.find(s => s.id === selectedScheduleId) || relevantSchedules[0] || null;

  // Semua mata pelajaran unik dari jadwal yang relevan
  const allMapelOptions = [...new Set(
    relevantSchedules.flatMap(s => (s.mata_pelajaran || '').split('\n').map(m => m.trim()).filter(Boolean))
  )];

  // Sesi + jam dari semua jadwal relevan (gabungan)
  const allSesiOptions = [];
  for (let n = 1; n <= 4; n++) {
    const j1mulai = relevantSchedules.map(s => s[`sesi${n}_jam1_mulai`]).find(Boolean);
    const j1selesai = relevantSchedules.map(s => s[`sesi${n}_jam1_selesai`]).find(Boolean);
    if (j1mulai) allSesiOptions.push({ label: `Sesi ${n} Jam 1 — ${j1mulai}${j1selesai ? ' – ' + j1selesai : ''} WIB`, sesi: String(n), jam: '1', pukul: `${j1mulai}${j1selesai ? ' – ' + j1selesai : ''} WIB` });
    const j2mulai = relevantSchedules.map(s => s[`sesi${n}_jam2_mulai`]).find(Boolean);
    const j2selesai = relevantSchedules.map(s => s[`sesi${n}_jam2_selesai`]).find(Boolean);
    if (j2mulai) allSesiOptions.push({ label: `Sesi ${n} Jam 2 — ${j2mulai}${j2selesai ? ' – ' + j2selesai : ''} WIB`, sesi: String(n), jam: '2', pukul: `${j2mulai}${j2selesai ? ' – ' + j2selesai : ''} WIB` });
  }

  const selectedSesiOption = allSesiOptions.find(o => o.label === selectedSesiNum) || null;

  // Deduplikasi peserta
  const uniqueMap = new Map();
  for (const p of participants) {
    if (!uniqueMap.has(p.student_id)) uniqueMap.set(p.student_id, p);
  }

  const filteredParticipants = [...uniqueMap.values()]
    .filter(p => {
      if (filterRuangan && p.ruangan !== filterRuangan) return false;
      if (filterKelasId) {
        const student = getStudent(p.student_id);
        if (student?.kelas_id !== filterKelasId) return false;
      }
      if (selectedSesiOption && p.sesi !== `Sesi ${selectedSesiOption.sesi}`) return false;
      return true;
    })
    .sort((a, b) => {
      const sa = getStudent(a.student_id);
      const sb = getStudent(b.student_id);
      const ka = getClassName(sa?.kelas_id);
      const kb = getClassName(sb?.kelas_id);
      if (ka !== kb) return ka.localeCompare(kb);
      return (sa?.nama || '').localeCompare(sb?.nama || '');
    });
  const autoPukul = selectedSesiOption?.pukul || '';
  const autoSesi = selectedSesiOption ? `Sesi ${selectedSesiOption.sesi} Jam ${selectedSesiOption.jam}` : '';

  // Sinkronkan tanggalCetak dengan tanggal dari jadwal yang dipilih
  useEffect(() => {
    if (selectedSchedule?.tanggal) {
      setTanggalCetak(selectedSchedule.tanggal);
    }
  }, [selectedSchedule?.tanggal]);

  const handlePrint = () => {
    const school = schoolProfile || {};
    const ujianLabel = selectedExamName?.nama_ujian || 'UJIAN';
    const tahunAjaran = selectedExamName?.tahun_ajaran || school.tahun_ajaran || '';
    const tanggalStr = tanggalCetak
      ? format(new Date(tanggalCetak + 'T00:00:00'), 'dd MMMM yyyy', { locale: idLocale })
      : format(new Date(), 'dd MMMM yyyy', { locale: idLocale });
    const printMapel = selectedScheduleId || '';
    const printSesi = autoSesi;
    const printPukul = autoPukul;
    const logoKiriHtml = school.logo_url ? `<img src="${school.logo_url}" style="width:65px;height:65px;object-fit:contain;" />` : '';
    const logoKananHtml = school.logo_kanan_url ? `<img src="${school.logo_kanan_url}" style="width:65px;height:65px;object-fit:contain;" />` : '';

    const rows = filteredParticipants.map((p, idx) => {
      const student = getStudent(p.student_id);
      const kelas = student ? getClassName(student.kelas_id) : '-';
      return `<tr>
        <td style="text-align:center">${idx + 1}</td>
        <td style="text-align:center;font-family:monospace;font-weight:bold">${p.nomor_peserta || '-'}</td>
        <td>${student?.nama || '-'}</td>
        <td style="text-align:center">${student?.nis || '-'}</td>
        <td style="text-align:center">${kelas}</td>
        <td style="text-align:center">${p.ruangan || '-'}</td>
        <td style="text-align:center">${p.sesi || '-'}</td>
        <td style="border:1px solid #aaa;min-width:80px;">&nbsp;</td>
        <td></td>
      </tr>`;
    }).join('');

    const html = `<!DOCTYPE html><html><head><title>Daftar Hadir Ujian</title>
<style>
  @page { size: A4; margin: 12mm 15mm; }
  body { font-family: Arial, sans-serif; font-size: 10px; margin: 0; }
  .kop { display:flex; align-items:center; gap:10px; padding-bottom:8px; border-bottom:3px solid #000; margin-bottom:10px; }
  .kop-logo { flex-shrink:0; }
  .kop-info { flex:1; text-align:center; }
  .kop-info .sn { font-size:15px; font-weight:bold; text-transform:uppercase; margin:0 0 2px; }
  .kop-info .addr { font-size:9px; margin:2px 0; }
  h2 { text-align:center; font-size:13px; text-transform:uppercase; text-decoration:underline; margin:8px 0 2px; }
  .subtitle { text-align:center; font-size:11px; margin:0 0 8px; }
  .info-row { display:flex; gap:30px; margin-bottom:8px; font-size:10px; }
  .info-item { display:flex; gap:4px; }
  .info-item .label { width:130px; }
  table { width:100%; border-collapse:collapse; font-size:10px; }
  th { background:#222; color:white; padding:5px 6px; border:1px solid #555; text-align:center; }
  td { border:1px solid #aaa; padding:4px 6px; }
  tr:nth-child(even) td { background:#f9f9f9; }
  .ttd { margin-top:14px; display:flex; justify-content:space-between; }
  .ttd-box { text-align:center; width:180px; font-size:10px; }
  .ttd-box .garis { border-top:none; margin-top:45px; padding-top:3px; font-weight:bold; }
  .rekap { margin-top:10px; border:1px solid #aaa; border-radius:4px; padding:6px 10px; display:flex; gap:20px; font-size:10px; }
  @media print { body { print-color-adjust:exact; -webkit-print-color-adjust:exact; } }
</style></head><body>
<div class="kop">
  <div class="kop-logo">${logoKiriHtml}</div>
  <div class="kop-info">
    ${school.naungan ? `<div style="font-size:10px;font-weight:bold;">${school.naungan}</div>` : ''}
    <div class="sn">${school.nama_sekolah || 'NAMA SEKOLAH'}</div>
    ${school.jalan ? `<div class="addr">${school.jalan}${school.kode_pos ? ', Kode Pos ' + school.kode_pos : ''}</div>` : ''}
    ${[school.kecamatan, school.kabupaten, school.provinsi].filter(Boolean).length ? `<div class="addr">${[school.kecamatan, school.kabupaten, school.provinsi].filter(Boolean).join(', ')}</div>` : ''}
    ${school.kontak || school.email ? `<div class="addr">${[school.kontak ? 'Telp: ' + school.kontak : '', school.email ? 'Email: ' + school.email : ''].filter(Boolean).join(' | ')}</div>` : ''}
  </div>
  ${logoKananHtml ? `<div class="kop-logo">${logoKananHtml}</div>` : ''}
</div>
<h2>Daftar Hadir Peserta Ujian</h2>
<div class="subtitle">${ujianLabel}${tahunAjaran ? ' – Tahun Pelajaran ' + tahunAjaran : ''}</div>
<div class="info-row" style="display:grid;grid-template-columns:1fr 1fr;gap:4px 30px;">
  <div class="info-item"><span class="label">Hari / Tanggal</span><span>: ${tanggalStr}</span></div>
  <div class="info-item"><span class="label">Ruangan</span><span>: ${filterRuangan || '_______________'}</span></div>
  <div class="info-item"><span class="label">Mata Pelajaran</span><span>: ${printMapel || '_______________'}</span></div>
  <div class="info-item"><span class="label">Sesi</span><span>: ${printSesi || '_______________'}</span></div>
  <div class="info-item"><span class="label">Pukul</span><span>: ${printPukul || '_______________'}</span></div>
</div>
<table>
  <thead>
    <tr>
      <th style="width:35px">No</th>
      <th style="width:65px">No. Peserta</th>
      <th>Nama {studentWord}</th>
      <th style="width:65px">NIS</th>
      <th style="width:60px">{classWord}</th>
      <th style="width:65px">Ruangan</th>
      <th style="width:50px">Sesi</th>
      <th style="width:80px">Tanda Tangan</th>
      <th>Ket.</th>
    </tr>
  </thead>
  <tbody>${rows}</tbody>
  <tfoot>
    <tr>
      <td colspan="9" style="font-weight:bold;background:#f0f0f0;">Total: ${filteredParticipants.length} peserta</td>
    </tr>
  </tfoot>
</table>
<div class="rekap">
  <span><strong>Hadir:</strong> ______</span>
  <span><strong>Absen:</strong> ______</span>
  <span><strong>Izin:</strong> ______</span>
  <span><strong>Sakit:</strong> ______</span>
  <span><strong>Total:</strong> ${filteredParticipants.length}</span>
</div>
<div class="ttd">
  <div class="ttd-box">
    <div>Pengawas,</div>
    <div class="garis">(___________________)</div>
  </div>
  <div class="ttd-box">
    <div>${school.kabupaten || ''}, ${tanggalStr}</div>
    <div style="margin-top:4px;">Mengetahui,</div>
    <div>${school.jenis_sekolah === 'Madrasah' ? 'Kepala Madrasah' : school.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah'}</div>
    <div class="garis">${school.kepala_sekolah || '(___________________)'}</div>
    ${school.nip_kepala_sekolah ? `<div style="font-size:10px;">NIP. ${school.nip_kepala_sekolah}</div>` : ''}
  </div>
</div>
<script>window.onload = function() { window.print(); }<\/script>
</body></html>`;

    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <PageHeader
          title="📋 Daftar Hadir Ujian"
          description={`Cetak daftar hadir peserta ujian per ruangan dan ${classWord.toLowerCase()}`}
          actions={
            <Button onClick={handlePrint} disabled={!selectedExamId} className="bg-blue-600 hover:bg-blue-700">
              <Printer className="w-4 h-4 mr-2" />Cetak Daftar Hadir
            </Button>
          }
        />

        <div className="bg-white rounded-2xl border shadow-lg p-6 mb-6 space-y-5">
          <div className="flex items-center gap-2 text-blue-700 font-semibold text-sm border-b pb-3">
            <ClipboardList className="w-5 h-5" />
            Filter & Pengaturan Cetak
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <Label>Nama Ujian *</Label>
              <Select value={selectedExamId} onValueChange={v => { setSelectedExamId(v); setFilterRuangan(''); setFilterKelasId(''); }}>
                <SelectTrigger>
                  <SelectValue placeholder="-- Pilih ujian --" />
                </SelectTrigger>
                <SelectContent>
                  {examNames.map(e => (
                    <SelectItem key={e.id} value={e.id}>{e.nama_ujian}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Tanggal Ujian</Label>
              <Input type="date" value={tanggalCetak} onChange={e => setTanggalCetak(e.target.value)} />
            </div>

            <div>
              <Label>Filter Ruangan</Label>
              <Select value={filterRuangan} onValueChange={v => { setFilterRuangan(v); setSelectedScheduleId(''); setSelectedSesiNum(''); }}>
                <SelectTrigger>
                  <SelectValue placeholder="-- Semua Ruangan --" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Semua Ruangan</SelectItem>
                  {uniqueRooms.map(r => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Filter {classWord}</Label>
              <Select value={filterKelasId} onValueChange={setFilterKelasId}>
                <SelectTrigger>
                  <SelectValue placeholder={`-- Semua ${classWord} --`} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Semua {classWord}</SelectItem>
                  {classes.sort((a, b) => a.nama_kelas.localeCompare(b.nama_kelas)).map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Baris 2: Mata Pelajaran & Sesi */}
          {selectedExamId && relevantSchedules.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t">
              <div>
                <Label>Mata Pelajaran</Label>
                <Select value={selectedScheduleId} onValueChange={setSelectedScheduleId}>
                  <SelectTrigger>
                    <SelectValue placeholder="-- Pilih Mata Pelajaran --" />
                  </SelectTrigger>
                  <SelectContent>
                    {allMapelOptions.map(m => (
                      <SelectItem key={m} value={m}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Sesi</Label>
                <Select value={selectedSesiNum} onValueChange={setSelectedSesiNum}>
                  <SelectTrigger>
                    <SelectValue placeholder="-- Pilih Sesi --" />
                  </SelectTrigger>
                  <SelectContent>
                    {allSesiOptions.map(o => (
                      <SelectItem key={o.label} value={o.label}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>

        {/* Preview Table */}
        {selectedExamId && (
          <div className="bg-white rounded-2xl border shadow-xl overflow-hidden">
            <div className="px-5 py-3 bg-blue-700 text-white text-sm font-semibold">
              Preview Daftar Hadir — {filteredParticipants.length} peserta
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-blue-50">
                    <th className="border border-gray-200 px-3 py-2 text-center text-xs w-10">No</th>
                    <th className="border border-gray-200 px-3 py-2 text-center text-xs w-20">No. Peserta</th>
                    <th className="border border-gray-200 px-3 py-2 text-left text-xs">Nama {studentWord}</th>
                    <th className="border border-gray-200 px-3 py-2 text-center text-xs w-20">NIS</th>
                    <th className="border border-gray-200 px-3 py-2 text-center text-xs w-20">{classWord}</th>
                    <th className="border border-gray-200 px-3 py-2 text-center text-xs w-20">Ruangan</th>
                    <th className="border border-gray-200 px-3 py-2 text-center text-xs w-16">Sesi</th>
                    <th className="border border-gray-200 px-3 py-2 text-center text-xs w-24">Tanda Tangan</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredParticipants.length === 0 ? (
                    <tr><td colSpan={7} className="text-center py-10 text-gray-400">Belum ada data peserta untuk ujian ini</td></tr>
                  ) : filteredParticipants.map((p, idx) => {
                    const student = getStudent(p.student_id);
                    return (
                      <tr key={p.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-blue-50'}>
                        <td className="border border-gray-200 px-3 py-2 text-center font-bold">{idx + 1}</td>
                        <td className="border border-gray-200 px-3 py-2 text-center font-mono font-semibold text-blue-700">{p.nomor_peserta || '-'}</td>
                        <td className="border border-gray-200 px-3 py-2 font-medium">{student?.nama || '-'}</td>
                        <td className="border border-gray-200 px-3 py-2 text-center text-gray-600">{student?.nis || '-'}</td>
                        <td className="border border-gray-200 px-3 py-2 text-center">{student ? getClassName(student.kelas_id) : '-'}</td>
                        <td className="border border-gray-200 px-3 py-2 text-center text-gray-600">{p.ruangan || '-'}</td>
                        <td className="border border-gray-200 px-3 py-2 text-center">
                          <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full text-xs">{p.sesi || '-'}</span>
                        </td>
                        <td className="border border-gray-200 px-3 py-2"></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}