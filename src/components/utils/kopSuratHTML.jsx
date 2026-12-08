/**
 * Menghasilkan HTML kop surat standar untuk cetak PDF.
 * Mengikuti format yang sama dengan exportTableToPDF di pdfExport.js
 */
export { buildTteHtmlInline as buildTtdSuratHTML } from '@/components/utils/tteUtils';

export const buildKopSuratHTML = (school = {}) => {
  const pemerintah = school.pemerintah || '';
  const naungan = school.naungan || '';
  const namaSekolah = school.nama_sekolah || 'SEKOLAH';
  const logoKiriHtml = school.logo_url
    ? `<img src="${school.logo_url}" alt="Logo" style="width:75px;height:75px;object-fit:contain;">`
    : '';
  const logoKananHtml = school.logo_kanan_url
    ? `<img src="${school.logo_kanan_url}" alt="Logo Kanan" style="width:75px;height:75px;object-fit:contain;">`
    : '';
  const alamatLine = [school.jalan, school.kode_pos ? `Kode Pos: ${school.kode_pos}` : ''].filter(Boolean).join(', ');
  const wilayah = [school.kelurahan, school.kecamatan, school.kabupaten, school.provinsi].filter(Boolean).join(', ');
  const kontak = [school.kontak ? `Telp. ${school.kontak}` : '', school.email || ''].filter(Boolean).join('  |  ');

  return `
  <div style="display:flex;align-items:center;gap:12px;padding-bottom:10px;border-bottom:4px double #047857;margin-bottom:14px;">
    ${logoKiriHtml ? `<div style="flex-shrink:0;">${logoKiriHtml}</div>` : ''}
    <div style="flex:1;text-align:center;">
      ${pemerintah ? `<p style="font-size:10pt;font-weight:bold;color:#047857;margin:0;line-height:1.2;">${pemerintah}</p>` : ''}
      ${naungan ? `<p style="font-size:11pt;font-weight:bold;color:#047857;margin:0;line-height:1.2;">${naungan}</p>` : ''}
      <p style="font-size:16pt;font-weight:bold;text-transform:uppercase;letter-spacing:1px;color:#047857;margin:0;line-height:1.2;">${namaSekolah}</p>
      ${alamatLine ? `<p style="font-size:10pt;color:#333;margin:0;line-height:1.3;">${alamatLine}</p>` : ''}
      ${kontak ? `<p style="font-size:10pt;color:#333;margin:0;line-height:1.3;">${kontak}</p>` : ''}
      ${wilayah ? `<p style="font-size:10pt;color:#333;margin:0;line-height:1.3;">${wilayah}</p>` : ''}
    </div>
    ${logoKananHtml ? `<div style="flex-shrink:0;">${logoKananHtml}</div>` : ''}
  </div>`;
};

export const KOP_CSS = `
  @page { size: A4 landscape; margin: 15mm 20mm; }
  body { font-family: Arial, sans-serif; font-size: 11px; margin: 0; padding: 0; }
  h2 { text-align:center; font-size:13px; font-weight:bold; text-transform:uppercase; text-decoration:underline; margin:12px 0 4px; }
  p.sub { text-align:center; font-size:11px; color:#555; margin:2px 0; }
  table { width:100%; border-collapse:collapse; margin-top:10px; }
  th, td { border:1px solid #333; padding:5px 7px; text-align:left; font-size:11px; }
  th { background:#047857; color:#fff; font-weight:bold; }
  tr:nth-child(even) { background:#f9fafb; }
  .ttd-wrap { display:flex; justify-content:space-between; align-items:flex-end; margin-top:30px; font-size:11px; }
  .ttd-box { text-align:center; }
  .ttd-box .space { height:60px; }
  .ttd-box .nama { font-weight:bold; }
  .ttd-tte-img { max-height:70px; max-width:150px; object-fit:contain; display:block; margin:4px auto; }
  .ttd-qr-wrap { position:relative; width:90px; height:90px; margin:4px auto; }
  .ttd-qr-wrap canvas { display:block; }
  .ttd-qr-logo { position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); width:22px; height:22px; object-fit:contain; border-radius:3px; background:#fff; padding:1px; }
  @media print { body { print-color-adjust:exact; -webkit-print-color-adjust:exact; } }
`;