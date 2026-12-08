import React, { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Printer, Pencil, Clock, MapPin, CalendarDays, Users, UserCheck, Info } from 'lucide-react';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import { formatRange, getJamRows, getSesiNumber, mapelLinesForJam } from '@/lib/examScheduleUtils';

const formatTanggal = (t) =>
  t ? new Date(t).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '-';

export default function ExamScheduleDetail() {
  const navigate = useNavigate();
  const { classWord } = useSchoolTerminology();
  const id = new URLSearchParams(window.location.search).get('id');

  const { data: item, isLoading } = useQuery({
    queryKey: ['examScheduleDetail', id],
    queryFn: () => base44.entities.ExamSchedule.get(id),
    enabled: !!id,
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });

  const notFound = !isLoading && !item;

  useEffect(() => {
    if (!notFound) return;
    const meta = document.createElement('meta');
    meta.name = 'prerender-status-code';
    meta.content = '404';
    document.head.appendChild(meta);
    return () => { meta.remove(); };
  }, [notFound]);

  const printDetail = () => {
    const school = schoolProfile || {};
    const jamRows = getJamRows(item);
    const kelasNama = (item.kelas_ids || [])
      .map((cid) => classes.find((c) => c.id === cid)?.nama_kelas)
      .filter(Boolean);
    const rows = jamRows.map((j) => {
      const lines = mapelLinesForJam(j, classes);
      const mapelHtml = lines.length
        ? lines.map((l) => (l.kelas ? `<b>${l.kelas}</b>: ${l.mapel}` : l.mapel)).join('<br/>')
        : '-';
      return `<tr>
        <td style="text-align:center;font-weight:bold">${j.label}</td>
        <td style="text-align:center">${formatRange(j.mulai, j.selesai)}</td>
        <td>${mapelHtml}</td>
      </tr>`;
    }).join('');
    const logoKiri = school.logo_url ? `<img src="${school.logo_url}" style="width:70px;height:70px;object-fit:contain" />` : '';
    const logoKanan = school.logo_kanan_url ? `<img src="${school.logo_kanan_url}" style="width:70px;height:70px;object-fit:contain" />` : '';

    const html = `<!DOCTYPE html><html><head><title>Detail Jadwal Ujian</title>
<style>
  @page { margin: 15mm; }
  body { font-family: Arial, sans-serif; font-size: 11px; margin: 0; }
  .kop { display:flex; align-items:center; gap:10px; border-bottom:4px double #4a0070; padding-bottom:8px; }
  .kop-info { flex:1; text-align:center; }
  .kop-info .naungan { font-size:11px; font-weight:bold; color:#4a0070; margin:0 0 2px; }
  .kop-info .sn { font-size:15px; font-weight:bold; color:#4a0070; text-transform:uppercase; margin:0 0 2px; }
  .kop-info .addr { font-size:10px; color:#444; margin:2px 0; }
  h2 { text-align:center; font-size:13px; text-decoration:underline; text-transform:uppercase; margin:12px 0 6px; }
  table { width:100%; border-collapse:collapse; font-size:11px; }
  th { background:#4a0070; color:#fff; border:1px solid #7c3aed; padding:5px 6px; }
  td { border:1px solid #aaa; padding:5px 6px; }
  .info td:first-child { width:150px; font-weight:bold; background:#f7f2fb; }
  .sig { margin-top:26px; display:flex; justify-content:flex-end; }
  .sig-box { text-align:center; width:200px; }
  @media print { body { print-color-adjust:exact; -webkit-print-color-adjust:exact; } }
</style></head><body>
<div class="kop">
  <div>${logoKiri}</div>
  <div class="kop-info">
    ${school.naungan ? `<div class="naungan">${school.naungan}</div>` : ''}
    <div class="sn">${school.nama_sekolah || ''}</div>
    ${school.jalan ? `<div class="addr">${school.jalan}</div>` : ''}
  </div>
  <div>${logoKanan}</div>
</div>
<h2>Detail Jadwal ${item.nama_ujian || ''}</h2>
<table class="info">
  <tr><td>Nama Ujian</td><td>${item.nama_ujian || '-'}</td></tr>
  <tr><td>Hari / Tanggal</td><td>${item.hari || '-'}, ${formatTanggal(item.tanggal)}</td></tr>
  <tr><td>Sesi</td><td>${getSesiNumber(item)}</td></tr>
  <tr><td>Ruang</td><td>${item.ruangan || '-'}</td></tr>
  <tr><td>${classWord} Peserta</td><td>${kelasNama.length ? kelasNama.join(', ') : 'Semua ' + classWord}</td></tr>
  <tr><td>Pengawas</td><td>${(item.pengawas || '-').replace(/\n/g, '<br/>')}</td></tr>
  ${item.keterangan ? `<tr><td>Keterangan</td><td>${item.keterangan}</td></tr>` : ''}
</table>
<h2 style="margin-top:16px">Jam &amp; Mata Pelajaran</h2>
<table>
  <thead><tr><th style="width:60px">JAM</th><th style="width:140px">WAKTU</th><th>MATA PELAJARAN</th></tr></thead>
  <tbody>${rows}</tbody>
</table>
<div class="sig"><div class="sig-box">
  <p>${school.kabupaten || ''}, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
  <p>Kepala Sekolah</p><br/><br/><br/>
  <div style="border-top:1px solid #000;padding-top:3px;font-weight:bold">${school.kepala_sekolah || '(_____________)'}</div>
</div></div>
</body></html>`;

    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(html);
    w.document.close();
    w.onload = () => w.print();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-purple-50 to-gray-100">
        <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-slate-50 via-purple-50 to-gray-100 p-6 text-center">
        <Info className="w-12 h-12 text-purple-400" />
        <h1 className="text-xl font-bold text-gray-800">Jadwal ujian tidak ditemukan</h1>
        <p className="text-sm text-gray-500">Data jadwal mungkin sudah dihapus atau tautan tidak valid.</p>
        <Button onClick={() => navigate('/ExamSchedule')} variant="outline">
          <ArrowLeft className="w-4 h-4 mr-2" />Kembali ke Jadwal Ujian
        </Button>
      </div>
    );
  }

  const jamRows = getJamRows(item);
  const kelasNama = (item.kelas_ids || [])
    .map((cid) => classes.find((c) => c.id === cid)?.nama_kelas)
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-gray-100 p-4 md:p-6">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => navigate('/ExamSchedule')} className="border-2">
            <ArrowLeft className="w-4 h-4 mr-2" />Kembali
          </Button>
          <div className="ml-auto flex gap-2">
            <Button variant="outline" onClick={printDetail} className="border-2">
              <Printer className="w-4 h-4 mr-2" />Cetak Detail
            </Button>
            <Button onClick={() => navigate('/ExamSchedule')} className="bg-gradient-to-r from-purple-600 to-purple-700">
              <Pencil className="w-4 h-4 mr-2" />Kelola Jadwal
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border-2 shadow p-5">
          <p className="text-xs font-semibold text-purple-600 uppercase tracking-wide">Detail Jadwal Ujian</p>
          <h1 className="text-2xl font-extrabold text-gray-800 mt-1">{item.nama_ujian || '-'}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {item.hari || '-'}, {formatTanggal(item.tanggal)} · Sesi {getSesiNumber(item)} · {item.ruangan || '-'}
          </p>

          <div className="grid sm:grid-cols-2 gap-3 mt-4">
            <div className="flex items-start gap-2 rounded-xl border bg-slate-50 p-3">
              <CalendarDays className="w-4 h-4 text-purple-600 mt-0.5" />
              <div>
                <p className="text-xs text-gray-500">Hari / Tanggal</p>
                <p className="text-sm font-semibold text-gray-800">{item.hari || '-'} · {formatTanggal(item.tanggal)}</p>
              </div>
            </div>
            <div className="flex items-start gap-2 rounded-xl border bg-slate-50 p-3">
              <MapPin className="w-4 h-4 text-purple-600 mt-0.5" />
              <div>
                <p className="text-xs text-gray-500">Ruang / Sesi</p>
                <p className="text-sm font-semibold text-gray-800">{item.ruangan || '-'} · Sesi {getSesiNumber(item)}</p>
              </div>
            </div>
            <div className="flex items-start gap-2 rounded-xl border bg-slate-50 p-3">
              <Users className="w-4 h-4 text-purple-600 mt-0.5" />
              <div>
                <p className="text-xs text-gray-500">{classWord} Peserta</p>
                <p className="text-sm font-semibold text-gray-800">{kelasNama.length ? kelasNama.join(', ') : `Semua ${classWord}`}</p>
              </div>
            </div>
            <div className="flex items-start gap-2 rounded-xl border bg-slate-50 p-3">
              <UserCheck className="w-4 h-4 text-purple-600 mt-0.5" />
              <div>
                <p className="text-xs text-gray-500">Pengawas</p>
                <p className="text-sm font-semibold text-gray-800 whitespace-pre-line">{item.pengawas || '-'}</p>
              </div>
            </div>
          </div>

          {item.keterangan && (
            <div className="mt-3 rounded-xl border bg-amber-50 border-amber-200 p-3 text-sm text-amber-800">
              <span className="font-semibold">Keterangan: </span>{item.keterangan}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border-2 shadow overflow-hidden">
          <div className="px-4 py-3 border-b bg-purple-50 flex items-center gap-2">
            <Clock className="w-4 h-4 text-purple-700" />
            <p className="text-sm font-bold text-purple-800">Jam &amp; Mata Pelajaran</p>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-purple-700 text-white">
                <th className="px-3 py-2 border border-purple-500 w-16">JAM</th>
                <th className="px-3 py-2 border border-purple-500 w-40">WAKTU</th>
                <th className="px-3 py-2 border border-purple-500 text-left">MATA PELAJARAN</th>
              </tr>
            </thead>
            <tbody>
              {jamRows.map((j, i) => (
                <tr key={i} className={i % 2 ? 'bg-purple-50/40' : 'bg-white'}>
                  <td className="px-3 py-2 border text-center font-bold">{j.label}</td>
                  <td className="px-3 py-2 border text-center">{formatRange(j.mulai, j.selesai)}</td>
                  <td className="px-3 py-2 border">
                    {(() => {
                      const lines = mapelLinesForJam(j, classes);
                      if (lines.length === 0) return '-';
                      if (lines.length === 1 && !lines[0].kelas) return lines[0].mapel;
                      return (
                        <div className="space-y-0.5">
                          {lines.map((l, li) => (
                            <div key={li}>
                              <span className="font-semibold text-purple-700">{l.kelas}</span>
                              <span className="text-gray-400"> · </span>
                              <span>{l.mapel}</span>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}