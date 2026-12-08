const KIB_TITLES = {
  A: 'KARTU INVENTARIS BARANG (KIB) A - TANAH',
  B: 'KARTU INVENTARIS BARANG (KIB) B - PERALATAN DAN MESIN',
  C: 'KARTU INVENTARIS BARANG (KIB) C - GEDUNG DAN BANGUNAN',
  D: 'KARTU INVENTARIS BARANG (KIB) D - JALAN, IRIGASI, DAN JARINGAN',
  E: 'KARTU INVENTARIS BARANG (KIB) E - ASET TETAP LAINNYA',
  F: 'KARTU INVENTARIS BARANG (KIB) F - KONSTRUKSI DALAM PENGERJAAN',
};

const COLUMNS = {
  A: [
    { key: 'no', label: 'No.' },
    { key: 'kode_barang', label: 'Kode Barang' },
    { key: 'nama_barang', label: 'Nama/Jenis Barang' },
    { key: 'no_register', label: 'No. Register' },
    { key: 'luas', label: 'Luas (m²)' },
    { key: 'tahun_pengadaan', label: 'Thn Pengadaan' },
    { key: 'letak_lokasi', label: 'Letak/Lokasi' },
    { key: 'hak_tanah', label: 'Hak Tanah' },
    { key: 'tgl_sertifikat', label: 'Tgl Sertifikat' },
    { key: 'no_sertifikat', label: 'No. Sertifikat' },
    { key: 'penggunaan', label: 'Penggunaan' },
    { key: 'asal_usul', label: 'Asal Usul' },
    { key: 'harga', label: 'Harga (Rp)' },
    { key: 'keterangan', label: 'Keterangan' },
  ],
  B: [
    { key: 'no', label: 'No.' },
    { key: 'kode_barang', label: 'Kode Barang' },
    { key: 'nama_barang', label: 'Nama/Jenis Barang' },
    { key: 'no_register', label: 'No. Register' },
    { key: 'merk_tipe', label: 'Merk/Tipe' },
    { key: 'ukuran_cc', label: 'Ukuran/CC' },
    { key: 'bahan', label: 'Bahan' },
    { key: 'tahun_pengadaan', label: 'Thn Pengadaan' },
    { key: 'no_pabrik', label: 'No. Pabrik' },
    { key: 'no_polisi', label: 'No. Polisi/BPKB' },
    { key: 'asal_usul', label: 'Asal Usul' },
    { key: 'letak_lokasi', label: 'Lokasi' },
    { key: 'kondisi', label: 'Kondisi' },
    { key: 'harga', label: 'Harga (Rp)' },
    { key: 'keterangan', label: 'Keterangan' },
  ],
  C: [
    { key: 'no', label: 'No.' },
    { key: 'kode_barang', label: 'Kode Barang' },
    { key: 'nama_barang', label: 'Nama/Jenis Barang' },
    { key: 'no_register', label: 'No. Register' },
    { key: 'kondisi_fisik', label: 'Kondisi Fisik' },
    { key: 'luas', label: 'Luas (m²)' },
    { key: 'letak_lokasi', label: 'Lokasi' },
    { key: 'tingkat', label: 'Tingkat' },
    { key: 'beton', label: 'Beton' },
    { key: 'tgl_dokumen', label: 'Tgl Dokumen' },
    { key: 'no_dokumen', label: 'No. Dokumen' },
    { key: 'status_tanah', label: 'Status Tanah' },
    { key: 'asal_usul', label: 'Asal Usul' },
    { key: 'harga', label: 'Harga (Rp)' },
    { key: 'keterangan', label: 'Keterangan' },
  ],
  D: [
    { key: 'no', label: 'No.' },
    { key: 'kode_barang', label: 'Kode Barang' },
    { key: 'nama_barang', label: 'Nama/Jenis Barang' },
    { key: 'no_register', label: 'No. Register' },
    { key: 'konstruksi_spesifikasi', label: 'Konstruksi' },
    { key: 'panjang', label: 'Panjang (m)' },
    { key: 'lebar', label: 'Lebar (m)' },
    { key: 'luas', label: 'Luas (m²)' },
    { key: 'letak_lokasi', label: 'Lokasi' },
    { key: 'tgl_dokumen', label: 'Tgl Dokumen' },
    { key: 'no_dokumen', label: 'No. Dokumen' },
    { key: 'asal_usul', label: 'Asal Usul' },
    { key: 'kondisi', label: 'Kondisi' },
    { key: 'harga', label: 'Harga (Rp)' },
    { key: 'keterangan', label: 'Keterangan' },
  ],
  E: [
    { key: 'no', label: 'No.' },
    { key: 'kode_barang', label: 'Kode Barang' },
    { key: 'nama_barang', label: 'Nama/Jenis Barang' },
    { key: 'no_register', label: 'No. Register' },
    { key: 'judul_pengarang', label: 'Judul/Pengarang' },
    { key: 'kesenian_bahan_asal', label: 'Bahan/Asal' },
    { key: 'hewan_tumbuhan_spesies', label: 'Spesies' },
    { key: 'jumlah', label: 'Jumlah' },
    { key: 'asal_usul', label: 'Asal Usul' },
    { key: 'tahun_pengadaan', label: 'Thn Pengadaan' },
    { key: 'letak_lokasi', label: 'Lokasi' },
    { key: 'kondisi', label: 'Kondisi' },
    { key: 'harga', label: 'Harga (Rp)' },
    { key: 'keterangan', label: 'Keterangan' },
  ],
  F: [
    { key: 'no', label: 'No.' },
    { key: 'kode_barang', label: 'Kode Barang' },
    { key: 'nama_barang', label: 'Nama/Jenis Barang' },
    { key: 'fisik_bangunan', label: 'Fisik Bangunan' },
    { key: 'luas', label: 'Luas (m²)' },
    { key: 'letak_lokasi', label: 'Lokasi' },
    { key: 'status_tanah', label: 'Status Tanah' },
    { key: 'tgl_mulai_konstruksi', label: 'Tgl Mulai' },
    { key: 'no_kode_tanah_kib_a', label: 'No. Kode Tanah' },
    { key: 'nilai_kontrak', label: 'Nilai Kontrak (Rp)' },
    { key: 'persentase_fisik', label: '% Fisik' },
    { key: 'asal_usul', label: 'Asal Usul' },
    { key: 'harga', label: 'Harga (Rp)' },
    { key: 'keterangan', label: 'Keterangan' },
  ],
};

