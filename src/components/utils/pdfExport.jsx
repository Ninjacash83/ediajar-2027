import { buildTteHtml, addTteToJsPDF } from '@/components/utils/tteUtils';

import { buildTteHtmlInline as _buildTteHtmlInline } from '@/components/utils/tteUtils';

// Utility function untuk generate PDF dari table
export const exportTableToPDF = (title, headers, rows, subtitle = '', headerExtra = '', schoolProfile = null, teacherSig = null) => {
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const teacherSigHtml = teacherSig ? `
    <div style="width:200px;text-align:center;font-size:11px;">
      <div>&nbsp;</div>
      <div>Guru Mata Pelajaran</div>
      <div style="height:70px;display:flex;align-items:center;justify-content:center;">
        ${teacherSig.ttd_url ? `<img src="${teacherSig.ttd_url}" style="max-height:65px;max-width:180px;object-fit:contain;" />` : ''}
      </div>
      <div style="font-weight:bold;text-decoration:underline;">${esc(teacherSig.nama || '(________________)')}</div>
      ${teacherSig.nip ? `<div>${esc(teacherSig.nip_label || 'NIP')}. ${esc(teacherSig.nip)}</div>` : ''}
      ${teacherSig.jabatan ? `<div>${esc(teacherSig.jabatan)}</div>` : ''}
    </div>` : '';
  const printWindow = window.open('', '_blank');
  
  const schoolName = schoolProfile?.nama_sekolah || 'Nama Sekolah';
  const pemerintah = schoolProfile?.pemerintah || '';
  const naungan = schoolProfile?.naungan || '';
  const npsn = schoolProfile?.npsn || '';
  const nss = schoolProfile?.nss || '';
  const email = schoolProfile?.email || '';
  const alamat = [schoolProfile?.jalan, schoolProfile?.kelurahan, schoolProfile?.kecamatan, schoolProfile?.kabupaten, schoolProfile?.provinsi].filter(Boolean).join(', ');
  const kontak = schoolProfile?.kontak || '';
  const logoUrl = schoolProfile?.logo_url || '';
  const logoKananUrl = schoolProfile?.logo_kanan_url || '';
  const jenjang = schoolProfile?.jenjang || '';
  const akreditasi = schoolProfile?.akreditasi || '';

  const logoKiriHtml = logoUrl
    ? `<img src="${logoUrl}" alt="Logo" style="width:80px; height:80px; object-fit:contain;" />`
    : (logoKananUrl ? `<div style="width:80px;"></div>` : `<div style="width:80px;height:80px;border:2px solid #047857;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;color:#047857;">🏫</div>`);
  const logoKananHtml = logoKananUrl
    ? `<img src="${logoKananUrl}" alt="Logo Kanan" style="width:80px; height:80px; object-fit:contain;" />`
    : (logoUrl ? `<div style="width:80px;"></div>` : '');

  const headerRow = headers.map(h => `<th style="border: 1px solid #ddd; padding: 8px; background-color: #047857; color: white;">${h}</th>`).join('');
  const dataRows = rows.map(row => 
    `<tr>${row.map(cell => `<td style="border: 1px solid #ddd; padding: 8px;">${cell || '-'}</td>`).join('')}</tr>`
  ).join('');
  
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>${title}</title>
      <style>
        @page { margin: 15mm 20mm; }
        body { 
          font-family: Arial, sans-serif; 
          padding: 0;
          margin: 0;
        }
        .kop-surat {
          display: flex;
          align-items: center;
          gap: 10px;
          padding-bottom: 12px;
          border-bottom: 4px double #047857;
          margin-bottom: 8px;
        }
        .kop-logo {
          flex-shrink: 0;
        }
        .kop-info {
          flex: 1;
          text-align: center;
        }
        .kop-info .school-name {
          font-size: 20px;
          font-weight: bold;
          color: #047857;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin: 0 0 2px 0;
        }
        .kop-info .school-type {
          font-size: 13px;
          color: #333;
          margin: 0 0 4px 0;
        }
        .kop-info .school-address {
          font-size: 13px;
          color: #555;
          margin: 0 0 2px 0;
        }
        .kop-info .school-contact {
          font-size: 13px;
          color: #555;
          margin: 0;
        }
        .doc-title-section {
          text-align: center;
          margin: 12px 0 8px 0;
        }
        .doc-title-section h2 {
          margin: 0;
          font-size: 15px;
          font-weight: bold;
          color: #222;
          text-transform: uppercase;
          text-decoration: underline;
        }
        .doc-title-section h3 {
          margin: 4px 0 0 0;
          font-size: 12px;
          color: #555;
          font-weight: normal;
        }
        .header-extra {
          margin: 4px 0 0 0;
          font-size: 11px;
          color: #555;
          font-weight: bold;
          text-align: center;
        }
        table { 
          width: 100%; 
          border-collapse: collapse; 
          margin-top: 10px;
        }
        th, td { 
          border: 1px solid #ddd; 
          padding: 6px 8px; 
          text-align: left;
          font-size: 11px;
        }
        th { 
          background-color: #047857; 
          color: white;
          font-weight: bold;
        }
        tr:nth-child(even) { 
          background-color: #f9fafb; 
        }
        .footer {
          margin-top: 20px;
          text-align: right;
          font-size: 10px;
          color: #666;
        }
        .signature-section {
          margin-top: 40px;
          display: flex;
          justify-content: flex-end;
          gap: 60px;
          font-size: 11px;
        }
        .signature-box {
          text-align: center;
          width: 180px;
        }
        .signature-box p:first-child {
          margin: 0 0 1px 0;
          font-weight: normal;
        }
        .signature-box p:nth-child(2) {
          margin: 0 0 60px 0;
          font-weight: normal;
        }
        .signature-box .signature-line {
          display: none;
        }
        .signature-box .signature-name {
          font-size: 10px;
          font-weight: bold;
        }
        @media print {
          body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
        }
      </style>
    </head>
    <body>
      <!-- KOP SURAT -->
      <div class="kop-surat">
        <div class="kop-logo">${logoKiriHtml}</div>
        <div class="kop-info">
          ${pemerintah ? `<p class="school-type">${pemerintah}</p>` : ''}
          ${naungan ? `<p class="school-type">${naungan}</p>` : ''}
          <p class="school-name">${schoolName}</p>

          ${(schoolProfile?.jalan || schoolProfile?.kode_pos) ? `<p class="school-address">${[schoolProfile?.jalan ? `${schoolProfile.jalan}` : '', schoolProfile?.kode_pos ? `Kode Pos: ${schoolProfile.kode_pos}` : ''].filter(Boolean).join(', ')}</p>` : ''}
          <p class="school-address">${[kontak ? `Telp: ${kontak}` : '', email ? `Email: ${email}` : ''].filter(Boolean).join('  |  ')}</p>
          ${(schoolProfile?.kelurahan || schoolProfile?.kecamatan || schoolProfile?.kabupaten || schoolProfile?.provinsi) ? `<p class="school-address">${[schoolProfile?.kelurahan, schoolProfile?.kecamatan, schoolProfile?.kabupaten ? `${schoolProfile.kabupaten}` : '', schoolProfile?.provinsi].filter(Boolean).join(', ')}</p>` : ''}
        </div>
        ${logoKananHtml ? `<div class="kop-logo">${logoKananHtml}</div>` : ''}
      </div>
      <!-- JUDUL DOKUMEN -->
      <div class="doc-title-section">
        <h2>${title}</h2>
        ${subtitle ? `<h3>${subtitle}</h3>` : ''}
        ${headerExtra ? `<div class="header-extra">${headerExtra}</div>` : ''}
      </div>
      <table>
        <thead>
          <tr>${headerRow}</tr>
        </thead>
        <tbody>
          ${dataRows}
        </tbody>
      </table>
      <div class="footer">
        Dicetak pada: ${new Date().toLocaleDateString('id-ID', { 
          day: 'numeric', 
          month: 'long', 
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:flex-start;page-break-inside:avoid;">
        <div>${teacherSigHtml}</div>
        <div>${_buildTteHtmlInline(schoolProfile)}</div>
      </div>
      <script>
        window.onload = function() {
          window.print();
        }
      </script>
    </body>
    </html>
  `);
  
  printWindow.document.close();
};

// Helper function untuk menambahkan kop surat ke dokumen jsPDF
export const addKopSuratToPDF = (doc, schoolProfile, title) => {
  const pageWidth = doc.internal.pageSize.getWidth();
  const schoolName = schoolProfile?.nama_sekolah || '';
  const logoUrl = schoolProfile?.logo_url || '';

  let yPos = 10;
  let textStartX = pageWidth / 2;
  const logoSize = 22;
  const logoX = 14;

  // Logo (jika ada)
  if (logoUrl) {
    try {
      doc.addImage(logoUrl, 'JPEG', logoX, yPos - 4, logoSize, logoSize);
    } catch(e) {
      // logo gagal dimuat, lanjut tanpa logo
    }
  }

  // Pemerintah (di atas naungan)
  if (schoolProfile?.pemerintah) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(schoolProfile.pemerintah, textStartX, yPos, { align: 'center' });
    yPos += 5;
  }

  // Naungan (di atas nama sekolah)
  if (schoolProfile?.naungan) {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(schoolProfile.naungan, textStartX, yPos, { align: 'center' });
    yPos += 6;
  }

  // Nama Sekolah
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(schoolName.toUpperCase(), textStartX, yPos, { align: 'center' });
  yPos += 6;

  // Alamat baris 1
  const jalan = schoolProfile?.jalan || '';
  const kodePos = schoolProfile?.kode_pos ? `Kode Pos: ${schoolProfile.kode_pos}` : '';
  const alamatLine1 = [jalan, kodePos].filter(Boolean).join(', ');
  if (alamatLine1) {
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(alamatLine1, textStartX, yPos, { align: 'center' });
    yPos += 5;
  }

  // Kelurahan, Kecamatan, Kabupaten, Provinsi
  const wilayah = [schoolProfile?.kelurahan, schoolProfile?.kecamatan, schoolProfile?.kabupaten, schoolProfile?.provinsi].filter(Boolean).join(', ');
  if (wilayah) {
    doc.setFontSize(9);
    doc.text(wilayah, textStartX, yPos, { align: 'center' });
    yPos += 5;
  }

  // Telp & Email
  const kontak = schoolProfile?.kontak ? `Telp: ${schoolProfile.kontak}` : '';
  const email = schoolProfile?.email ? `Email: ${schoolProfile.email}` : '';
  const kontakLine = [kontak, email].filter(Boolean).join('  |  ');
  if (kontakLine) {
    doc.setFontSize(9);
    doc.text(kontakLine, textStartX, yPos, { align: 'center' });
    yPos += 5;
  }

  // NPSN
  if (schoolProfile?.npsn) {
    doc.setFontSize(9);
    doc.text(`NPSN: ${schoolProfile.npsn}`, textStartX, yPos, { align: 'center' });
    yPos += 5;
  }

  // Pastikan yPos cukup untuk logo
  if (logoUrl) {
    const logoBottom = 10 - 4 + logoSize + 2;
    if (yPos < logoBottom) yPos = logoBottom;
  }

  // Garis bawah kop
  doc.setLineWidth(0.5);
  doc.line(14, yPos, pageWidth - 14, yPos);
  yPos += 2;
  doc.setLineWidth(0.2);
  doc.line(14, yPos, pageWidth - 14, yPos);
  yPos += 6;

  // Judul dokumen
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(title.toUpperCase(), pageWidth / 2, yPos, { align: 'center' });
  yPos += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Tanggal Cetak: ${new Date().toLocaleDateString('id-ID')}`, 14, yPos);
  yPos += 6;

  // Tanda tangan / TTE kepala sekolah (jsPDF — hanya mode none & manual via image)
  const pageHeight = doc.internal.pageSize.getHeight();
  let signaturePosY = pageHeight - 45;
  if (yPos > signaturePosY - 10) signaturePosY = yPos + 15;

  const kota = schoolProfile?.kabupaten || '';
  const dateText = `${kota}${kota ? ', ' : ''}${new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}`;
  const jabatan = schoolProfile?.jenis_sekolah === 'Madrasah' ? 'Kepala Madrasah' : schoolProfile?.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah';
  const tteMode = schoolProfile?.tte_mode || 'none';

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(dateText, pageWidth - 30, signaturePosY, { align: 'center' });
  signaturePosY += 6;
  doc.text(jabatan, pageWidth - 30, signaturePosY, { align: 'center' });
  signaturePosY += 4;

  if (tteMode === 'manual' && schoolProfile?.ttd_manual_url) {
    try {
      doc.addImage(schoolProfile.ttd_manual_url, 'PNG', pageWidth - 50, signaturePosY, 40, 20);
      signaturePosY += 22;
    } catch(e) { signaturePosY += 20; }
  } else if (tteMode === 'barcode') {
    // QR tidak bisa dirender langsung di jsPDF — tulis keterangan
    doc.setFontSize(7);
    doc.setTextColor(100);
    doc.text('[TTE Barcode - lihat versi HTML]', pageWidth - 30, signaturePosY + 8, { align: 'center' });
    doc.setTextColor(0);
    signaturePosY += 18;
  } else {
    signaturePosY += 18;
  }

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text(schoolProfile?.kepala_sekolah || '(Nama)', pageWidth - 30, signaturePosY, { align: 'center' });
  if (schoolProfile?.nip_kepala_sekolah) {
    doc.setFont('helvetica', 'normal');
    signaturePosY += 5;
    doc.text(`${schoolProfile.nip_type_kepala_sekolah || 'NIP'}. ${schoolProfile.nip_kepala_sekolah}`, pageWidth - 30, signaturePosY, { align: 'center' });
  }

  return yPos;
};

// Fungsi untuk mengkonversi angka ke terbilang
export const numberToWords = (num) => {
  if (num === 0) return 'nol';
  
  const ones = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan'];
  const teens = ['sepuluh', 'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas', 'enam belas', 'tujuh belas', 'delapan belas', 'sembilan belas'];
  const tens = ['', '', 'dua puluh', 'tiga puluh', 'empat puluh', 'lima puluh', 'enam puluh', 'tujuh puluh', 'delapan puluh', 'sembilan puluh'];
  
  const convertLessThanThousand = (n) => {
    if (n === 0) return '';
    if (n < 10) return ones[n];
    if (n < 20) return teens[n - 10];
    if (n < 100) {
      const ten = Math.floor(n / 10);
      const one = n % 10;
      return tens[ten] + (one ? ' ' + ones[one] : '');
    }
    
    const hundred = Math.floor(n / 100);
    const rest = n % 100;
    const hundredWord = hundred === 1 ? 'seratus' : ones[hundred] + ' ratus';
    return hundredWord + (rest ? ' ' + convertLessThanThousand(rest) : '');
  };
  
  if (num < 1000) return convertLessThanThousand(num);
  
  if (num < 1000000) {
    const thousand = Math.floor(num / 1000);
    const rest = num % 1000;
    const thousandWord = thousand === 1 ? 'seribu' : convertLessThanThousand(thousand) + ' ribu';
    return thousandWord + (rest ? ' ' + convertLessThanThousand(rest) : '');
  }
  
  if (num < 1000000000) {
    const million = Math.floor(num / 1000000);
    const rest = num % 1000000;
    let result = convertLessThanThousand(million) + ' juta';
    if (rest >= 1000) {
      const thousand = Math.floor(rest / 1000);
      const lastRest = rest % 1000;
      if (thousand === 1) {
        result += ' seribu';
      } else {
        result += ' ' + convertLessThanThousand(thousand) + ' ribu';
      }
      if (lastRest) {
        result += ' ' + convertLessThanThousand(lastRest);
      }
    } else if (rest) {
      result += ' ' + convertLessThanThousand(rest);
    }
    return result;
  }
  
  return 'angka terlalu besar';
};