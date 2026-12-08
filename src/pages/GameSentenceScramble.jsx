import React, { useState, useEffect } from 'react';
import useSchoolJenjang from '@/hooks/useSchoolJenjang';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/ui/PageHeader';
import { RotateCcw, Trophy, Shuffle, CheckCircle, HelpCircle } from 'lucide-react';

const SENTENCE_BANK = [
  { id: 1, sentence: 'Aku pergi ke sekolah setiap hari', category: 'Kehidupan Sehari-hari' },
  { id: 2, sentence: 'Ibu memasak makanan yang enak', category: 'Kehidupan Sehari-hari' },
  { id: 3, sentence: 'Ayah membaca koran di pagi hari', category: 'Kehidupan Sehari-hari' },
  { id: 4, sentence: 'Adik bermain bola di halaman', category: 'Kehidupan Sehari-hari' },
  { id: 5, sentence: 'Kakak belajar dengan tekun', category: 'Kehidupan Sehari-hari' },
  { id: 6, sentence: 'Guru mengajar dengan sabar', category: 'Pendidikan' },
  { id: 7, sentence: 'Siswa mendengarkan penjelasan guru', category: 'Pendidikan' },
  { id: 8, sentence: 'Buku adalah jendela dunia', category: 'Pendidikan' },
  { id: 9, sentence: 'Perpustakaan menyediakan banyak buku', category: 'Pendidikan' },
  { id: 10, sentence: 'Ujian dilaksanakan minggu depan', category: 'Pendidikan' },
  { id: 11, sentence: 'Kucing mengejar tikus di rumah', category: 'Hewan' },
  { id: 12, sentence: 'Burung berkicau di pagi hari', category: 'Hewan' },
  { id: 13, sentence: 'Ikan berenang di dalam air', category: 'Hewan' },
  { id: 14, sentence: 'Anjing menjaga rumah dengan baik', category: 'Hewan' },
  { id: 15, sentence: 'Ayam berkokok saat fajar', category: 'Hewan' },
  { id: 16, sentence: 'Matahari terbit dari timur', category: 'Alam' },
  { id: 17, sentence: 'Bulan bersinar di malam hari', category: 'Alam' },
  { id: 18, sentence: 'Hujan turun dengan lebat', category: 'Alam' },
  { id: 19, sentence: 'Angin bertiup dengan kencang', category: 'Alam' },
  { id: 20, sentence: 'Pohon rindang memberikan keteduhan', category: 'Alam' },
  { id: 21, sentence: 'Petani menanam padi di sawah', category: 'Pekerjaan' },
  { id: 22, sentence: 'Dokter memeriksa pasien dengan teliti', category: 'Pekerjaan' },
  { id: 23, sentence: 'Polisi mengatur lalu lintas', category: 'Pekerjaan' },
  { id: 24, sentence: 'Pemadam kebakaran memadamkan api', category: 'Pekerjaan' },
  { id: 25, sentence: 'Tukang pos mengantar surat', category: 'Pekerjaan' },
  { id: 26, sentence: 'Indonesia merdeka pada tahun sembilan belas empat lima', category: 'Sejarah' },
  { id: 27, sentence: 'Proklamasi dibacakan oleh Soekarno', category: 'Sejarah' },
  { id: 28, sentence: 'Pancasila adalah dasar negara', category: 'Sejarah' },
  { id: 29, sentence: 'Garuda Pancasila adalah lambang negara', category: 'Sejarah' },
  { id: 30, sentence: 'Sumpah Pemuda dilaksanakan tahun sembilan belas dua puluh delapan', category: 'Sejarah' },
  { id: 31, sentence: 'Komputer membantu pekerjaan manusia', category: 'Teknologi' },
  { id: 32, sentence: 'Internet menghubungkan orang di dunia', category: 'Teknologi' },
  { id: 33, sentence: 'Handphone memudahkan komunikasi', category: 'Teknologi' },
  { id: 34, sentence: 'Televisi menayangkan berbagai program', category: 'Teknologi' },
  { id: 35, sentence: 'Robot dapat melakukan tugas otomatis', category: 'Teknologi' },
  { id: 36, sentence: 'Olahraga membuat tubuh sehat', category: 'Kesehatan' },
  { id: 37, sentence: 'Sayuran mengandung banyak vitamin', category: 'Kesehatan' },
  { id: 38, sentence: 'Air putih baik untuk kesehatan', category: 'Kesehatan' },
  { id: 39, sentence: 'Tidur cukup membuat tubuh segar', category: 'Kesehatan' },
  { id: 40, sentence: 'Mencuci tangan mencegah penyakit', category: 'Kesehatan' },
  { id: 41, sentence: 'Sepeda motor adalah kendaraan roda dua', category: 'Transportasi' },
  { id: 42, sentence: 'Mobil membawa banyak penumpang', category: 'Transportasi' },
  { id: 43, sentence: 'Pesawat terbang di udara', category: 'Transportasi' },
  { id: 44, sentence: 'Kapal berlayar di laut', category: 'Transportasi' },
  { id: 45, sentence: 'Kereta api berjalan di rel', category: 'Transportasi' },
  { id: 46, sentence: 'Nasi adalah makanan pokok Indonesia', category: 'Makanan' },
  { id: 47, sentence: 'Rendang berasal dari Sumatra Barat', category: 'Makanan' },
  { id: 48, sentence: 'Sate adalah makanan khas Indonesia', category: 'Makanan' },
  { id: 49, sentence: 'Gado gado terbuat dari sayuran', category: 'Makanan' },
  { id: 50, sentence: 'Bakso adalah makanan favorit banyak orang', category: 'Makanan' },
  { id: 51, sentence: 'Apel adalah buah yang menyehatkan', category: 'Buah' },
  { id: 52, sentence: 'Jeruk mengandung vitamin C', category: 'Buah' },
  { id: 53, sentence: 'Pisang mudah dicerna tubuh', category: 'Buah' },
  { id: 54, sentence: 'Mangga memiliki rasa manis', category: 'Buah' },
  { id: 55, sentence: 'Durian adalah raja buah', category: 'Buah' },
  { id: 56, sentence: 'Bola sepak dimainkan sebelas pemain', category: 'Olahraga' },
  { id: 57, sentence: 'Bulu tangkis menggunakan raket', category: 'Olahraga' },
  { id: 58, sentence: 'Renang dilakukan di kolam', category: 'Olahraga' },
  { id: 59, sentence: 'Basket dimainkan lima orang', category: 'Olahraga' },
  { id: 60, sentence: 'Voli membutuhkan kerja sama tim', category: 'Olahraga' },
  { id: 61, sentence: 'Merah adalah warna primer', category: 'Warna' },
  { id: 62, sentence: 'Hijau adalah warna daun', category: 'Warna' },
  { id: 63, sentence: 'Biru adalah warna langit', category: 'Warna' },
  { id: 64, sentence: 'Kuning adalah warna matahari', category: 'Warna' },
  { id: 65, sentence: 'Putih melambangkan kesucian', category: 'Warna' },
  { id: 66, sentence: 'Satu ditambah satu sama dengan dua', category: 'Matematika' },
  { id: 67, sentence: 'Dua dikali tiga sama dengan enam', category: 'Matematika' },
  { id: 68, sentence: 'Sepuluh dikurangi lima sama dengan lima', category: 'Matematika' },
  { id: 69, sentence: 'Delapan dibagi empat sama dengan dua', category: 'Matematika' },
  { id: 70, sentence: 'Seratus adalah bilangan bulat', category: 'Matematika' },
  { id: 71, sentence: 'Segitiga memiliki tiga sisi', category: 'Geometri' },
  { id: 72, sentence: 'Persegi mempunyai empat sudut siku', category: 'Geometri' },
  { id: 73, sentence: 'Lingkaran tidak memiliki sudut', category: 'Geometri' },
  { id: 74, sentence: 'Persegi panjang memiliki dua pasang sisi', category: 'Geometri' },
  { id: 75, sentence: 'Trapesium adalah bangun datar', category: 'Geometri' },
  { id: 76, sentence: 'Air mendidih pada seratus derajat celcius', category: 'Sains' },
  { id: 77, sentence: 'Oksigen diperlukan untuk bernafas', category: 'Sains' },
  { id: 78, sentence: 'Gravitasi menarik benda ke bawah', category: 'Sains' },
  { id: 79, sentence: 'Cahaya bergerak lebih cepat dari suara', category: 'Sains' },
  { id: 80, sentence: 'Fotosintesis terjadi pada tumbuhan', category: 'Sains' },
  { id: 81, sentence: 'Jakarta adalah ibu kota Indonesia', category: 'Geografi' },
  { id: 82, sentence: 'Sumatra adalah pulau besar di Indonesia', category: 'Geografi' },
  { id: 83, sentence: 'Kalimantan kaya akan hutan', category: 'Geografi' },
  { id: 84, sentence: 'Bali terkenal dengan pariwisata', category: 'Geografi' },
  { id: 85, sentence: 'Papua berada di timur Indonesia', category: 'Geografi' },
  { id: 86, sentence: 'Senin adalah hari pertama', category: 'Waktu' },
  { id: 87, sentence: 'Jumat adalah hari kelima', category: 'Waktu' },
  { id: 88, sentence: 'Minggu adalah hari libur', category: 'Waktu' },
  { id: 89, sentence: 'Januari adalah bulan pertama', category: 'Waktu' },
  { id: 90, sentence: 'Desember adalah bulan terakhir', category: 'Waktu' },
  { id: 91, sentence: 'Pagi hari dimulai setelah matahari terbit', category: 'Waktu' },
  { id: 92, sentence: 'Siang hari adalah waktu terang', category: 'Waktu' },
  { id: 93, sentence: 'Sore hari matahari mulai tenggelam', category: 'Waktu' },
  { id: 94, sentence: 'Malam hari langit menjadi gelap', category: 'Waktu' },
  { id: 95, sentence: 'Subuh adalah awal hari baru', category: 'Waktu' },
  { id: 96, sentence: 'Utara adalah arah mata angin', category: 'Arah' },
  { id: 97, sentence: 'Selatan berlawanan dengan utara', category: 'Arah' },
  { id: 98, sentence: 'Timur adalah tempat matahari terbit', category: 'Arah' },
  { id: 99, sentence: 'Barat adalah tempat matahari terbenam', category: 'Arah' },
  { id: 100, sentence: 'Kompas menunjukkan arah utara', category: 'Arah' },
  { id: 101, sentence: 'Besar adalah lawan dari kecil', category: 'Ukuran' },
  { id: 102, sentence: 'Tinggi berlawanan dengan rendah', category: 'Ukuran' },
  { id: 103, sentence: 'Panjang adalah lawan dari pendek', category: 'Ukuran' },
  { id: 104, sentence: 'Tebal berlawanan dengan tipis', category: 'Ukuran' },
  { id: 105, sentence: 'Lebar adalah lawan dari sempit', category: 'Ukuran' },
  { id: 106, sentence: 'Jujur adalah sifat terpuji', category: 'Karakter' },
  { id: 107, sentence: 'Sabar menghadapi masalah itu penting', category: 'Karakter' },
  { id: 108, sentence: 'Rajin belajar membawa kesuksesan', category: 'Karakter' },
  { id: 109, sentence: 'Disiplin waktu sangat diperlukan', category: 'Karakter' },
  { id: 110, sentence: 'Sopan santun harus dijaga', category: 'Karakter' },
  { id: 111, sentence: 'Rumah adalah tempat tinggal', category: 'Bangunan' },
  { id: 112, sentence: 'Sekolah adalah tempat belajar', category: 'Bangunan' },
  { id: 113, sentence: 'Masjid adalah tempat ibadah', category: 'Bangunan' },
  { id: 114, sentence: 'Pasar adalah tempat jual beli', category: 'Bangunan' },
  { id: 115, sentence: 'Rumah sakit merawat orang sakit', category: 'Bangunan' },
  { id: 116, sentence: 'Meja digunakan untuk menulis', category: 'Perabotan' },
  { id: 117, sentence: 'Kursi adalah tempat duduk', category: 'Perabotan' },
  { id: 118, sentence: 'Lemari menyimpan pakaian', category: 'Perabotan' },
  { id: 119, sentence: 'Kasur adalah tempat tidur', category: 'Perabotan' },
  { id: 120, sentence: 'Lampu menerangi ruangan', category: 'Perabotan' },
  { id: 121, sentence: 'Piring adalah wadah makanan', category: 'Peralatan' },
  { id: 122, sentence: 'Sendok digunakan untuk makan', category: 'Peralatan' },
  { id: 123, sentence: 'Gelas adalah wadah minuman', category: 'Peralatan' },
  { id: 124, sentence: 'Pisau digunakan untuk memotong', category: 'Peralatan' },
  { id: 125, sentence: 'Sapu membersihkan lantai', category: 'Peralatan' },
  { id: 126, sentence: 'Baju melindungi tubuh', category: 'Pakaian' },
  { id: 127, sentence: 'Celana menutupi kaki', category: 'Pakaian' },
  { id: 128, sentence: 'Sepatu melindungi kaki', category: 'Pakaian' },
  { id: 129, sentence: 'Topi melindungi kepala', category: 'Pakaian' },
  { id: 130, sentence: 'Kacamata membantu penglihatan', category: 'Pakaian' },
  { id: 131, sentence: 'Jam menunjukkan waktu', category: 'Alat' },
  { id: 132, sentence: 'Termometer mengukur suhu', category: 'Alat' },
  { id: 133, sentence: 'Penggaris mengukur panjang', category: 'Alat' },
  { id: 134, sentence: 'Timbangan mengukur berat', category: 'Alat' },
  { id: 135, sentence: 'Kalkulator menghitung angka', category: 'Alat' },
  { id: 136, sentence: 'Bahagia adalah perasaan senang', category: 'Emosi' },
  { id: 137, sentence: 'Sedih membuat hati terluka', category: 'Emosi' },
  { id: 138, sentence: 'Marah harus dikontrol dengan baik', category: 'Emosi' },
  { id: 139, sentence: 'Takut adalah respons alami', category: 'Emosi' },
  { id: 140, sentence: 'Cinta membuat hidup indah', category: 'Emosi' },
  { id: 141, sentence: 'Panas adalah lawan dari dingin', category: 'Suhu' },
  { id: 142, sentence: 'Hangat membuat tubuh nyaman', category: 'Suhu' },
  { id: 143, sentence: 'Sejuk adalah cuaca yang nyaman', category: 'Suhu' },
  { id: 144, sentence: 'Dingin membuat tubuh menggigil', category: 'Suhu' },
  { id: 145, sentence: 'Panas terik dari matahari', category: 'Suhu' },
  { id: 146, sentence: 'Terang adalah lawan dari gelap', category: 'Cahaya' },
  { id: 147, sentence: 'Redup adalah cahaya lemah', category: 'Cahaya' },
  { id: 148, sentence: 'Sinar matahari menerangi bumi', category: 'Cahaya' },
  { id: 149, sentence: 'Lampu menyalakan ruangan gelap', category: 'Cahaya' },
  { id: 150, sentence: 'Cahaya bulan menerangi malam', category: 'Cahaya' },
  { id: 151, sentence: 'Keras adalah lawan dari lunak', category: 'Tekstur' },
  { id: 152, sentence: 'Kasar berlawanan dengan halus', category: 'Tekstur' },
  { id: 153, sentence: 'Lembut menyenangkan untuk disentuh', category: 'Tekstur' },
  { id: 154, sentence: 'Licin membuat mudah tergelincir', category: 'Tekstur' },
  { id: 155, sentence: 'Kering adalah lawan dari basah', category: 'Tekstur' },
  { id: 156, sentence: 'Manis adalah rasa yang enak', category: 'Rasa' },
  { id: 157, sentence: 'Asin terdapat dalam garam', category: 'Rasa' },
  { id: 158, sentence: 'Asam membuat mulut mengkerut', category: 'Rasa' },
  { id: 159, sentence: 'Pahit tidak disukai banyak orang', category: 'Rasa' },
  { id: 160, sentence: 'Gurih adalah rasa yang lezat', category: 'Rasa' },
  { id: 161, sentence: 'Harum adalah bau yang wangi', category: 'Bau' },
  { id: 162, sentence: 'Busuk adalah bau tidak sedap', category: 'Bau' },
  { id: 163, sentence: 'Wangi dari bunga sangat menyenangkan', category: 'Bau' },
  { id: 164, sentence: 'Bau masakan menggugah selera', category: 'Bau' },
  { id: 165, sentence: 'Aromaterapi memberikan ketenangan', category: 'Bau' },
  // Tambahan SD - Kehidupan (60 kalimat)
  { id: 261, sentence: 'Aku suka makan nasi goreng', category: 'Kehidupan Sehari-hari' },
  { id: 262, sentence: 'Nenek merajut baju di kursi', category: 'Kehidupan Sehari-hari' },
  { id: 263, sentence: 'Kakek membaca koran pagi hari', category: 'Kehidupan Sehari-hari' },
  { id: 264, sentence: 'Kami mandi sebelum berangkat sekolah', category: 'Kehidupan Sehari-hari' },
  { id: 265, sentence: 'Ibu menyiram bunga di halaman', category: 'Kehidupan Sehari-hari' },
  { id: 266, sentence: 'Ayah berangkat kerja pagi sekali', category: 'Kehidupan Sehari-hari' },
  { id: 267, sentence: 'Adik menangis karena jatuh terjatuh', category: 'Kehidupan Sehari-hari' },
  { id: 268, sentence: 'Kami makan malam bersama keluarga', category: 'Kehidupan Sehari-hari' },
  { id: 269, sentence: 'Kakak mencuci piring setelah makan', category: 'Kehidupan Sehari-hari' },
  { id: 270, sentence: 'Aku membantu ibu membersihkan rumah', category: 'Kehidupan Sehari-hari' },
  { id: 271, sentence: 'Kucing bermain di bawah pohon', category: 'Hewan' },
  { id: 272, sentence: 'Anjing berlari kencang di taman', category: 'Hewan' },
  { id: 273, sentence: 'Kelinci melompat di kebun bunga', category: 'Hewan' },
  { id: 274, sentence: 'Kuda berlari di padang rumput', category: 'Hewan' },
  { id: 275, sentence: 'Sapi merumput di tepi sungai', category: 'Hewan' },
  { id: 276, sentence: 'Burung terbang tinggi di langit', category: 'Hewan' },
  { id: 277, sentence: 'Ikan berenang di kolam jernih', category: 'Hewan' },
  { id: 278, sentence: 'Ayam mematuk biji di tanah', category: 'Hewan' },
  { id: 279, sentence: 'Kambing mengunyah rumput hijau segar', category: 'Hewan' },
  { id: 280, sentence: 'Bebek berenang di kolam belakang', category: 'Hewan' },
  { id: 281, sentence: 'Bunga mawar berwarna merah jambu', category: 'Alam' },
  { id: 282, sentence: 'Pohon mangga berbuah di musim', category: 'Alam' },
  { id: 283, sentence: 'Sungai mengalir deras setelah hujan', category: 'Alam' },
  { id: 284, sentence: 'Langit biru cerah tanpa awan', category: 'Alam' },
  { id: 285, sentence: 'Bintang bersinar terang di malam', category: 'Alam' },
  { id: 286, sentence: 'Gunung tinggi menjulang ke langit', category: 'Alam' },
  { id: 287, sentence: 'Pantai indah dengan pasir putih', category: 'Alam' },
  { id: 288, sentence: 'Danau tenang memantulkan cahaya matahari', category: 'Alam' },
  { id: 289, sentence: 'Hujan deras mengguyur kota besar', category: 'Alam' },
  { id: 290, sentence: 'Pelangi muncul setelah hujan reda', category: 'Alam' },
  { id: 291, sentence: 'Apel merah itu sangat segar', category: 'Buah' },
  { id: 292, sentence: 'Mangga kuning rasanya manis sekali', category: 'Buah' },
  { id: 293, sentence: 'Pisang kuning cocok untuk sarapan', category: 'Buah' },
  { id: 294, sentence: 'Jeruk segar mengandung vitamin C', category: 'Buah' },
  { id: 295, sentence: 'Semangka besar berisi daging merah', category: 'Buah' },
  { id: 296, sentence: 'Jambu biji banyak vitaminnya', category: 'Buah' },
  { id: 297, sentence: 'Pepaya matang rasanya sangat enak', category: 'Buah' },
  { id: 298, sentence: 'Nanas asam manis menyegarkan tenggorokan', category: 'Buah' },
  { id: 299, sentence: 'Kelapa muda menyegarkan di panas', category: 'Buah' },
  { id: 300, sentence: 'Anggur ungu terasa manis asam', category: 'Buah' },
  { id: 301, sentence: 'Merah putih adalah bendera kita', category: 'Warna' },
  { id: 302, sentence: 'Langit biru cerah di siang', category: 'Warna' },
  { id: 303, sentence: 'Hijau adalah warna tanaman segar', category: 'Warna' },
  { id: 304, sentence: 'Kuning keemasan warna sinar matahari', category: 'Warna' },
  { id: 305, sentence: 'Ungu adalah campuran merah dan biru', category: 'Warna' },
  { id: 306, sentence: 'Oranye adalah warna buah jeruk', category: 'Warna' },
  { id: 307, sentence: 'Coklat adalah warna batang pohon', category: 'Warna' },
  { id: 308, sentence: 'Hitam dan putih adalah warna kontras', category: 'Warna' },
  { id: 309, sentence: 'Abu abu adalah campuran dua warna', category: 'Warna' },
  { id: 310, sentence: 'Pink adalah warna bunga sakura', category: 'Warna' },
  { id: 311, sentence: 'Nasi putih lezat dengan lauk', category: 'Makanan' },
  { id: 312, sentence: 'Soto ayam hangat enak dimakan', category: 'Makanan' },
  { id: 313, sentence: 'Martabak tebal diisi banyak topping', category: 'Makanan' },
  { id: 314, sentence: 'Mie goreng spesial bikin kenyang', category: 'Makanan' },
  { id: 315, sentence: 'Gudeg Yogyakarta terkenal di Indonesia', category: 'Makanan' },
  { id: 316, sentence: 'Panas adalah lawan dari dingin', category: 'Suhu' },
  { id: 317, sentence: 'Termometer mengukur suhu badan kita', category: 'Suhu' },
  { id: 318, sentence: 'Es batu membuat minuman jadi dingin', category: 'Suhu' },
  { id: 319, sentence: 'Api unggun membuat tubuh hangat', category: 'Suhu' },
  { id: 320, sentence: 'Musim hujan membuat udara terasa dingin', category: 'Suhu' },
  { id: 321, sentence: 'Parfum wangi membuat badan harum', category: 'Bau' },
  { id: 322, sentence: 'Sampah berbau tidak sedap sekali', category: 'Bau' },
  { id: 323, sentence: 'Bunga mawar harum semerbak mewangi', category: 'Bau' },
  { id: 324, sentence: 'Bakaran kayu mengeluarkan asap dan bau', category: 'Bau' },
  { id: 325, sentence: 'Makanan busuk mengeluarkan bau menyengat', category: 'Bau' },

  // Tambahan SMA (80 kalimat)
  { id: 401, sentence: 'Revolusi industri mengubah peradaban manusia secara drastis', category: 'Sejarah' },
  { id: 402, sentence: 'Kolonialisme Belanda berlangsung selama tiga ratus lima puluh tahun', category: 'Sejarah' },
  { id: 403, sentence: 'Soekarno Hatta memproklamasikan kemerdekaan Indonesia tahun empat lima', category: 'Sejarah' },
  { id: 404, sentence: 'Perang Diponegoro berlangsung selama lima tahun penuh perlawanan', category: 'Sejarah' },
  { id: 405, sentence: 'Majapahit adalah kerajaan Hindu terbesar di Nusantara', category: 'Sejarah' },
  { id: 406, sentence: 'VOC mendominasi perdagangan rempah di Asia Tenggara', category: 'Sejarah' },
  { id: 407, sentence: 'Budi Utomo adalah organisasi pergerakan nasional pertama', category: 'Sejarah' },
  { id: 408, sentence: 'Konferensi Asia Afrika diadakan di Bandung tahun lima puluh lima', category: 'Sejarah' },
  { id: 409, sentence: 'Peristiwa G30S mengguncang stabilitas politik Indonesia', category: 'Sejarah' },
  { id: 410, sentence: 'Reformasi membawa perubahan besar pada sistem pemerintahan Indonesia', category: 'Sejarah' },
  { id: 411, sentence: 'Kecerdasan buatan akan mengubah dunia kerja masa depan', category: 'Teknologi' },
  { id: 412, sentence: 'Internet of Things menghubungkan perangkat elektronik secara nirkabel', category: 'Teknologi' },
  { id: 413, sentence: 'Energi terbarukan menjadi solusi krisis bahan bakar fosil', category: 'Teknologi' },
  { id: 414, sentence: 'Bioteknologi memungkinkan rekayasa genetika tanaman dan hewan', category: 'Teknologi' },
  { id: 415, sentence: 'Blockchain merevolusi sistem keamanan transaksi digital global', category: 'Teknologi' },
  { id: 416, sentence: 'Nanotechnology membuka cakrawala baru dalam dunia kedokteran', category: 'Teknologi' },
  { id: 417, sentence: 'Komputasi kuantum akan melampaui komputer konvensional secara eksponensial', category: 'Teknologi' },
  { id: 418, sentence: 'Platform media sosial mengubah cara manusia berkomunikasi', category: 'Teknologi' },
  { id: 419, sentence: 'Drone digunakan untuk berbagai keperluan militer dan sipil', category: 'Teknologi' },
  { id: 420, sentence: 'Mobil listrik mengurangi emisi karbon di perkotaan', category: 'Teknologi' },
  { id: 421, sentence: 'Tuntut ilmu sampai ke negeri Cina', category: 'Pepatah' },
  { id: 422, sentence: 'Berakit rakit ke hulu berenang renang ke tepian', category: 'Pepatah' },
  { id: 423, sentence: 'Air beriak tanda tak dalam', category: 'Pepatah' },
  { id: 424, sentence: 'Bersatu kita teguh bercerai kita runtuh', category: 'Pepatah' },
  { id: 425, sentence: 'Harimau mati meninggalkan belang manusia meninggalkan nama', category: 'Pepatah' },
  { id: 426, sentence: 'Sekali merengkuh dayung dua tiga pulau terlampaui', category: 'Pepatah' },
  { id: 427, sentence: 'Tidak ada rotan akar pun jadi', category: 'Pepatah' },
  { id: 428, sentence: 'Jauh di mata dekat di hati', category: 'Pepatah' },
  { id: 429, sentence: 'Berguru kepalang ajar bagai bunga kembang tak jadi', category: 'Pepatah' },
  { id: 430, sentence: 'Bagaikan katak dalam tempurung', category: 'Pepatah' },
  { id: 431, sentence: 'Demokrasi menjamin kebebasan berpendapat setiap warga negara', category: 'Sejarah' },
  { id: 432, sentence: 'Pancasila lahir dari nilai luhur bangsa Indonesia', category: 'Sejarah' },
  { id: 433, sentence: 'UUD 1945 merupakan landasan konstitusional negara Indonesia', category: 'Sejarah' },
  { id: 434, sentence: 'Sumpah Pemuda menyatukan pemuda dari berbagai daerah', category: 'Sejarah' },
  { id: 435, sentence: 'Kebangkitan nasional dimulai dengan berdirinya Budi Utomo', category: 'Sejarah' },
  { id: 436, sentence: 'Perang kemerdekaan berlangsung selama empat tahun penuh', category: 'Sejarah' },
  { id: 437, sentence: 'Jenderal Sudirman memimpin gerilya melawan penjajah Belanda', category: 'Sejarah' },
  { id: 438, sentence: 'Kebudayaan lokal harus dilestarikan di tengah globalisasi', category: 'Teknologi' },
  { id: 439, sentence: 'Digitalisasi mengubah cara industri beroperasi secara fundamental', category: 'Teknologi' },
  { id: 440, sentence: 'Revolusi hijau meningkatkan produksi pertanian secara signifikan', category: 'Teknologi' },
  { id: 441, sentence: 'Esa hilang dua terbilang', category: 'Pepatah' },
  { id: 442, sentence: 'Keberhasilan adalah milik orang yang gigih berusaha', category: 'Pepatah' },
  { id: 443, sentence: 'Ilmu tanpa amal ibarat pohon tak berbuah', category: 'Pepatah' },
  { id: 444, sentence: 'Pengalaman adalah guru yang paling berharga', category: 'Pepatah' },
  { id: 445, sentence: 'Di mana ada kemauan di sana ada jalan', category: 'Pepatah' },
  { id: 446, sentence: 'Perlu diingat bahwa kesalahan adalah bagian dari belajar', category: 'Pepatah' },
  { id: 447, sentence: 'Hidup bersama dalam perbedaan adalah hakikat Bhinneka Tunggal Ika', category: 'Sejarah' },
  { id: 448, sentence: 'Perjuangan kemerdekaan membutuhkan pengorbanan yang sangat besar', category: 'Sejarah' },
  { id: 449, sentence: 'Teknologi informasi mempercepat arus globalisasi dunia', category: 'Teknologi' },
  { id: 450, sentence: 'Inovasi adalah kunci kemajuan peradaban manusia modern', category: 'Teknologi' },
  { id: 451, sentence: 'Pemerintahan yang baik berlandaskan prinsip akuntabilitas dan transparansi', category: 'Sejarah' },
  { id: 452, sentence: 'Pendidikan berkualitas adalah investasi terbaik bagi bangsa', category: 'Pepatah' },
  { id: 453, sentence: 'Persatuan dan kesatuan adalah fondasi kekuatan bangsa', category: 'Sejarah' },
  { id: 454, sentence: 'Kejujuran adalah modal utama dalam membangun kepercayaan', category: 'Pepatah' },
  { id: 455, sentence: 'Keadilan sosial harus ditegakkan bagi seluruh rakyat', category: 'Sejarah' },
  { id: 456, sentence: 'Rekayasa perangkat lunak membutuhkan kreativitas dan ketekunan', category: 'Teknologi' },
  { id: 457, sentence: 'Jaringan 5G memungkinkan komunikasi dengan kecepatan sangat tinggi', category: 'Teknologi' },
  { id: 458, sentence: 'Penggunaan energi nuklir masih menjadi perdebatan global', category: 'Teknologi' },
  { id: 459, sentence: 'Robotic process automation menggantikan pekerjaan berulang manusia', category: 'Teknologi' },
  { id: 460, sentence: 'Deep learning merevolusi cara komputer mengenali pola', category: 'Teknologi' },
  { id: 461, sentence: 'Kebijakan luar negeri Indonesia bersifat bebas aktif', category: 'Sejarah' },
  { id: 462, sentence: 'Gerakan nonblok dicetuskan oleh Soekarno dan pemimpin dunia', category: 'Sejarah' },
  { id: 463, sentence: 'Agresi militer Belanda merupakan pelanggaran hukum internasional', category: 'Sejarah' },
  { id: 464, sentence: 'Kerajaan Mataram kuno meninggalkan warisan candi yang megah', category: 'Sejarah' },
  { id: 465, sentence: 'Perubahan iklim mengancam keberlangsungan hidup di bumi', category: 'Teknologi' },
  { id: 466, sentence: 'Setiap rintangan adalah batu loncatan menuju kesuksesan', category: 'Pepatah' },
  { id: 467, sentence: 'Waktu adalah emas yang tidak ternilai harganya', category: 'Pepatah' },
  { id: 468, sentence: 'Cara berbicara mencerminkan karakter seseorang', category: 'Pepatah' },
  { id: 469, sentence: 'Lebih baik terlambat daripada tidak sama sekali', category: 'Pepatah' },
  { id: 470, sentence: 'Orang yang berilmu tidak akan pernah rugi', category: 'Pepatah' },
  { id: 471, sentence: 'Seperti padi makin berisi makin menunduk', category: 'Pepatah' },
  { id: 472, sentence: 'Seseorang dikenal dari cara ia memperlakukan orang lain', category: 'Pepatah' },
  { id: 473, sentence: 'Kerendahan hati adalah kunci sejati kepemimpinan', category: 'Pepatah' },
  { id: 474, sentence: 'Setiap awal pekerjaan harus direncanakan dengan matang', category: 'Pepatah' },
  { id: 475, sentence: 'Bangsa yang besar menghargai jasa para pahlawannya', category: 'Sejarah' },
  { id: 476, sentence: 'Kebudayaan Nusantara kaya akan tradisi dan kearifan lokal', category: 'Sejarah' },
  { id: 477, sentence: 'Sistem pendidikan modern harus mengadopsi teknologi terkini', category: 'Teknologi' },
  { id: 478, sentence: 'Cloud computing memungkinkan penyimpanan data tanpa batas', category: 'Teknologi' },
  { id: 479, sentence: 'Augmented reality mengubah pengalaman belajar menjadi lebih interaktif', category: 'Teknologi' },
  { id: 480, sentence: 'Kegagalan adalah awal dari sebuah kesuksesan besar', category: 'Pepatah' },

  { id: 166, sentence: 'Cepat adalah lawan dari lambat', category: 'Kecepatan' },

  { id: 167, sentence: 'Laju kendaraan harus diatur', category: 'Kecepatan' },
  { id: 168, sentence: 'Pelan membuat lebih aman', category: 'Kecepatan' },
  { id: 169, sentence: 'Kilat adalah cahaya sangat cepat', category: 'Kecepatan' },
  { id: 170, sentence: 'Siput bergerak dengan lambat', category: 'Kecepatan' },
  { id: 171, sentence: 'Berat adalah lawan dari ringan', category: 'Massa' },
  { id: 172, sentence: 'Kilogram adalah satuan berat', category: 'Massa' },
  { id: 173, sentence: 'Gram digunakan mengukur massa kecil', category: 'Massa' },
  { id: 174, sentence: 'Ton adalah satuan massa besar', category: 'Massa' },
  { id: 175, sentence: 'Timbangan mengukur berat benda', category: 'Massa' },
  { id: 176, sentence: 'Meter adalah satuan panjang', category: 'Panjang' },
  { id: 177, sentence: 'Kilometer digunakan jarak jauh', category: 'Panjang' },
  { id: 178, sentence: 'Sentimeter mengukur panjang kecil', category: 'Panjang' },
  { id: 179, sentence: 'Milimeter adalah satuan sangat kecil', category: 'Panjang' },
  { id: 180, sentence: 'Penggaris mengukur panjang benda', category: 'Panjang' },
  { id: 181, sentence: 'Liter adalah satuan volume', category: 'Volume' },
  { id: 182, sentence: 'Mililiter mengukur cairan kecil', category: 'Volume' },
  { id: 183, sentence: 'Gelas ukur menentukan volume air', category: 'Volume' },
  { id: 184, sentence: 'Kubik adalah satuan ruang', category: 'Volume' },
  { id: 185, sentence: 'Ember berisi air lima liter', category: 'Volume' },
  { id: 186, sentence: 'Detik adalah satuan waktu terkecil', category: 'Waktu' },
  { id: 187, sentence: 'Menit terdiri dari enam puluh detik', category: 'Waktu' },
  { id: 188, sentence: 'Jam menunjukkan waktu dalam sehari', category: 'Waktu' },
  { id: 189, sentence: 'Hari terdiri dari dua puluh empat jam', category: 'Waktu' },
  { id: 190, sentence: 'Tahun memiliki tiga ratus enam puluh lima hari', category: 'Waktu' },
  { id: 191, sentence: 'Rajin pangkal pandai', category: 'Pepatah' },
  { id: 192, sentence: 'Hemat pangkal kaya', category: 'Pepatah' },
  { id: 193, sentence: 'Bersatu kita teguh bercerai kita runtuh', category: 'Pepatah' },
  { id: 194, sentence: 'Tuntutlah ilmu sampai ke negeri China', category: 'Pepatah' },
  { id: 195, sentence: 'Air tenang menghanyutkan', category: 'Pepatah' },
  { id: 196, sentence: 'Dimana bumi dipijak disana langit dijunjung', category: 'Pepatah' },
  { id: 197, sentence: 'Seperti katak di bawah tempurung', category: 'Pepatah' },
  { id: 198, sentence: 'Berakit rakit ke hulu berenang renang ke tepian', category: 'Pepatah' },
  { id: 199, sentence: 'Berat sama dipikul ringan sama dijinjing', category: 'Pepatah' },
  { id: 200, sentence: 'Berbuat baiklah walau kepada musuh', category: 'Pepatah' },
];

