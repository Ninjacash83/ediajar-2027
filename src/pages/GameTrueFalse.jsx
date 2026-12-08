import React, { useState, useEffect } from 'react';
import useSchoolJenjang from '@/hooks/useSchoolJenjang';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/ui/PageHeader';
import { RotateCcw, Trophy, Timer, CheckCircle, XCircle } from 'lucide-react';

const QUESTION_BANK = [
  // Matematika (40)
  { id: 1, question: '2 + 2 = 4', answer: true, category: 'Matematika' },
  { id: 2, question: '5 × 3 = 16', answer: false, category: 'Matematika' },
  { id: 3, question: '10 - 7 = 3', answer: true, category: 'Matematika' },
  { id: 4, question: '12 ÷ 4 = 4', answer: false, category: 'Matematika' },
  { id: 5, question: '8 + 9 = 17', answer: true, category: 'Matematika' },
  { id: 6, question: '6 × 7 = 42', answer: true, category: 'Matematika' },
  { id: 7, question: '20 - 13 = 6', answer: false, category: 'Matematika' },
  { id: 8, question: '18 ÷ 3 = 6', answer: true, category: 'Matematika' },
  { id: 9, question: '15 + 8 = 24', answer: false, category: 'Matematika' },
  { id: 10, question: '9 × 4 = 36', answer: true, category: 'Matematika' },
  { id: 11, question: '25 - 16 = 9', answer: true, category: 'Matematika' },
  { id: 12, question: '32 ÷ 8 = 3', answer: false, category: 'Matematika' },
  { id: 13, question: '7 + 14 = 21', answer: true, category: 'Matematika' },
  { id: 14, question: '11 × 5 = 55', answer: true, category: 'Matematika' },
  { id: 15, question: '30 - 19 = 12', answer: false, category: 'Matematika' },
  { id: 16, question: '45 ÷ 9 = 5', answer: true, category: 'Matematika' },
  { id: 17, question: '13 + 27 = 40', answer: true, category: 'Matematika' },
  { id: 18, question: '8 × 8 = 64', answer: true, category: 'Matematika' },
  { id: 19, question: '50 - 23 = 28', answer: false, category: 'Matematika' },
  { id: 20, question: '63 ÷ 7 = 9', answer: true, category: 'Matematika' },
  { id: 21, question: 'Segitiga memiliki 4 sisi', answer: false, category: 'Matematika' },
  { id: 22, question: 'Persegi memiliki 4 sudut siku-siku', answer: true, category: 'Matematika' },
  { id: 23, question: 'Lingkaran memiliki sudut', answer: false, category: 'Matematika' },
  { id: 24, question: 'Bilangan prima pertama adalah 2', answer: true, category: 'Matematika' },
  { id: 25, question: '1 + 1 = 3', answer: false, category: 'Matematika' },
  { id: 26, question: '100 ÷ 10 = 10', answer: true, category: 'Matematika' },
  { id: 27, question: '5 × 5 = 20', answer: false, category: 'Matematika' },
  { id: 28, question: '0 adalah bilangan genap', answer: true, category: 'Matematika' },
  { id: 29, question: '7 adalah bilangan genap', answer: false, category: 'Matematika' },
  { id: 30, question: 'Perkalian 0 dengan angka apapun hasilnya 0', answer: true, category: 'Matematika' },
  { id: 31, question: '50% = 1/2', answer: true, category: 'Matematika' },
  { id: 32, question: '25% = 1/3', answer: false, category: 'Matematika' },
  { id: 33, question: '1 meter = 100 cm', answer: true, category: 'Matematika' },
  { id: 34, question: '1 km = 100 meter', answer: false, category: 'Matematika' },
  { id: 35, question: '1 jam = 60 menit', answer: true, category: 'Matematika' },
  { id: 36, question: '1 hari = 12 jam', answer: false, category: 'Matematika' },
  { id: 37, question: 'Jumlah sudut segitiga = 180°', answer: true, category: 'Matematika' },
  { id: 38, question: 'Diameter lingkaran = jari-jari × 2', answer: true, category: 'Matematika' },
  { id: 39, question: 'Luas persegi = sisi × sisi', answer: true, category: 'Matematika' },
  { id: 40, question: 'Keliling lingkaran = 2πr', answer: true, category: 'Matematika' },

  // IPA (40)
  { id: 41, question: 'Matahari adalah bintang', answer: true, category: 'IPA' },
  { id: 42, question: 'Bulan adalah planet', answer: false, category: 'IPA' },
  { id: 43, question: 'Bumi berputar mengelilingi Matahari', answer: true, category: 'IPA' },
  { id: 44, question: 'Air mendidih pada suhu 50°C', answer: false, category: 'IPA' },
  { id: 45, question: 'Oksigen diperlukan untuk bernafas', answer: true, category: 'IPA' },
  { id: 46, question: 'Fotosintesis terjadi pada hewan', answer: false, category: 'IPA' },
  { id: 47, question: 'Jantung memompa darah', answer: true, category: 'IPA' },
  { id: 48, question: 'Tulang manusia berjumlah 100', answer: false, category: 'IPA' },
  { id: 49, question: 'Air terdiri dari H2O', answer: true, category: 'IPA' },
  { id: 50, question: 'Cahaya bergerak lebih cepat dari suara', answer: true, category: 'IPA' },
  { id: 51, question: 'Tanaman membutuhkan cahaya matahari', answer: true, category: 'IPA' },
  { id: 52, question: 'Garam larut dalam air', answer: true, category: 'IPA' },
  { id: 53, question: 'Gravitasi menarik benda ke bawah', answer: true, category: 'IPA' },
  { id: 54, question: 'Buaya adalah mamalia', answer: false, category: 'IPA' },
  { id: 55, question: 'Ikan bernafas dengan insang', answer: true, category: 'IPA' },
  { id: 56, question: 'Burung adalah reptil', answer: false, category: 'IPA' },
  { id: 57, question: 'Manusia memiliki 5 indera', answer: true, category: 'IPA' },
  { id: 58, question: 'Gigi manusia berjumlah 20', answer: false, category: 'IPA' },
  { id: 59, question: 'Paru-paru adalah organ pernafasan', answer: true, category: 'IPA' },
  { id: 60, question: 'Hati adalah organ pencernaan utama', answer: false, category: 'IPA' },
  { id: 61, question: 'Jupiter adalah planet terbesar', answer: true, category: 'IPA' },
  { id: 62, question: 'Merkurius adalah planet terjauh dari Matahari', answer: false, category: 'IPA' },
  { id: 63, question: 'Mars dijuluki planet merah', answer: true, category: 'IPA' },
  { id: 64, question: 'Saturnus memiliki cincin', answer: true, category: 'IPA' },
  { id: 65, question: 'Bumi adalah planet ketiga dari Matahari', answer: true, category: 'IPA' },
  { id: 66, question: 'Angin adalah udara yang bergerak', answer: true, category: 'IPA' },
  { id: 67, question: 'Awan terbuat dari es', answer: false, category: 'IPA' },
  { id: 68, question: 'Petir adalah listrik alami', answer: true, category: 'IPA' },
  { id: 69, question: 'Gempa bumi disebabkan oleh hujan', answer: false, category: 'IPA' },
  { id: 70, question: 'Gunung berapi bisa meletus', answer: true, category: 'IPA' },
  { id: 71, question: 'Es lebih berat dari air', answer: false, category: 'IPA' },
  { id: 72, question: 'Logam dapat menghantarkan listrik', answer: true, category: 'IPA' },
  { id: 73, question: 'Plastik adalah bahan alami', answer: false, category: 'IPA' },
  { id: 74, question: 'Kayu berasal dari pohon', answer: true, category: 'IPA' },
  { id: 75, question: 'Magnet menarik semua benda', answer: false, category: 'IPA' },
  { id: 76, question: 'Garam membuat air laut asin', answer: true, category: 'IPA' },
  { id: 77, question: 'Pelangi terbentuk karena hujan dan matahari', answer: true, category: 'IPA' },
  { id: 78, question: 'Suara dapat merambat di ruang hampa', answer: false, category: 'IPA' },
  { id: 79, question: 'Energi tidak dapat diciptakan atau dimusnahkan', answer: true, category: 'IPA' },
  { id: 80, question: 'Dinosaurus masih hidup sampai sekarang', answer: false, category: 'IPA' },

  // Bahasa Indonesia (40)
  { id: 81, question: 'Kata benda adalah nama orang, tempat, atau benda', answer: true, category: 'Bahasa' },
  { id: 82, question: 'Kata kerja menunjukkan sifat', answer: false, category: 'Bahasa' },
  { id: 83, question: 'Kata sifat menggambarkan kata benda', answer: true, category: 'Bahasa' },
  { id: 84, question: 'Huruf vokal ada 10', answer: false, category: 'Bahasa' },
  { id: 85, question: 'Kalimat harus diawali huruf kapital', answer: true, category: 'Bahasa' },
  { id: 86, question: 'Sinonim adalah kata yang berlawanan makna', answer: false, category: 'Bahasa' },
  { id: 87, question: 'Antonim adalah kata yang berlawanan makna', answer: true, category: 'Bahasa' },
  { id: 88, question: 'Puisi harus berima', answer: false, category: 'Bahasa' },
  { id: 89, question: 'Pantun terdiri dari 4 baris', answer: true, category: 'Bahasa' },
  { id: 90, question: 'Cerpen adalah cerita panjang', answer: false, category: 'Bahasa' },
  { id: 91, question: 'Novel lebih panjang dari cerpen', answer: true, category: 'Bahasa' },
  { id: 92, question: 'Majas adalah gaya bahasa', answer: true, category: 'Bahasa' },
  { id: 93, question: 'Tanda titik digunakan di akhir kalimat tanya', answer: false, category: 'Bahasa' },
  { id: 94, question: 'Tanda koma digunakan untuk jeda pendek', answer: true, category: 'Bahasa' },
  { id: 95, question: 'Huruf kapital digunakan untuk nama orang', answer: true, category: 'Bahasa' },
  { id: 96, question: 'Bahasa Indonesia adalah bahasa resmi Indonesia', answer: true, category: 'Bahasa' },
  { id: 97, question: 'Kata "lari" adalah kata sifat', answer: false, category: 'Bahasa' },
  { id: 98, question: 'Kata "indah" adalah kata sifat', answer: true, category: 'Bahasa' },
  { id: 99, question: 'Subjek adalah pelaku dalam kalimat', answer: true, category: 'Bahasa' },
  { id: 100, question: 'Predikat adalah pelengkap kalimat', answer: false, category: 'Bahasa' },
  { id: 101, question: 'Kalimat tanya diakhiri tanda tanya', answer: true, category: 'Bahasa' },
  { id: 102, question: 'Kalimat perintah diakhiri tanda seru', answer: true, category: 'Bahasa' },
  { id: 103, question: 'Awalan "ber-" bisa membentuk kata kerja', answer: true, category: 'Bahasa' },
  { id: 104, question: 'Imbuhan hanya ada di awal kata', answer: false, category: 'Bahasa' },
  { id: 105, question: 'Kata ulang adalah pengulangan kata', answer: true, category: 'Bahasa' },
  { id: 106, question: 'Kata majemuk terdiri dari satu kata', answer: false, category: 'Bahasa' },
  { id: 107, question: 'Paragraf terdiri dari beberapa kalimat', answer: true, category: 'Bahasa' },
  { id: 108, question: 'Ide pokok ada di setiap kalimat', answer: false, category: 'Bahasa' },
  { id: 109, question: 'Teks deskripsi menggambarkan sesuatu', answer: true, category: 'Bahasa' },
  { id: 110, question: 'Teks narasi menceritakan peristiwa', answer: true, category: 'Bahasa' },
  { id: 111, question: 'Teks eksposisi berisi pendapat', answer: true, category: 'Bahasa' },
  { id: 112, question: 'Teks argumentasi tidak perlu data', answer: false, category: 'Bahasa' },
  { id: 113, question: 'Dialog adalah percakapan', answer: true, category: 'Bahasa' },
  { id: 114, question: 'Monolog adalah percakapan dua orang', answer: false, category: 'Bahasa' },
  { id: 115, question: 'Ejaan yang benar penting dalam menulis', answer: true, category: 'Bahasa' },
  { id: 116, question: 'Kata baku adalah kata tidak resmi', answer: false, category: 'Bahasa' },
  { id: 117, question: 'KBBI adalah Kamus Besar Bahasa Indonesia', answer: true, category: 'Bahasa' },
  { id: 118, question: 'Sumpah Pemuda menegaskan Bahasa Indonesia', answer: true, category: 'Bahasa' },
  { id: 119, question: 'Bahasa Indonesia berasal dari Bahasa Melayu', answer: true, category: 'Bahasa' },
  { id: 120, question: 'Huruf abjad Indonesia ada 30', answer: false, category: 'Bahasa' },

  // IPS (40)
  { id: 121, question: 'Indonesia merdeka tahun 1945', answer: true, category: 'IPS' },
  { id: 122, question: 'Proklamasi dibacakan tanggal 18 Agustus', answer: false, category: 'IPS' },
  { id: 123, question: 'Soekarno adalah presiden pertama RI', answer: true, category: 'IPS' },
  { id: 124, question: 'Jakarta adalah ibu kota Indonesia', answer: true, category: 'IPS' },
  { id: 125, question: 'Indonesia memiliki 40 provinsi', answer: false, category: 'IPS' },
  { id: 126, question: 'Pancasila adalah dasar negara Indonesia', answer: true, category: 'IPS' },
  { id: 127, question: 'Garuda Pancasila adalah lambang negara', answer: true, category: 'IPS' },
  { id: 128, question: 'Indonesia Raya adalah lagu kebangsaan', answer: true, category: 'IPS' },
  { id: 129, question: 'Bendera Indonesia berwarna merah putih', answer: true, category: 'IPS' },
  { id: 130, question: 'Indonesia terletak di Benua Eropa', answer: false, category: 'IPS' },
  { id: 131, question: 'Indonesia adalah negara kepulauan', answer: true, category: 'IPS' },
  { id: 132, question: 'Mata uang Indonesia adalah Rupiah', answer: true, category: 'IPS' },
  { id: 133, question: 'ASEAN berdiri tahun 1967', answer: true, category: 'IPS' },
  { id: 134, question: 'Indonesia adalah anggota ASEAN', answer: true, category: 'IPS' },
  { id: 135, question: 'Candi Borobudur ada di Bali', answer: false, category: 'IPS' },
  { id: 136, question: 'Danau Toba ada di Sumatra Utara', answer: true, category: 'IPS' },
  { id: 137, question: 'Gunung tertinggi Indonesia adalah Semeru', answer: false, category: 'IPS' },
  { id: 138, question: 'Kalimantan adalah pulau terbesar Indonesia', answer: true, category: 'IPS' },
  { id: 139, question: 'Indonesia dijajah Belanda dan Jepang', answer: true, category: 'IPS' },
  { id: 140, question: 'VOC berdiri tahun 1602', answer: true, category: 'IPS' },
  { id: 141, question: 'Diponegoro adalah pahlawan nasional', answer: true, category: 'IPS' },
  { id: 142, question: 'Cut Nyak Dien adalah pahlawan dari Jawa', answer: false, category: 'IPS' },
  { id: 143, question: 'Sumpah Pemuda dideklarasikan tahun 1928', answer: true, category: 'IPS' },
  { id: 144, question: 'Konferensi Asia Afrika diadakan di Jakarta', answer: false, category: 'IPS' },
  { id: 145, question: 'Indonesia adalah negara demokrasi', answer: true, category: 'IPS' },
  { id: 146, question: 'Presiden dipilih langsung oleh rakyat', answer: true, category: 'IPS' },
  { id: 147, question: 'DPR adalah lembaga legislatif', answer: true, category: 'IPS' },
  { id: 148, question: 'MA adalah Mahkamah Agung', answer: true, category: 'IPS' },
  { id: 149, question: 'Indonesia berbentuk negara kesatuan', answer: true, category: 'IPS' },
  { id: 150, question: 'Sistem pemerintahan Indonesia parlementer', answer: false, category: 'IPS' },
  { id: 151, question: 'Benua Asia adalah benua terbesar', answer: true, category: 'IPS' },
  { id: 152, question: 'Samudra Pasifik adalah samudra terluas', answer: true, category: 'IPS' },
  { id: 153, question: 'Mesir terkenal dengan piramida', answer: true, category: 'IPS' },
  { id: 154, question: 'Menara Eiffel ada di Italia', answer: false, category: 'IPS' },
  { id: 155, question: 'Jepang dijuluki negara matahari terbit', answer: true, category: 'IPS' },
  { id: 156, question: 'Amerika Serikat dijuluki negara Paman Sam', answer: true, category: 'IPS' },
  { id: 157, question: 'Kerajaan Majapahit adalah kerajaan Hindu', answer: true, category: 'IPS' },
  { id: 158, question: 'Sriwijaya adalah kerajaan Islam', answer: false, category: 'IPS' },
  { id: 159, question: 'Batik adalah warisan budaya Indonesia', answer: true, category: 'IPS' },
  { id: 160, question: 'Angklung berasal dari Jawa Barat', answer: true, category: 'IPS' },

  // Umum (40)
  { id: 161, question: 'Minggu ada 7 hari', answer: true, category: 'Umum' },
  { id: 162, question: 'Tahun ada 10 bulan', answer: false, category: 'Umum' },
  { id: 163, question: 'Jam ada 60 menit', answer: true, category: 'Umum' },
  { id: 164, question: 'Menit ada 60 detik', answer: true, category: 'Umum' },
  { id: 165, question: 'Pelangi memiliki 7 warna', answer: true, category: 'Umum' },
  { id: 166, question: 'Segitiga memiliki 3 sisi', answer: true, category: 'Umum' },
  { id: 167, question: 'Persegi memiliki 5 sudut', answer: false, category: 'Umum' },
  { id: 168, question: 'Ayam adalah unggas', answer: true, category: 'Umum' },
  { id: 169, question: 'Ikan hidup di darat', answer: false, category: 'Umum' },
  { id: 170, question: 'Harimau adalah hewan karnivora', answer: true, category: 'Umum' },
  { id: 171, question: 'Sapi makan daging', answer: false, category: 'Umum' },
  { id: 172, question: 'Manusia adalah makhluk sosial', answer: true, category: 'Umum' },
  { id: 173, question: 'Kerja keras menghasilkan kesuksesan', answer: true, category: 'Umum' },
  { id: 174, question: 'Membaca dapat menambah wawasan', answer: true, category: 'Umum' },
  { id: 175, question: 'Olahraga membuat tubuh sehat', answer: true, category: 'Umum' },
  { id: 176, question: 'Sayur dan buah tidak baik untuk kesehatan', answer: false, category: 'Umum' },
  { id: 177, question: 'Air putih penting untuk tubuh', answer: true, category: 'Umum' },
  { id: 178, question: 'Tidur cukup penting untuk kesehatan', answer: true, category: 'Umum' },
  { id: 179, question: 'Merokok baik untuk kesehatan', answer: false, category: 'Umum' },
  { id: 180, question: 'Mencuci tangan dapat mencegah penyakit', answer: true, category: 'Umum' },
  { id: 181, question: 'Sampah harus dibuang pada tempatnya', answer: true, category: 'Umum' },
  { id: 182, question: 'Membuang sampah sembarangan itu baik', answer: false, category: 'Umum' },
  { id: 183, question: 'Menanam pohon baik untuk lingkungan', answer: true, category: 'Umum' },
  { id: 184, question: 'Menghemat listrik penting dilakukan', answer: true, category: 'Umum' },
  { id: 185, question: 'Internet dapat digunakan untuk belajar', answer: true, category: 'Umum' },
  { id: 186, question: 'Komputer hanya untuk bermain game', answer: false, category: 'Umum' },
  { id: 187, question: 'Handphone adalah alat komunikasi', answer: true, category: 'Umum' },
  { id: 188, question: 'Televisi hanya menayangkan berita', answer: false, category: 'Umum' },
  { id: 189, question: 'Buku adalah jendela dunia', answer: true, category: 'Umum' },
  { id: 190, question: 'Guru mengajar di sekolah', answer: true, category: 'Umum' },
  { id: 191, question: 'Dokter bekerja di rumah sakit', answer: true, category: 'Umum' },
  { id: 192, question: 'Petani bekerja di kantor', answer: false, category: 'Umum' },
  { id: 193, question: 'Pilot menerbangkan pesawat', answer: true, category: 'Umum' },
  { id: 194, question: 'Polisi menjaga keamanan', answer: true, category: 'Umum' },
  { id: 195, question: 'Pemadam kebakaran memadamkan api', answer: true, category: 'Umum' },
  { id: 196, question: 'Jujur adalah sifat terpuji', answer: true, category: 'Umum' },
  { id: 197, question: 'Berbohong adalah perbuatan baik', answer: false, category: 'Umum' },
  { id: 198, question: 'Menghormati orang tua adalah kewajiban', answer: true, category: 'Umum' },
  { id: 199, question: 'Tolong menolong adalah sikap baik', answer: true, category: 'Umum' },
  { id: 200, question: 'Belajar tidak penting untuk masa depan', answer: false, category: 'Umum' },

  // Tambahan Matematika SD (20)
  { id: 201, question: '7 + 8 = 15', answer: true, category: 'Matematika' },
  { id: 202, question: '9 × 3 = 27', answer: true, category: 'Matematika' },
  { id: 203, question: '50 ÷ 5 = 11', answer: false, category: 'Matematika' },
  { id: 204, question: '24 - 9 = 15', answer: true, category: 'Matematika' },
  { id: 205, question: '6 + 6 + 6 = 18', answer: true, category: 'Matematika' },
  { id: 206, question: '4 × 6 = 28', answer: false, category: 'Matematika' },
  { id: 207, question: '90 ÷ 9 = 10', answer: true, category: 'Matematika' },
  { id: 208, question: '33 - 14 = 19', answer: true, category: 'Matematika' },
  { id: 209, question: '12 × 4 = 48', answer: true, category: 'Matematika' },
  { id: 210, question: '72 ÷ 8 = 8', answer: false, category: 'Matematika' },
  { id: 211, question: '1/4 = 0,25', answer: true, category: 'Matematika' },
  { id: 212, question: '1/3 = 0,3', answer: false, category: 'Matematika' },
  { id: 213, question: '0,5 = 50%', answer: true, category: 'Matematika' },
  { id: 214, question: '1 kg = 1000 gram', answer: true, category: 'Matematika' },
  { id: 215, question: '1 liter = 100 ml', answer: false, category: 'Matematika' },
  { id: 216, question: 'Bilangan genap dibagi 2 tidak bersisa', answer: true, category: 'Matematika' },
  { id: 217, question: '11 adalah bilangan prima', answer: true, category: 'Matematika' },
  { id: 218, question: '1 adalah bilangan prima', answer: false, category: 'Matematika' },
  { id: 219, question: 'Jumlah sudut persegi = 360°', answer: true, category: 'Matematika' },
  { id: 220, question: 'Luas persegi = panjang × lebar', answer: false, category: 'Matematika' },

  // Tambahan Umum SD (20)
  { id: 221, question: 'Merah dan kuning menghasilkan warna oranye', answer: true, category: 'Umum' },
  { id: 222, question: 'Biru dan kuning menghasilkan warna ungu', answer: false, category: 'Umum' },
  { id: 223, question: 'Ulat berubah menjadi kupu-kupu', answer: true, category: 'Umum' },
  { id: 224, question: 'Beruang hibernasi di musim panas', answer: false, category: 'Umum' },
  { id: 225, question: 'Kelelawar aktif di malam hari', answer: true, category: 'Umum' },
  { id: 226, question: 'Semua burung bisa terbang', answer: false, category: 'Umum' },
  { id: 227, question: 'Kupu-kupu melewati empat tahap metamorfosis', answer: true, category: 'Umum' },
  { id: 228, question: 'Siput bergerak dengan cepat', answer: false, category: 'Umum' },
  { id: 229, question: 'Lumba-lumba adalah mamalia laut', answer: true, category: 'Umum' },
  { id: 230, question: 'Koala makan daun bambu', answer: false, category: 'Umum' },
  { id: 231, question: 'Madu dihasilkan oleh lebah', answer: true, category: 'Umum' },
  { id: 232, question: 'Sutera dihasilkan oleh ulat sutera', answer: true, category: 'Umum' },
  { id: 233, question: 'Wortel adalah buah', answer: false, category: 'Umum' },
  { id: 234, question: 'Tomat secara botani adalah buah', answer: true, category: 'Umum' },
  { id: 235, question: 'Jamur termasuk kelompok tumbuhan', answer: false, category: 'Umum' },
  { id: 236, question: 'Pelangi terjadi karena pembiasan cahaya', answer: true, category: 'Umum' },
  { id: 237, question: 'Bumi berbentuk bulat sempurna', answer: false, category: 'Umum' },
  { id: 238, question: 'Kutub utara lebih dingin dari ekuator', answer: true, category: 'Umum' },
  { id: 239, question: 'Gua-gua dibentuk oleh air', answer: true, category: 'Umum' },
  { id: 240, question: 'Kilat lebih cepat terlihat daripada guntur terdengar', answer: true, category: 'Umum' },

  // Tambahan IPA SMP (20)
  { id: 241, question: 'Neutron tidak bermuatan listrik', answer: true, category: 'IPA' },
  { id: 242, question: 'Proton bermuatan negatif', answer: false, category: 'IPA' },
  { id: 243, question: 'Tumbuhan hijau adalah produsen', answer: true, category: 'IPA' },
  { id: 244, question: 'Bakteri termasuk kingdom Animalia', answer: false, category: 'IPA' },
  { id: 245, question: 'Sel adalah unit terkecil kehidupan', answer: true, category: 'IPA' },
  { id: 246, question: 'DNA tersimpan di dalam mitokondria', answer: false, category: 'IPA' },
  { id: 247, question: 'Penyakit malaria ditularkan nyamuk Anopheles', answer: true, category: 'IPA' },
  { id: 248, question: 'Antibiotik efektif melawan infeksi virus', answer: false, category: 'IPA' },
  { id: 249, question: 'Vitamin D diproduksi kulit dari cahaya matahari', answer: true, category: 'IPA' },
  { id: 250, question: 'Otak kiri mengontrol sisi kanan tubuh', answer: true, category: 'IPA' },
  { id: 251, question: 'Suhu di stratosfer lebih tinggi dari troposfer', answer: true, category: 'IPA' },
  { id: 252, question: 'Gas mulia sangat reaktif secara kimia', answer: false, category: 'IPA' },
  { id: 253, question: 'Besi berkarat karena bereaksi dengan oksigen dan air', answer: true, category: 'IPA' },
  { id: 254, question: 'Air adalah senyawa sedangkan oksigen adalah campuran', answer: false, category: 'IPA' },
  { id: 255, question: 'Pembiasan cahaya membuat pensil terlihat patah dalam air', answer: true, category: 'IPA' },
  { id: 256, question: 'Massa benda di bulan lebih besar dari di bumi', answer: false, category: 'IPA' },
  { id: 257, question: 'Listrik AC digunakan di rumah tangga', answer: true, category: 'IPA' },
  { id: 258, question: 'Tekanan zat cair bertambah dengan bertambahnya kedalaman', answer: true, category: 'IPA' },
  { id: 259, question: 'Frekuensi bunyi diukur dalam satuan Hertz', answer: true, category: 'IPA' },
  { id: 260, question: 'Bunyi ultra terdengar oleh telinga manusia', answer: false, category: 'IPA' },

  // Tambahan Bahasa SMP (20)
  { id: 261, question: 'Majas personifikasi memberikan sifat manusia pada benda mati', answer: true, category: 'Bahasa' },
  { id: 262, question: 'Majas hiperbola adalah perbandingan dua hal berbeda', answer: false, category: 'Bahasa' },
  { id: 263, question: 'Syair terdiri dari 4 baris dan semuanya isi', answer: true, category: 'Bahasa' },
  { id: 264, question: 'Gurindam adalah puisi lama berbentuk dua baris', answer: true, category: 'Bahasa' },
  { id: 265, question: 'Pantun memiliki sampiran di baris ketiga dan keempat', answer: false, category: 'Bahasa' },
  { id: 266, question: 'Teks prosedur bertujuan menjelaskan langkah-langkah', answer: true, category: 'Bahasa' },
  { id: 267, question: 'Konjungsi kausalitas menyatakan hubungan waktu', answer: false, category: 'Bahasa' },
  { id: 268, question: 'Paragraf deduktif memiliki kalimat utama di awal', answer: true, category: 'Bahasa' },
  { id: 269, question: 'Paragraf induktif memiliki kalimat utama di akhir', answer: true, category: 'Bahasa' },
  { id: 270, question: 'Teks berita harus mengandung unsur 5W+1H', answer: true, category: 'Bahasa' },
  { id: 271, question: 'Abstrak adalah bagian awal dari teks ulasan', answer: false, category: 'Bahasa' },
  { id: 272, question: 'Opini adalah pernyataan yang bisa diverifikasi kebenarannya', answer: false, category: 'Bahasa' },
  { id: 273, question: 'Fakta dapat dibuktikan kebenarannya secara empiris', answer: true, category: 'Bahasa' },
  { id: 274, question: 'Kata depan "di" selalu ditulis serangkai dengan kata berikutnya', answer: false, category: 'Bahasa' },
  { id: 275, question: 'Imbuhan me- pada kata tulis menjadi menulis', answer: true, category: 'Bahasa' },
  { id: 276, question: 'Pronomina adalah kata yang menggantikan nama', answer: true, category: 'Bahasa' },
  { id: 277, question: 'Verba adalah kata kerja', answer: true, category: 'Bahasa' },
  { id: 278, question: 'Nomina adalah kata sifat', answer: false, category: 'Bahasa' },
  { id: 279, question: 'Kalimat majemuk bertingkat memiliki induk dan anak kalimat', answer: true, category: 'Bahasa' },
  { id: 280, question: 'Aposisi adalah keterangan yang menjelaskan subjek', answer: true, category: 'Bahasa' },

  // Tambahan IPS SMA (60)
  { id: 281, question: 'Sistem ekonomi kapitalis memberikan kebebasan pasar', answer: true, category: 'IPS' },
  { id: 282, question: 'Inflasi adalah penurunan harga barang secara umum', answer: false, category: 'IPS' },
  { id: 283, question: 'Deflasi adalah penurunan harga secara umum', answer: true, category: 'IPS' },
  { id: 284, question: 'GNP lebih besar dari GDP pada umumnya', answer: false, category: 'IPS' },
  { id: 285, question: 'Pasar monopoli dikuasai satu penjual', answer: true, category: 'IPS' },
  { id: 286, question: 'Oligopoli dikuasai banyak penjual kecil', answer: false, category: 'IPS' },
  { id: 287, question: 'Koperasi merupakan badan usaha berbasis kebersamaan', answer: true, category: 'IPS' },
  { id: 288, question: 'BUMN dimiliki sepenuhnya oleh swasta', answer: false, category: 'IPS' },
  { id: 289, question: 'Proteksionisme bertujuan melindungi industri dalam negeri', answer: true, category: 'IPS' },
  { id: 290, question: 'Neraca perdagangan adalah perbandingan ekspor dan impor', answer: true, category: 'IPS' },
  { id: 291, question: 'Sosialisasi primer terjadi di lingkungan masyarakat', answer: false, category: 'IPS' },
  { id: 292, question: 'Norma hukum memiliki sanksi yang tegas', answer: true, category: 'IPS' },
  { id: 293, question: 'Stratifikasi sosial adalah pembedaan masyarakat berdasarkan kelas', answer: true, category: 'IPS' },
  { id: 294, question: 'Mobilitas sosial vertikal adalah perpindahan antar kelas', answer: true, category: 'IPS' },
  { id: 295, question: 'Konflik sosial selalu membawa dampak negatif', answer: false, category: 'IPS' },
  { id: 296, question: 'Asimilasi adalah penyatuan dua kebudayaan berbeda', answer: true, category: 'IPS' },
  { id: 297, question: 'Akulturasi menghilangkan budaya asli sepenuhnya', answer: false, category: 'IPS' },
  { id: 298, question: 'Gejala demografi mempelajari kependudukan', answer: true, category: 'IPS' },
  { id: 299, question: 'Urbanisasi adalah perpindahan dari kota ke desa', answer: false, category: 'IPS' },
  { id: 300, question: 'Transmigrasi adalah perpindahan penduduk antar pulau', answer: true, category: 'IPS' },
  { id: 301, question: 'Ekuator adalah garis lintang 0 derajat', answer: true, category: 'IPS' },
  { id: 302, question: 'Indonesia terletak di antara dua samudra', answer: true, category: 'IPS' },
  { id: 303, question: 'Iklim tropis Indonesia disebabkan posisi di dekat ekuator', answer: true, category: 'IPS' },
  { id: 304, question: 'Curah hujan tinggi khas iklim kutub', answer: false, category: 'IPS' },
  { id: 305, question: 'Lempeng tektonik menyebabkan gempa dan gunung api', answer: true, category: 'IPS' },
  { id: 306, question: 'Indonesia termasuk Ring of Fire', answer: true, category: 'IPS' },
  { id: 307, question: 'Hutan hujan tropis banyak terdapat di Indonesia', answer: true, category: 'IPS' },
  { id: 308, question: 'Sumber daya alam yang dapat diperbarui tidak akan habis', answer: false, category: 'IPS' },
  { id: 309, question: 'Pembangunan berkelanjutan memperhatikan generasi mendatang', answer: true, category: 'IPS' },
  { id: 310, question: 'Polusi adalah dampak positif industri bagi lingkungan', answer: false, category: 'IPS' },
  { id: 311, question: 'Pemilu dilaksanakan untuk memilih pemimpin secara demokratis', answer: true, category: 'IPS' },
  { id: 312, question: 'Trias politika membagi kekuasaan menjadi tiga', answer: true, category: 'IPS' },
  { id: 313, question: 'Eksekutif bertugas membuat undang-undang', answer: false, category: 'IPS' },
  { id: 314, question: 'Yudikatif bertugas mengadili perkara hukum', answer: true, category: 'IPS' },
  { id: 315, question: 'Legislatif terdiri dari DPR dan DPD di Indonesia', answer: true, category: 'IPS' },
  { id: 316, question: 'MK berwenang menguji undang-undang terhadap UUD', answer: true, category: 'IPS' },
  { id: 317, question: 'HAM tidak dapat dibatasi dalam kondisi apapun', answer: false, category: 'IPS' },
  { id: 318, question: 'Pancasila merupakan sumber segala hukum di Indonesia', answer: true, category: 'IPS' },
  { id: 319, question: 'UUD 1945 dapat diamandemen', answer: true, category: 'IPS' },
  { id: 320, question: 'Indonesia pernah menganut sistem parlementer', answer: true, category: 'IPS' },
  { id: 321, question: 'Perang Dunia I dimulai tahun 1914', answer: true, category: 'IPS' },
  { id: 322, question: 'Hitler adalah pemimpin Italia saat Perang Dunia II', answer: false, category: 'IPS' },
  { id: 323, question: 'Bom atom dijatuhkan di Hiroshima dan Nagasaki', answer: true, category: 'IPS' },
  { id: 324, question: 'PBB didirikan setelah Perang Dunia I', answer: false, category: 'IPS' },
  { id: 325, question: 'NATO adalah aliansi militer Atlantik Utara', answer: true, category: 'IPS' },
  { id: 326, question: 'Perang Vietnam terjadi di Eropa', answer: false, category: 'IPS' },
  { id: 327, question: 'Gorbachev memperkenalkan glasnost dan perestroika', answer: true, category: 'IPS' },
  { id: 328, question: 'Uni Eropa didirikan berdasarkan Perjanjian Roma', answer: true, category: 'IPS' },
  { id: 329, question: 'Brexit adalah keluarnya Inggris dari Uni Eropa', answer: true, category: 'IPS' },
  { id: 330, question: 'Apartheid adalah kebijakan segregasi rasial di Afrika Selatan', answer: true, category: 'IPS' },
  { id: 331, question: 'Revolusi industri dimulai di Amerika Serikat', answer: false, category: 'IPS' },
  { id: 332, question: 'Merkantilisme mengutamakan akumulasi kekayaan negara', answer: true, category: 'IPS' },
  { id: 333, question: 'Kapitalisme menekankan kepemilikan pribadi atas alat produksi', answer: true, category: 'IPS' },
  { id: 334, question: 'Komunisme Karl Marx menekankan kepemilikan kolektif', answer: true, category: 'IPS' },
  { id: 335, question: 'IMF adalah organisasi perdagangan dunia', answer: false, category: 'IPS' },
  { id: 336, question: 'WTO mengatur perdagangan internasional', answer: true, category: 'IPS' },
  { id: 337, question: 'OPEC adalah organisasi negara pengekspor minyak', answer: true, category: 'IPS' },
  { id: 338, question: 'Bank Dunia didirikan untuk membantu pembangunan', answer: true, category: 'IPS' },
  { id: 339, question: 'Globalisasi hanya memberikan dampak positif', answer: false, category: 'IPS' },
  { id: 340, question: 'Perdagangan bebas mengurangi hambatan impor dan ekspor', answer: true, category: 'IPS' },
];

