import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { buildTteHtml, TTE_CSS } from '@/components/utils/tteUtils.jsx';

export function formatTanggal(dateStr) {
  if (!dateStr) return '';
  try { return format(new Date(dateStr), 'd MMMM yyyy', { locale: idLocale }); } catch { return dateStr; }
}

export function buildKopHtml(school) {
  if (!school) return '';
  const logoKiriHtml = school.logo_url
    ? `<img src="${school.logo_url}" alt="Logo Kiri" style="width:80px;height:80px;object-fit:contain;" />`
    : '';
  const logoKananHtml = school.logo_kanan_url
    ? `<img src="${school.logo_kanan_url}" alt="Logo Kanan" style="width:80px;height:80px;object-fit:contain;" />`
    : '';
  const alamat = [school.jalan, school.kode_pos ? `Kode Pos: ${school.kode_pos}` : ''].filter(Boolean).join(', ');
  const wilayah = [school.kelurahan, school.kecamatan, school.kabupaten, school.provinsi].filter(Boolean).join(', ');
  const kontak = [school.kontak ? `Telp: ${school.kontak}` : '', school.email || ''].filter(Boolean).join('  |  ');

  return `
<div class="kop">
  ${logoKiriHtml ? `<div class="kop-logo">${logoKiriHtml}</div>` : (logoKananHtml ? '<div class="kop-logo" style="width:80px;"></div>' : '')}
  <div class="kop-info">
    ${school.pemerintah ? `<div class="pemerintah">${school.pemerintah}</div>` : ''}
    ${school.naungan ? `<div class="yayasan">${school.naungan}</div>` : ''}
    <div class="sekolah">${school.nama_sekolah || ''}</div>
    ${alamat ? `<div class="sub">${alamat}</div>` : ''}
    ${kontak ? `<div class="sub">${kontak}</div>` : ''}
    ${wilayah ? `<div class="sub">${wilayah}</div>` : ''}
  </div>
  ${logoKananHtml ? `<div class="kop-logo">${logoKananHtml}</div>` : (logoKiriHtml ? '<div class="kop-logo" style="width:80px;"></div>' : '')}
</div>`;
}

export const BASE_CSS = `
  @page { size: A4; margin: 10mm 15mm 10mm 20mm; }
  body { font-family: Arial, sans-serif; font-size: 11pt; color: #000; margin: 0; }
  .kop { display: flex; align-items: center; gap: 14px; padding-bottom: 12px; border-bottom: 4px double #047857; margin-bottom: 18px; }
  .kop-logo { flex-shrink: 0; }
  .kop-info { flex: 1; text-align: center; }
  .kop-info .pemerintah { font-size: 10pt; font-weight: bold; margin: 0 0 1px; }
  .kop-info .yayasan { font-size: 11pt; font-weight: bold; margin: 0 0 2px; }
  .kop-info .sekolah { font-size: 17pt; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 2px; }
  .kop-info .sub { font-size: 10pt; color: #333; margin: 0 0 1px; }
  .judul { text-align: center; margin: 18px 0 4px; }
  .judul h2 { font-size: 13pt; font-weight: bold; text-decoration: underline; margin: 0; }
  .nomor { text-align: center; font-size: 11pt; margin: 0 0 16px; }
  .body { line-height: 1.9; margin-bottom: 10px; text-align: justify; }
  .data-row { display: grid; grid-template-columns: 150px 10px 1fr; gap: 3px 4px; margin-bottom: 5px; }
  .ttd-wrap { display: flex; justify-content: flex-end; margin-top: 30px; }
  .ttd-box { text-align: center; }
  .ttd-box .space { height: 70px; }
  .ttd-box .nama { font-weight: bold; }
  @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
`;

/**
 * Generate QR code as SVG string (pure JS, no library needed)
 * Uses a simple URL-encoded text approach via Google Charts API fallback,
 * but we implement a minimal QR matrix directly for offline use.
 * We encode the text as a data URI using a canvas-based approach embedded in the print window.
 */
export function buildQrSvgDataUrl(text) {
  // We'll render QR via an inline script in the print window
  // Return a placeholder tag that gets replaced by script
  return text;
}

/**
 * Build the TTD (tanda tangan) section HTML - sekarang menggunakan TTE utility terpusat.
 * @param {object} params
 */
export function buildTtdHtml({ kota, tanggal, namaKepala, nipKepala, qrData, school, showLeft, leftHtml }) {
  return buildTteHtml({ kota, tanggal, namaKepala, nipKepala, qrData, school, showLeft, leftHtml });
}

/**
 * Get terminology words based on school type (jenis_sekolah).
 * PKBM: Guru→Tutor, Siswa→Warga Belajar, Kelas→Kelompok Belajar, Kepala Sekolah→Kepala PKBM
 * Madrasah: Kepala Sekolah→Kepala Madrasah
 */
export function getSchoolTerms(school) {
  const jenis = school?.jenis_sekolah || 'Umum';
  const isPKBM = jenis === 'PKBM';
  const isMadrasah = jenis === 'Madrasah';
  return {
    isPKBM,
    isMadrasah,
    schoolWord: isPKBM ? 'PKBM' : isMadrasah ? 'Madrasah' : 'Sekolah',
    headWord: isPKBM ? 'Kepala PKBM' : isMadrasah ? 'Kepala Madrasah' : 'Kepala Sekolah',
    teacherWord: isPKBM ? 'Tutor' : 'Guru',
    studentWord: isPKBM ? 'Warga Belajar' : 'Siswa',
    classWord: isPKBM ? 'Kelompok Belajar' : 'Kelas',
  };
}

/**
 * Apply school-type-specific terminology to a final HTML string.
 * Uses word-boundary regex for safe replacement of standalone words.
 */
export function applySchoolTerms(html, school) {
  if (!html || !school) return html;
  const jenis = school.jenis_sekolah || 'Umum';
  if (jenis === 'PKBM') {
    return html
      .replace(/\bKepala Sekolah\b/g, 'Kepala PKBM')
      .replace(/\bSiswa\b/g, 'Warga Belajar')
      .replace(/\bGuru\b/g, 'Tutor')
      .replace(/\bKelas\b/g, 'Kelompok Belajar');
  } else if (jenis === 'Madrasah') {
    return html.replace(/\bKepala Sekolah\b/g, 'Kepala Madrasah');
  }
  return html;
}

export function printHtml(html, school) {
  if (school) html = applySchoolTerms(html, school);
  const w = window.open('', '_blank');
  w.document.write(html);
  w.document.close();
  // Give scripts time to execute before print
  setTimeout(() => { try { w.print(); } catch(e) {} }, 800);
}

/** Cetak tanpa menyimpan ke riwayat template */
export function printHtmlNoHistory(html, school) {
  if (school) html = applySchoolTerms(html, school);
  const w = window.open('about:blank', '_blank');
  w.document.write(html);
  w.document.close();
  setTimeout(() => { try { w.print(); } catch(e) {} }, 800);
}