// Level mapping by category
const CATEGORY_LEVEL = {
  'Kehidupan Sehari-hari': 'SD', 'Hewan': 'SD', 'Alam': 'SD', 'Buah': 'SD',
  'Warna': 'SD', 'Makanan': 'SD', 'Suhu': 'SD', 'Bau': 'SD',
  'Pendidikan': 'SMP', 'Pekerjaan': 'SMP', 'Olahraga': 'SMP',
  'Transportasi': 'SMP', 'Kesehatan': 'SMP', 'Bangunan': 'SMP',
  'Perabotan': 'SMP', 'Peralatan': 'SMP', 'Pakaian': 'SMP',
  'Waktu': 'SMP', 'Arah': 'SMP', 'Ukuran': 'SMP', 'Matematika': 'SMP',
  'Geometri': 'SMP', 'Sains': 'SMP', 'Geografi': 'SMP', 'Karakter': 'SMP',
  'Massa': 'SMP', 'Panjang': 'SMP', 'Volume': 'SMP', 'Kecepatan': 'SMP',
  'Sejarah': 'SMA', 'Teknologi': 'SMA', 'Pepatah': 'SMA',
};

const filterByJenjang = (items, jenjang) => {
  const filtered = items.filter(q => CATEGORY_LEVEL[q.category] === jenjang);
  return filtered.length >= 15 ? filtered : items;
};

