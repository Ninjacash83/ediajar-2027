import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import JSZip from 'jszip';

const MARKER = 'MULAI ISI SOAL';

const KEY_ALIASES = {
  'nomor': 'nomor', 'no': 'nomor', 'no soal': 'nomor', 'nomor soal': 'nomor',
  'tipe': 'tipe', 'tipe soal': 'tipe', 'jenis soal': 'tipe', 'bentuk soal': 'tipe',
  'pertanyaan': 'pertanyaan', 'soal': 'pertanyaan',
  'a': 'a', 'pilihan a': 'a', 'opsi a': 'a',
  'b': 'b', 'pilihan b': 'b', 'opsi b': 'b',
  'c': 'c', 'pilihan c': 'c', 'opsi c': 'c',
  'd': 'd', 'pilihan d': 'd', 'opsi d': 'd',
  'e': 'e', 'pilihan e': 'e', 'opsi e': 'e',
  'jawaban': 'jawaban', 'jawaban benar': 'jawaban', 'kunci': 'jawaban', 'kunci jawaban': 'jawaban',
  'pembahasan': 'pembahasan', 'penjelasan': 'pembahasan',
  'bobot': 'bobot', 'bobot nilai': 'bobot', 'skor': 'bobot',
  'timer': 'timer', 'gunakan timer': 'timer', 'batas waktu': 'timer',
  'durasi': 'durasi', 'durasi timer': 'durasi',
};

function p(text = '', opts = {}) {
  return new Paragraph({
    heading: opts.heading,
    spacing: { after: opts.after ?? 60 },
    children: [new TextRun({
      text,
      bold: opts.bold,
      italics: opts.italics,
      size: opts.size ?? 22,
      color: opts.color,
      font: 'Arial',
    })],
  });
}

function questionBlock(q) {
  return [
    p(`NOMOR: ${q.nomor}`, { bold: true }),
    p(`TIPE: ${q.tipe}`),
    p(`PERTANYAAN: ${q.pertanyaan}`),
    p(`A: ${q.a || ''}`),
    p(`B: ${q.b || ''}`),
    p(`C: ${q.c || ''}`),
    p(`D: ${q.d || ''}`),
    p(`E: ${q.e || ''}`),
    p(`JAWABAN: ${q.jawaban || ''}`),
    p(`PEMBAHASAN: ${q.pembahasan || ''}`),
    p(`BOBOT: ${q.bobot || ''}`),
    p(''),
  ];
}

