import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Printer, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import { getJamRows, getSesiNumber, formatRange, mapelLinesForJam } from '@/lib/examScheduleUtils';

export default function ExamMinutes() {
  const { studentWord } = useSchoolTerminology();
  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedScheduleId, setSelectedScheduleId] = useState('');
  const [selectedJamIndex, setSelectedJamIndex] = useState('0');
  const [selectedRoom, setSelectedRoom] = useState('');
  const [ruangan, setRuangan] = useState('');
  const [pengawas1, setPengawas1] = useState('');
  const [pengawas2, setPengawas2] = useState('');
  const [sesi, setSesi] = useState('1');
  const [tanggalCetak, setTanggalCetak] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [mataPelajaran, setMataPelajaran] = useState('');
  const [pukul, setPukul] = useState('');
  const [jumlahHadir, setJumlahHadir] = useState('');
  const [jumlahTidakHadir, setJumlahTidakHadir] = useState('');
  const [catatanKejadian, setCatatanKejadian] = useState('');

  const { data: examNames = [] } = useQuery({
    queryKey: ['examNames'],
    queryFn: () => base44.entities.ExamName.list(),
  });

  const { data: examSchedules = [] } = useQuery({
    queryKey: ['examSchedules'],
    queryFn: () => base44.entities.ExamSchedule.list(),
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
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

  // Semua jadwal ujian dari database untuk nama ujian terpilih
  const matchedSchedules = examSchedules
    .filter(s => s.nama_ujian === selectedExamName?.nama_ujian)
    .sort((a, b) => String(a.tanggal || '').localeCompare(String(b.tanggal || '')) || getSesiNumber(a) - getSesiNumber(b));

  const selectedSchedule = matchedSchedules.find(s => s.id === selectedScheduleId) || null;
  const jamRows = selectedSchedule ? getJamRows(selectedSchedule) : [];
  const selectedJam = jamRows[Number(selectedJamIndex)] || null;
  const jamRooms = (selectedJam?.rooms || []).filter(r => r.ruangan || r.pengawas);

  // Isi otomatis: tanggal, sesi, pukul, mapel, ruang, dan pengawas dari jadwal ujian
  useEffect(() => {
    if (!selectedSchedule) return;
    const jam = getJamRows(selectedSchedule)[Number(selectedJamIndex) || 0];
    if (!jam) return;
    setTanggalCetak(selectedSchedule.tanggal || '');
    setSesi(String(getSesiNumber(selectedSchedule)));
    setPukul(jam.mulai && jam.selesai ? `${jam.mulai} sampai dengan pukul ${jam.selesai}` : '');
    const mapel = [...new Set(mapelLinesForJam(jam, classes).map(l => l.mapel).filter(Boolean))].join(', ');
    setMataPelajaran(mapel);
    const rooms = jam.rooms || [];
    const room = rooms.find(r => r.ruangan === selectedRoom) || rooms[0];
    if (room) {
      setRuangan(room.ruangan || '');
      setPengawas1(room.pengawas || '');
    } else {
      setRuangan('');
    }
  }, [selectedScheduleId, selectedJamIndex, selectedRoom, classes.length]);

  const handleExamChange = (val) => {
    setSelectedExamId(val);
    setSelectedScheduleId('');
    setSelectedJamIndex('0');
    setSelectedRoom('');
    setMataPelajaran('');
    setPukul('');
    setPengawas1('');
    setPengawas2('');
    setRuangan('');
  };

  const handleScheduleChange = (id) => {
    setSelectedScheduleId(id);
    setSelectedJamIndex('0');
    setSelectedRoom('');
  };

  const roomOptions = jamRooms.length > 0
    ? jamRooms
    : [...new Set(participants.map(p => p.ruangan).filter(Boolean))].map(r => ({ ruangan: r, pengawas: '' }));

  const filteredBySesiRuangan = participants.filter(p => {
    if (selectedScheduleId && p.exam_schedule_id !== selectedScheduleId) return false;
    if (ruangan && p.ruangan && p.ruangan !== ruangan) return false;
    if (sesi && p.sesi && p.sesi !== `Sesi ${sesi}`) return false;
    return true;
  });
  // Deduplikasi peserta per siswa
  const uniqueMap = new Map();
  for (const p of filteredBySesiRuangan) {
    if (!uniqueMap.has(p.student_id)) uniqueMap.set(p.student_id, p);
  }
  const uniqueParticipants = [...uniqueMap.values()];

  const countBy = (keyFn) => {
    const m = new Map();
    uniqueParticipants.forEach(p => { const k = keyFn(p) || '-'; m.set(k, (m.get(k) || 0) + 1); });
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], 'id'));
  };
  const perKelas = countBy(p => {
    const st = students.find(s => s.id === p.student_id);
    return classes.find(c => c.id === st?.kelas_id)?.nama_kelas;
  });
  const perRuangan = countBy(p => p.ruangan);
  const hadirFinal = jumlahHadir !== '' ? jumlahHadir : (jumlahTidakHadir !== '' ? Math.max(uniqueParticipants.length - Number(jumlahTidakHadir), 0) : '');

  const jamMapelLines = selectedJam ? mapelLinesForJam(selectedJam, classes) : [];

  const handlePrint = () => {
    const school = schoolProfile || {};
    const ujianLabel = selectedExamName?.nama_ujian || 'UJIAN';
    const tahunAjaran = selectedExamName?.tahun_ajaran || school.tahun_ajaran || '';
    const tanggalObj = tanggalCetak ? new Date(tanggalCetak) : new Date();
    const hariStr = format(tanggalObj, 'EEEE', { locale: idLocale });
    const tanggalAngka = format(tanggalObj, 'd');
    const bulanStr = format(tanggalObj, 'MMMM', { locale: idLocale });
    const tahunStr = format(tanggalObj, 'yyyy');
    const tanggalStr = format(tanggalObj, 'dd MMMM yyyy', { locale: idLocale });
    const logoKiriHtml = school.logo_url ? `<img src="${school.logo_url}" style="width:65px;height:65px;object-fit:contain;" />` : '';
    const logoKananHtml = school.logo_kanan_url ? `<img src="${school.logo_kanan_url}" style="width:65px;height:65px;object-fit:contain;" />` : '';

    const html = `<!DOCTYPE html><html><head><title>Berita Acara Ujian</title>
<style>
  @page { size: A4; margin: 15mm 18mm; }
  body { font-family: Arial, sans-serif; font-size: 11px; margin: 0; }
  .kop { display:flex; align-items:center; gap:10px; padding-bottom:8px; border-bottom:3px solid #000; margin-bottom:10px; }
  .kop-logo { flex-shrink:0; }
  .kop-info { flex:1; text-align:center; }
  .kop-info .sn { font-size:16px; font-weight:bold; text-transform:uppercase; margin:0 0 2px; }
  .kop-info .addr { font-size:10px; margin:2px 0; }
  h2 { text-align:center; font-size:13px; text-transform:uppercase; text-decoration:underline; margin:8px 0 4px; }
  .subtitle { text-align:center; font-size:11px; margin:0 0 10px; }
  .info-table { width:100%; border-collapse:collapse; margin-bottom:10px; }
  .info-table td { padding:3px 6px; font-size:11px; vertical-align:top; }
  .info-table td:first-child { width:160px; }
  .info-table td:nth-child(2) { width:10px; }
  table.peserta { width:100%; border-collapse:collapse; font-size:10px; margin-bottom:14px; }
  table.peserta th { background:#333; color:white; padding:5px 6px; border:1px solid #555; text-align:center; }
  table.peserta td { border:1px solid #aaa; padding:4px 6px; }
  table.peserta tr:nth-child(even) { background:#f5f5f5; }
  .ttd { margin-top:16px; display:flex; justify-content:space-between; }
  .ttd-box { text-align:center; width:180px; font-size:11px; }
  .ttd-box .garis { border-top:none; margin-top:50px; padding-top:3px; font-weight:bold; }
  .kejadian { border:1px solid #aaa; min-height:80px; padding:6px; font-size:10px; margin-bottom:10px; border-radius:4px; }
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
<h2>Berita Acara Pelaksanaan Ujian</h2>
<div class="subtitle">${ujianLabel}${tahunAjaran ? ' Tahun Pelajaran ' + tahunAjaran : ''}</div>

<p style="font-size:11px;line-height:1.8;margin:12px 0 14px;text-align:justify;">
  Pada hari ini <strong>${hariStr.charAt(0).toUpperCase() + hariStr.slice(1)}</strong> tanggal <strong>${tanggalAngka}</strong> bulan <strong>${bulanStr}</strong> tahun <strong>${tahunStr}</strong>, di <strong>${school.nama_sekolah || 'NAMA SEKOLAH'}</strong> telah diselenggarakan "${ujianLabel}" untuk Mata Pelajaran <strong>${mataPelajaran || '_______________'}</strong>${pukul ? ` dari pukul <strong>${pukul}</strong>` : ''}.
</p>

<table class="info-table">
  <tr><td>Hari / Tanggal</td><td>:</td><td>${hariStr.charAt(0).toUpperCase() + hariStr.slice(1)}, ${tanggalStr}</td></tr>
  <tr><td>Jam Ke</td><td>:</td><td>Jam ${selectedJam?.label || '____'} (${formatRange(selectedJam?.mulai, selectedJam?.selesai)})</td></tr>
  ${jamMapelLines.length ? `<tr><td style="vertical-align:top;">Mata Pelajaran per Kelas</td><td>:</td><td>${jamMapelLines.map(l => `${l.kelas || '-'} : ${l.mapel}`).join('<br/>')}</td></tr>` : ''}
  <tr><td>Pukul</td><td>:</td><td>${pukul || '_______________'}</td></tr>
  <tr><td>Sesi</td><td>:</td><td>Sesi ${sesi}</td></tr>
  <tr><td>Ruangan</td><td>:</td><td>${ruangan || '_______________'}</td></tr>
  <tr><td>Pengawas 1</td><td>:</td><td>${pengawas1 || '_______________'}</td></tr>
  <tr><td>Pengawas 2</td><td>:</td><td>${pengawas2 || '_______________'}</td></tr>
  <tr><td>Jumlah Peserta Terdaftar</td><td>:</td><td>${uniqueParticipants.length} ${studentWord.toLowerCase()}</td></tr>
  <tr><td>Jumlah Peserta Hadir</td><td>:</td><td>${hadirFinal !== '' ? hadirFinal : '_______'} ${studentWord.toLowerCase()}</td></tr>
  <tr><td>Rincian per Kelas</td><td>:</td><td>${perKelas.map(([k, n]) => `${k}: ${n}`).join('; ') || '-'}</td></tr>
  <tr><td>Rincian per Ruangan</td><td>:</td><td>${perRuangan.map(([k, n]) => `${k}: ${n}`).join('; ') || '-'}</td></tr>
  <tr><td>Jumlah Peserta Tidak Hadir</td><td>:</td><td>${jumlahTidakHadir || '_______'} ${studentWord.toLowerCase()}</td></tr>
</table>

<p style="font-size:10px;margin-bottom:6px;font-weight:bold;">CATATAN KEJADIAN SELAMA UJIAN:</p>
<div class="kejadian">${catatanKejadian ? catatanKejadian.replace(/\n/g, '<br/>') : ''}</div>

<div class="ttd">
  <div class="ttd-box">
    <div>Pengawas 1,</div>
    <div class="garis">${pengawas1 || '(___________________)'}</div>
  </div>
  <div class="ttd-box">
    <div>${school.kabupaten || ''}, ${tanggalStr}</div>
    <div style="margin-top:4px;">Mengetahui,</div>
    <div>${school.jenis_sekolah === 'Madrasah' ? 'Kepala Madrasah' : school.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah'}</div>
    <div class="garis">${school.kepala_sekolah || '(___________________)'}</div>
    ${school.nip_kepala_sekolah ? `<div style="font-size:10px;">NIP. ${school.nip_kepala_sekolah}</div>` : ''}
  </div>
  <div class="ttd-box">
    <div>Pengawas 2,</div>
    <div class="garis">${pengawas2 || '(___________________)'}</div>
  </div>
</div>
<script>window.onload = function() { window.print(); }<\/script>
</body></html>`;

    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <PageHeader
          title="📄 Berita Acara Ujian"
          description="Cetak berita acara pelaksanaan ujian per sesi dan ruangan"
          actions={
            <Button onClick={handlePrint} disabled={!selectedExamId} className="bg-purple-600 hover:bg-purple-700">
              <Printer className="w-4 h-4 mr-2" />Cetak Berita Acara
            </Button>
          }
        />

        <div className="bg-white rounded-2xl border shadow-lg p-6 space-y-5">
          <div className="flex items-center gap-2 text-purple-700 font-semibold text-sm border-b pb-3">
            <FileText className="w-5 h-5" />
            Pengaturan Berita Acara
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label>Nama Ujian *</Label>
              <Select value={selectedExamId} onValueChange={handleExamChange}>
                <SelectTrigger>
                  <SelectValue placeholder="-- Pilih nama ujian --" />
                </SelectTrigger>
                <SelectContent>
                  {examNames.map(e => (
                    <SelectItem key={e.id} value={e.id}>{e.nama_ujian}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Jadwal Ujian (Hari / Tanggal – Sesi)</Label>
              <Select value={selectedScheduleId || '__none__'} onValueChange={(v) => handleScheduleChange(v === '__none__' ? '' : v)}>
                <SelectTrigger>
                  <SelectValue placeholder="-- Pilih jadwal ujian --" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">-- Pilih jadwal ujian --</SelectItem>
                  {matchedSchedules.map(s => {
                    const tgl = s.tanggal ? format(new Date(s.tanggal), 'dd/MM/yyyy') : '';
                    return (
                      <SelectItem key={s.id} value={s.id}>
                        {s.hari || '-'}{tgl ? `, ${tgl}` : ''} — Sesi {getSesiNumber(s)}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Jam Ke</Label>
              <Select value={selectedJamIndex} onValueChange={setSelectedJamIndex} disabled={jamRows.length === 0}>
                <SelectTrigger>
                  <SelectValue placeholder="-- Pilih jam --" />
                </SelectTrigger>
                <SelectContent>
                  {jamRows.map((jam, i) => (
                    <SelectItem key={i} value={String(i)}>
                      Jam {jam.label} ({formatRange(jam.mulai, jam.selesai)})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Ruangan</Label>
              <Select
                value={ruangan || '__all__'}
                onValueChange={(v) => {
                  const val = v === '__all__' ? '' : v;
                  setSelectedRoom(val);
                  if (!val) setRuangan('');
                }}
                disabled={roomOptions.length === 0}
              >
                <SelectTrigger>
                  <SelectValue placeholder="-- Pilih ruangan --" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">Semua Ruangan</SelectItem>
                  {roomOptions.map(r => (
                    <SelectItem key={r.ruangan} value={r.ruangan}>
                      {r.ruangan}{r.pengawas ? ` — ${r.pengawas}` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Mata Pelajaran</Label>
              <Input value={mataPelajaran} onChange={e => setMataPelajaran(e.target.value)} placeholder="Terisi otomatis dari jadwal ujian" />
            </div>

            <div>
              <Label>Pukul</Label>
              <Input value={pukul} onChange={e => setPukul(e.target.value)} placeholder="07:30 sampai dengan pukul 09:00" />
            </div>

            <div>
              <Label>Tanggal Ujian</Label>
              <Input type="date" value={tanggalCetak} onChange={e => setTanggalCetak(e.target.value)} />
            </div>

            <div>
              <Label>Sesi Ujian</Label>
              <Select value={sesi} onValueChange={setSesi}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['1', '2', '3', '4'].map(s => (
                    <SelectItem key={s} value={s}>Sesi {s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Nama Pengawas 1</Label>
              <Input value={pengawas1} onChange={e => setPengawas1(e.target.value)} placeholder="Terisi otomatis dari ruang terpilih" />
            </div>

            <div>
              <Label>Nama Pengawas 2</Label>
              <Input value={pengawas2} onChange={e => setPengawas2(e.target.value)} placeholder="Nama pengawas kedua" />
            </div>

            <div>
              <Label>Jumlah Peserta Hadir</Label>
              <Input type="number" value={jumlahHadir} onChange={e => setJumlahHadir(e.target.value)} placeholder={`Jumlah ${studentWord.toLowerCase()} hadir`} />
            </div>

            <div>
              <Label>Jumlah Peserta Tidak Hadir</Label>
              <Input type="number" value={jumlahTidakHadir} onChange={e => setJumlahTidakHadir(e.target.value)} placeholder={`Jumlah ${studentWord.toLowerCase()} tidak hadir`} />
            </div>

            <div className="md:col-span-2">
              <Label>Catatan Kejadian Selama Ujian</Label>
              <Textarea value={catatanKejadian} onChange={e => setCatatanKejadian(e.target.value)} placeholder="Tulis catatan kejadian selama ujian..." rows={4} />
            </div>
          </div>

          {selectedExamId && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-sm text-purple-800 space-y-1">
              <p className="font-semibold">Informasi Ujian:</p>
              <p>• Nama Ujian: <strong>{selectedExamName?.nama_ujian}</strong></p>
              <p>• Jumlah jadwal: <strong>{matchedSchedules.length}</strong></p>
              {selectedJam && (
                <>
                  <p>• Jam terpilih: <strong>Jam {selectedJam.label}</strong> ({formatRange(selectedJam.mulai, selectedJam.selesai)})</p>
                  <p>• Mata pelajaran per kelas: <strong>{jamMapelLines.map(l => `${l.kelas || '-'}: ${l.mapel}`).join(' | ') || '-'}</strong></p>
                  <p>• Ruang &amp; pengawas: <strong>{jamRooms.map(r => `${r.ruangan || '-'} (${r.pengawas || '-'})`).join(' | ') || '-'}</strong></p>
                </>
              )}
              <p>• Jumlah peserta (filter dipilih): <strong>{uniqueParticipants.length} {studentWord.toLowerCase()}</strong></p>
              <p>• Per kelas: <strong>{perKelas.map(([k, n]) => `${k}: ${n}`).join(' | ') || '-'}</strong></p>
              <p>• Per ruangan: <strong>{perRuangan.map(([k, n]) => `${k}: ${n}`).join(' | ') || '-'}</strong></p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}