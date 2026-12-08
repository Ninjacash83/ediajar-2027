/**
 * Utility untuk mencetak surat pemberitahuan akun login guru.
 * Reuse: buildKopSuratHTML dan buildTtdSuratHTML dari komponen existing.
 */
import { buildKopSuratHTML, buildTtdSuratHTML } from '@/components/utils/kopSuratHTML';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

const DEFAULT_TEACHER_PASSWORD = 'KDB20219183';

function formatDateIndo(dateStr) {
  try {
    return format(new Date(dateStr || new Date()), 'dd MMMM yyyy', { locale: idLocale });
  } catch {
    return new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  }
}

function formatDateShort(dateStr) {
  try {
    return format(new Date(dateStr || new Date()), 'dd MMM yyyy', { locale: idLocale });
  } catch {
    return '';
  }
}

/**
 * Membangun HTML surat akun login untuk satu guru.
 */
export function buildAkunGuruHTML({ teacher, school, appName, loginUrl, password }) {
  const kop = buildKopSuratHTML(school);
  // Override margin-top dari buildTteHtmlInline (40px) agar muat 1 halaman A4
  const ttd = buildTtdSuratHTML(school).replace('margin-top:40px', 'margin-top:10px');
  const namaSekolah = school?.nama_sekolah || 'SEKOLAH';
  const namaGuru = teacher?.nama || '(Nama Guru)';
  const email = teacher?.email || '(Email belum diisi)';
  const pass = password || DEFAULT_TEACHER_PASSWORD;
  const today = formatDateIndo(new Date());
  const todayShort = formatDateShort(new Date());
  const appDisplayName = appName || 'E-DIAJAR';
  const url = loginUrl || 'https://smkkdb.base44.app';

  return `
  <!DOCTYPE html>
  <html lang="id">
  <head>
    <meta charset="UTF-8">
    <style>
      @page { size: A4; margin: 12mm 18mm; }
      body { font-family: 'Times New Roman', Georgia, serif; font-size: 11pt; color: #000; margin: 0; padding: 0; line-height: 1.35; }
      .kop-surat { margin-bottom: 6px; }
      .title-box { text-align: center; margin: 8px 0; padding: 3px 0; border-top: 3px double #000; border-bottom: 3px double #000; }
      .title-box h3 { margin: 2px 0; font-size: 12pt; text-transform: uppercase; letter-spacing: 0.5px; }
      .title-box p { margin: 1px 0; font-size: 10pt; font-weight: bold; }
      .meta-table { width: 100%; margin: 8px 0; border-collapse: collapse; }
      .meta-table td { vertical-align: top; padding: 1px 0; font-size: 11pt; }
      .meta-table td.label { font-weight: bold; white-space: nowrap; }
      .meta-left { width: 50%; }
      .meta-right { width: 50%; }
      .meta-right .row { display: flex; gap: 8px; margin-bottom: 2px; }
      .meta-right .row .lbl { min-width: 70px; font-weight: bold; }
      .body-text { margin: 6px 0; text-align: justify; }
      .body-text p { margin: 4px 0; }
      .credentials { margin: 6px 0; padding: 6px 16px; border: 1.5px solid #000; background: #f8f9fa; }
      .credentials p { margin: 2px 0; font-size: 11pt; }
      .credentials .label { font-weight: bold; display: inline-block; min-width: 90px; }
      .credentials .value { font-family: 'Courier New', monospace; font-weight: bold; }
      .login-info { margin: 6px 0; font-size: 10pt; }
      .login-info .url { font-weight: bold; text-decoration: underline; }
      .ttd-area { margin-top: 0; }
      .page-break { page-break-after: always; }
      @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
    </style>
  </head>
  <body>
    <div class="kop-surat">${kop}</div>

    <div class="title-box">
      <h3>SURAT PEMBERITAHUAN AKSES LAYANAN</h3>
      <p>${appDisplayName} (SISTEM APLIKASI PENDIDIK) ${namaSekolah}</p>
    </div>

    <table class="meta-table">
      <tr>
        <td class="meta-left">
          <p>Kepada yth,</p>
          <p style="font-weight: bold; text-decoration: underline;">${namaGuru}</p>
          <p>${namaSekolah}</p>
        </td>
        <td class="meta-right">
          <div class="row"><span class="lbl">Tanggal</span><span>: ${todayShort}</span></div>
          <div class="row"><span class="lbl">Perihal</span><span>: Surat Akun Login Aplikasi</span></div>
          <div class="row"><span class="lbl">Sifat</span><span>: SANGAT RAHASIA</span></div>
        </td>
      </tr>
    </table>

    <div class="body-text">
      <p>Dengan hormat,</p>
      <p>
        Sehubungan dengan implementasi sistem manajemen sekolah berbasis digital
        ${appDisplayName} (Sistem Aplikasi Pendidik) di ${namaSekolah},
        bersama ini kami sampaikan informasi akun login yang akan digunakan untuk
        mengakses layanan aplikasi.
      </p>
      <p>Berikut adalah informasi akun login Anda:</p>
    </div>

    <div class="credentials">
      <p><span class="label">Username</span>: <span class="value">${email}</span></p>
      <p><span class="label">Password</span>: <span class="value">${pass}</span></p>
    </div>

    <div class="login-info">
      <p>
        Gunakan informasi di atas untuk melakukan login pada alamat berikut:
        <br/>
        <span class="url">${url}</span>
      </p>
      <p style="font-size: 10pt; color: #555; margin-top: 8px;">
        Catatan: Demi keamanan, mohon untuk segera mengganti password setelah login pertama
        dan menjaga kerahasiaan akun Anda.
      </p>
    </div>

    <div class="ttd-area">${ttd}</div>
  </body>
  </html>`;
}

/**
 * Membangun HTML untuk cetak semua guru sekaligus (multi-page).
 */
export function buildAkunGuruBulkHTML({ teachers, school, appName, loginUrl, password }) {
  const pages = teachers.map((teacher, idx) => {
    const html = buildAkunGuruHTML({ teacher, school, appName, loginUrl, password });
    return `<div class="${idx < teachers.length - 1 ? 'page-break' : ''}">${html}</div>`;
  }).join('\n');
  return `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><style>
    @page { size: A4; margin: 12mm 18mm; }
    body { font-family: 'Times New Roman', Georgia, serif; margin: 0; padding: 0; }
    .page-break { page-break-after: always; }
    @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
  </style></head><body>${pages}</body></html>`;
}

/**
 * Membuka jendela cetak dengan HTML yang diberikan.
 */
export function printHTML(htmlContent) {
  const printWindow = window.open('', '_blank', 'width=800,height=900');
  if (!printWindow) {
    alert('Mohon izinkan pop-up untuk mencetak dokumen.');
    return;
  }
  printWindow.document.write(htmlContent);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
  }, 500);
}