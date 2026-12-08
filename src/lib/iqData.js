// Kategori soal Tes IQ
import { IQ_QUESTIONS_SD, IQ_QUESTIONS_SMP, IQ_QUESTIONS_SMA } from './iqQuestions';
export const IQ_CATEGORIES = ['Verbal', 'Numerik', 'Logis', 'Spasial', 'Pola'];

export const IQ_CATEGORY_INFO = {
  Verbal: { label: 'Penalaran Verbal', color: 'text-blue-600', bg: 'bg-blue-50', icon: '📖' },
  Numerik: { label: 'Penalaran Numerik', color: 'text-green-600', bg: 'bg-green-50', icon: '🔢' },
  Logis: { label: 'Penalaran Logis', color: 'text-purple-600', bg: 'bg-purple-50', icon: '🧩' },
  Spasial: { label: 'Penalaran Spasial', color: 'text-orange-600', bg: 'bg-orange-50', icon: '📐' },
  Pola: { label: 'Pengenalan Pola', color: 'text-pink-600', bg: 'bg-pink-50', icon: '🔄' },
};

// Soal default siap pakai (100 soal, 20 per kategori, ditandai jenjang per posisi)
const _rawIQQuestions = [
  // ===== VERBAL (20) =====
  { teks_soal: 'Tangan : Menulis = Kaki : ...', opsi_a: 'Berlari', opsi_b: 'Berjalan', opsi_c: 'Melompat', opsi_d: 'Menendang', jawaban_benar: 'B', kategori: 'Verbal' },
  { teks_soal: 'Dokter : Rumah Sakit = Guru : ...', opsi_a: 'Kantor', opsi_b: 'Pasar', opsi_c: 'Sekolah', opsi_d: 'Toko', jawaban_benar: 'C', kategori: 'Verbal' },
  { teks_soal: "Lawan kata dari 'Tamak' adalah ...", opsi_a: 'Dermawan', opsi_b: 'Pelit', opsi_c: 'Serakah', opsi_d: 'Kikir', jawaban_benar: 'A', kategori: 'Verbal' },
  { teks_soal: "Sinonim dari 'Rapi' adalah ...", opsi_a: 'Berantakan', opsi_b: 'Teratur', opsi_c: 'Kotor', opsi_d: 'Rusak', jawaban_benar: 'B', kategori: 'Verbal' },
  { teks_soal: 'Jika semua A adalah B, dan semua B adalah C, maka ...', opsi_a: 'Sebagian A adalah C', opsi_b: 'Semua A adalah C', opsi_c: 'Tidak ada A yang C', opsi_d: 'Tidak bisa ditentukan', jawaban_benar: 'B', kategori: 'Verbal' },
  { teks_soal: 'Pohon : Akar = Rumah : ...', opsi_a: 'Atap', opsi_b: 'Pintu', opsi_c: 'Jendela', opsi_d: 'Fondasi', jawaban_benar: 'D', kategori: 'Verbal' },
  { teks_soal: "Sinonim dari 'Gembira' adalah ...", opsi_a: 'Sedih', opsi_b: 'Senang', opsi_c: 'Marah', opsi_d: 'Takut', jawaban_benar: 'B', kategori: 'Verbal' },
  { teks_soal: "Lawan kata dari 'Minder' adalah ...", opsi_a: 'Rendah Hati', opsi_b: 'Malu', opsi_c: 'Percaya Diri', opsi_d: 'Takut', jawaban_benar: 'C', kategori: 'Verbal' },
  { teks_soal: 'Api : Panas = Es : ...', opsi_a: 'Dingin', opsi_b: 'Basah', opsi_c: 'Padat', opsi_d: 'Bening', jawaban_benar: 'A', kategori: 'Verbal' },
  { teks_soal: 'Penulis : Buku = Pelukis : ...', opsi_a: 'Kuas', opsi_b: 'Cat', opsi_c: 'Lukisan', opsi_d: 'Galeri', jawaban_benar: 'C', kategori: 'Verbal' },
  { teks_soal: "Sinonim dari 'Pandai' adalah ...", opsi_a: 'Bodoh', opsi_b: 'Malas', opsi_c: 'Rajin', opsi_d: 'Cerdas', jawaban_benar: 'D', kategori: 'Verbal' },
  { teks_soal: "Lawan kata dari 'Jujur' adalah ...", opsi_a: 'Tulus', opsi_b: 'Dusta', opsi_c: 'Baik', opsi_d: 'Benar', jawaban_benar: 'B', kategori: 'Verbal' },
  { teks_soal: 'Petani : Sawah = Nelayan : ...', opsi_a: 'Sungai', opsi_b: 'Perahu', opsi_c: 'Laut', opsi_d: 'Jaring', jawaban_benar: 'C', kategori: 'Verbal' },
  { teks_soal: 'Semua kucing adalah hewan. Sebagian hewan adalah liar. Maka ...', opsi_a: 'Semua kucing liar', opsi_b: 'Tidak ada kucing liar', opsi_c: 'Semua hewan adalah kucing', opsi_d: 'Sebagian kucing mungkin liar', jawaban_benar: 'D', kategori: 'Verbal' },
  { teks_soal: "Sinonim dari 'Berani' adalah ...", opsi_a: 'Tangguh', opsi_b: 'Penakut', opsi_c: 'Lemah', opsi_d: 'Pemalu', jawaban_benar: 'A', kategori: 'Verbal' },
  { teks_soal: "Lawan kata dari 'Kaya' adalah ...", opsi_a: 'Kaya Raya', opsi_b: 'Miskin', opsi_c: 'Berlimpah', opsi_d: 'Makmur', jawaban_benar: 'B', kategori: 'Verbal' },
  { teks_soal: 'Bulan : Malam = Matahari : ...', opsi_a: 'Pagi', opsi_b: 'Sore', opsi_c: 'Siang', opsi_d: 'Senja', jawaban_benar: 'C', kategori: 'Verbal' },
  { teks_soal: "Jika 'besar' lawan 'kecil', maka 'panjang' lawan ...", opsi_a: 'Tinggi', opsi_b: 'Lebar', opsi_c: 'Tebal', opsi_d: 'Pendek', jawaban_benar: 'D', kategori: 'Verbal' },
  { teks_soal: "Sinonim dari 'Rindu' adalah ...", opsi_a: 'Kangen', opsi_b: 'Lupa', opsi_c: 'Benci', opsi_d: 'Acuh', jawaban_benar: 'A', kategori: 'Verbal' },
  { teks_soal: 'Pilot : Pesawat = Sopir : ...', opsi_a: 'Jalan', opsi_b: 'Mobil', opsi_c: 'Rem', opsi_d: 'Setir', jawaban_benar: 'B', kategori: 'Verbal' },

  // ===== NUMERIK (20) =====
  { teks_soal: '2, 4, 6, 8, ...', opsi_a: '9', opsi_b: '10', opsi_c: '11', opsi_d: '12', jawaban_benar: 'B', kategori: 'Numerik' },
  { teks_soal: '1, 1, 2, 3, 5, 8, ...', opsi_a: '11', opsi_b: '12', opsi_c: '13', opsi_d: '14', jawaban_benar: 'C', kategori: 'Numerik' },
  { teks_soal: '3, 6, 12, 24, ...', opsi_a: '36', opsi_b: '42', opsi_c: '48', opsi_d: '50', jawaban_benar: 'C', kategori: 'Numerik' },
  { teks_soal: 'Berapakah 15% dari 200?', opsi_a: '20', opsi_b: '25', opsi_c: '30', opsi_d: '35', jawaban_benar: 'C', kategori: 'Numerik' },
  { teks_soal: 'Jika 2×3=6, 3×4=12, 4×5=20, maka 5×6=?', opsi_a: '25', opsi_b: '28', opsi_c: '30', opsi_d: '35', jawaban_benar: 'C', kategori: 'Numerik' },
  { teks_soal: '5, 10, 20, 40, ...', opsi_a: '50', opsi_b: '60', opsi_c: '70', opsi_d: '80', jawaban_benar: 'D', kategori: 'Numerik' },
  { teks_soal: '100 - 37 = ...', opsi_a: '63', opsi_b: '73', opsi_c: '53', opsi_d: '67', jawaban_benar: 'A', kategori: 'Numerik' },
  { teks_soal: '7, 14, 21, 28, ...', opsi_a: '32', opsi_b: '35', opsi_c: '36', opsi_d: '42', jawaban_benar: 'B', kategori: 'Numerik' },
  { teks_soal: 'Berapakah 25% dari 80?', opsi_a: '20', opsi_b: '25', opsi_c: '30', opsi_d: '40', jawaban_benar: 'A', kategori: 'Numerik' },
  { teks_soal: '2, 5, 10, 17, 26, ...', opsi_a: '35', opsi_b: '36', opsi_c: '37', opsi_d: '38', jawaban_benar: 'C', kategori: 'Numerik' },
  { teks_soal: '12 × 12 = ...', opsi_a: '124', opsi_b: '134', opsi_c: '140', opsi_d: '144', jawaban_benar: 'D', kategori: 'Numerik' },
  { teks_soal: '9, 16, 25, 36, ...', opsi_a: '42', opsi_b: '45', opsi_c: '47', opsi_d: '49', jawaban_benar: 'D', kategori: 'Numerik' },
  { teks_soal: 'Jika 3x = 27, maka x = ...', opsi_a: '6', opsi_b: '7', opsi_c: '8', opsi_d: '9', jawaban_benar: 'D', kategori: 'Numerik' },
  { teks_soal: '10, 20, 30, 40, ...', opsi_a: '50', opsi_b: '55', opsi_c: '60', opsi_d: '45', jawaban_benar: 'A', kategori: 'Numerik' },
  { teks_soal: '144 ÷ 12 = ...', opsi_a: '11', opsi_b: '12', opsi_c: '13', opsi_d: '14', jawaban_benar: 'B', kategori: 'Numerik' },
  { teks_soal: '2, 3, 5, 7, 11, ... (bilangan prima)', opsi_a: '12', opsi_b: '14', opsi_c: '13', opsi_d: '15', jawaban_benar: 'C', kategori: 'Numerik' },
  { teks_soal: '50% dari 250 = ...', opsi_a: '125', opsi_b: '100', opsi_c: '150', opsi_d: '175', jawaban_benar: 'A', kategori: 'Numerik' },
  { teks_soal: '81, 64, 49, 36, ...', opsi_a: '20', opsi_b: '24', opsi_c: '28', opsi_d: '25', jawaban_benar: 'D', kategori: 'Numerik' },
  { teks_soal: '5 + 3 × 2 = ...', opsi_a: '16', opsi_b: '11', opsi_c: '13', opsi_d: '10', jawaban_benar: 'B', kategori: 'Numerik' },
  { teks_soal: '1000 ÷ 25 = ...', opsi_a: '30', opsi_b: '35', opsi_c: '40', opsi_d: '45', jawaban_benar: 'C', kategori: 'Numerik' },

  // ===== LOGIS (20) =====
  { teks_soal: 'Semua mahasiswa rajin belajar. Andi adalah mahasiswa. Maka ...', opsi_a: 'Andi malas', opsi_b: 'Andi rajin belajar', opsi_c: 'Andi tidak belajar', opsi_d: 'Tidak bisa ditentukan', jawaban_benar: 'B', kategori: 'Logis' },
  { teks_soal: 'Jika hujan maka jalan basah. Jalan tidak basah. Maka ...', opsi_a: 'Hari ini hujan', opsi_b: 'Hari ini tidak hujan', opsi_c: 'Hari ini mendung', opsi_d: 'Tidak bisa ditentukan', jawaban_benar: 'B', kategori: 'Logis' },
  { teks_soal: 'Andi lebih cepat dari Budi. Budi lebih cepat dari Caca. Caca lebih cepat dari Doni. Siapa paling lambat?', opsi_a: 'Andi', opsi_b: 'Budi', opsi_c: 'Caca', opsi_d: 'Doni', jawaban_benar: 'D', kategori: 'Logis' },
  { teks_soal: 'Jika A > B dan B > C, maka ...', opsi_a: 'C > A', opsi_b: 'A > C', opsi_c: 'A = C', opsi_d: 'B > A', jawaban_benar: 'B', kategori: 'Logis' },
  { teks_soal: 'Semua burung bisa terbang. Pipit adalah burung. Beo adalah burung. Maka ...', opsi_a: 'Hanya pipit bisa terbang', opsi_b: 'Hanya beo bisa terbang', opsi_c: 'Pipit dan beo bisa terbang', opsi_d: 'Tidak ada yang bisa terbang', jawaban_benar: 'C', kategori: 'Logis' },
  { teks_soal: 'Semua guru mengajar. Pak Budi bukan guru. Maka ...', opsi_a: 'Pak Budi mengajar', opsi_b: 'Pak Budi tidak mengajar', opsi_c: 'Pak Budi guru', opsi_d: 'Tidak bisa ditentukan', jawaban_benar: 'D', kategori: 'Logis' },
  { teks_soal: 'Jika P maka Q. P benar. Maka ...', opsi_a: 'Q benar', opsi_b: 'Q salah', opsi_c: 'P salah', opsi_d: 'Tidak bisa ditentukan', jawaban_benar: 'A', kategori: 'Logis' },
  { teks_soal: 'Lima orang berbaris. A di depan B, B di depan C. Siapa paling belakang?', opsi_a: 'A', opsi_b: 'B', opsi_c: 'C', opsi_d: 'Tidak bisa ditentukan', jawaban_benar: 'C', kategori: 'Logis' },
  { teks_soal: 'Semua siswa memakai seragam. Doni tidak memakai seragam. Maka ...', opsi_a: 'Doni siswa', opsi_b: 'Doni bukan siswa', opsi_c: 'Doni lupa seragam', opsi_d: 'Tidak bisa ditentukan', jawaban_benar: 'B', kategori: 'Logis' },
  { teks_soal: 'Jika hari Senin, sekolah buka. Hari ini sekolah tutup. Maka ...', opsi_a: 'Hari ini Senin', opsi_b: 'Bukan hari Senin', opsi_c: 'Sekolah rusak', opsi_d: 'Tidak bisa ditentukan', jawaban_benar: 'B', kategori: 'Logis' },
  { teks_soal: 'A = B, B = C. Maka ...', opsi_a: 'A = C', opsi_b: 'A > C', opsi_c: 'A < C', opsi_d: 'A ≠ C', jawaban_benar: 'A', kategori: 'Logis' },
  { teks_soal: 'Semua ikan berenang. Hiu adalah ikan. Maka ...', opsi_a: 'Hiu tidak berenang', opsi_b: 'Hiu bukan ikan', opsi_c: 'Hiu berenang', opsi_d: 'Tidak bisa ditentukan', jawaban_benar: 'C', kategori: 'Logis' },
  { teks_soal: 'Andi lebih tinggi dari Budi. Budi lebih tinggi dari Caca. Siapa paling pendek?', opsi_a: 'Andi', opsi_b: 'Budi', opsi_c: 'Caca', opsi_d: 'Sama tinggi', jawaban_benar: 'C', kategori: 'Logis' },
  { teks_soal: 'Jika hujan, bawa payung. Hari ini hujan. Maka ...', opsi_a: 'Bawa payung', opsi_b: 'Tidak bawa payung', opsi_c: 'Tidak hujan', opsi_d: 'Tidak bisa ditentukan', jawaban_benar: 'A', kategori: 'Logis' },
  { teks_soal: 'Semua dokter pintar. Sebagian dokter kaya. Maka ...', opsi_a: 'Semua yang pintar kaya', opsi_b: 'Semua yang kaya pintar', opsi_c: 'Tidak ada dokter kaya', opsi_d: 'Sebagian yang pintar mungkin kaya', jawaban_benar: 'D', kategori: 'Logis' },
  { teks_soal: 'Jika X > 5 maka Y = 10. X = 3. Maka ...', opsi_a: 'Y = 10', opsi_b: 'Y ≠ 10', opsi_c: 'Y = 3', opsi_d: 'Tidak bisa ditentukan', jawaban_benar: 'D', kategori: 'Logis' },
  { teks_soal: 'Semua logam memuai jika dipanaskan. Besi adalah logam. Maka ...', opsi_a: 'Besi tidak memuai', opsi_b: 'Besi memuai jika dipanaskan', opsi_c: 'Besi bukan logam', opsi_d: 'Tidak bisa ditentukan', jawaban_benar: 'B', kategori: 'Logis' },
  { teks_soal: 'P atau Q. P salah. Maka ...', opsi_a: 'P benar', opsi_b: 'Q benar', opsi_c: 'Q salah', opsi_d: 'Tidak bisa ditentukan', jawaban_benar: 'B', kategori: 'Logis' },
  { teks_soal: 'Jika lampu merah, berhenti. Lampu merah. Maka ...', opsi_a: 'Berhenti', opsi_b: 'Jalan', opsi_c: 'Lampu hijau', opsi_d: 'Tidak bisa ditentukan', jawaban_benar: 'A', kategori: 'Logis' },
  { teks_soal: 'Semua siswa kelas 6 lulus. Andi kelas 6. Maka ...', opsi_a: 'Andi tidak lulus', opsi_b: 'Andi bukan kelas 6', opsi_c: 'Andi lulus', opsi_d: 'Tidak bisa ditentukan', jawaban_benar: 'C', kategori: 'Logis' },

  // ===== SPASIAL (20) =====
  { teks_soal: 'Sebuah kubus memiliki berapa sisi?', opsi_a: '4', opsi_b: '5', opsi_c: '6', opsi_d: '8', jawaban_benar: 'C', kategori: 'Spasial' },
  { teks_soal: 'Sebuah persegi dipotong secara diagonal akan membentuk ...', opsi_a: '2 persegi', opsi_b: '2 segitiga', opsi_c: '2 lingkaran', opsi_d: '4 segitiga', jawaban_benar: 'B', kategori: 'Spasial' },
  { teks_soal: 'Manakah bentuk dengan simetri lipat terbanyak?', opsi_a: 'Persegi', opsi_b: 'Segitiga', opsi_c: 'Lingkaran', opsi_d: 'Persegi panjang', jawaban_benar: 'C', kategori: 'Spasial' },
  { teks_soal: 'Sebuah kotak panjang 4, lebar 3, tinggi 2. Volume kotak adalah ...', opsi_a: '12', opsi_b: '18', opsi_c: '24', opsi_d: '9', jawaban_benar: 'C', kategori: 'Spasial' },
  { teks_soal: 'Anda mengangkat tangan kanan. Bayangan di cermin mengangkat ...', opsi_a: 'Tangan kanan', opsi_b: 'Tangan kiri', opsi_c: 'Kedua tangan', opsi_d: 'Tidak ada', jawaban_benar: 'B', kategori: 'Spasial' },
  { teks_soal: 'Jumlah sudut dalam segitiga adalah ...', opsi_a: '90°', opsi_b: '180°', opsi_c: '270°', opsi_d: '360°', jawaban_benar: 'B', kategori: 'Spasial' },
  { teks_soal: 'Sebuah balok memiliki ... rusuk', opsi_a: '8', opsi_b: '10', opsi_c: '6', opsi_d: '12', jawaban_benar: 'D', kategori: 'Spasial' },
  { teks_soal: 'Diameter lingkaran 14 cm, kelilingnya (π=22/7) adalah ...', opsi_a: '44 cm', opsi_b: '22 cm', opsi_c: '154 cm', opsi_d: '88 cm', jawaban_benar: 'A', kategori: 'Spasial' },
  { teks_soal: 'Persegi dengan sisi 5 cm, luasnya adalah ...', opsi_a: '10 cm²', opsi_b: '20 cm²', opsi_c: '25 cm²', opsi_d: '30 cm²', jawaban_benar: 'C', kategori: 'Spasial' },
  { teks_soal: 'Jumlah titik sudut kubus adalah ...', opsi_a: '4', opsi_b: '8', opsi_c: '6', opsi_d: '12', jawaban_benar: 'B', kategori: 'Spasial' },
  { teks_soal: 'Segitiga sama sisi, setiap sudutnya adalah ...', opsi_a: '45°', opsi_b: '90°', opsi_c: '60°', opsi_d: '30°', jawaban_benar: 'C', kategori: 'Spasial' },
  { teks_soal: 'Luas lingkaran dengan jari-jari 7 cm (π=22/7) adalah ...', opsi_a: '44 cm²', opsi_b: '88 cm²', opsi_c: '66 cm²', opsi_d: '154 cm²', jawaban_benar: 'D', kategori: 'Spasial' },
  { teks_soal: 'Limas segiempat memiliki ... titik sudut', opsi_a: '5', opsi_b: '4', opsi_c: '6', opsi_d: '8', jawaban_benar: 'A', kategori: 'Spasial' },
  { teks_soal: 'Jumlah diagonal pada sebuah persegi adalah ...', opsi_a: '1', opsi_b: '2', opsi_c: '3', opsi_d: '4', jawaban_benar: 'B', kategori: 'Spasial' },
  { teks_soal: 'Volume kubus dengan sisi 3 cm adalah ...', opsi_a: '9 cm³', opsi_b: '18 cm³', opsi_c: '27 cm³', opsi_d: '36 cm³', jawaban_benar: 'C', kategori: 'Spasial' },
  { teks_soal: 'Keliling persegi dengan sisi 7 cm adalah ...', opsi_a: '14 cm', opsi_b: '21 cm', opsi_c: '49 cm', opsi_d: '28 cm', jawaban_benar: 'D', kategori: 'Spasial' },
  { teks_soal: 'Bangun datar dengan jumlah sisi tak terhingga adalah ...', opsi_a: 'Lingkaran', opsi_b: 'Persegi', opsi_c: 'Segitiga', opsi_d: 'Trapesium', jawaban_benar: 'A', kategori: 'Spasial' },
  { teks_soal: 'Jumlah sudut dalam segiempat adalah ...', opsi_a: '180°', opsi_b: '360°', opsi_c: '270°', opsi_d: '90°', jawaban_benar: 'B', kategori: 'Spasial' },
  { teks_soal: 'Prisma segitiga memiliki ... sisi', opsi_a: '3', opsi_b: '4', opsi_c: '5', opsi_d: '6', jawaban_benar: 'C', kategori: 'Spasial' },
  { teks_soal: 'Sebuah persegi diputar 90°, maka bentuknya ...', opsi_a: 'Sama dengan semula', opsi_b: 'Berubah jadi segitiga', opsi_c: 'Berubah jadi lingkaran', opsi_d: 'Terbalik', jawaban_benar: 'A', kategori: 'Spasial' },

  // ===== POLA (20) =====
  { teks_soal: 'A, C, E, G, ...', opsi_a: 'H', opsi_b: 'I', opsi_c: 'J', opsi_d: 'K', jawaban_benar: 'B', kategori: 'Pola' },
  { teks_soal: 'Z, X, V, T, ...', opsi_a: 'R', opsi_b: 'S', opsi_c: 'Q', opsi_d: 'U', jawaban_benar: 'A', kategori: 'Pola' },
  { teks_soal: '1, 4, 9, 16, ...', opsi_a: '20', opsi_b: '24', opsi_c: '25', opsi_d: '30', jawaban_benar: 'C', kategori: 'Pola' },
  { teks_soal: '△ ▽ △ ▽ △ ...', opsi_a: '△', opsi_b: '▽', opsi_c: '○', opsi_d: '□', jawaban_benar: 'B', kategori: 'Pola' },
  { teks_soal: 'A1, B2, C3, D4, ...', opsi_a: 'E5', opsi_b: 'D5', opsi_c: 'E4', opsi_d: 'F5', jawaban_benar: 'A', kategori: 'Pola' },
  { teks_soal: '2, 4, 8, 16, ...', opsi_a: '20', opsi_b: '24', opsi_c: '28', opsi_d: '32', jawaban_benar: 'D', kategori: 'Pola' },
  { teks_soal: 'A, B, D, G, K, ...', opsi_a: 'O', opsi_b: 'N', opsi_c: 'P', opsi_d: 'M', jawaban_benar: 'C', kategori: 'Pola' },
  { teks_soal: '1, 3, 6, 10, 15, ...', opsi_a: '18', opsi_b: '21', opsi_c: '20', opsi_d: '25', jawaban_benar: 'B', kategori: 'Pola' },
  { teks_soal: '○ ● ○ ● ○ ...', opsi_a: '●', opsi_b: '○', opsi_c: '■', opsi_d: '□', jawaban_benar: 'A', kategori: 'Pola' },
  { teks_soal: 'AB, CD, EF, GH, ...', opsi_a: 'HI', opsi_b: 'JK', opsi_c: 'IJ', opsi_d: 'KL', jawaban_benar: 'C', kategori: 'Pola' },
  { teks_soal: '3, 5, 8, 12, 17, ...', opsi_a: '21', opsi_b: '22', opsi_c: '23', opsi_d: '24', jawaban_benar: 'C', kategori: 'Pola' },
  { teks_soal: 'Senin, Selasa, Rabu, ...', opsi_a: 'Jumat', opsi_b: 'Kamis', opsi_c: 'Sabtu', opsi_d: 'Minggu', jawaban_benar: 'B', kategori: 'Pola' },
  { teks_soal: '1, 2, 4, 7, 11, ...', opsi_a: '14', opsi_b: '15', opsi_c: '16', opsi_d: '17', jawaban_benar: 'C', kategori: 'Pola' },
  { teks_soal: 'A, Z, B, Y, C, ...', opsi_a: 'W', opsi_b: 'Z', opsi_c: 'D', opsi_d: 'X', jawaban_benar: 'D', kategori: 'Pola' },
  { teks_soal: '2, 6, 12, 20, 30, ...', opsi_a: '42', opsi_b: '40', opsi_c: '36', opsi_d: '44', jawaban_benar: 'A', kategori: 'Pola' },
  { teks_soal: '☀ 🌧 ☀ 🌧 ☀ ...', opsi_a: '☀', opsi_b: '🌧', opsi_c: '⛅', opsi_d: '🌙', jawaban_benar: 'B', kategori: 'Pola' },
  { teks_soal: '1, 3, 9, 27, ...', opsi_a: '54', opsi_b: '64', opsi_c: '81', opsi_d: '108', jawaban_benar: 'C', kategori: 'Pola' },
  { teks_soal: 'ABC, DEF, GHI, JKL, ...', opsi_a: 'MNO', opsi_b: 'LMN', opsi_c: 'NOP', opsi_d: 'KLM', jawaban_benar: 'A', kategori: 'Pola' },
  { teks_soal: '10, 9, 8, 7, ...', opsi_a: '5', opsi_b: '8', opsi_c: '0', opsi_d: '6', jawaban_benar: 'D', kategori: 'Pola' },
  { teks_soal: 'B, D, F, H, ...', opsi_a: 'I', opsi_b: 'J', opsi_c: 'G', opsi_d: 'K', jawaban_benar: 'B', kategori: 'Pola' },
];

