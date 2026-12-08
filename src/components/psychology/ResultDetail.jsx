import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Printer, Brain } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { ASPECTS, getAspectInfo, getScoreLevel } from '@/lib/psychologyData';
import moment from 'moment';

export default function ResultDetail({ resultId, onBack }) {
  const { data: result, isLoading } = useQuery({
    queryKey: ['psychologyResult', resultId],
    queryFn: () => base44.entities.PsychologyResult.get(resultId),
    enabled: !!resultId,
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });

  if (isLoading) {
    return <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" /></div>;
  }

  if (!result) {
    return <Card><CardContent className="py-12 text-center text-gray-500">Hasil tes tidak ditemukan</CardContent></Card>;
  }

  const scores = typeof result.skor_aspek === 'object' ? result.skor_aspek : JSON.parse(result.skor_aspek || '{}');
  const analysis = typeof result.analisis === 'object' ? result.analisis : JSON.parse(result.analisis || '{}');
  const perAspect = analysis.perAspect || [];

  const radarData = ASPECTS.map(a => ({ aspek: a.short, nama: a.name, skor: scores[a.name] || 0, fullMark: 100 }));
  const dominantAspect = getAspectInfo(result.kecerdasan_dominan);

  const handlePrintPDF = () => {
    const html = generatePDFHTML(result, scores, analysis, schoolProfile);
    const win = window.open('', '_blank');
    win.document.write(html);
    win.document.close();
    setTimeout(() => win.print(), 500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" className="gap-2" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Button>
        <Button onClick={handlePrintPDF} className="gap-2">
          <Printer className="w-4 h-4" /> Cetak / PDF
        </Button>
      </div>

      {/* Student Info */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
              {result.siswa_nama?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg text-gray-800">{result.siswa_nama}</h3>
              <p className="text-sm text-gray-500">{result.kelas_nama || 'Kelas tidak diketahui'}</p>
              <p className="text-xs text-gray-400">Tanggal tes: {result.tanggal_tes ? moment(result.tanggal_tes).format('DD MMMM YYYY') : '-'}</p>
            </div>
            {dominantAspect && (
              <div className="text-center p-4 rounded-xl" style={{ backgroundColor: dominantAspect.color + '15' }}>
                <span className="text-3xl block">{dominantAspect.icon}</span>
                <p className="text-xs text-gray-500 mt-1">Kecerdasan Dominan</p>
                <p className="font-bold" style={{ color: dominantAspect.color }}>{dominantAspect.name}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      {analysis.summary && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-start gap-2">
              <Brain className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-gray-700">{analysis.summary}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Radar Chart */}
      <Card>
        <CardHeader><CardTitle className="text-base">Profil Kecerdasan (Radar Chart)</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="aspek" tick={{ fontSize: 12 }} />
              <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Radar name="Skor" dataKey="skor" stroke="#6366f1" fill="#6366f1" fillOpacity={0.4} />
              <Tooltip formatter={(v) => `${v}%`} />
            </RadarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Per-Aspect Analysis */}
      <Card>
        <CardHeader><CardTitle className="text-base">Analisis per Aspek Kecerdasan</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {[...perAspect].sort((a, b) => b.skor - a.skor).map((item, i) => {
            const level = getScoreLevel(item.skor);
            return (
              <div key={i} className="border rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl">{item.icon}</span>
                  <span className="font-semibold text-gray-800">{item.aspek}</span>
                  <Badge className={`ml-auto ${level.class}`}>{level.label}</Badge>
                  <span className="font-bold text-lg" style={{ color: item.color }}>{item.skor}%</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full mb-2 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${item.skor}%`, backgroundColor: item.color }} />
                </div>
                <div className="space-y-1 text-sm">
                  <p className="text-gray-600"><span className="font-medium">Deskripsi:</span> {item.deskripsi}</p>
                  <p className="text-gray-600"><span className="font-medium">Kekuatan:</span> {item.kekuatan}</p>
                  <p className="text-gray-600"><span className="font-medium">Rekomendasi:</span> {item.rekomendasi}</p>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}

function generatePDFHTML(result, scores, analysis, schoolProfile) {
  const perAspect = analysis.perAspect || [];
  const sorted = [...perAspect].sort((a, b) => b.skor - a.skor);
  const logoKiri = schoolProfile?.logo_utama === 'kanan' ? schoolProfile?.logo_kanan_url : schoolProfile?.logo_url;
  const logoKanan = schoolProfile?.logo_utama === 'kanan' ? schoolProfile?.logo_url : schoolProfile?.logo_kanan_url;
  const domAspect = getAspectInfo(result.kecerdasan_dominan);

  const bars = sorted.map(a => `
    <div style="margin-bottom:12px;">
      <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
        <span style="font-weight:600;font-size:13px;">${a.icon} ${a.aspek}</span>
        <span style="font-weight:700;color:${a.color};font-size:13px;">${a.skor}% — ${a.level}</span>
      </div>
      <div style="height:10px;background:#e5e7eb;border-radius:5px;overflow:hidden;">
        <div style="height:100%;width:${a.skor}%;background:${a.color};border-radius:5px;"></div>
      </div>
    </div>
  `).join('');

  const rows = sorted.map(a => `
    <tr>
      <td style="padding:8px;border:1px solid #ddd;">${a.icon} ${a.aspek}</td>
      <td style="padding:8px;border:1px solid #ddd;text-align:center;font-weight:700;">${a.skor}%</td>
      <td style="padding:8px;border:1px solid #ddd;">${a.level}</td>
      <td style="padding:8px;border:1px solid #ddd;font-size:12px;">${a.deskripsi}</td>
      <td style="padding:8px;border:1px solid #ddd;font-size:12px;">${a.rekomendasi}</td>
    </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html><head><title>Laporan Tes Psikologi - ${result.siswa_nama}</title>
    <style>
      body { font-family: 'Segoe UI', Arial, sans-serif; color: #1f2937; margin: 0; padding: 20px; }
      .header { border-bottom: 4px double #047857; padding-bottom: 8px; margin-bottom: 20px; display: flex; align-items: center; gap: 12px; }
      .header img { width: 75px; height: 75px; object-fit: contain; }
      .header-text { flex: 1; text-align: center; }
      .header .pemerintah { font-size: 10pt; font-weight: bold; color: #047857; margin: 0; line-height: 1.2; }
      .header .naungan { font-size: 11pt; font-weight: bold; color: #047857; margin: 0; line-height: 1.2; }
      .header .nama-sekolah { font-size: 16pt; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; color: #047857; margin: 0; line-height: 1.2; }
      .header .alamat { font-size: 10pt; color: #333; margin: 0; line-height: 1.3; }
      .header .kontak { font-size: 10pt; color: #333; margin: 0; line-height: 1.3; }
      .header .wilayah { font-size: 10pt; color: #333; margin: 0; line-height: 1.3; }
      .title { text-align: center; font-size: 15px; font-weight: 700; margin: 20px 0; padding: 10px; background: #f3f4f6; border-radius: 8px; }
      .info-box { display: flex; gap: 12px; margin-bottom: 20px; }
      .info-card { flex: 1; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 10px; }
      .info-card h3 { font-size: 10px; color: #6b7280; margin: 0 0 4px; text-transform: uppercase; }
      .info-card p { font-size: 13px; font-weight: 600; margin: 0; }
      .summary { background: #eef2ff; border-left: 4px solid #6366f1; padding: 12px; border-radius: 4px; margin-bottom: 20px; font-size: 12px; }
      .dominant { text-align: center; padding: 16px; background: linear-gradient(135deg, #eef2ff, #faf5ff); border-radius: 12px; margin-bottom: 20px; }
      .dominant h3 { font-size: 11px; color: #6b7280; margin: 0; }
      .dominant p { font-size: 22px; font-weight: 800; margin: 8px 0; color: #6366f1; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 11px; }
      th { background: #f3f4f6; padding: 8px; border: 1px solid #ddd; text-align: left; font-size: 11px; }
      .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #9ca3af; }
      @media print { body { padding: 0; } .no-print { display: none; } }
    </style></head>
    <body>
      <div class="header">
        ${logoKiri ? `<img src="${logoKiri}" />` : '<div style="width:75px;flex-shrink:0;"></div>'}
        <div class="header-text">
          ${schoolProfile?.pemerintah ? `<p class="pemerintah">${schoolProfile.pemerintah}</p>` : ''}
          ${schoolProfile?.naungan ? `<p class="naungan">${schoolProfile.naungan}</p>` : ''}
          <p class="nama-sekolah">${schoolProfile?.nama_sekolah || 'SEKOLAH'}</p>
          ${[schoolProfile?.jalan, schoolProfile?.kode_pos ? `Kode Pos: ${schoolProfile.kode_pos}` : ''].filter(Boolean).join(', ') ? `<p class="alamat">${[schoolProfile?.jalan, schoolProfile?.kode_pos ? `Kode Pos: ${schoolProfile.kode_pos}` : ''].filter(Boolean).join(', ')}</p>` : ''}
          ${[schoolProfile?.kontak ? `Telp. ${schoolProfile.kontak}` : '', schoolProfile?.email || ''].filter(Boolean).join('  |  ') ? `<p class="kontak">${[schoolProfile?.kontak ? `Telp. ${schoolProfile.kontak}` : '', schoolProfile?.email || ''].filter(Boolean).join('  |  ')}</p>` : ''}
          ${[schoolProfile?.kelurahan, schoolProfile?.kecamatan, schoolProfile?.kabupaten, schoolProfile?.provinsi].filter(Boolean).join(', ') ? `<p class="wilayah">${[schoolProfile?.kelurahan, schoolProfile?.kecamatan, schoolProfile?.kabupaten, schoolProfile?.provinsi].filter(Boolean).join(', ')}</p>` : ''}
        </div>
        ${logoKanan ? `<img src="${logoKanan}" />` : '<div style="width:75px;flex-shrink:0;"></div>'}
      </div>

      <div class="title">LAPORAN HASIL TES KECERDASAN MAJEMUK (MULTIPLE INTELLIGENCES)</div>

      <div class="info-box">
        <div class="info-card"><h3>Nama Siswa</h3><p>${result.siswa_nama}</p></div>
        <div class="info-card"><h3>Kelas</h3><p>${result.kelas_nama || '-'}</p></div>
        <div class="info-card"><h3>Tanggal Tes</h3><p>${result.tanggal_tes ? moment(result.tanggal_tes).format('DD MMMM YYYY') : '-'}</p></div>
      </div>

      ${analysis.summary ? `<div class="summary"><strong>Ringkasan:</strong> ${analysis.summary}</div>` : ''}

      <div class="dominant">
        <h3>KECERDASAN DOMINAN</h3>
        <p>${domAspect?.icon || '⭐'} ${result.kecerdasan_dominan || '-'}</p>
      </div>

      <h3 style="font-size:13px;margin-bottom:10px;">Grafik Skor per Aspek</h3>
      ${bars}

      <h3 style="font-size:13px;margin-bottom:10px;margin-top:20px;">Analisis Detail per Aspek</h3>
      <table>
        <thead><tr>
          <th style="width:14%;">Aspek</th>
          <th style="width:8%;">Skor</th>
          <th style="width:12%;">Level</th>
          <th style="width:33%;">Deskripsi</th>
          <th style="width:33%;">Rekomendasi</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>

      <div class="footer">
        <p>Dokumen ini dihasilkan oleh sistem ${schoolProfile?.nama_sekolah || 'sekolah'} pada ${moment().format('DD MMMM YYYY HH:mm')}</p>
      </div>
    </body></html>
  `;
}