export function printKIB(kibType, items, schoolProfile) {
  const cols = COLUMNS[kibType] || [];
  const title = KIB_TITLES[kibType] || `KARTU INVENTARIS BARANG (KIB) ${kibType}`;
  const namaSekolah = schoolProfile?.nama_sekolah || '';
  const alamat = schoolProfile?.alamat || '';
  const totalHarga = items.reduce((s, i) => s + (Number(i.harga) || 0), 0);
  const kota = schoolProfile?.kabupaten || '';
  const kepalaSekolah = schoolProfile?.kepala_sekolah || '';
  const nipKepala = schoolProfile?.nip_kepala_sekolah || '';
  const jabatanKepala = schoolProfile?.jenis_sekolah === 'Madrasah' ? 'Kepala Madrasah' : schoolProfile?.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah';
  const tanggalCetak = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

  const rows = items.map((item, idx) =>
    cols.map(c => {
      if (c.key === 'no') return String(idx + 1);
      if (c.key === 'harga' || c.key === 'nilai_kontrak')
        return item[c.key] ? `Rp ${Number(item[c.key]).toLocaleString('id-ID')}` : '-';
      return item[c.key] || '-';
    })
  );

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${title}</title>
      <style>
        @page { size: A4 landscape; margin: 10mm 8mm; }
        body { font-family: Arial, sans-serif; font-size: 8pt; margin: 0; }
        .header { text-align: center; margin-bottom: 8px; }
        .header h2 { font-size: 11pt; font-weight: bold; margin: 0 0 2px; text-transform: uppercase; }
        .header p { font-size: 8pt; margin: 1px 0; }
        .divider { border-top: 2px solid #000; border-bottom: 1px solid #000; margin: 4px 0 8px; padding: 2px 0; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #1e40af; color: white; border: 1px solid #1e40af; padding: 3px 4px; text-align: center; font-size: 7.5pt; white-space: nowrap; }
        td { border: 1px solid #aaa; padding: 2px 4px; font-size: 7.5pt; vertical-align: top; }
        tr:nth-child(even) td { background: #eff6ff; }
        .total-row td { font-weight: bold; background: #dbeafe !important; }
        .footer { margin-top: 40px; display: flex; justify-content: flex-end; }
        .sign-box { text-align: center; width: 180px; font-size: 11px; }
        .sign-box p { margin: 0; }
        .sign-space { height: 60px; }
        .sign-name { font-weight: bold; font-size: 10px; }
        .sign-nip { font-size: 10px; font-weight: normal; }
      </style>
    </head>
    <body>
      <div class="header">
        <h2>${namaSekolah || 'SEKOLAH'}</h2>
        ${alamat ? `<p>${alamat}</p>` : ''}
        <div class="divider"></div>
        <h2>${title}</h2>
      </div>
      <table>
        <thead>
          <tr>${cols.map(c => `<th>${c.label}</th>`).join('')}</tr>
        </thead>
        <tbody>
          ${rows.map(r => `<tr>${r.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}
          <tr class="total-row">
            <td colspan="${cols.length - 2}" style="text-align:right">Total Harga:</td>
            <td>Rp ${totalHarga.toLocaleString('id-ID')}</td>
            <td></td>
          </tr>
        </tbody>
      </table>
      <div class="footer">
        <div class="sign-box">
          <p>${kota ? `${kota}, ` : ''}${tanggalCetak}</p>
          <p>${jabatanKepala},</p>
          <div class="sign-space"></div>
          <div class="sign-name">${kepalaSekolah || '(Nama)'}</div>
          ${nipKepala ? `<div class="sign-nip">NIP. ${nipKepala}</div>` : ''}
        </div>
      </div>
    </body>
    </html>
  `;

  const win = window.open('', '_blank');
  win.document.write(html);
  win.document.close();
  win.onload = () => { win.print(); };
}