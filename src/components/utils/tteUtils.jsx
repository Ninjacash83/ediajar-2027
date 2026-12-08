/**
 * Utility untuk menghasilkan HTML blok tanda tangan / TTE (Tanda Tangan Elektronik)
 * Digunakan di pdfExport, printUtils, dan komponen surat menyurat.
 */

import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

function formatTanggalTte(dateStr) {
  if (!dateStr) return '';
  try { return format(new Date(dateStr), 'd MMMM yyyy', { locale: idLocale }); } catch { return dateStr; }
}

/**
 * CSS tambahan untuk blok TTE (digunakan di printUtils).
 */
export const TTE_CSS = `
  .ttd-wrap { display:flex; justify-content:flex-end; margin-top:30px; font-size:11px; }
  .ttd-box { text-align:center; width:190px; }
  .ttd-box .space { height:60px; }
  .ttd-box .nama { font-weight:bold; }
  .ttd-tte-img { max-height:75px; max-width:150px; object-fit:contain; display:block; margin:4px auto; }
  .ttd-qr-wrap { position:relative; width:90px; height:90px; margin:4px auto; display:inline-block; }
  .ttd-qr-wrap canvas { display:block; width:90px; height:90px; }
  .ttd-qr-logo { position:absolute !important; top:50% !important; left:50% !important; transform:translate(-50%,-50%) !important; width:16px !important; height:16px !important; object-fit:contain; border-radius:2px; background:#fff; padding:1px; }
`;

/**
 * Menghasilkan HTML blok TTE untuk digunakan di printUtils (buildTtdHtml).
 * @param {object} params
 */
