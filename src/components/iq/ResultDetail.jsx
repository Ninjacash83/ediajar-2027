import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Brain, Printer } from 'lucide-react';
import { IQ_CATEGORIES, IQ_CATEGORY_INFO, IQ_CATEGORY_COLORS } from '@/lib/iqData';
import moment from 'moment';

export default function ResultDetail({ resultId, onBack }) {
  const { data: result, isLoading } = useQuery({
    queryKey: ['iqResult', resultId],
    queryFn: async () => {
      const all = await base44.entities.IQResult.list();
      return all.find(r => r.id === resultId);
    },
    enabled: !!resultId,
  });

  const { data: test } = useQuery({
    queryKey: ['iqTestForResult', result?.test_id],
    queryFn: async () => {
      const all = await base44.entities.IQTest.list();
      return all.find(t => t.id === result?.test_id);
    },
    enabled: !!result?.test_id,
  });

  const { data: questions = [] } = useQuery({
    queryKey: ['iqQuestionsForResult', result?.test_id],
    queryFn: () => base44.entities.IQQuestion.filter({ test_id: result.test_id }),
    enabled: !!result?.test_id,
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });

  if (isLoading || !result) {
    return <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-cyan-200 border-t-cyan-600 rounded-full animate-spin" /></div>;
  }

  const answers = JSON.parse(result.jawaban || '[]');
  const perCategory = result.skor_per_kategori || {};

  const handlePrintPDF = () => {
    const html = generatePDFHTML(result, test, questions, answers, perCategory, schoolProfile);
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

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Brain className="w-5 h-5 text-cyan-600" /> Hasil Tes IQ</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-cyan-50 rounded-lg">
              <p className="text-3xl font-bold text-cyan-700">{result.estimasi_iq}</p>
              <p className="text-xs text-gray-500 mt-1">Estimasi IQ</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-3xl font-bold text-blue-700">{result.skor_total}/{result.skor_maksimal}</p>
              <p className="text-xs text-gray-500 mt-1">Jawaban Benar</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-3xl font-bold text-green-700">{result.persentase}%</p>
              <p className="text-xs text-gray-500 mt-1">Persentase</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <Badge className={IQ_CATEGORY_COLORS[result.kategori_iq] || 'bg-gray-100'}>{result.kategori_iq}</Badge>
              <p className="text-xs text-gray-500 mt-2">Kategori</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            <div><span className="text-gray-500">Nama Siswa:</span> <span className="font-medium">{result.siswa_nama}</span></div>
            <div><span className="text-gray-500">Kelas:</span> <span className="font-medium">{result.kelas_nama || '-'}</span></div>
            <div><span className="text-gray-500">Tanggal Tes:</span> <span className="font-medium">{result.tanggal_tes}</span></div>
            <div><span className="text-gray-500">Tes:</span> <span className="font-medium">{test?.judul_tes || '-'}</span></div>
          </div>
        </CardContent>
      </Card>

      {/* Score per category */}
      <Card>
        <CardHeader><CardTitle>Skor per Kategori</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {IQ_CATEGORIES.map(cat => {
              const score = perCategory[cat] || { correct: 0, total: 0 };
              const info = IQ_CATEGORY_INFO[cat];
              const pct = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;
              return (
                <div key={cat} className="flex items-center gap-3">
                  <span className="text-lg w-8">{info.icon}</span>
                  <span className={`text-sm font-medium w-40 ${info.color}`}>{info.label}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
                    <div className={`h-full ${info.color.replace('text-', 'bg-')} rounded-full flex items-center justify-end pr-2`} style={{ width: `${pct}%` }}>
                      <span className="text-xs text-white font-semibold">{score.correct}/{score.total}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Answer review */}
      <Card>
        <CardHeader><CardTitle>Review Jawaban</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {questions.map((q, i) => {
              const studentAnswer = answers[i] || '-';
              const isCorrect = studentAnswer === q.jawaban_benar;
              return (
                <div key={q.id} className={`p-3 rounded-lg border ${isCorrect ? 'border-green-200 bg-green-50/50' : 'border-red-200 bg-red-50/50'}`}>
                  <div className="flex items-start gap-2">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {isCorrect ? '✓' : '✗'}
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">{i + 1}. {q.teks_soal}</p>
                      <div className="text-xs mt-1 flex gap-4">
                        <span className={isCorrect ? 'text-green-600' : 'text-red-600'}>Jawaban siswa: {studentAnswer}</span>
                        {!isCorrect && <span className="text-green-600">Benar: {q.jawaban_benar}</span>}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function generatePDFHTML(result, test, questions, answers, perCategory, schoolProfile) {
  const logoKiri = schoolProfile?.logo_utama === 'kanan' ? schoolProfile?.logo_kanan_url : schoolProfile?.logo_url;
  const logoKanan = schoolProfile?.logo_utama === 'kanan' ? schoolProfile?.logo_url : schoolProfile?.logo_kanan_url;

  const categoryRows = IQ_CATEGORIES.map(cat => {
    const score = perCategory[cat] || { correct: 0, total: 0 };
    const info = IQ_CATEGORY_INFO[cat];
    const pct = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;
    return `
      <tr>
        <td style="padding:8px;border:1px solid #ddd;">${info.icon} ${info.label}</td>
        <td style="padding:8px;border:1px solid #ddd;text-align:center;font-weight:700;">${score.correct}/${score.total}</td>
        <td style="padding:8px;border:1px solid #ddd;text-align:center;font-weight:700;">${pct}%</td>
      </tr>
    `;
  }).join('');

  // Analisis & interpretasi
  let summary = '';
  if (result.estimasi_iq >= 130) summary = 'Siswa memiliki kemampuan kognitif yang sangat superior, jauh di atas rata-rata populasi. Disarankan mengikuti program pengayaan dan akselerasi.';
  else if (result.estimasi_iq >= 120) summary = 'Siswa memiliki kemampuan kognitif superior, berada di atas sebagian besar populasi. Disarankan untuk kegiatan yang menantang secara intelektual.';
  else if (result.estimasi_iq >= 110) summary = 'Siswa memiliki kemampuan kognitif di atas rata-rata. Mampu memahami konsep kompleks dengan baik.';
  else if (result.estimasi_iq >= 90) summary = 'Siswa memiliki kemampuan kognitif dalam rentang rata-rata populasi. Mampu mengikuti pembelajaran standar dengan baik.';
  else if (result.estimasi_iq >= 80) summary = 'Siswa memiliki kemampuan kognitif sedikit di bawah rata-rata. Disarankan pendampingan tambahan dalam pembelajaran.';
  else summary = 'Siswa memerlukan dukungan tambahan dan pendekatan pembelajaran yang lebih terstruktur.';

  let strongest = null, weakest = null;
  IQ_CATEGORIES.forEach(c => {
    const s = perCategory[c] || { correct: 0, total: 0 };
    const p = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
    if (!strongest || p > strongest.pct) strongest = { cat: c, pct: p };
    if (!weakest || p < weakest.pct) weakest = { cat: c, pct: p };
  });
  const sInfo = strongest ? IQ_CATEGORY_INFO[strongest.cat] : null;
  const wInfo = weakest ? IQ_CATEGORY_INFO[weakest.cat] : null;

  return `
    <!DOCTYPE html>
    <html><head><title>Laporan Tes IQ - ${result.siswa_nama}</title>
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
      .score-box { display: flex; gap: 12px; margin-bottom: 20px; }
      .score-card { flex: 1; text-align: center; border-radius: 10px; padding: 16px; }
      .score-card h3 { font-size: 10px; color: #6b7280; margin: 0 0 6px; text-transform: uppercase; }
      .score-card p { font-size: 28px; font-weight: 800; margin: 0; }
      .iq-card { background: #ecfeff; }
      .iq-card p { color: #0e7490; }
      .correct-card { background: #eff6ff; }
      .correct-card p { color: #1d4ed8; }
      .pct-card { background: #f0fdf4; }
      .pct-card p { color: #15803d; }
      .cat-card { background: #faf5ff; }
      .cat-card p { font-size: 14px; color: #7c3aed; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px; }
      th { background: #f3f4f6; padding: 8px; border: 1px solid #ddd; text-align: left; }
      td { padding: 8px; border: 1px solid #ddd; }
      .section-title { font-size: 14px; font-weight: 700; margin: 24px 0 10px; }
      .analysis { background: #f0fdfa; border-left: 4px solid #0e7490; padding: 12px; border-radius: 4px; margin-bottom: 20px; font-size: 12px; line-height: 1.6; }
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

      <div class="title">LAPORAN HASIL TES IQ</div>

      <div class="info-box">
        <div class="info-card"><h3>Nama Siswa</h3><p>${result.siswa_nama}</p></div>
        <div class="info-card"><h3>Kelas</h3><p>${result.kelas_nama || '-'}</p></div>
        <div class="info-card"><h3>Tanggal Tes</h3><p>${result.tanggal_tes ? moment(result.tanggal_tes).format('DD MMMM YYYY') : '-'}</p></div>
        <div class="info-card"><h3>Jenis Tes</h3><p>${test?.judul_tes || '-'}</p></div>
      </div>

      <div class="score-box">
        <div class="score-card iq-card"><h3>Estimasi IQ</h3><p>${result.estimasi_iq}</p></div>
        <div class="score-card correct-card"><h3>Jawaban Benar</h3><p>${result.skor_total}/${result.skor_maksimal}</p></div>
        <div class="score-card pct-card"><h3>Persentase</h3><p>${result.persentase}%</p></div>
        <div class="score-card cat-card"><h3>Kategori</h3><p>${result.kategori_iq || '-'}</p></div>
      </div>

      <div class="section-title">Skor per Kategori</div>
      <table>
        <thead><tr>
          <th style="width:50%;">Kategori</th>
          <th style="width:25%;text-align:center;">Benar / Total</th>
          <th style="width:25%;text-align:center;">Persentase</th>
        </tr></thead>
        <tbody>${categoryRows}</tbody>
      </table>

      <div class="section-title">Analisis & Interpretasi</div>
      <div class="analysis">
        <p style="margin:0 0 8px;">${summary}</p>
        ${strongest ? `<p style="margin:4px 0;"><strong>Kekuatan:</strong> Kemampuan terbaik pada aspek ${sInfo.label} (${strongest.pct}%).</p>` : ''}
        ${weakest ? `<p style="margin:4px 0;"><strong>Area Pengembangan:</strong> Aspek yang perlu ditingkatkan adalah ${wInfo.label} (${weakest.pct}%).</p>` : ''}
      </div>

      <div class="footer">
        <p>Dokumen ini dihasilkan oleh sistem ${schoolProfile?.nama_sekolah || 'sekolah'} pada ${moment().format('DD MMMM YYYY HH:mm')}</p>
      </div>
    </body></html>
  `;
}