// Level mapping by category
const CATEGORY_LEVEL = {
  'Matematika': 'SD', 'Umum': 'SD',
  'IPA': 'SMP', 'Bahasa': 'SMP',
  'IPS': 'SMA',
};

const filterByJenjang = (items, jenjang) => {
  const filtered = items.filter(q => CATEGORY_LEVEL[q.category] === jenjang);
  return filtered.length >= 20 ? filtered : items;
};

export default function GameTrueFalse() {
  const jenjang = useSchoolJenjang();
  const [gameState, setGameState] = useState('menu');
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(15);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (gameState === 'playing' && timeLeft > 0 && !feedback) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && gameState === 'playing' && !feedback) {
      handleAnswer(null);
    }
  }, [gameState, timeLeft, feedback]);

  const startGame = () => {
    const pool = filterByJenjang(QUESTION_BANK, jenjang);
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 20);
    setQuestions(shuffled);
    setCurrentQuestion(0);
    setScore(0);
    setLives(3);
    setTimeLeft(15);
    setFeedback(null);
    setGameState('playing');
  };

  const handleAnswer = (userAnswer) => {
    const correct = questions[currentQuestion].answer === userAnswer;
    
    if (correct) {
      setScore(score + 10);
      setFeedback('correct');
    } else {
      setLives(lives - 1);
      setFeedback('wrong');
    }

    setTimeout(() => {
      setFeedback(null);
      if (currentQuestion + 1 < questions.length && (correct || lives > 1)) {
        setCurrentQuestion(currentQuestion + 1);
        setTimeLeft(15);
      } else {
        endGame();
      }
    }, 1500);
  };

  const endGame = () => {
    setGameState('result');
  };

  return (
    <div className="container mx-auto max-w-4xl">
      <PageHeader
        title="Kuis Benar atau Salah"
        description="Uji pengetahuanmu dengan menjawab pernyataan benar atau salah"
      />

      {gameState === 'menu' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-center text-2xl">Selamat Datang!</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <p className="text-gray-600">
              Jawab 20 pernyataan benar atau salah. Kamu punya 3 nyawa dan 15 detik per soal!
            </p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="font-bold text-blue-600">Kategori</div>
                <div>Matematika, IPA, Bahasa, IPS</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="font-bold text-green-600">Soal</div>
                <div>20 pernyataan</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="font-bold text-purple-600">Waktu</div>
                <div>15 detik per soal</div>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <div className="font-bold text-orange-600">Nyawa</div>
                <div>3 kesempatan</div>
              </div>
            </div>
            <Button onClick={startGame} size="lg" className="bg-gradient-to-r from-purple-600 to-pink-600">
              Mulai Kuis
            </Button>
          </CardContent>
        </Card>
      )}

      {gameState === 'playing' && questions[currentQuestion] && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    i < lives ? 'bg-red-500 text-white' : 'bg-gray-200'
                  }`}
                >
                  ❤️
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <Timer className="w-5 h-5 text-blue-500" />
              <span className="text-2xl font-bold">{timeLeft}s</span>
            </div>
            <div className="flex items-center gap-3">
              <Trophy className="w-5 h-5 text-yellow-500" />
              <span className="text-2xl font-bold">{score}</span>
            </div>
          </div>

          <Card className={`${
            feedback === 'correct' ? 'ring-4 ring-green-500' :
            feedback === 'wrong' ? 'ring-4 ring-red-500' : ''
          }`}>
            <CardHeader>
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm text-gray-500">
                  Soal {currentQuestion + 1}/{questions.length}
                </span>
                <span className="text-sm bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                  {questions[currentQuestion].category}
                </span>
              </div>
              <CardTitle className="text-2xl text-center">
                {questions[currentQuestion].question}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!feedback && (
                <div className="grid grid-cols-2 gap-4">
                  <Button
                    onClick={() => handleAnswer(true)}
                    size="lg"
                    className="h-20 text-xl bg-green-500 hover:bg-green-600"
                  >
                    <CheckCircle className="w-8 h-8 mr-3" />
                    BENAR
                  </Button>
                  <Button
                    onClick={() => handleAnswer(false)}
                    size="lg"
                    className="h-20 text-xl bg-red-500 hover:bg-red-600"
                  >
                    <XCircle className="w-8 h-8 mr-3" />
                    SALAH
                  </Button>
                </div>
              )}

              {feedback && (
                <div className={`text-center py-8 ${
                  feedback === 'correct' ? 'text-green-600' : 'text-red-600'
                }`}>
                  <div className="text-6xl mb-4">
                    {feedback === 'correct' ? '✅' : '❌'}
                  </div>
                  <div className="text-2xl font-bold">
                    {feedback === 'correct' ? 'Benar!' : 'Salah!'}
                  </div>
                  <div className="text-lg mt-2">
                    Jawaban yang benar: {questions[currentQuestion].answer ? 'BENAR' : 'SALAH'}
                  </div>
                </div>
              )}

              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all"
                  style={{ width: `${(timeLeft / 15) * 100}%` }}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {gameState === 'result' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-center text-2xl">Kuis Selesai!</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <div className="text-6xl">
              {score >= 150 ? '🏆' : score >= 100 ? '🎉' : '💪'}
            </div>
            <div>
              <div className="text-gray-600 mb-2">Skor Akhir</div>
              <div className="text-5xl font-bold text-purple-600">{score}</div>
            </div>
            <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-500">Benar</div>
                <div className="text-2xl font-bold">{score / 10}</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-500">Total Soal</div>
                <div className="text-2xl font-bold">{questions.length}</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-500">Akurasi</div>
                <div className="text-2xl font-bold">{Math.round((score / 10 / questions.length) * 100)}%</div>
              </div>
            </div>
            <Button onClick={startGame} size="lg" className="bg-gradient-to-r from-purple-600 to-pink-600">
              <RotateCcw className="w-5 h-5 mr-2" />
              Main Lagi
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}