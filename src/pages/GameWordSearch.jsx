import React, { useState, useEffect } from 'react';
import useSchoolJenjang from '@/hooks/useSchoolJenjang';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/ui/PageHeader';
import { RotateCcw, Trophy, Sparkles } from 'lucide-react';

const WORD_BANK = [
  // 200 kata dengan kategori
  { word: 'MATEMATIKA', hint: 'Ilmu hitung', category: 'Pelajaran' },
  { word: 'INDONESIA', hint: 'Negara kita', category: 'Geografi' },
  { word: 'KOMPUTER', hint: 'Alat elektronik', category: 'Teknologi' },
  { word: 'SEKOLAH', hint: 'Tempat belajar', category: 'Pendidikan' },
  { word: 'GURU', hint: 'Pendidik', category: 'Profesi' },
  { word: 'SISWA', hint: 'Pelajar', category: 'Pendidikan' },
  { word: 'BUKU', hint: 'Sumber ilmu', category: 'Alat Tulis' },
  { word: 'PENSIL', hint: 'Alat tulis', category: 'Alat Tulis' },
  { word: 'KERTAS', hint: 'Media tulis', category: 'Alat Tulis' },
  { word: 'MATAHARI', hint: 'Pusat tata surya', category: 'Alam' },
  { word: 'BULAN', hint: 'Satelit bumi', category: 'Alam' },
  { word: 'BINTANG', hint: 'Di langit malam', category: 'Alam' },
  { word: 'AWAN', hint: 'Di langit', category: 'Alam' },
  { word: 'HUJAN', hint: 'Air dari langit', category: 'Cuaca' },
  { word: 'PETIR', hint: 'Kilat', category: 'Cuaca' },
  { word: 'ANGIN', hint: 'Udara bergerak', category: 'Cuaca' },
  { word: 'GUNUNG', hint: 'Tinggi menjulang', category: 'Geografi' },
  { word: 'LAUT', hint: 'Air asin', category: 'Geografi' },
  { word: 'SUNGAI', hint: 'Air mengalir', category: 'Geografi' },
  { word: 'DANAU', hint: 'Air tenang', category: 'Geografi' },
  { word: 'HUTAN', hint: 'Banyak pohon', category: 'Alam' },
  { word: 'POHON', hint: 'Tumbuhan besar', category: 'Tumbuhan' },
  { word: 'BUNGA', hint: 'Indah berwarna', category: 'Tumbuhan' },
  { word: 'DAUN', hint: 'Hijau fotosintesis', category: 'Tumbuhan' },
  { word: 'AKAR', hint: 'Di dalam tanah', category: 'Tumbuhan' },
  { word: 'BATANG', hint: 'Tegak lurus', category: 'Tumbuhan' },
  { word: 'KUCING', hint: 'Hewan peliharaan', category: 'Hewan' },
  { word: 'ANJING', hint: 'Hewan setia', category: 'Hewan' },
  { word: 'BURUNG', hint: 'Hewan terbang', category: 'Hewan' },
  { word: 'IKAN', hint: 'Hewan air', category: 'Hewan' },
  { word: 'AYAM', hint: 'Unggas', category: 'Hewan' },
  { word: 'SAPI', hint: 'Hewan ternak', category: 'Hewan' },
  { word: 'KAMBING', hint: 'Hewan mamalia', category: 'Hewan' },
  { word: 'GAJAH', hint: 'Hewan besar', category: 'Hewan' },
  { word: 'HARIMAU', hint: 'Raja hutan', category: 'Hewan' },
  { word: 'SINGA', hint: 'Raja rimba', category: 'Hewan' },
  { word: 'JERAPAH', hint: 'Leher panjang', category: 'Hewan' },
  { word: 'MOBIL', hint: 'Kendaraan roda empat', category: 'Transportasi' },
  { word: 'MOTOR', hint: 'Kendaraan roda dua', category: 'Transportasi' },
  { word: 'SEPEDA', hint: 'Kendaraan kayuh', category: 'Transportasi' },
  { word: 'PESAWAT', hint: 'Terbang di udara', category: 'Transportasi' },
  { word: 'KAPAL', hint: 'Berlayar di laut', category: 'Transportasi' },
  { word: 'KERETA', hint: 'Di rel', category: 'Transportasi' },
  { word: 'BUS', hint: 'Angkutan umum', category: 'Transportasi' },
  { word: 'RUMAH', hint: 'Tempat tinggal', category: 'Bangunan' },
  { word: 'GEDUNG', hint: 'Bangunan tinggi', category: 'Bangunan' },
  { word: 'JEMBATAN', hint: 'Penghubung', category: 'Bangunan' },
  { word: 'JALAN', hint: 'Untuk dilalui', category: 'Infrastruktur' },
  { word: 'MERAH', hint: 'Warna', category: 'Warna' },
  { word: 'HIJAU', hint: 'Warna daun', category: 'Warna' },
  { word: 'BIRU', hint: 'Warna langit', category: 'Warna' },
  { word: 'KUNING', hint: 'Warna matahari', category: 'Warna' },
  { word: 'PUTIH', hint: 'Warna bersih', category: 'Warna' },
  { word: 'HITAM', hint: 'Warna gelap', category: 'Warna' },
  { word: 'ORANGE', hint: 'Warna jeruk', category: 'Warna' },
  { word: 'UNGU', hint: 'Warna terong', category: 'Warna' },
  { word: 'COKLAT', hint: 'Warna tanah', category: 'Warna' },
  { word: 'PINK', hint: 'Warna merah muda', category: 'Warna' },
  { word: 'NASI', hint: 'Makanan pokok', category: 'Makanan' },
  { word: 'ROTI', hint: 'Makanan dari gandum', category: 'Makanan' },
  { word: 'MIE', hint: 'Makanan berkuah', category: 'Makanan' },
  { word: 'SATE', hint: 'Makanan tusuk', category: 'Makanan' },
  { word: 'SOTO', hint: 'Makanan sup', category: 'Makanan' },
  { word: 'GADO', hint: 'Sayur campur', category: 'Makanan' },
  { word: 'RENDANG', hint: 'Makanan Padang', category: 'Makanan' },
  { word: 'BAKSO', hint: 'Bola daging', category: 'Makanan' },
  { word: 'APEL', hint: 'Buah merah', category: 'Buah' },
  { word: 'JERUK', hint: 'Buah vitamin C', category: 'Buah' },
  { word: 'PISANG', hint: 'Buah kuning', category: 'Buah' },
  { word: 'MANGGA', hint: 'Buah manis', category: 'Buah' },
  { word: 'ANGGUR', hint: 'Buah bulat kecil', category: 'Buah' },
  { word: 'MELON', hint: 'Buah besar', category: 'Buah' },
  { word: 'SEMANGKA', hint: 'Buah merah dalam', category: 'Buah' },
  { word: 'DURIAN', hint: 'Raja buah', category: 'Buah' },
  { word: 'BOLA', hint: 'Bulat untuk main', category: 'Olahraga' },
  { word: 'RAKET', hint: 'Alat badminton', category: 'Olahraga' },
  { word: 'SEPATU', hint: 'Alas kaki', category: 'Pakaian' },
  { word: 'BAJU', hint: 'Pakaian atas', category: 'Pakaian' },
  { word: 'CELANA', hint: 'Pakaian bawah', category: 'Pakaian' },
  { word: 'TOPI', hint: 'Penutup kepala', category: 'Pakaian' },
  { word: 'KACAMATA', hint: 'Alat bantu lihat', category: 'Aksesoris' },
  { word: 'JAM', hint: 'Penunjuk waktu', category: 'Aksesoris' },
  { word: 'TAS', hint: 'Wadah barang', category: 'Aksesoris' },
  { word: 'DOMPET', hint: 'Simpan uang', category: 'Aksesoris' },
  { word: 'TELEVISI', hint: 'Alat elektronik', category: 'Elektronik' },
  { word: 'RADIO', hint: 'Alat dengar', category: 'Elektronik' },
  { word: 'TELEPON', hint: 'Alat komunikasi', category: 'Elektronik' },
  { word: 'KULKAS', hint: 'Alat pendingin', category: 'Elektronik' },
  { word: 'KIPAS', hint: 'Alat angin', category: 'Elektronik' },
  { word: 'LAMPU', hint: 'Alat penerang', category: 'Elektronik' },
  { word: 'MEJA', hint: 'Furniture', category: 'Perabotan' },
  { word: 'KURSI', hint: 'Tempat duduk', category: 'Perabotan' },
  { word: 'LEMARI', hint: 'Simpan pakaian', category: 'Perabotan' },
  { word: 'KASUR', hint: 'Tempat tidur', category: 'Perabotan' },
  { word: 'BANTAL', hint: 'Alas kepala', category: 'Perabotan' },
  { word: 'SELIMUT', hint: 'Penghangat', category: 'Perabotan' },
  { word: 'PIRING', hint: 'Wadah makan', category: 'Peralatan' },
  { word: 'SENDOK', hint: 'Alat makan', category: 'Peralatan' },
  { word: 'GARPU', hint: 'Alat tusuk', category: 'Peralatan' },
  { word: 'GELAS', hint: 'Wadah minum', category: 'Peralatan' },
  { word: 'PANCI', hint: 'Alat masak', category: 'Peralatan' },
  { word: 'WAJAN', hint: 'Alat goreng', category: 'Peralatan' },
  { word: 'PISAU', hint: 'Alat potong', category: 'Peralatan' },
  { word: 'SAPU', hint: 'Alat bersih', category: 'Peralatan' },
  { word: 'EMBER', hint: 'Wadah air', category: 'Peralatan' },
  { word: 'KAIN', hint: 'Bahan pakaian', category: 'Bahan' },
  { word: 'KAYU', hint: 'Bahan keras', category: 'Bahan' },
  { word: 'BATU', hint: 'Benda keras', category: 'Bahan' },
  { word: 'PLASTIK', hint: 'Bahan sintetis', category: 'Bahan' },
  { word: 'KARET', hint: 'Bahan elastis', category: 'Bahan' },
  { word: 'BESI', hint: 'Logam kuat', category: 'Bahan' },
  { word: 'EMAS', hint: 'Logam mulia', category: 'Bahan' },
  { word: 'PERAK', hint: 'Logam putih', category: 'Bahan' },
  { word: 'TEMBAGA', hint: 'Logam coklat', category: 'Bahan' },
  { word: 'SATU', hint: 'Angka pertama', category: 'Angka' },
  { word: 'DUA', hint: 'Angka kedua', category: 'Angka' },
  { word: 'TIGA', hint: 'Angka ketiga', category: 'Angka' },
  { word: 'EMPAT', hint: 'Angka keempat', category: 'Angka' },
  { word: 'LIMA', hint: 'Angka kelima', category: 'Angka' },
  { word: 'ENAM', hint: 'Angka keenam', category: 'Angka' },
  { word: 'TUJUH', hint: 'Angka ketujuh', category: 'Angka' },
  { word: 'DELAPAN', hint: 'Angka kedelapan', category: 'Angka' },
  { word: 'SEMBILAN', hint: 'Angka kesembilan', category: 'Angka' },
  { word: 'SEPULUH', hint: 'Angka kesepuluh', category: 'Angka' },
  { word: 'SENIN', hint: 'Hari pertama', category: 'Hari' },
  { word: 'SELASA', hint: 'Hari kedua', category: 'Hari' },
  { word: 'RABU', hint: 'Hari ketiga', category: 'Hari' },
  { word: 'KAMIS', hint: 'Hari keempat', category: 'Hari' },
  { word: 'JUMAT', hint: 'Hari kelima', category: 'Hari' },
  { word: 'SABTU', hint: 'Hari keenam', category: 'Hari' },
  { word: 'MINGGU', hint: 'Hari ketujuh', category: 'Hari' },
  { word: 'JANUARI', hint: 'Bulan pertama', category: 'Bulan' },
  { word: 'FEBRUARI', hint: 'Bulan kedua', category: 'Bulan' },
  { word: 'MARET', hint: 'Bulan ketiga', category: 'Bulan' },
  { word: 'APRIL', hint: 'Bulan keempat', category: 'Bulan' },
  { word: 'MEI', hint: 'Bulan kelima', category: 'Bulan' },
  { word: 'JUNI', hint: 'Bulan keenam', category: 'Bulan' },
  { word: 'JULI', hint: 'Bulan ketujuh', category: 'Bulan' },
  { word: 'AGUSTUS', hint: 'Bulan kedelapan', category: 'Bulan' },
  { word: 'SEPTEMBER', hint: 'Bulan kesembilan', category: 'Bulan' },
  { word: 'OKTOBER', hint: 'Bulan kesepuluh', category: 'Bulan' },
  { word: 'NOVEMBER', hint: 'Bulan kesebelas', category: 'Bulan' },
  { word: 'DESEMBER', hint: 'Bulan kedua belas', category: 'Bulan' },
  { word: 'PAGI', hint: 'Waktu dini hari', category: 'Waktu' },
  { word: 'SIANG', hint: 'Waktu tengah hari', category: 'Waktu' },
  { word: 'SORE', hint: 'Waktu petang', category: 'Waktu' },
  { word: 'MALAM', hint: 'Waktu gelap', category: 'Waktu' },
  { word: 'UTARA', hint: 'Arah mata angin', category: 'Arah' },
  { word: 'SELATAN', hint: 'Arah berlawanan utara', category: 'Arah' },
  { word: 'TIMUR', hint: 'Arah matahari terbit', category: 'Arah' },
  { word: 'BARAT', hint: 'Arah matahari terbenam', category: 'Arah' },
  { word: 'ATAS', hint: 'Posisi tinggi', category: 'Posisi' },
  { word: 'BAWAH', hint: 'Posisi rendah', category: 'Posisi' },
  { word: 'KANAN', hint: 'Posisi samping', category: 'Posisi' },
  { word: 'KIRI', hint: 'Posisi berlawanan kanan', category: 'Posisi' },
  { word: 'DEPAN', hint: 'Posisi muka', category: 'Posisi' },
  { word: 'BELAKANG', hint: 'Posisi berlawanan depan', category: 'Posisi' },
  { word: 'DALAM', hint: 'Posisi interior', category: 'Posisi' },
  { word: 'LUAR', hint: 'Posisi eksterior', category: 'Posisi' },
  { word: 'JAUH', hint: 'Jarak panjang', category: 'Jarak' },
  { word: 'DEKAT', hint: 'Jarak pendek', category: 'Jarak' },
  { word: 'BESAR', hint: 'Ukuran luas', category: 'Ukuran' },
  { word: 'KECIL', hint: 'Ukuran sempit', category: 'Ukuran' },
  { word: 'TINGGI', hint: 'Ukuran vertikal', category: 'Ukuran' },
  { word: 'RENDAH', hint: 'Ukuran pendek', category: 'Ukuran' },
  { word: 'PANJANG', hint: 'Ukuran horizontal', category: 'Ukuran' },
  { word: 'PENDEK', hint: 'Ukuran singkat', category: 'Ukuran' },
  { word: 'TEBAL', hint: 'Ukuran gemuk', category: 'Ukuran' },
  { word: 'TIPIS', hint: 'Ukuran ramping', category: 'Ukuran' },
  { word: 'LEBAR', hint: 'Ukuran luas samping', category: 'Ukuran' },
  { word: 'SEMPIT', hint: 'Ukuran kecil samping', category: 'Ukuran' },
  { word: 'BAIK', hint: 'Sifat positif', category: 'Sifat' },
  { word: 'BURUK', hint: 'Sifat negatif', category: 'Sifat' },
  { word: 'CEPAT', hint: 'Kecepatan tinggi', category: 'Sifat' },
  { word: 'LAMBAT', hint: 'Kecepatan rendah', category: 'Sifat' },
  { word: 'KERAS', hint: 'Tekstur kuat', category: 'Sifat' },
  { word: 'LUNAK', hint: 'Tekstur lembut', category: 'Sifat' },
  { word: 'PANAS', hint: 'Suhu tinggi', category: 'Suhu' },
  { word: 'DINGIN', hint: 'Suhu rendah', category: 'Suhu' },
  { word: 'HANGAT', hint: 'Suhu sedang', category: 'Suhu' },
  { word: 'SEJUK', hint: 'Suhu nyaman', category: 'Suhu' },
  { word: 'TERANG', hint: 'Cahaya banyak', category: 'Cahaya' },
  { word: 'GELAP', hint: 'Cahaya sedikit', category: 'Cahaya' },
  { word: 'BERSIH', hint: 'Tidak kotor', category: 'Kebersihan' },
  { word: 'KOTOR', hint: 'Tidak bersih', category: 'Kebersihan' },
  { word: 'KERING', hint: 'Tidak basah', category: 'Kelembaban' },
  { word: 'BASAH', hint: 'Tidak kering', category: 'Kelembaban' },
  { word: 'MANIS', hint: 'Rasa gula', category: 'Rasa' },
  { word: 'ASIN', hint: 'Rasa garam', category: 'Rasa' },
  { word: 'ASAM', hint: 'Rasa jeruk', category: 'Rasa' },
  { word: 'PAHIT', hint: 'Rasa tidak enak', category: 'Rasa' },
  // Tambahan kata pendek (SD ≤5)
  { word: 'PITA', hint: 'Penghias rambut', category: 'Aksesoris' },
  { word: 'SIKU', hint: 'Bagian lengan', category: 'Tubuh' },
  { word: 'BAHU', hint: 'Bagian pundak', category: 'Tubuh' },
  { word: 'KUKU', hint: 'Ujung jari', category: 'Tubuh' },
  { word: 'LUKA', hint: 'Bekas cedera', category: 'Tubuh' },
  { word: 'DADA', hint: 'Bagian depan tubuh', category: 'Tubuh' },
  { word: 'PAHA', hint: 'Bagian atas kaki', category: 'Tubuh' },
  { word: 'BULU', hint: 'Rambut halus', category: 'Tubuh' },
  { word: 'SAAT', hint: 'Waktu singkat', category: 'Waktu' },
  { word: 'LAMA', hint: 'Waktu panjang', category: 'Waktu' },
  { word: 'USAI', hint: 'Sudah selesai', category: 'Waktu' },
  { word: 'BARU', hint: 'Belum lama ada', category: 'Sifat' },
  { word: 'LAGI', hint: 'Mengulang', category: 'Sifat' },
  { word: 'SAMA', hint: 'Tidak berbeda', category: 'Sifat' },
  { word: 'ACAK', hint: 'Tidak beraturan', category: 'Sifat' },
  { word: 'POLA', hint: 'Motif berulang', category: 'Sifat' },
  { word: 'TIBA', hint: 'Datang', category: 'Sifat' },
  { word: 'MUKA', hint: 'Wajah', category: 'Tubuh' },
  { word: 'BIJI', hint: 'Bibit tumbuhan', category: 'Tumbuhan' },
  { word: 'BUAH', hint: 'Hasil tumbuhan', category: 'Tumbuhan' },
  { word: 'BUSA', hint: 'Gelembung sabun', category: 'Bahan' },
  { word: 'SAPI', hint: 'Hewan ternak', category: 'Hewan' },
  { word: 'TAHU', hint: 'Makanan dari kedelai', category: 'Makanan' },
  { word: 'MISO', hint: 'Pasta kedelai Jepang', category: 'Makanan' },
  { word: 'AGAR', hint: 'Gel dari rumput laut', category: 'Makanan' },
  { word: 'SUSU', hint: 'Minuman bergizi', category: 'Makanan' },
  { word: 'TUNA', hint: 'Jenis ikan laut', category: 'Hewan' },
  { word: 'KOPI', hint: 'Minuman hitam hangat', category: 'Minuman' },
  { word: 'TELA', hint: 'Ubi kayu', category: 'Makanan' },
  { word: 'NORI', hint: 'Rumput laut kering', category: 'Makanan' },
  { word: 'JAMU', hint: 'Minuman herbal tradisional', category: 'Minuman' },
  { word: 'MOCI', hint: 'Kue Jepang dari ketan', category: 'Makanan' },
  { word: 'BIKA', hint: 'Kue tradisional', category: 'Makanan' },
  { word: 'TOGE', hint: 'Kecambah kacang', category: 'Sayuran' },
  { word: 'LABU', hint: 'Sayuran besar bulat', category: 'Sayuran' },
  { word: 'UBAR', hint: 'Mengobati', category: 'Sifat' },
  // Tambahan kata sedang (SMP 6-7)
  { word: 'ABJAD', hint: 'Urutan huruf', category: 'Pendidikan' },
  { word: 'BIDANG', hint: 'Area atau subjek', category: 'Pendidikan' },
  { word: 'CABANG', hint: 'Bagian pohon', category: 'Tumbuhan' },
  { word: 'DAHLIA', hint: 'Bunga cantik', category: 'Tumbuhan' },
  { word: 'EMBUNG', hint: 'Kolam penampung air', category: 'Geografi' },
  { word: 'FAKTOR', hint: 'Hal yang mempengaruhi', category: 'Pendidikan' },
  { word: 'GANDENG', hint: 'Bersatu', category: 'Sifat' },
  { word: 'HASRAT', hint: 'Keinginan kuat', category: 'Sifat' },
  { word: 'IMPIAN', hint: 'Cita-cita', category: 'Sifat' },
  { word: 'JAGUNG', hint: 'Tanaman pangan', category: 'Sayuran' },
  { word: 'KARANG', hint: 'Terumbu laut', category: 'Geografi' },
  { word: 'LADANG', hint: 'Lahan pertanian', category: 'Geografi' },
  { word: 'MANFAAT', hint: 'Kegunaan', category: 'Sifat' },
  { word: 'NARASI', hint: 'Cerita', category: 'Pendidikan' },
  { word: 'OPNAME', hint: 'Rawat inap', category: 'Kesehatan' },
  { word: 'PASANG', hint: 'Air laut naik', category: 'Geografi' },
  { word: 'QORBAN', hint: 'Hewan kurban', category: 'Budaya' },
  { word: 'RAPOR', hint: 'Buku nilai', category: 'Pendidikan' },
  { word: 'SAWAH', hint: 'Ladang padi', category: 'Geografi' },
  { word: 'TEGUH', hint: 'Kuat berpendirian', category: 'Sifat' },
  { word: 'ULANG', hint: 'Melakukan lagi', category: 'Sifat' },
  { word: 'VAKSIN', hint: 'Pencegah penyakit', category: 'Kesehatan' },
  { word: 'WAJIB', hint: 'Harus dilakukan', category: 'Sifat' },
  { word: 'XAMPU', hint: 'Sabun rambut', category: 'Peralatan' },
  { word: 'YAKNI', hint: 'Yaitu', category: 'Bahasa' },
  { word: 'ZAITUN', hint: 'Buah berlemak', category: 'Makanan' },
  { word: 'ANTENA', hint: 'Penangkap sinyal', category: 'Elektronik' },
  { word: 'BATERAI', hint: 'Sumber daya listrik', category: 'Elektronik' },
  { word: 'CANGGIH', hint: 'Sangat modern', category: 'Teknologi' },
  { word: 'DAKWAH', hint: 'Penyebaran agama', category: 'Budaya' },
  { word: 'EKSPOR', hint: 'Jual ke luar negeri', category: 'Ekonomi' },
  { word: 'FRANCO', hint: 'Ongkir ditanggung', category: 'Ekonomi' },
  { word: 'GARANSI', hint: 'Jaminan produk', category: 'Ekonomi' },
  { word: 'HEMAT', hint: 'Tidak boros', category: 'Sifat' },
  { word: 'IMPOR', hint: 'Beli dari luar negeri', category: 'Ekonomi' },
  // Tambahan kata panjang (SMA ≥8)
  { word: 'AKSELERASI', hint: 'Percepatan', category: 'Fisika' },
  { word: 'BIODIVERSITAS', hint: 'Keanekaragaman hayati', category: 'Biologi' },
  { word: 'CHROMATOGRAFI', hint: 'Teknik pemisahan zat', category: 'Kimia' },
  { word: 'DEMOKRATIS', hint: 'Cara pemerintahan rakyat', category: 'Sosial' },
  { word: 'EKOSISTEM', hint: 'Kesatuan alam', category: 'Biologi' },
  { word: 'FOTOSINTESIS', hint: 'Proses daun membuat makanan', category: 'Biologi' },
  { word: 'GEOPOLITIK', hint: 'Politik berdasarkan wilayah', category: 'Sosial' },
  { word: 'HOLOKAUST', hint: 'Pembantaian massal', category: 'Sejarah' },
  { word: 'IMAJINASI', hint: 'Daya khayal', category: 'Bahasa' },
  { word: 'KAPITALISME', hint: 'Sistem ekonomi modal', category: 'Sosial' },
  { word: 'LIBERALISME', hint: 'Paham kebebasan', category: 'Sosial' },
  { word: 'METABOLISME', hint: 'Proses kimia tubuh', category: 'Biologi' },
  { word: 'NASIONALISME', hint: 'Cinta tanah air', category: 'Sosial' },
  { word: 'OKSIGENASI', hint: 'Pemberian oksigen', category: 'Biologi' },
  { word: 'PARADIGMA', hint: 'Kerangka berpikir', category: 'Ilmu' },
  { word: 'QUANTUM', hint: 'Satuan energi minimum', category: 'Fisika' },
  { word: 'RADIOLOGI', hint: 'Ilmu pencitraan medis', category: 'Medis' },
  { word: 'SOSIALISASI', hint: 'Proses adaptasi sosial', category: 'Sosial' },
  { word: 'TRANSPARANSI', hint: 'Keterbukaan informasi', category: 'Sosial' },
  { word: 'URBANISASI', hint: 'Perpindahan ke kota', category: 'Sosial' },
  { word: 'VISKOSITAS', hint: 'Kekentalan cairan', category: 'Fisika' },
  { word: 'WAWANCARA', hint: 'Tanya jawab terstruktur', category: 'Bahasa' },
  { word: 'XENOFOBIA', hint: 'Ketakutan terhadap asing', category: 'Sosial' },
  { word: 'YURISDIKSI', hint: 'Wilayah hukum', category: 'Hukum' },
  { word: 'ZOOPLANKTON', hint: 'Hewan plankton', category: 'Biologi' },
  { word: 'ANTIBIOTIK', hint: 'Obat pembunuh bakteri', category: 'Medis' },
  { word: 'BIOTEKNOLOGI', hint: 'Teknologi berbasis biologi', category: 'Ilmu' },
  { word: 'DESENTRALISASI', hint: 'Pelimpahan kewenangan', category: 'Sosial' },
  { word: 'EKUILIBRIUM', hint: 'Keseimbangan', category: 'Fisika' },
  { word: 'FERMENTASI', hint: 'Penguraian oleh bakteri', category: 'Biologi' },
  { word: 'GRAVITASI', hint: 'Gaya tarik bumi', category: 'Fisika' },
  { word: 'HISTORIOGRAFI', hint: 'Penulisan sejarah', category: 'Sejarah' },
  { word: 'INDUSTRIALISASI', hint: 'Pembangunan industri', category: 'Ekonomi' },
];

