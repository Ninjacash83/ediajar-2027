import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType } from 'docx';

export const exportQuestionToPDF = async (questionData) => {
  const doc = new jsPDF();
  let y = 20;
  const lineHeight = 7;
  const pageHeight = doc.internal.pageSize.height;
  const margin = 20;

  const addText = (text, isBold = false, size = 11) => {
    if (y > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
    
    doc.setFontSize(size);
    if (isBold) {
      doc.setFont('helvetica', 'bold');
    } else {
      doc.setFont('helvetica', 'normal');
    }
    
    const lines = doc.splitTextToSize(text, 170);
    lines.forEach(line => {
      if (y > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += lineHeight;
    });
  };

  let konten = {};
  try {
    konten = JSON.parse(questionData.konten_lengkap || '{}');
  } catch {
    konten = {};
  }

  // Header
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('BANK SOAL', 105, y, { align: 'center' });
  y += 10;
  doc.setFontSize(14);
  doc.text(questionData.topik_materi || '', 105, y, { align: 'center' });
  y += 15;

  // Identitas
  addText('IDENTITAS BANK SOAL', true, 12);
  y += 2;
  addText(`Jenjang: ${questionData.jenjang_pendidikan || '-'}`, false, 11);
  addText(`Fase: ${questionData.fase || '-'}`, false, 11);
  addText(`Mata Pelajaran: ${questionData.mata_pelajaran_nama || '-'}`, false, 11);
  addText(`Kelas: ${questionData.kelas_nama || '-'}`, false, 11);
  addText(`Semester: ${questionData.semester || '-'}`, false, 11);
  addText(`Bentuk Soal: ${questionData.bentuk_soal || '-'}`, false, 11);
  addText(`Level Kognitif: ${questionData.level_kognitif || '-'}`, false, 11);
  addText(`Tingkat Kesulitan: ${questionData.tingkat_kesulitan || '-'}`, false, 11);
  y += 5;

  // Helper: convert array or string to plain text
  const toText = (val) => {
    if (!val) return '';
    if (typeof val === 'string') return val;
    if (Array.isArray(val)) {
      return val.map((item, i) => {
        if (typeof item === 'string') return item;
        if (item.pertanyaan) {
          let s = `${item.nomor || i+1}. ${item.pertanyaan}`;
          if (item.pilihan_a) s += `\n   A. ${item.pilihan_a}`;
          if (item.pilihan_b) s += `\n   B. ${item.pilihan_b}`;
          if (item.pilihan_c) s += `\n   C. ${item.pilihan_c}`;
          if (item.pilihan_d) s += `\n   D. ${item.pilihan_d}`;
          if (item.pilihan_e) s += `\n   E. ${item.pilihan_e}`;
          return s;
        }
        if (item.kompetensi_dasar) return `${item.no || i+1}. ${item.kompetensi_dasar} | ${item.indikator || ''} | ${item.level_kognitif || ''} | ${item.bentuk_soal || ''}`;
        if (item.jawaban) return `${item.nomor || i+1}. ${item.jawaban}${item.alasan ? ' - ' + item.alasan : ''}`;
        if (item.uraian) return `${item.nomor || i+1}. ${item.uraian}`;
        return JSON.stringify(item);
      }).join('\n');
    }
    return String(val);
  };

  // Kisi-kisi
  if (konten.kisi_kisi) {
    y += 3;
    addText('KISI-KISI SOAL', true, 12);
    y += 2;
    addText(toText(konten.kisi_kisi), false, 11);
    y += 5;
  }

  // Soal
  if (konten.soal_lengkap) {
    y += 3;
    addText('SOAL LENGKAP', true, 12);
    y += 2;
    if (questionData.gambar_urls && questionData.gambar_urls.length > 0) {
      addText('[Gambar pendukung tersedia - lihat file online]', false, 10);
      y += 3;
    }
    addText(toText(konten.soal_lengkap), false, 11);
    y += 5;
  }

  // Kunci Jawaban
  if (konten.kunci_jawaban) {
    y += 3;
    addText('KUNCI JAWABAN', true, 12);
    y += 2;
    addText(toText(konten.kunci_jawaban), false, 11);
    y += 5;
  }

  // Pembahasan
  if (konten.pembahasan) {
    y += 3;
    addText('PEMBAHASAN', true, 12);
    y += 2;
    addText(toText(konten.pembahasan), false, 11);
  }

  doc.save(`BankSoal_${questionData.topik_materi}.pdf`);
};

export const exportQuestionToWord = async (questionData) => {
  let konten = {};
  try {
    konten = JSON.parse(questionData.konten_lengkap || '{}');
  } catch {
    konten = {};
  }

  const children = [
    new Paragraph({
      text: 'BANK SOAL',
      heading: HeadingLevel.HEADING_1,
      alignment: 'center',
    }),
    new Paragraph({
      text: questionData.topik_materi || '',
      heading: HeadingLevel.HEADING_2,
      alignment: 'center',
    }),
    new Paragraph({ text: '' }),
    new Paragraph({ text: 'IDENTITAS BANK SOAL', heading: HeadingLevel.HEADING_2 }),
    new Paragraph({ children: [new TextRun({ text: 'Jenjang: ', bold: true }), new TextRun(questionData.jenjang_pendidikan || '-')] }),
    new Paragraph({ children: [new TextRun({ text: 'Fase: ', bold: true }), new TextRun(questionData.fase || '-')] }),
    new Paragraph({ children: [new TextRun({ text: 'Mata Pelajaran: ', bold: true }), new TextRun(questionData.mata_pelajaran_nama || '-')] }),
    new Paragraph({ children: [new TextRun({ text: 'Kelas: ', bold: true }), new TextRun(questionData.kelas_nama || '-')] }),
    new Paragraph({ children: [new TextRun({ text: 'Semester: ', bold: true }), new TextRun(questionData.semester || '-')] }),
    new Paragraph({ children: [new TextRun({ text: 'Bentuk Soal: ', bold: true }), new TextRun(questionData.bentuk_soal || '-')] }),
    new Paragraph({ children: [new TextRun({ text: 'Level Kognitif: ', bold: true }), new TextRun(questionData.level_kognitif || '-')] }),
    new Paragraph({ children: [new TextRun({ text: 'Tingkat Kesulitan: ', bold: true }), new TextRun(questionData.tingkat_kesulitan || '-')] }),
    new Paragraph({ text: '' }),
  ];

  // Kisi-kisi
  if (konten.kisi_kisi && Array.isArray(konten.kisi_kisi) && konten.kisi_kisi.length > 0) {
    children.push(new Paragraph({ text: 'KISI-KISI SOAL', heading: HeadingLevel.HEADING_2 }));
    children.push(new Paragraph({ children: [new TextRun({ text: 'No  |  Kompetensi Dasar  |  Indikator  |  Level Kognitif  |  Bentuk Soal', bold: true })] }));
    children.push(new Paragraph({ children: [new TextRun({ text: '─'.repeat(90) })] }));
    konten.kisi_kisi.forEach((item, idx) => {
      children.push(new Paragraph({
        children: [
          new TextRun({ text: `${item.no || idx + 1}.  `, bold: true }),
          new TextRun(`${item.kompetensi_dasar || '-'}`),
        ]
      }));
      children.push(new Paragraph({ children: [new TextRun(`    Indikator     : ${item.indikator || '-'}`)] }));
      children.push(new Paragraph({ children: [new TextRun(`    Level Kognitif: ${item.level_kognitif || '-'}`)] }));
      children.push(new Paragraph({ children: [new TextRun(`    Bentuk Soal   : ${item.bentuk_soal || '-'}`)] }));
      children.push(new Paragraph({ text: '' }));
    });
  }

  // Soal Lengkap
  if (konten.soal_lengkap && Array.isArray(konten.soal_lengkap) && konten.soal_lengkap.length > 0) {
    children.push(new Paragraph({ text: 'SOAL LENGKAP', heading: HeadingLevel.HEADING_2 }));
    konten.soal_lengkap.forEach(soal => {
      children.push(
        new Paragraph({ children: [new TextRun({ text: `Soal ${soal.nomor}`, bold: true })] }),
        new Paragraph({ text: soal.pertanyaan || '' }),
      );
      if (soal.pilihan_a) children.push(new Paragraph({ text: `   A. ${soal.pilihan_a}` }));
      if (soal.pilihan_b) children.push(new Paragraph({ text: `   B. ${soal.pilihan_b}` }));
      if (soal.pilihan_c) children.push(new Paragraph({ text: `   C. ${soal.pilihan_c}` }));
      if (soal.pilihan_d) children.push(new Paragraph({ text: `   D. ${soal.pilihan_d}` }));
      if (soal.pilihan_e) children.push(new Paragraph({ text: `   E. ${soal.pilihan_e}` }));
      children.push(new Paragraph({ text: '' }));
    });
  }

  // Kunci Jawaban
  if (konten.kunci_jawaban && Array.isArray(konten.kunci_jawaban) && konten.kunci_jawaban.length > 0) {
    children.push(new Paragraph({ text: 'KUNCI JAWABAN', heading: HeadingLevel.HEADING_2 }));
    children.push(new Paragraph({ children: [new TextRun({ text: 'No   Jawaban   Alasan/Pembahasan Singkat', bold: true })] }));
    children.push(new Paragraph({ children: [new TextRun({ text: '─'.repeat(90) })] }));
    konten.kunci_jawaban.forEach(item => {
      children.push(new Paragraph({
        children: [
          new TextRun({ text: `${item.nomor || '-'}.  `, bold: true }),
          new TextRun({ text: `[${item.jawaban || '-'}]  `, bold: true }),
          new TextRun(item.alasan || ''),
        ]
      }));
    });
    children.push(new Paragraph({ text: '' }));
  }

  // Pembahasan
  if (konten.pembahasan && Array.isArray(konten.pembahasan) && konten.pembahasan.length > 0) {
    children.push(new Paragraph({ text: 'PEMBAHASAN', heading: HeadingLevel.HEADING_2 }));
    konten.pembahasan.forEach(item => {
      children.push(
        new Paragraph({ children: [new TextRun({ text: `Soal ${item.nomor}`, bold: true })] }),
        new Paragraph({ text: item.uraian || '' }),
        new Paragraph({ text: '' }),
      );
    });
  }

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  const blob = await Packer.toBlob(doc);
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `BankSoal_${questionData.topik_materi}.docx`;
  link.click();
  window.URL.revokeObjectURL(url);
};