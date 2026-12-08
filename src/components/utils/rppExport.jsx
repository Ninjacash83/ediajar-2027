import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle } from 'docx';

const parseKonten = (rppData) => {
  try {
    return JSON.parse(rppData.konten_lengkap || '{}');
  } catch {
    return {};
  }
};

export const exportRPPToPDF = (rppData) => {
  const konten = parseKonten(rppData);

  const section = (title, content, bg = '#f8fafc') => {
    if (!content) return '';
    const lines = content.split('\n').map(l => `<p style="margin:2px 0">${l}</p>`).join('');
    return `
      <div style="margin-bottom:16px; break-inside:avoid;">
        <div style="background:#1e3a5f;color:white;padding:6px 12px;font-weight:bold;font-size:11pt;letter-spacing:0.5px;">${title}</div>
        <div style="background:${bg};padding:10px 12px;font-size:10pt;line-height:1.6;border:1px solid #dde1e7;border-top:none;">${lines}</div>
      </div>`;
  };

  const kegiatanSection = (label, content, bg) => {
    if (!content) return '';
    const lines = content.split('\n').map(l => `<p style="margin:2px 0">${l}</p>`).join('');
    return `
      <div style="margin-bottom:10px;">
        <div style="background:${bg};padding:5px 10px;font-weight:bold;font-size:10pt;">${label}</div>
        <div style="padding:8px 10px;font-size:10pt;line-height:1.6;border:1px solid #dde1e7;border-top:none;">${lines}</div>
      </div>`;
  };

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Modul Ajar - ${rppData.judul || rppData.topik_materi}</title>
<style>
  @page { margin: 2cm 2.5cm; size: A4; }
  * { box-sizing: border-box; }
  body { font-family: 'Times New Roman', Times, serif; font-size: 11pt; color: #111; margin: 0; }
  .header { text-align:center; border-bottom: 3px solid #1e3a5f; padding-bottom: 12px; margin-bottom: 20px; }
  .header h1 { font-size: 16pt; font-weight: bold; margin: 0 0 4px; letter-spacing: 2px; }
  .header h2 { font-size: 13pt; font-weight: bold; margin: 0 0 4px; }
  .header p { font-size: 10pt; margin: 2px 0; color: #444; }
  table.identitas { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 10.5pt; }
  table.identitas td { padding: 5px 10px; border: 1px solid #ccc; }
  table.identitas td:first-child { font-weight: bold; width: 35%; background: #f0f4f8; }
  .badge { display:inline-block; background:#1e3a5f; color:white; padding:2px 10px; border-radius:20px; font-size:9pt; margin-top:4px; }
  p { margin: 3px 0; }
  @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style>
</head>
<body>

<div class="header">
  <h1>MODUL AJAR</h1>
  <h2>KURIKULUM MERDEKA</h2>
  <p>${rppData.judul || rppData.topik_materi || ''}</p>
  <p>${rppData.mata_pelajaran_nama || ''} &bull; ${rppData.kelas_nama || ''} &bull; Semester ${rppData.semester || ''}</p>
  ${rppData.deep_learning_mode ? '<span class="badge">🧠 Deep Learning</span>' : ''}
</div>

<table class="identitas">
  <tr><td>Jenjang Pendidikan</td><td>${rppData.jenjang_pendidikan || '-'}</td><td style="font-weight:bold;background:#f0f4f8;">Fase</td><td>${rppData.fase || '-'}</td></tr>
  <tr><td>Mata Pelajaran</td><td>${rppData.mata_pelajaran_nama || '-'}</td><td style="font-weight:bold;background:#f0f4f8;">Kelas</td><td>${rppData.kelas_nama || '-'}</td></tr>
  <tr><td>Semester</td><td>${rppData.semester || '-'}</td><td style="font-weight:bold;background:#f0f4f8;">Alokasi Waktu</td><td>${rppData.alokasi_waktu || '-'}</td></tr>
  <tr><td>Topik / Materi</td><td colspan="3">${rppData.topik_materi || '-'}</td></tr>
  <tr><td>Model Pembelajaran</td><td colspan="3">${rppData.model_pembelajaran || '-'}</td></tr>
</table>

${section('A. KOMPETENSI AWAL', konten.kompetensi_awal)}
${section('B. PROFIL PELAJAR PANCASILA', rppData.profil_pelajar_pancasila)}
${section('C. SARANA & PRASARANA', konten.sarana_prasarana)}
${section('D. CAPAIAN PEMBELAJARAN (CP)', rppData.capaian_pembelajaran)}
${section('E. ELEMEN PEMBELAJARAN', rppData.elemen_pembelajaran)}
${section('F. TUJUAN PEMBELAJARAN (TP)', rppData.tujuan_pembelajaran)}
${section('G. PEMAHAMAN BERMAKNA', konten.pemahaman_bermakna)}
${section('H. PERTANYAAN PEMANTIK', konten.pertanyaan_pemantik)}

<div style="margin-bottom:16px;">
  <div style="background:#1e3a5f;color:white;padding:6px 12px;font-weight:bold;font-size:11pt;letter-spacing:0.5px;">I. KEGIATAN PEMBELAJARAN</div>
  <div style="padding:10px 12px;border:1px solid #dde1e7;border-top:none;">
    ${kegiatanSection('A. PENDAHULUAN', konten.kegiatan_pendahuluan, '#dbeafe')}
    ${kegiatanSection('B. KEGIATAN INTI', konten.kegiatan_inti, '#dcfce7')}
    ${kegiatanSection('C. PENUTUP & REFLEKSI', konten.kegiatan_penutup, '#fef9c3')}
  </div>
</div>

${section('J. ASESMEN', rppData.asesmen)}
${section('K. DIFERENSIASI PEMBELAJARAN', rppData.diferensiasi)}
${section('L. PENGAYAAN & REMEDIAL', konten.pengayaan_remedial)}
${section('M. REFLEKSI GURU & PESERTA DIDIK', konten.refleksi)}
${section('N. LAMPIRAN', konten.lampiran)}

<div style="margin-top:40px;display:flex;justify-content:flex-end;">
  <div style="text-align:center;min-width:200px;">
    <p style="margin:0;">Mengetahui,</p>
    <p style="margin:0;">Guru Mata Pelajaran</p>
    <br/><br/><br/>
    <p style="margin:0;border-top:1px solid #000;padding-top:4px;">_________________________</p>
    <p style="margin:0;font-size:9pt;">NIP. ___________________</p>
  </div>
</div>

</body>
</html>`;

  const win = window.open('', '_blank');
  win.document.write(html);
  win.document.close();
  setTimeout(() => {
    win.focus();
    win.print();
  }, 500);
};

export const exportRPPToWord = async (rppData) => {
  const konten = parseKonten(rppData);

  const heading = (text) => new Paragraph({
    text,
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 200, after: 100 },
  });

  const subHeading = (text) => new Paragraph({
    children: [new TextRun({ text, bold: true, size: 22 })],
    spacing: { before: 120, after: 60 },
  });

  const body = (text) => {
    if (!text) return [new Paragraph({ text: '-' })];
    return text.split('\n').map(line => new Paragraph({
      text: line,
      spacing: { after: 40 },
    }));
  };

  const identitasLines = [
    ['Jenjang Pendidikan', rppData.jenjang_pendidikan || '-'],
    ['Fase', rppData.fase || '-'],
    ['Mata Pelajaran', rppData.mata_pelajaran_nama || '-'],
    ['Kelas', rppData.kelas_nama || '-'],
    ['Semester', rppData.semester || '-'],
    ['Alokasi Waktu', rppData.alokasi_waktu || '-'],
    ['Topik / Materi', rppData.topik_materi || '-'],
    ['Model Pembelajaran', rppData.model_pembelajaran || '-'],
  ];

  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({ text: 'MODUL AJAR KURIKULUM MERDEKA', heading: HeadingLevel.HEADING_1, alignment: AlignmentType.CENTER }),
        new Paragraph({ text: rppData.judul || rppData.topik_materi || '', heading: HeadingLevel.HEADING_2, alignment: AlignmentType.CENTER }),
        new Paragraph({ text: '' }),

        heading('IDENTITAS MODUL AJAR'),
        ...identitasLines.map(([label, value]) => new Paragraph({
          children: [
            new TextRun({ text: `${label.padEnd(22, ' ')}: `, bold: true }),
            new TextRun(value),
          ],
          spacing: { after: 60 },
        })),
        new Paragraph({ text: '' }),

        heading('A. KOMPETENSI AWAL'), ...body(konten.kompetensi_awal),
        heading('B. PROFIL PELAJAR PANCASILA'), ...body(rppData.profil_pelajar_pancasila),
        heading('C. SARANA & PRASARANA'), ...body(konten.sarana_prasarana),
        heading('D. CAPAIAN PEMBELAJARAN (CP)'), ...body(rppData.capaian_pembelajaran),
        heading('E. ELEMEN PEMBELAJARAN'), ...body(rppData.elemen_pembelajaran),
        heading('F. TUJUAN PEMBELAJARAN (TP)'), ...body(rppData.tujuan_pembelajaran),
        heading('G. PEMAHAMAN BERMAKNA'), ...body(konten.pemahaman_bermakna),
        heading('H. PERTANYAAN PEMANTIK'), ...body(konten.pertanyaan_pemantik),

        heading('I. KEGIATAN PEMBELAJARAN'),
        subHeading('A. Pendahuluan'), ...body(konten.kegiatan_pendahuluan),
        subHeading('B. Kegiatan Inti'), ...body(konten.kegiatan_inti),
        subHeading('C. Penutup & Refleksi'), ...body(konten.kegiatan_penutup),

        heading('J. ASESMEN'), ...body(rppData.asesmen),
        heading('K. DIFERENSIASI PEMBELAJARAN'), ...body(rppData.diferensiasi),
        heading('L. PENGAYAAN & REMEDIAL'), ...body(konten.pengayaan_remedial),
        heading('M. REFLEKSI GURU & PESERTA DIDIK'), ...body(konten.refleksi),
        heading('N. LAMPIRAN'), ...body(konten.lampiran),
      ],
    }],
  });

  const blob = await Packer.toBlob(doc);
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ModulAjar_${rppData.judul || rppData.topik_materi}.docx`;
  link.click();
  window.URL.revokeObjectURL(url);
};