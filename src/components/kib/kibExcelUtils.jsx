import * as XLSX from 'xlsx';

const FIELDS_BY_TYPE = {
  A: ['kode_barang','nama_barang','no_register','luas','tahun_pengadaan','letak_lokasi','hak_tanah','tgl_sertifikat','no_sertifikat','penggunaan','asal_usul','harga','kondisi','keterangan'],
  B: ['kode_barang','nama_barang','no_register','merk_tipe','ukuran_cc','bahan','tahun_pengadaan','no_pabrik','no_polisi','asal_usul','letak_lokasi','kondisi','harga','keterangan'],
  C: ['kode_barang','nama_barang','no_register','kondisi_fisik','luas','letak_lokasi','tingkat','beton','tgl_dokumen','no_dokumen','status_tanah','asal_usul','tahun_pengadaan','kondisi','harga','keterangan'],
  D: ['kode_barang','nama_barang','no_register','konstruksi_spesifikasi','panjang','lebar','luas','letak_lokasi','tgl_dokumen','no_dokumen','asal_usul','tahun_pengadaan','kondisi','harga','keterangan'],
  E: ['kode_barang','nama_barang','no_register','judul_pengarang','kesenian_bahan_asal','hewan_tumbuhan_spesies','jumlah','asal_usul','tahun_pengadaan','letak_lokasi','kondisi','harga','keterangan'],
  F: ['kode_barang','nama_barang','fisik_bangunan','luas','letak_lokasi','status_tanah','tgl_mulai_konstruksi','no_kode_tanah_kib_a','nilai_kontrak','persentase_fisik','asal_usul','harga','keterangan'],
};

const LABELS = {
  kode_barang: 'Kode Barang', nama_barang: 'Nama/Jenis Barang', no_register: 'No. Register',
  luas: 'Luas (m²)', tahun_pengadaan: 'Tahun Pengadaan', letak_lokasi: 'Letak/Lokasi',
  hak_tanah: 'Hak Tanah', tgl_sertifikat: 'Tgl Sertifikat', no_sertifikat: 'No. Sertifikat',
  penggunaan: 'Penggunaan', asal_usul: 'Asal Usul', harga: 'Harga (Rp)', kondisi: 'Kondisi (Baik/Kurang Baik/Rusak Berat)',
  keterangan: 'Keterangan', merk_tipe: 'Merk/Tipe', ukuran_cc: 'Ukuran/CC', bahan: 'Bahan',
  no_pabrik: 'No. Pabrik/Mesin', no_polisi: 'No. Polisi/BPKB', kondisi_fisik: 'Kondisi Fisik',
  tingkat: 'Tingkat (Y/T)', beton: 'Beton (Y/T)', tgl_dokumen: 'Tgl Dokumen', no_dokumen: 'No. Dokumen',
  status_tanah: 'Status Tanah', konstruksi_spesifikasi: 'Konstruksi/Spesifikasi',
  panjang: 'Panjang (m)', lebar: 'Lebar (m)', judul_pengarang: 'Judul/Pengarang (Buku)',
  kesenian_bahan_asal: 'Bahan/Asal (Kesenian)', hewan_tumbuhan_spesies: 'Spesies (Hewan/Tumbuhan)',
  jumlah: 'Jumlah', fisik_bangunan: 'Fisik Bangunan (Tingkat/Beton)',
  tgl_mulai_konstruksi: 'Tgl Mulai Konstruksi', no_kode_tanah_kib_a: 'No. Kode Tanah (KIB A)',
  nilai_kontrak: 'Nilai Kontrak (Rp)', persentase_fisik: '% Fisik',
};

export function downloadKIBTemplate(kibType) {
  const fields = FIELDS_BY_TYPE[kibType] || [];
  const headers = fields.map(f => LABELS[f] || f);
  const ws = XLSX.utils.aoa_to_sheet([headers]);

  // Style header row width
  ws['!cols'] = headers.map(() => ({ wch: 22 }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, `KIB ${kibType}`);
  XLSX.writeFile(wb, `Template_KIB_${kibType}.xlsx`);
}

export function parseKIBExcel(kibType, file) {
  return new Promise((resolve, reject) => {
    const fields = FIELDS_BY_TYPE[kibType] || [];
    const headers = fields.map(f => LABELS[f] || f);

    const reader = new FileReader();
    reader.onload = (e) => {
      const wb = XLSX.read(e.target.result, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });

      if (rows.length < 2) return resolve([]);

      const dataRows = rows.slice(1).filter(r => r.some(c => c !== undefined && c !== ''));
      const result = dataRows.map(row => {
        const obj = { kib_type: kibType };
        fields.forEach((field, i) => {
          const val = row[i];
          if (val !== undefined && val !== '') {
            if (field === 'harga' || field === 'nilai_kontrak') {
              obj[field] = parseFloat(String(val).replace(/[^0-9.]/g, '')) || 0;
            } else {
              obj[field] = String(val);
            }
          }
        });
        return obj;
      });
      resolve(result);
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}