// Tag setiap soal dengan jenjang berdasarkan posisi dalam kategori:
// Posisi 1-7 = SD, 8-14 = SMP, 15-20 = SMA
export const DEFAULT_IQ_QUESTIONS = _rawIQQuestions.map((q, i) => {
  const posInCategory = i % 20;
  let jenjang = 'SMP';
  if (posInCategory < 7) jenjang = 'SD';
  else if (posInCategory >= 14) jenjang = 'SMA';
  return { ...q, jenjang };
});

// Ambil soal default berdasarkan jenjang (100 soal per jenjang)
export function getIQQuestionsByJenjang(jenjang) {
  if (!jenjang || jenjang === 'all') return [...IQ_QUESTIONS_SD, ...IQ_QUESTIONS_SMP, ...IQ_QUESTIONS_SMA];
  if (jenjang === 'SD') return IQ_QUESTIONS_SD;
  if (jenjang === 'SMP') return IQ_QUESTIONS_SMP;
  if (jenjang === 'SMA') return IQ_QUESTIONS_SMA;
  return IQ_QUESTIONS_SMP; // fallback
}

// Hitung skor IQ dari jawaban siswa
export function calculateIQScore(questions, answers) {
  let correct = 0;
  const perCategory = {};

  IQ_CATEGORIES.forEach(cat => {
    perCategory[cat] = { correct: 0, total: 0 };
  });

  questions.forEach((q, i) => {
    const cat = q.kategori || 'Verbal';
    if (!perCategory[cat]) perCategory[cat] = { correct: 0, total: 0 };
    perCategory[cat].total++;

    if (answers[i] === q.jawaban_benar) {
      correct++;
      perCategory[cat].correct++;
    }
  });

  const total = questions.length;
  const persentase = total > 0 ? Math.round((correct / total) * 100) : 0;
  // Estimasi IQ: range 70-130 (mean 100, SD 15)
  const estimasi_iq = total > 0 ? Math.round(70 + (correct / total) * 60) : 0;

  let kategori_iq;
  if (estimasi_iq >= 130) kategori_iq = 'Sangat Superior';
  else if (estimasi_iq >= 120) kategori_iq = 'Superior';
  else if (estimasi_iq >= 110) kategori_iq = 'Di Atas Rata-rata';
  else if (estimasi_iq >= 90) kategori_iq = 'Rata-rata';
  else if (estimasi_iq >= 80) kategori_iq = 'Di Bawah Rata-rata';
  else kategori_iq = 'Rendah';

  return {
    skor_total: correct,
    skor_maksimal: total,
    persentase,
    estimasi_iq,
    kategori_iq,
    skor_per_kategori: perCategory,
  };
}

export const IQ_CATEGORY_COLORS = {
  'Sangat Superior': 'bg-purple-100 text-purple-700 border-purple-200',
  'Superior': 'bg-blue-100 text-blue-700 border-blue-200',
  'Di Atas Rata-rata': 'bg-green-100 text-green-700 border-green-200',
  'Rata-rata': 'bg-teal-100 text-teal-700 border-teal-200',
  'Di Bawah Rata-rata': 'bg-amber-100 text-amber-700 border-amber-200',
  'Rendah': 'bg-red-100 text-red-700 border-red-200',
};