export async function downloadWordTemplate({ examTitle = 'CBT', total = 0 } = {}) {
  const jumlah = Math.min(Math.max(Number(total) || 0, 1), 40);
  const children = [];

  children.push(new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { after: 120 },
    children: [new TextRun({ text: 'TEMPLATE BANK SOAL (CBT)', bold: true, size: 34, font: 'Arial' })],
  }));
  children.push(p(`Ujian: ${examTitle}`, { bold: true, size: 24 }));
  children.push(p(''));

  children.push(p('PETUNJUK PENGISIAN', { bold: true, size: 24 }));
  [
    'Isi soal hanya pada blok di bawah baris penanda MULAI ISI SOAL.',
    'Setiap soal memakai label: NOMOR, TIPE, PERTANYAAN, A, B, C, D, E, JAWABAN, PEMBAHASAN, BOBOT.',
    'TIPE diisi salah satu: Pilihan Ganda, Benar/Salah, atau Essay.',
    'JAWABAN untuk Pilihan Ganda diisi huruf A/B/C/D/E, untuk Benar/Salah diisi Benar atau Salah, untuk Essay diisi kunci jawaban.',
    'Pilihan C, D, E boleh dikosongkan bila tidak dipakai.',
    'BOBOT boleh desimal (contoh: 2,5). Kosongkan untuk bobot 1.',
    'Baris tambahan tanpa label akan digabung ke kolom terakhir, jadi pertanyaan boleh lebih dari satu baris.',
    'Simpan file sebagai .docx lalu upload lewat tombol Import Soal di halaman Bank Soal.',
    'Google Docs: upload file ini ke Google Drive, buka dengan Google Docs, isi soalnya, lalu File > Download > Microsoft Word (.docx).',
  ].forEach(t => children.push(p(`•  ${t}`)));

  children.push(p(''));
  children.push(p('CONTOH SOAL (ilustrasi format, tidak akan diimport)', { bold: true, size: 24, color: '777777' }));
  questionBlock({
    nomor: 1,
    tipe: 'Pilihan Ganda',
    pertanyaan: 'Ibu kota Indonesia adalah?',
    a: 'Jakarta', b: 'Surabaya', c: 'Bandung', d: 'Medan', e: 'Yogyakarta',
    jawaban: 'A',
    pembahasan: 'Jakarta adalah ibu kota negara Indonesia.',
    bobot: 5,
  }).forEach(par => children.push(par));
  questionBlock({
    nomor: 2,
    tipe: 'Benar/Salah',
    pertanyaan: 'Bumi mengelilingi matahari (revolusi).',
    jawaban: 'Benar',
    pembahasan: 'Bumi berevolusi mengelilingi matahari selama kurang lebih 365 hari.',
    bobot: 2,
  }).forEach(par => children.push(par));
  questionBlock({
    nomor: 3,
    tipe: 'Essay',
    pertanyaan: 'Jelaskan proses fotosintesis pada tumbuhan!',
    jawaban: 'Tumbuhan mengubah CO2 dan H2O menjadi glukosa dan O2 dengan bantuan cahaya matahari.',
    pembahasan: 'Fotosintesis terjadi di kloroplas daun.',
    bobot: 10,
  }).forEach(par => children.push(par));

  children.push(new Paragraph({
    spacing: { before: 200, after: 200 },
    children: [new TextRun({
      text: `========== ${MARKER} DI BAWAH INI (JANGAN HAPUS BARIS INI) ==========`,
      bold: true,
      size: 24,
      color: '1D4ED8',
      font: 'Arial',
    })],
  }));

  for (let i = 1; i <= jumlah; i++) {
    questionBlock({
      nomor: i, tipe: '', pertanyaan: '', a: '', b: '', c: '', d: '', e: '',
      jawaban: '', pembahasan: '', bobot: '',
    }).forEach(par => children.push(par));
  }

  const doc = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Template_Bank_Soal_Word_${String(examTitle).replace(/[^\w\- ]+/g, '').trim() || 'CBT'}.docx`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function decodeXml(text) {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/g, '&');
}

function paragraphText(xml) {
  const parts = [];
  const re = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:tab\s*\/>|<w:br\s*\/>/g;
  let m;
  while ((m = re.exec(xml))) {
    parts.push(m[1] !== undefined ? decodeXml(m[1]) : ' ');
  }
  return parts.join('').trim();
}

function normalizeTipe(raw, cur) {
  const t = String(raw || '').toLowerCase().replace(/\s+/g, ' ').trim();
  if (t.includes('benar') && t.includes('salah')) return 'Benar/Salah';
  if (t.includes('pilihan ganda') || t === 'pg' || t.includes('multiple choice')) return 'Pilihan Ganda';
  if (t.includes('essay') || t.includes('esai') || t.includes('uraian')) return 'Essay';
  if (cur.a && cur.b) return 'Pilihan Ganda';
  if (/^(benar|salah|b|s)$/i.test(String(cur.jawaban || '').trim())) return 'Benar/Salah';
  return 'Essay';
}

export async function parseDocxQuestionRows(file) {
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const xmlFile = zip.file('word/document.xml');
  if (!xmlFile) {
    throw new Error('File bukan dokumen Word (.docx). Simpan ulang sebagai .docx lalu upload lagi.');
  }

  const xml = await xmlFile.async('string');
  const paragraphs = (xml.match(/<w:p(?:\s[^>]*)?>[\s\S]*?<\/w:p>/g) || [])
    .map(paragraphText)
    .filter(Boolean);

  const markerIdx = paragraphs.findIndex(t => t.toUpperCase().includes(MARKER));
  const lines = markerIdx >= 0 ? paragraphs.slice(markerIdx + 1) : paragraphs;

  const blocks = [];
  let cur = {};
  let lastKey = null;

  const flush = () => {
    if (cur.pertanyaan || cur.tipe || cur.a || cur.jawaban) blocks.push(cur);
    cur = {};
    lastKey = null;
  };

  lines.forEach(line => {
    const match = line.match(/^([^:]{1,25}):\s*(.*)$/);
    const key = match
      ? KEY_ALIASES[match[1].toLowerCase().replace(/\s+/g, ' ').trim()]
      : null;

    if (key) {
      if ((key === 'nomor' || key === 'pertanyaan') && (cur.pertanyaan || cur.tipe || cur.a || cur.jawaban)) {
        flush();
      }
      cur[key] = match[2].trim();
      lastKey = key;
    } else if (lastKey) {
      cur[lastKey] = `${cur[lastKey] || ''} ${line}`.trim();
    }
  });
  flush();

  return blocks.map((b, idx) => {
    const tipe = normalizeTipe(b.tipe, b);
    const nomor = parseInt(b.nomor, 10) || idx + 1;
    let jawaban = String(b.jawaban || '').trim();

    if (tipe === 'Benar/Salah') {
      const j = jawaban.toLowerCase();
      if (j.startsWith('b')) jawaban = 'Benar';
      else if (j.startsWith('s')) jawaban = 'Salah';
    } else if (tipe === 'Pilihan Ganda') {
      jawaban = jawaban.toUpperCase().charAt(0);
    }

    return [
      nomor, tipe, b.pertanyaan || '',
      b.a || '', b.b || '', b.c || '', b.d || '', b.e || '',
      jawaban, b.pembahasan || '', b.bobot || '', b.timer || '', b.durasi || '',
    ];
  });
}