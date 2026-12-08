import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';

export const exportQuizToPDF = (quizData) => {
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
    konten = JSON.parse(quizData.konten_lengkap || '{}');
  } catch {
    konten = {};
  }

  // Header
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('KUIS INTERAKTIF', 105, y, { align: 'center' });
  y += 10;
  doc.setFontSize(14);
  doc.text(quizData.topik_materi || '', 105, y, { align: 'center' });
  y += 15;

  // Identitas
  addText('IDENTITAS KUIS', true, 12);
  y += 2;
  addText(`Mata Pelajaran: ${quizData.mata_pelajaran_nama || '-'}`, false, 11);
  addText(`Kelas: ${quizData.kelas_nama || '-'}`, false, 11);
  addText(`Jenis Kuis: ${quizData.jenis_kuis || '-'}`, false, 11);
  addText(`Bentuk Soal: ${quizData.bentuk_soal || '-'}`, false, 11);
  addText(`Level Kognitif: ${quizData.level_kognitif || '-'}`, false, 11);
  if (quizData.enable_timer) {
    addText(`Durasi: ${quizData.durasi_menit} menit`, false, 11);
  }
  y += 5;

  // Soal
  if (konten.paket_kuis) {
    y += 3;
    addText('SOAL KUIS', true, 12);
    y += 2;
    addText(konten.paket_kuis, false, 11);
    y += 5;
  }

  // Kunci
  if (konten.kunci_jawaban) {
    y += 3;
    addText('KUNCI JAWABAN', true, 12);
    y += 2;
    addText(konten.kunci_jawaban, false, 11);
  }

  doc.save(`Kuis_${quizData.topik_materi}.pdf`);
};

export const exportQuizToWord = async (quizData) => {
  let konten = {};
  try {
    konten = JSON.parse(quizData.konten_lengkap || '{}');
  } catch {
    konten = {};
  }

  const children = [
    new Paragraph({
      text: 'KUIS INTERAKTIF',
      heading: HeadingLevel.HEADING_1,
      alignment: 'center',
    }),
    new Paragraph({
      text: quizData.topik_materi || '',
      heading: HeadingLevel.HEADING_2,
      alignment: 'center',
    }),
    new Paragraph({ text: '' }),

    new Paragraph({
      text: 'IDENTITAS KUIS',
      heading: HeadingLevel.HEADING_2,
    }),
    new Paragraph({
      children: [
        new TextRun({ text: 'Mata Pelajaran: ', bold: true }),
        new TextRun(quizData.mata_pelajaran_nama || '-'),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({ text: 'Kelas: ', bold: true }),
        new TextRun(quizData.kelas_nama || '-'),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({ text: 'Jenis Kuis: ', bold: true }),
        new TextRun(quizData.jenis_kuis || '-'),
      ],
    }),
    new Paragraph({ text: '' }),

    new Paragraph({ text: 'SOAL KUIS', heading: HeadingLevel.HEADING_2 }),
    new Paragraph({ text: konten.paket_kuis || '-' }),
    new Paragraph({ text: '' }),

    new Paragraph({ text: 'KUNCI JAWABAN', heading: HeadingLevel.HEADING_2 }),
    new Paragraph({ text: konten.kunci_jawaban || '-' }),
  ];

  const doc = new Document({
    sections: [{
      properties: {},
      children: children,
    }],
  });

  const blob = await Packer.toBlob(doc);
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Kuis_${quizData.topik_materi}.docx`;
  link.click();
  window.URL.revokeObjectURL(url);
};