export function buildTteSignatureInner({ kota, tanggal, namaKepala, nipKepala, school }) {
  const mode = school?.tte_mode || 'none';
  const logoUrl = school?.logo_utama === 'kanan'
    ? (school?.logo_kanan_url || school?.logo_url || '')
    : (school?.logo_url || school?.logo_kanan_url || '');
  const kota2 = kota || school?.kabupaten || '';
  const tgl = tanggal ? formatTanggalTte(tanggal) : new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const nama = namaKepala || school?.kepala_sekolah || '(Nama)';
  const nip = nipKepala || school?.nip_kepala_sekolah || '';
  const nipType = school?.nip_type_kepala_sekolah || 'NIP';
  const jabatan = school?.jenis_sekolah === 'Madrasah' ? 'Kepala Madrasah' : school?.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah';
  const qrText = `Dokumen ini telah ditandatangani secara elektronik oleh ${nama} selaku ${jabatan} ${school?.nama_sekolah || 'SEKOLAH'} pada tanggal ${tgl}`;

  if (mode === 'manual' && school?.ttd_manual_url) {
    return `
      <p>${kota2}${kota2 ? ', ' : ''}${tgl}</p>
      <p>${jabatan}</p>
      <img src="${school.ttd_manual_url}" alt="TTD" style="max-height:75px;max-width:150px;object-fit:contain;display:block;margin:4px auto;" />
      <p class="nama">${nama}</p>
      ${nip ? `<p>${nipType}. ${nip}</p>` : ''}
    `;
  } else if (mode === 'barcode') {
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&ecc=H&data=${encodeURIComponent(qrText)}`;
    return `
      <p>${kota2}${kota2 ? ', ' : ''}${tgl}</p>
      <p>${jabatan}</p>
      <div style="position:relative;width:90px;height:90px;margin:4px auto;display:inline-block;">
        <img src="${qrUrl}" width="90" height="90" style="display:block;width:90px;height:90px;" />
        ${logoUrl ? `<img src="${logoUrl}" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:18px;height:18px;object-fit:contain;border-radius:2px;background:#fff;padding:1px;" />` : ''}
      </div>
      <p class="nama">${nama}</p>
      ${nip ? `<p>${nipType}. ${nip}</p>` : ''}
    `;
  } else {
    return `
      <p>${kota2}${kota2 ? ', ' : ''}${tgl}</p>
      <p>${jabatan}</p>
      <div class="space"></div>
      <p class="nama">${nama}</p>
      ${nip ? `<p>${nipType}. ${nip}</p>` : ''}
    `;
  }
}

export function buildTteHtml({ kota, tanggal, namaKepala, nipKepala, qrData, school, showLeft = false, leftHtml = '' }) {
  const mode = school?.tte_mode || 'none';
  const signatureInner = buildTteSignatureInner({ kota, tanggal, namaKepala, nipKepala, school });
  const jabatan = school?.jenis_sekolah === 'Madrasah' ? 'Kepala Madrasah' : school?.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah';
  const nama = namaKepala || school?.kepala_sekolah || '(Nama)';
  const tgl = tanggal ? formatTanggalTte(tanggal) : new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

  // Untuk mode 'none', tampilkan barcode verifikasi keabsahan di sebelah kiri
  // Gunakan qrData (data dokumen: nomor surat, dll) jika tersedia, bukan teks TTE kepala sekolah
  const verifText = qrData || `${school?.nama_sekolah || 'SEKOLAH'} | ${jabatan}: ${nama} | ${tgl}`;
  const verifQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&ecc=H&data=${encodeURIComponent(verifText)}`;
  const verifLeftHtml = mode === 'none' ? `
    <p style="font-size:9px;margin:0 0 2px 0;font-weight:bold;">Barcode Verifikasi</p>
    <img src="${verifQrUrl}" width="90" height="90" style="display:block;margin:2px auto;" />
    <p style="font-size:8px;margin:2px 0 0 0;color:#555;">Scan untuk verifikasi keabsahan dokumen</p>
  ` : (showLeft && leftHtml ? leftHtml : '');

  const showLeftBox = mode === 'none' || (showLeft && leftHtml);

  return `
    <div class="ttd-wrap" style="justify-content:${showLeftBox ? 'space-between' : 'flex-end'}">
      ${showLeftBox ? `<div class="ttd-box">${verifLeftHtml}</div>` : ''}
      <div class="ttd-box">${signatureInner}</div>
    </div>
  `;
}

/**
 * Menghasilkan HTML inline untuk blok TTE di bagian bawah dokumen cetak.
 * @param {object|null} school - Data SchoolProfile
 * @returns {string} HTML string
 */
export function buildTteHtmlInline(school) {
  const kota = school?.kabupaten || '';
  const tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const jabatan = school?.jenis_sekolah === 'Madrasah' ? 'Kepala Madrasah' : school?.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah';
  const nama = school?.kepala_sekolah || '(Nama)';
  const nip = school?.nip_kepala_sekolah || '';
  const nipType = school?.nip_type_kepala_sekolah || 'NIP';
  const mode = school?.tte_mode || 'none';

  const logoUrl = school?.logo_utama === 'kanan'
    ? (school?.logo_kanan_url || school?.logo_url || '')
    : (school?.logo_url || school?.logo_kanan_url || '');
  const qrRawText = `Dokumen ini telah ditandatangani secara elektronik oleh ${nama} selaku ${jabatan} ${school?.nama_sekolah || 'SEKOLAH'} pada tanggal ${tgl}`;

  let inner = '';
  if (mode === 'manual' && school?.ttd_manual_url) {
    inner = `
      <p style="margin:0 0 1px 0;">${kota}${kota ? ', ' : ''}${tgl}</p>
      <p style="margin:0 0 4px 0;">${jabatan}</p>
      <img src="${school.ttd_manual_url}" alt="TTD" style="max-height:75px;max-width:150px;object-fit:contain;display:block;margin:4px auto;" />
      <p style="margin:0;font-weight:bold;font-size:10px;">${nama}</p>
      ${nip ? `<p style="margin:0;font-size:10px;">${nipType}. ${nip}</p>` : ''}
    `;
  } else if (mode === 'barcode') {
    const qrUrlInline = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&ecc=H&data=${encodeURIComponent(qrRawText)}`;
    inner = `
      <p style="margin:0 0 1px 0;">${kota}${kota ? ', ' : ''}${tgl}</p>
      <p style="margin:0 0 4px 0;">${jabatan}</p>
      <div style="position:relative;width:100px;height:100px;margin:4px auto;display:inline-block;">
        <img src="${qrUrlInline}" width="100" height="100" style="display:block;width:100px;height:100px;" />
        ${logoUrl ? `<img src="${logoUrl}" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:18px;height:18px;object-fit:contain;border-radius:2px;background:#fff;padding:1px;" />` : ''}
      </div>
      <p style="margin:0;font-weight:bold;font-size:10px;">${nama}</p>
      ${nip ? `<p style="margin:0;font-size:10px;">${nipType}. ${nip}</p>` : ''}
    `;
  } else {
    // mode 'none' — ruang tanda tangan kosong
    inner = `
      <p style="margin:0 0 1px 0;">${kota}${kota ? ', ' : ''}${tgl}</p>
      <p style="margin:0 0 60px 0;">${jabatan}</p>
      <p style="margin:0;font-weight:bold;font-size:10px;">${nama}</p>
      ${nip ? `<p style="margin:0;font-size:10px;">${nipType}. ${nip}</p>` : ''}
    `;
  }

  return `
    <div style="margin-top:40px;display:flex;justify-content:flex-end;font-size:11px;">
      <div style="text-align:center;width:190px;">
        ${inner}
      </div>
    </div>
  `;
}

/**
 * Menambahkan blok TTE ke dokumen jsPDF.
 * @param {object} doc - instance jsPDF
 * @param {object|null} school - Data SchoolProfile
 * @param {number} [yPos] - posisi Y override (default: dekat bawah halaman)
 * @returns {number} posisi Y setelah blok TTE
 */
export function addTteToJsPDF(doc, school, yPos) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const mode = school?.tte_mode || 'none';
  const kota = school?.kabupaten || '';
  const tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const jabatan = school?.jenis_sekolah === 'Madrasah' ? 'Kepala Madrasah' : school?.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah';
  const nama = school?.kepala_sekolah || '(Nama)';
  const nip = school?.nip_kepala_sekolah || '';
  const nipType = school?.nip_type_kepala_sekolah || 'NIP';

  let y = yPos ?? (pageHeight - 45);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`${kota}${kota ? ', ' : ''}${tgl}`, pageWidth - 30, y, { align: 'center' });
  y += 6;
  doc.text(jabatan, pageWidth - 30, y, { align: 'center' });
  y += 4;

  if (mode === 'manual' && school?.ttd_manual_url) {
    try {
      doc.addImage(school.ttd_manual_url, 'PNG', pageWidth - 50, y, 40, 20);
      y += 22;
    } catch(e) { y += 20; }
  } else if (mode === 'barcode') {
    doc.setFontSize(7);
    doc.setTextColor(100);
    doc.text('[TTE Barcode - lihat versi cetak]', pageWidth - 30, y + 8, { align: 'center' });
    doc.setTextColor(0);
    y += 18;
  } else {
    y += 20;
  }

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text(nama, pageWidth - 30, y, { align: 'center' });
  if (nip) {
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.text(`${nipType}. ${nip}`, pageWidth - 30, y, { align: 'center' });
  }

  return y;
}