// Level by word length: ≤5 chars = SD, 6-7 = SMP, 8+ = SMA
const getWordLevel = (word) => {
  const len = word.length;
  if (len <= 5) return 'SD';
  if (len <= 7) return 'SMP';
  return 'SMA';
};

const filterByJenjang = (items, jenjang) => {
  const filtered = items.filter(w => getWordLevel(w.word) === jenjang);
  return filtered.length >= 10 ? filtered : items;
};

export default function GameWordSearch() {
  const jenjang = useSchoolJenjang();
  const [gameState, setGameState] = useState('menu');
  const [grid, setGrid] = useState([]);
  const [words, setWords] = useState([]);
  const [foundWords, setFoundWords] = useState([]);
  const [selectedCells, setSelectedCells] = useState([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(180);
  const gridSize = 12;

  useEffect(() => {
    if (gameState === 'playing' && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && gameState === 'playing') {
      endGame();
    }
  }, [gameState, timeLeft]);

  const startGame = () => {
    const pool = filterByJenjang(WORD_BANK, jenjang);
    const selectedWords = [...pool]
      .sort(() => Math.random() - 0.5)
      .slice(0, 10)
      .map(w => w.word);
    
    const newGrid = generateGrid(selectedWords);
    setGrid(newGrid);
    setWords(selectedWords);
    setFoundWords([]);
    setSelectedCells([]);
    setScore(0);
    setTimeLeft(180);
    setGameState('playing');
  };

  const generateGrid = (wordList) => {
    const grid = Array(gridSize).fill().map(() => Array(gridSize).fill(''));
    
    wordList.forEach(word => {
      let placed = false;
      let attempts = 0;
      
      while (!placed && attempts < 100) {
        const direction = Math.floor(Math.random() * 3);
        const row = Math.floor(Math.random() * gridSize);
        const col = Math.floor(Math.random() * gridSize);
        
        if (canPlaceWord(grid, word, row, col, direction)) {
          placeWord(grid, word, row, col, direction);
          placed = true;
        }
        attempts++;
      }
    });
    
    for (let i = 0; i < gridSize; i++) {
      for (let j = 0; j < gridSize; j++) {
        if (grid[i][j] === '') {
          grid[i][j] = String.fromCharCode(65 + Math.floor(Math.random() * 26));
        }
      }
    }
    
    return grid;
  };

  const canPlaceWord = (grid, word, row, col, direction) => {
    const len = word.length;
    
    if (direction === 0 && col + len > gridSize) return false;
    if (direction === 1 && row + len > gridSize) return false;
    if (direction === 2 && (row + len > gridSize || col + len > gridSize)) return false;
    
    for (let i = 0; i < len; i++) {
      const r = direction === 1 || direction === 2 ? row + i : row;
      const c = direction === 0 || direction === 2 ? col + i : col;
      
      if (grid[r][c] !== '' && grid[r][c] !== word[i]) {
        return false;
      }
    }
    
    return true;
  };

  const placeWord = (grid, word, row, col, direction) => {
    for (let i = 0; i < word.length; i++) {
      const r = direction === 1 || direction === 2 ? row + i : row;
      const c = direction === 0 || direction === 2 ? col + i : col;
      grid[r][c] = word[i];
    }
  };

  const handleCellClick = (row, col) => {
    const cellKey = `${row}-${col}`;
    const index = selectedCells.findIndex(c => c === cellKey);
    
    if (index > -1) {
      setSelectedCells([]);
    } else {
      const newSelected = [...selectedCells, cellKey];
      setSelectedCells(newSelected);
      checkWord(newSelected);
    }
  };

  const checkWord = (cells) => {
    const word = cells.map(c => {
      const [r, col] = c.split('-').map(Number);
      return grid[r][col];
    }).join('');
    
    if (words.includes(word) && !foundWords.includes(word)) {
      setFoundWords([...foundWords, word]);
      setScore(score + word.length * 10);
      setSelectedCells([]);
      
      if (foundWords.length + 1 === words.length) {
        setTimeout(() => endGame(), 500);
      }
    }
  };

  const endGame = () => {
    setGameState('result');
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="container mx-auto max-w-6xl">
      <PageHeader
        title="Teka-Teki Cari Kata"
        description="Temukan kata-kata tersembunyi dalam grid huruf"
      />

      {gameState === 'menu' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-center text-2xl">Selamat Datang!</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <p className="text-gray-600">
              Cari dan temukan 10 kata yang tersembunyi dalam grid 12x12.
              Kata bisa tersusun secara horizontal, vertikal, atau diagonal!
            </p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="font-bold text-blue-600">Grid</div>
                <div>12 x 12 huruf</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="font-bold text-green-600">Kata</div>
                <div>10 kata tersembunyi</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="font-bold text-purple-600">Waktu</div>
                <div>3 menit</div>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <div className="font-bold text-orange-600">Skor</div>
                <div>10 poin per huruf</div>
              </div>
            </div>
            <Button onClick={startGame} size="lg" className="bg-gradient-to-r from-green-600 to-blue-600">
              <Sparkles className="w-5 h-5 mr-2" />
              Mulai Bermain
            </Button>
          </CardContent>
        </Card>
      )}

      {gameState === 'playing' && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Grid Pencarian</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}>
                  {grid.map((row, i) =>
                    row.map((cell, j) => (
                      <button
                        key={`${i}-${j}`}
                        onClick={() => handleCellClick(i, j)}
                        className={`aspect-square flex items-center justify-center text-sm font-bold rounded transition-all ${
                          selectedCells.includes(`${i}-${j}`)
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-100 hover:bg-gray-200'
                        }`}
                      >
                        {cell}
                      </button>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Info Permainan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-yellow-500" />
                    <span className="text-sm">Skor</span>
                  </div>
                  <span className="text-2xl font-bold">{score}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-blue-500" />
                    <span className="text-sm">Waktu</span>
                  </div>
                  <span className="text-2xl font-bold">{formatTime(timeLeft)}</span>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-2">
                    Ditemukan: {foundWords.length}/{words.length}
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full transition-all"
                      style={{ width: `${(foundWords.length / words.length) * 100}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Daftar Kata</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {words.map((word) => (
                    <div
                      key={word}
                      className={`p-2 rounded ${
                        foundWords.includes(word)
                          ? 'bg-green-100 text-green-800 line-through'
                          : 'bg-gray-50'
                      }`}
                    >
                      {word}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {gameState === 'result' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-center text-2xl">Permainan Selesai!</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <div className="text-6xl">🎊</div>
            <div>
              <div className="text-gray-600 mb-2">Skor Akhir</div>
              <div className="text-5xl font-bold text-green-600">{score}</div>
            </div>
            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-500">Kata Ditemukan</div>
                <div className="text-2xl font-bold">{foundWords.length}/{words.length}</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-500">Akurasi</div>
                <div className="text-2xl font-bold">{Math.round((foundWords.length / words.length) * 100)}%</div>
              </div>
            </div>
            <Button onClick={startGame} size="lg" className="bg-gradient-to-r from-green-600 to-blue-600">
              <RotateCcw className="w-5 h-5 mr-2" />
              Main Lagi
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}