export default function GameSentenceScramble() {
  const jenjang = useSchoolJenjang();
  const [gameState, setGameState] = useState('menu');
  const [currentSentence, setCurrentSentence] = useState(null);
  const [scrambledWords, setScrambledWords] = useState([]);
  const [userAnswer, setUserAnswer] = useState([]);
  const [score, setScore] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [pool, setPool] = useState([]);
  const totalQuestions = 15;

  const startGame = () => {
    const filteredPool = filterByJenjang(SENTENCE_BANK, jenjang);
    const shuffled = [...filteredPool].sort(() => Math.random() - 0.5).slice(0, totalQuestions);
    setPool(shuffled);
    setCurrentSentence(shuffled[0]);
    scrambleSentence(shuffled[0].sentence);
    setScore(0);
    setCurrentQuestion(0);
    setUserAnswer([]);
    setFeedback(null);
    setShowHint(false);
    setGameState('playing');
  };

  const scrambleSentence = (sentence) => {
    const words = sentence.split(' ');
    const scrambled = [...words].sort(() => Math.random() - 0.5);
    setScrambledWords(scrambled);
  };

  const handleWordClick = (word, index) => {
    setUserAnswer([...userAnswer, word]);
    setScrambledWords(scrambledWords.filter((_, i) => i !== index));
  };

  const handleRemoveWord = (index) => {
    const word = userAnswer[index];
    setScrambledWords([...scrambledWords, word]);
    setUserAnswer(userAnswer.filter((_, i) => i !== index));
  };

  const checkAnswer = () => {
    const correct = userAnswer.join(' ') === currentSentence.sentence;
    
    if (correct) {
      setScore(score + 10);
      setFeedback('correct');
    } else {
      setFeedback('wrong');
    }

    setTimeout(() => {
      setFeedback(null);
      setShowHint(false);
      if (currentQuestion + 1 < totalQuestions) {
        const nextSentence = pool[currentQuestion + 1];
        const words = nextSentence.sentence.split(' ');
        const scrambled = [...words].sort(() => Math.random() - 0.5);
        setCurrentQuestion(currentQuestion + 1);
        setCurrentSentence(nextSentence);
        setScrambledWords(scrambled);
        setUserAnswer([]);
      } else {
        setGameState('result');
      }
    }, 2000);
  };

  const resetAnswer = () => {
    setScrambledWords([...currentSentence.sentence.split(' ')].sort(() => Math.random() - 0.5));
    setUserAnswer([]);
    setShowHint(false);
  };

  return (
    <div className="container mx-auto max-w-4xl">
      <PageHeader
        title="Menyusun Kalimat"
        description="Susun kata-kata yang teracak menjadi kalimat yang benar"
      />

      {gameState === 'menu' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-center text-2xl">Selamat Datang!</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <p className="text-gray-600">
              Susun kata-kata yang teracak menjadi kalimat yang benar dan bermakna!
            </p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="font-bold text-blue-600">Kategori</div>
                <div>Beragam topik</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="font-bold text-green-600">Soal</div>
                <div>15 kalimat</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="font-bold text-purple-600">Skor</div>
                <div>10 poin per soal</div>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <div className="font-bold text-orange-600">Bantuan</div>
                <div>Petunjuk tersedia</div>
              </div>
            </div>
            <Button onClick={startGame} size="lg" className="bg-gradient-to-r from-indigo-600 to-purple-600">
              <Shuffle className="w-5 h-5 mr-2" />
              Mulai Bermain
            </Button>
          </CardContent>
        </Card>
      )}

      {gameState === 'playing' && currentSentence && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="text-sm bg-indigo-100 text-indigo-800 px-4 py-2 rounded-full">
              {currentSentence.category}
            </div>
            <div className="text-sm text-gray-500">
              Soal {currentQuestion + 1}/{totalQuestions}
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
              <CardTitle>Susun Kata Menjadi Kalimat</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* User's Answer Area */}
              <div className="min-h-32 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border-2 border-dashed border-blue-300">
                <div className="text-sm text-gray-600 mb-2">Susunan Kalimat Kamu:</div>
                <div className="flex flex-wrap gap-2">
                  {userAnswer.length === 0 ? (
                    <div className="text-gray-400 italic">Klik kata di bawah untuk menyusun kalimat...</div>
                  ) : (
                    userAnswer.map((word, index) => (
                      <button
                        key={index}
                        onClick={() => handleRemoveWord(index)}
                        className="bg-white px-4 py-2 rounded-lg shadow hover:bg-red-50 hover:text-red-600 transition-all"
                      >
                        {word}
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Scrambled Words */}
              <div>
                <div className="text-sm text-gray-600 mb-2">Kata-kata yang Tersedia:</div>
                <div className="flex flex-wrap gap-2">
                  {scrambledWords.map((word, index) => (
                    <button
                      key={index}
                      onClick={() => handleWordClick(word, index)}
                      className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-4 py-2 rounded-lg shadow hover:shadow-lg hover:scale-105 transition-all"
                    >
                      {word}
                    </button>
                  ))}
                </div>
              </div>

              {/* Hint */}
              {showHint && (
                <div className="bg-yellow-50 p-4 rounded-lg border-2 border-yellow-200">
                  <div className="flex items-center gap-2 mb-2">
                    <HelpCircle className="w-5 h-5 text-yellow-600" />
                    <span className="font-semibold text-yellow-800">Petunjuk:</span>
                  </div>
                  <div className="text-yellow-700">
                    Kata pertama: <span className="font-bold">{currentSentence.sentence.split(' ')[0]}</span>
                  </div>
                </div>
              )}

              {/* Feedback */}
              {feedback && (
                <div className={`text-center py-6 ${
                  feedback === 'correct' ? 'text-green-600' : 'text-red-600'
                }`}>
                  <div className="text-6xl mb-4">
                    {feedback === 'correct' ? '✅' : '❌'}
                  </div>
                  <div className="text-2xl font-bold mb-2">
                    {feedback === 'correct' ? 'Benar!' : 'Salah!'}
                  </div>
                  {feedback === 'wrong' && (
                    <div className="text-lg">
                      Jawaban yang benar:<br />
                      <span className="font-bold">{currentSentence.sentence}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              {!feedback && (
                <div className="flex gap-3">
                  <Button
                    onClick={() => setShowHint(!showHint)}
                    variant="outline"
                    className="flex-1"
                  >
                    <HelpCircle className="w-5 h-5 mr-2" />
                    {showHint ? 'Sembunyikan' : 'Tampilkan'} Petunjuk
                  </Button>
                  <Button
                    onClick={resetAnswer}
                    variant="outline"
                    className="flex-1"
                  >
                    <RotateCcw className="w-5 h-5 mr-2" />
                    Acak Ulang
                  </Button>
                  <Button
                    onClick={checkAnswer}
                    disabled={userAnswer.length === 0}
                    className="flex-1 bg-gradient-to-r from-green-600 to-blue-600"
                  >
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Periksa
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {gameState === 'result' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-center text-2xl">Permainan Selesai!</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <div className="text-6xl">
              {score >= 120 ? '🏆' : score >= 80 ? '🎉' : '💪'}
            </div>
            <div>
              <div className="text-gray-600 mb-2">Skor Akhir</div>
              <div className="text-5xl font-bold text-indigo-600">{score}</div>
            </div>
            <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-500">Benar</div>
                <div className="text-2xl font-bold">{score / 10}</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-500">Total Soal</div>
                <div className="text-2xl font-bold">{totalQuestions}</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-500">Akurasi</div>
                <div className="text-2xl font-bold">{Math.round((score / 10 / totalQuestions) * 100)}%</div>
              </div>
            </div>
            <Button onClick={startGame} size="lg" className="bg-gradient-to-r from-indigo-600 to-purple-600">
              <RotateCcw className="w-5 h-5 mr-2" />
              Main Lagi
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}