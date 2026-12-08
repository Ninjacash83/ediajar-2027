import React, { useState, useEffect } from 'react';
import useSchoolJenjang from '@/hooks/useSchoolJenjang';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/ui/PageHeader';
import { RotateCcw, Trophy, Timer } from 'lucide-react';

const QUESTION_BANK = [
  // Matematika (50)
  { id: 1, left: '2 + 2', right: '4', category: 'Matematika' },
  { id: 2, left: '5 × 3', right: '15', category: 'Matematika' },
  { id: 3, left: '10 - 7', right: '3', category: 'Matematika' },
  { id: 4, left: '12 ÷ 4', right: '3', category: 'Matematika' },
  { id: 5, left: '8 + 9', right: '17', category: 'Matematika' },
  { id: 6, left: '6 × 7', right: '42', category: 'Matematika' },
  { id: 7, left: '20 - 13', right: '7', category: 'Matematika' },
  { id: 8, left: '18 ÷ 3', right: '6', category: 'Matematika' },
  { id: 9, left: '15 + 8', right: '23', category: 'Matematika' },
  { id: 10, left: '9 × 4', right: '36', category: 'Matematika' },
  { id: 11, left: '25 - 16', right: '9', category: 'Matematika' },
  { id: 12, left: '32 ÷ 8', right: '4', category: 'Matematika' },
  { id: 13, left: '7 + 14', right: '21', category: 'Matematika' },
  { id: 14, left: '11 × 5', right: '55', category: 'Matematika' },
  { id: 15, left: '30 - 19', right: '11', category: 'Matematika' },
  { id: 16, left: '45 ÷ 9', right: '5', category: 'Matematika' },
  { id: 17, left: '13 + 27', right: '40', category: 'Matematika' },
  { id: 18, left: '8 × 8', right: '64', category: 'Matematika' },
  { id: 19, left: '50 - 23', right: '27', category: 'Matematika' },
  { id: 20, left: '63 ÷ 7', right: '9', category: 'Matematika' },
  { id: 21, left: '19 + 31', right: '50', category: 'Matematika' },
  { id: 22, left: '12 × 6', right: '72', category: 'Matematika' },
  { id: 23, left: '40 - 17', right: '23', category: 'Matematika' },
  { id: 24, left: '56 ÷ 8', right: '7', category: 'Matematika' },
  { id: 25, left: '22 + 38', right: '60', category: 'Matematika' },
  { id: 26, left: '15 × 4', right: '60', category: 'Matematika' },
  { id: 27, left: '35 - 18', right: '17', category: 'Matematika' },
  { id: 28, left: '72 ÷ 9', right: '8', category: 'Matematika' },
  { id: 29, left: '26 + 44', right: '70', category: 'Matematika' },
  { id: 30, left: '14 × 7', right: '98', category: 'Matematika' },
  { id: 31, left: '60 - 29', right: '31', category: 'Matematika' },
  { id: 32, left: '81 ÷ 9', right: '9', category: 'Matematika' },
  { id: 33, left: '33 + 47', right: '80', category: 'Matematika' },
  { id: 34, left: '16 × 5', right: '80', category: 'Matematika' },
  { id: 35, left: '70 - 34', right: '36', category: 'Matematika' },
  { id: 36, left: '96 ÷ 12', right: '8', category: 'Matematika' },
  { id: 37, left: '41 + 59', right: '100', category: 'Matematika' },
  { id: 38, left: '18 × 3', right: '54', category: 'Matematika' },
  { id: 39, left: '85 - 47', right: '38', category: 'Matematika' },
  { id: 40, left: '100 ÷ 10', right: '10', category: 'Matematika' },
  { id: 41, left: '52 + 48', right: '100', category: 'Matematika' },
  { id: 42, left: '20 × 5', right: '100', category: 'Matematika' },
  { id: 43, left: '90 - 55', right: '35', category: 'Matematika' },
  { id: 44, left: '144 ÷ 12', right: '12', category: 'Matematika' },
  { id: 45, left: '67 + 33', right: '100', category: 'Matematika' },
  { id: 46, left: '25 × 4', right: '100', category: 'Matematika' },
  { id: 47, left: '100 - 68', right: '32', category: 'Matematika' },
  { id: 48, left: '180 ÷ 15', right: '12', category: 'Matematika' },
  { id: 49, left: '75 + 25', right: '100', category: 'Matematika' },
  { id: 50, left: '13 × 8', right: '104', category: 'Matematika' },
  // Matematika tambahan SD
  { id: 201, left: '3 + 4', right: '7', category: 'Matematika' },
  { id: 202, left: '9 - 5', right: '4', category: 'Matematika' },
  { id: 203, left: '4 × 4', right: '16', category: 'Matematika' },
  { id: 204, left: '16 ÷ 4', right: '4', category: 'Matematika' },
  { id: 205, left: '6 + 7', right: '13', category: 'Matematika' },
  { id: 206, left: '7 × 6', right: '42', category: 'Matematika' },
  { id: 207, left: '24 ÷ 6', right: '4', category: 'Matematika' },
  { id: 208, left: '11 + 9', right: '20', category: 'Matematika' },
  { id: 209, left: '3 × 9', right: '27', category: 'Matematika' },
  { id: 210, left: '36 ÷ 6', right: '6', category: 'Matematika' },
  { id: 211, left: '17 + 13', right: '30', category: 'Matematika' },
  { id: 212, left: '5 × 8', right: '40', category: 'Matematika' },
  { id: 213, left: '49 ÷ 7', right: '7', category: 'Matematika' },
  { id: 214, left: '28 + 12', right: '40', category: 'Matematika' },
  { id: 215, left: '9 × 7', right: '63', category: 'Matematika' },
  { id: 216, left: '54 ÷ 9', right: '6', category: 'Matematika' },
  { id: 217, left: '34 + 16', right: '50', category: 'Matematika' },
  { id: 218, left: '6 × 9', right: '54', category: 'Matematika' },
  { id: 219, left: '64 ÷ 8', right: '8', category: 'Matematika' },
  { id: 220, left: '43 + 17', right: '60', category: 'Matematika' },
  { id: 221, left: '7 × 7', right: '49', category: 'Matematika' },
  { id: 222, left: '48 ÷ 6', right: '8', category: 'Matematika' },
  { id: 223, left: '58 + 12', right: '70', category: 'Matematika' },
  { id: 224, left: '8 × 9', right: '72', category: 'Matematika' },
  { id: 225, left: '72 ÷ 8', right: '9', category: 'Matematika' },
  { id: 226, left: '65 + 15', right: '80', category: 'Matematika' },
  { id: 227, left: '9 × 9', right: '81', category: 'Matematika' },
  { id: 228, left: '90 ÷ 9', right: '10', category: 'Matematika' },
  { id: 229, left: '74 + 16', right: '90', category: 'Matematika' },
  { id: 230, left: '10 × 10', right: '100', category: 'Matematika' },
  { id: 231, left: '11 × 11', right: '121', category: 'Matematika' },
  { id: 232, left: '12 × 9', right: '108', category: 'Matematika' },
  { id: 233, left: '11 × 8', right: '88', category: 'Matematika' },
  { id: 234, left: '11 × 7', right: '77', category: 'Matematika' },
  { id: 235, left: '11 × 6', right: '66', category: 'Matematika' },
  { id: 236, left: '11 × 4', right: '44', category: 'Matematika' },
  { id: 237, left: '11 × 3', right: '33', category: 'Matematika' },
  { id: 238, left: '12 × 4', right: '48', category: 'Matematika' },
  { id: 239, left: '12 × 5', right: '60', category: 'Matematika' },
  { id: 240, left: '12 × 7', right: '84', category: 'Matematika' },
  { id: 241, left: '12 × 8', right: '96', category: 'Matematika' },
  { id: 242, left: '12 × 11', right: '132', category: 'Matematika' },
  { id: 243, left: '12 × 12', right: '144', category: 'Matematika' },
  { id: 244, left: '13 × 5', right: '65', category: 'Matematika' },
  { id: 245, left: '13 × 6', right: '78', category: 'Matematika' },
  { id: 246, left: '14 × 4', right: '56', category: 'Matematika' },
  { id: 247, left: '14 × 6', right: '84', category: 'Matematika' },
  { id: 248, left: '15 × 3', right: '45', category: 'Matematika' },
  { id: 249, left: '15 × 6', right: '90', category: 'Matematika' },
  { id: 250, left: '15 × 7', right: '105', category: 'Matematika' },

  // Bahasa Indonesia (50)
  { id: 51, left: 'Sinonim "Bahagia"', right: 'Gembira', category: 'Bahasa' },
  { id: 52, left: 'Antonim "Panas"', right: 'Dingin', category: 'Bahasa' },
  { id: 53, left: 'Sinonim "Cerdas"', right: 'Pintar', category: 'Bahasa' },
  { id: 54, left: 'Antonim "Tinggi"', right: 'Rendah', category: 'Bahasa' },
  { id: 55, left: 'Sinonim "Indah"', right: 'Cantik', category: 'Bahasa' },
  { id: 56, left: 'Antonim "Terang"', right: 'Gelap', category: 'Bahasa' },
  { id: 57, left: 'Sinonim "Besar"', right: 'Luas', category: 'Bahasa' },
  { id: 58, left: 'Antonim "Cepat"', right: 'Lambat', category: 'Bahasa' },
  { id: 59, left: 'Sinonim "Kuat"', right: 'Tangguh', category: 'Bahasa' },
  { id: 60, left: 'Antonim "Keras"', right: 'Lunak', category: 'Bahasa' },
  { id: 61, left: 'Sinonim "Rajin"', right: 'Giat', category: 'Bahasa' },
  { id: 62, left: 'Antonim "Mahal"', right: 'Murah', category: 'Bahasa' },
  { id: 63, left: 'Sinonim "Senang"', right: 'Suka', category: 'Bahasa' },
  { id: 64, left: 'Antonim "Dekat"', right: 'Jauh', category: 'Bahasa' },
  { id: 65, left: 'Sinonim "Berbicara"', right: 'Berkata', category: 'Bahasa' },
  { id: 66, left: 'Antonim "Banyak"', right: 'Sedikit', category: 'Bahasa' },
  { id: 67, left: 'Sinonim "Takut"', right: 'Gentar', category: 'Bahasa' },
  { id: 68, left: 'Antonim "Kaya"', right: 'Miskin', category: 'Bahasa' },
  { id: 69, left: 'Sinonim "Marah"', right: 'Murka', category: 'Bahasa' },
  { id: 70, left: 'Antonim "Baru"', right: 'Lama', category: 'Bahasa' },
  { id: 71, left: 'Sinonim "Lelah"', right: 'Capek', category: 'Bahasa' },
  { id: 72, left: 'Antonim "Benar"', right: 'Salah', category: 'Bahasa' },
  { id: 73, left: 'Sinonim "Melihat"', right: 'Memandang', category: 'Bahasa' },
  { id: 74, left: 'Antonim "Kering"', right: 'Basah', category: 'Bahasa' },
  { id: 75, left: 'Sinonim "Harum"', right: 'Wangi', category: 'Bahasa' },
  { id: 76, left: 'Antonim "Tua"', right: 'Muda', category: 'Bahasa' },
  { id: 77, left: 'Sinonim "Pandai"', right: 'Cakap', category: 'Bahasa' },
  { id: 78, left: 'Antonim "Aktif"', right: 'Pasif', category: 'Bahasa' },
  { id: 79, left: 'Sinonim "Halus"', right: 'Lembut', category: 'Bahasa' },
  { id: 80, left: 'Antonim "Lebar"', right: 'Sempit', category: 'Bahasa' },
  { id: 81, left: 'Sinonim "Berani"', right: 'Pemberani', category: 'Bahasa' },
  { id: 82, left: 'Antonim "Tebal"', right: 'Tipis', category: 'Bahasa' },
  { id: 83, left: 'Sinonim "Sakit"', right: 'Penyakit', category: 'Bahasa' },
  { id: 84, left: 'Antonim "Ramai"', right: 'Sepi', category: 'Bahasa' },
  { id: 85, left: 'Sinonim "Kerja"', right: 'Tugas', category: 'Bahasa' },
  { id: 86, left: 'Antonim "Panjang"', right: 'Pendek', category: 'Bahasa' },
  { id: 87, left: 'Sinonim "Bangun"', right: 'Terbangun', category: 'Bahasa' },
  { id: 88, left: 'Antonim "Bersih"', right: 'Kotor', category: 'Bahasa' },
  { id: 89, left: 'Sinonim "Gigih"', right: 'Ulet', category: 'Bahasa' },
  { id: 90, left: 'Antonim "Mudah"', right: 'Sulit', category: 'Bahasa' },
  { id: 91, left: 'Sinonim "Pergi"', right: 'Berangkat', category: 'Bahasa' },
  { id: 92, left: 'Antonim "Berat"', right: 'Ringan', category: 'Bahasa' },
  { id: 93, left: 'Sinonim "Cantik"', right: 'Elok', category: 'Bahasa' },
  { id: 94, left: 'Antonim "Siang"', right: 'Malam', category: 'Bahasa' },
  { id: 95, left: 'Sinonim "Makan"', right: 'Santap', category: 'Bahasa' },
  { id: 96, left: 'Antonim "Depan"', right: 'Belakang', category: 'Bahasa' },
  { id: 97, left: 'Sinonim "Tidur"', right: 'Istirahat', category: 'Bahasa' },
  { id: 98, left: 'Antonim "Atas"', right: 'Bawah', category: 'Bahasa' },
  { id: 99, left: 'Sinonim "Lari"', right: 'Berlari', category: 'Bahasa' },
  { id: 100, left: 'Antonim "Kanan"', right: 'Kiri', category: 'Bahasa' },

  // IPA (50)
  { id: 101, left: 'Planet Terdekat Matahari', right: 'Merkurius', category: 'IPA' },
  { id: 102, left: 'Gas untuk Bernafas', right: 'Oksigen', category: 'IPA' },
  { id: 103, left: 'Rumus Air', right: 'H2O', category: 'IPA' },
  { id: 104, left: 'Hewan Bertelur', right: 'Ovipar', category: 'IPA' },
  { id: 105, left: 'Proses Fotosintesis', right: 'Tumbuhan', category: 'IPA' },
  { id: 106, left: 'Tulang Terkuat', right: 'Femur', category: 'IPA' },
  { id: 107, left: 'Organ Pemompa Darah', right: 'Jantung', category: 'IPA' },
  { id: 108, left: 'Planet Terbesar', right: 'Jupiter', category: 'IPA' },
  { id: 109, left: 'Alat Indera Penglihatan', right: 'Mata', category: 'IPA' },
  { id: 110, left: 'Perubahan Wujud Padat-Cair', right: 'Mencair', category: 'IPA' },
  { id: 111, left: 'Sumber Energi Utama', right: 'Matahari', category: 'IPA' },
  { id: 112, left: 'Hewan Pemakan Tumbuhan', right: 'Herbivora', category: 'IPA' },
  { id: 113, left: 'Satuan Suhu', right: 'Celsius', category: 'IPA' },
  { id: 114, left: 'Lapisan Atmosfer Terbawah', right: 'Troposfer', category: 'IPA' },
  { id: 115, left: 'Pembuluh Darah Besar', right: 'Aorta', category: 'IPA' },
  { id: 116, left: 'Gaya Tarik Bumi', right: 'Gravitasi', category: 'IPA' },
  { id: 117, left: 'Proses Penguapan', right: 'Evaporasi', category: 'IPA' },
  { id: 118, left: 'Hewan Pemakan Daging', right: 'Karnivora', category: 'IPA' },
  { id: 119, left: 'Gas Rumah Kaca', right: 'CO2', category: 'IPA' },
  { id: 120, left: 'Organ Pencernaan Utama', right: 'Lambung', category: 'IPA' },
  { id: 121, left: 'Satelit Alami Bumi', right: 'Bulan', category: 'IPA' },
  { id: 122, left: 'Perubahan Cair-Gas', right: 'Menguap', category: 'IPA' },
  { id: 123, left: 'Bagian Bunga Berwarna', right: 'Mahkota', category: 'IPA' },
  { id: 124, left: 'Satuan Listrik', right: 'Watt', category: 'IPA' },
  { id: 125, left: 'Organ Penyaring Darah', right: 'Ginjal', category: 'IPA' },
  { id: 126, left: 'Hewan Melahirkan', right: 'Vivipar', category: 'IPA' },
  { id: 127, left: 'Zat Hijau Daun', right: 'Klorofil', category: 'IPA' },
  { id: 128, left: 'Alat Indera Pendengaran', right: 'Telinga', category: 'IPA' },
  { id: 129, left: 'Perubahan Gas-Padat', right: 'Mengkristal', category: 'IPA' },
  { id: 130, left: 'Bagian Akar Serabut', right: 'Monokotil', category: 'IPA' },
  { id: 131, left: 'Hewan Pemakan Segala', right: 'Omnivora', category: 'IPA' },
  { id: 132, left: 'Satuan Gaya', right: 'Newton', category: 'IPA' },
  { id: 133, left: 'Organ Pernafasan Manusia', right: 'Paru-paru', category: 'IPA' },
  { id: 134, left: 'Planet Merah', right: 'Mars', category: 'IPA' },
  { id: 135, left: 'Perubahan Padat-Gas', right: 'Menyublim', category: 'IPA' },
  { id: 136, left: 'Bagian Tumbuhan Menyerap Air', right: 'Akar', category: 'IPA' },
  { id: 137, left: 'Alat Indera Penciuman', right: 'Hidung', category: 'IPA' },
  { id: 138, left: 'Satuan Massa', right: 'Kilogram', category: 'IPA' },
  { id: 139, left: 'Organ Pengolah Makanan', right: 'Usus', category: 'IPA' },
  { id: 140, left: 'Proses Pembentukan Awan', right: 'Kondensasi', category: 'IPA' },
  { id: 141, left: 'Hewan Beranak-Telur', right: 'Ovovivipar', category: 'IPA' },
  { id: 142, left: 'Bagian Daun Bertulang', right: 'Dikotil', category: 'IPA' },
  { id: 143, left: 'Alat Indera Perasa', right: 'Lidah', category: 'IPA' },
  { id: 144, left: 'Satuan Panjang', right: 'Meter', category: 'IPA' },
  { id: 145, left: 'Organ Pusat Syaraf', right: 'Otak', category: 'IPA' },
  { id: 146, left: 'Planet Bercincin', right: 'Saturnus', category: 'IPA' },
  { id: 147, left: 'Alat Indera Peraba', right: 'Kulit', category: 'IPA' },
  { id: 148, left: 'Satuan Waktu', right: 'Detik', category: 'IPA' },
  { id: 149, left: 'Bagian Batang Tumbuhan', right: 'Xilem', category: 'IPA' },
  { id: 150, left: 'Organ Ekskresi Keringat', right: 'Kulit', category: 'IPA' },

  // IPS (50)
  { id: 151, left: 'Ibu Kota Indonesia', right: 'Jakarta', category: 'IPS' },
  { id: 152, left: 'Presiden Pertama RI', right: 'Soekarno', category: 'IPS' },
  { id: 153, left: 'Proklamasi Kemerdekaan', right: '17 Agustus 1945', category: 'IPS' },
  { id: 154, left: 'Pahlawan Perempuan', right: 'Cut Nyak Dien', category: 'IPS' },
  { id: 155, left: 'Benua Terbesar', right: 'Asia', category: 'IPS' },
  { id: 156, left: 'Samudra Terluas', right: 'Pasifik', category: 'IPS' },
  { id: 157, left: 'Mata Uang Indonesia', right: 'Rupiah', category: 'IPS' },
  { id: 158, left: 'Rumah Adat Jawa', right: 'Joglo', category: 'IPS' },
  { id: 159, left: 'Organisasi ASEAN', right: '1967', category: 'IPS' },
  { id: 160, left: 'Gunung Tertinggi Indonesia', right: 'Cartensz', category: 'IPS' },
  { id: 161, left: 'Danau Terbesar Indonesia', right: 'Toba', category: 'IPS' },
  { id: 162, left: 'Lagu Kebangsaan', right: 'Indonesia Raya', category: 'IPS' },
  { id: 163, left: 'Lambang Negara', right: 'Garuda Pancasila', category: 'IPS' },
  { id: 164, left: 'Hari Pahlawan', right: '10 November', category: 'IPS' },
  { id: 165, left: 'Pulau Terbesar Indonesia', right: 'Kalimantan', category: 'IPS' },
  { id: 166, left: 'Suku Terbesar Indonesia', right: 'Jawa', category: 'IPS' },
  { id: 167, left: 'Penulis Teks Proklamasi', right: 'Soekarno-Hatta', category: 'IPS' },
  { id: 168, left: 'Candi Terbesar', right: 'Borobudur', category: 'IPS' },
  { id: 169, left: 'Benua Terkecil', right: 'Australia', category: 'IPS' },
  { id: 170, left: 'Negara Tetangga Utara', right: 'Malaysia', category: 'IPS' },
  { id: 171, left: 'Pahlawan Nasional', right: 'Diponegoro', category: 'IPS' },
  { id: 172, left: 'Provinsi Paling Barat', right: 'Aceh', category: 'IPS' },
  { id: 173, left: 'Provinsi Paling Timur', right: 'Papua', category: 'IPS' },
  { id: 174, left: 'Sungai Terpanjang', right: 'Kapuas', category: 'IPS' },
  { id: 175, left: 'Perdana Menteri Pertama', right: 'Sutan Sjahrir', category: 'IPS' },
  { id: 176, left: 'Bahasa Nasional', right: 'Bahasa Indonesia', category: 'IPS' },
  { id: 177, left: 'Negara Paman Sam', right: 'Amerika', category: 'IPS' },
  { id: 178, left: 'Negara Matahari Terbit', right: 'Jepang', category: 'IPS' },
  { id: 179, left: 'Negara Menara Eiffel', right: 'Prancis', category: 'IPS' },
  { id: 180, left: 'Negara Piramida', right: 'Mesir', category: 'IPS' },
  { id: 181, left: 'Rumah Adat Padang', right: 'Gadang', category: 'IPS' },
  { id: 182, left: 'Tari Tradisional Bali', right: 'Kecak', category: 'IPS' },
  { id: 183, left: 'Alat Musik Jawa Barat', right: 'Angklung', category: 'IPS' },
  { id: 184, left: 'Batik Berasal Dari', right: 'Jawa', category: 'IPS' },
  { id: 185, left: 'Pahlawan Perang Aceh', right: 'Teuku Umar', category: 'IPS' },
  { id: 186, left: 'Pelabuhan Terbesar', right: 'Tanjung Priok', category: 'IPS' },
  { id: 187, left: 'Perjanjian Renville', right: '1948', category: 'IPS' },
  { id: 188, left: 'Pertempuran Surabaya', right: '10 November', category: 'IPS' },
  { id: 189, left: 'Raja Majapahit', right: 'Hayam Wuruk', category: 'IPS' },
  { id: 190, left: 'Sultan Mataram', right: 'Agung', category: 'IPS' },
  { id: 191, left: 'Kerajaan Hindu', right: 'Majapahit', category: 'IPS' },
  { id: 192, left: 'Kerajaan Buddha', right: 'Sriwijaya', category: 'IPS' },
  { id: 193, left: 'Penjajah Pertama', right: 'Portugis', category: 'IPS' },
  { id: 194, left: 'VOC Berdiri', right: '1602', category: 'IPS' },
  { id: 195, left: 'Jenderal Sudirman', right: 'Panglima', category: 'IPS' },
  { id: 196, left: 'Benteng Rotterdam', right: 'Makassar', category: 'IPS' },
  { id: 197, left: 'Pasar Terapung', right: 'Banjarmasin', category: 'IPS' },
  { id: 198, left: 'Upacara Adat Bali', right: 'Ngaben', category: 'IPS' },
  { id: 199, left: 'Sistem Pemerintahan', right: 'Presidensial', category: 'IPS' },
  { id: 200, left: 'Ideologi Negara', right: 'Pancasila', category: 'IPS' },
  // IPS tambahan SMA
  { id: 301, left: 'Candi Hindu Terbesar', right: 'Prambanan', category: 'IPS' },
  { id: 302, left: 'Pahlawan Minangkabau', right: 'Imam Bonjol', category: 'IPS' },
  { id: 303, left: 'Kerajaan Pertama Kalimantan', right: 'Kutai', category: 'IPS' },
  { id: 304, left: 'Hari Pahlawan', right: '10 November', category: 'IPS' },
  { id: 305, left: 'Pertempuran Bandung', right: 'Lautan Api', category: 'IPS' },
  { id: 306, left: 'Sultan Hasanuddin Dari', right: 'Gowa-Tallo', category: 'IPS' },
  { id: 307, left: 'Perjanjian Linggarjati', right: '1946', category: 'IPS' },
  { id: 308, left: 'BPUPKI Didirikan', right: '1945', category: 'IPS' },
  { id: 309, left: 'Perang Padri Di', right: 'Sumatera Barat', category: 'IPS' },
  { id: 310, left: 'Reformasi Indonesia', right: '1998', category: 'IPS' },
  { id: 311, left: 'Presiden Kedua RI', right: 'Soeharto', category: 'IPS' },
  { id: 312, left: 'Wakil Presiden Pertama', right: 'Hatta', category: 'IPS' },
  { id: 313, left: 'Ibu Kota Jawa Barat', right: 'Bandung', category: 'IPS' },
  { id: 314, left: 'Ibu Kota Jawa Tengah', right: 'Semarang', category: 'IPS' },
  { id: 315, left: 'Ibu Kota Jawa Timur', right: 'Surabaya', category: 'IPS' },
  { id: 316, left: 'Danau Toba Di', right: 'Sumatera Utara', category: 'IPS' },
  { id: 317, left: 'Gunung Semeru Di', right: 'Jawa Timur', category: 'IPS' },
  { id: 318, left: 'Tari Saman Dari', right: 'Aceh', category: 'IPS' },
  { id: 319, left: 'Tari Pendet Dari', right: 'Bali', category: 'IPS' },
  { id: 320, left: 'Alat Musik Sasando', right: 'NTT', category: 'IPS' },
  { id: 321, left: 'Rumah Adat Tongkonan', right: 'Sulawesi Selatan', category: 'IPS' },
  { id: 322, left: 'Reog Berasal Dari', right: 'Ponorogo', category: 'IPS' },
  { id: 323, left: 'ASEAN Berdiri Di', right: 'Bangkok', category: 'IPS' },
  { id: 324, left: 'PBB Berdiri Tahun', right: '1945', category: 'IPS' },
  { id: 325, left: 'Malaysia Ibu Kota', right: 'Kuala Lumpur', category: 'IPS' },
  { id: 326, left: 'Filipina Ibu Kota', right: 'Manila', category: 'IPS' },
  { id: 327, left: 'Vietnam Ibu Kota', right: 'Hanoi', category: 'IPS' },
  { id: 328, left: 'Thailand Ibu Kota', right: 'Bangkok', category: 'IPS' },
  { id: 329, left: 'Kamboja Ibu Kota', right: 'Phnom Penh', category: 'IPS' },
  { id: 330, left: 'Laos Ibu Kota', right: 'Vientiane', category: 'IPS' },
  { id: 331, left: 'Negara Terluas Dunia', right: 'Rusia', category: 'IPS' },
  { id: 332, left: 'Gunung Himalaya Di', right: 'Asia', category: 'IPS' },
  { id: 333, left: 'Kantor PBB Utama', right: 'New York', category: 'IPS' },
  { id: 334, left: 'Perang Dunia I Berakhir', right: '1918', category: 'IPS' },
  { id: 335, left: 'Perang Dunia II Berakhir', right: '1945', category: 'IPS' },
  { id: 336, left: 'Revolusi Industri Di', right: 'Inggris', category: 'IPS' },
  { id: 337, left: 'Revolusi Perancis Tahun', right: '1789', category: 'IPS' },
  { id: 338, left: 'Perang Dingin Antara', right: 'AS dan USSR', category: 'IPS' },
  { id: 339, left: 'Uni Soviet Bubar', right: '1991', category: 'IPS' },
  { id: 340, left: 'Apartheid Berakhir Di', right: 'Afrika Selatan', category: 'IPS' },
  { id: 341, left: 'Perang Vietnam Berakhir', right: '1975', category: 'IPS' },
  { id: 342, left: 'Piramida Giza Di', right: 'Mesir', category: 'IPS' },
  { id: 343, left: 'Penjajahan Belanda Berakhir', right: '1945', category: 'IPS' },
  { id: 344, left: 'Kerajaan Majapahit Berdiri', right: '1293', category: 'IPS' },
  { id: 345, left: 'Kerajaan Sriwijaya Di', right: 'Sumatera', category: 'IPS' },
  { id: 346, left: 'Tanam Paksa Oleh', right: 'Van den Bosch', category: 'IPS' },
  { id: 347, left: 'Kongres Pemuda II', right: '1928', category: 'IPS' },
  { id: 348, left: 'VOC Didirikan Tahun', right: '1602', category: 'IPS' },
  { id: 349, left: 'Tembok Cina Era', right: 'Dinasti Ming', category: 'IPS' },
  { id: 350, left: 'G30S PKI Terjadi', right: '1965', category: 'IPS' },
];

const CATEGORY_LEVEL = {
  'Matematika': 'SD',
  'Bahasa': 'SMP', 'IPA': 'SMP',
  'IPS': 'SMA',
};

const filterByJenjang = (items, jenjang) => {
  const filtered = items.filter(q => CATEGORY_LEVEL[q.category] === jenjang);
  return filtered.length >= 8 ? filtered : items;
};

export default function GameMatching() {
  const jenjang = useSchoolJenjang();
  const [gameState, setGameState] = useState('menu');
  const [questions, setQuestions] = useState([]);
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [selectedRight, setSelectedRight] = useState(null);
  const [matched, setMatched] = useState([]);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [timeLeft, setTimeLeft] = useState(120);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    if (gameState === 'playing' && timeLeft > 0 && !gameOver) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !gameOver) {
      endGame();
    }
  }, [gameState, timeLeft, gameOver]);

  const startGame = () => {
    const pool = filterByJenjang(QUESTION_BANK, jenjang);
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 8);
    const leftItems = shuffled.map(q => ({ id: q.id, text: q.left, type: 'left' }));
    const rightItems = [...shuffled].sort(() => Math.random() - 0.5).map(q => ({ id: q.id, text: q.right, type: 'right' }));
    
    setQuestions({ left: leftItems, right: rightItems });
    setMatched([]);
    setScore(0);
    setAttempts(0);
    setTimeLeft(120);
    setGameState('playing');
    setGameOver(false);
    setSelectedLeft(null);
    setSelectedRight(null);
  };

  const handleSelect = (item, type) => {
    if (matched.includes(item.id)) return;

    if (type === 'left') {
      setSelectedLeft(item);
      if (selectedRight) {
        checkMatch(item, selectedRight);
      }
    } else {
      setSelectedRight(item);
      if (selectedLeft) {
        checkMatch(selectedLeft, item);
      }
    }
  };

  const checkMatch = (left, right) => {
    setAttempts(attempts + 1);
    
    if (left.id === right.id) {
      setMatched([...matched, left.id]);
      setScore(score + 10);
      setSelectedLeft(null);
      setSelectedRight(null);

      if (matched.length + 1 === questions.left.length) {
        setTimeout(() => endGame(), 500);
      }
    } else {
      setTimeout(() => {
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 800);
    }
  };

  const endGame = () => {
    setGameOver(true);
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
        title="Permainan Mencocokkan"
        description="Cocokkan pasangan yang tepat untuk mendapatkan skor tinggi"
      />

      {gameState === 'menu' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-center text-2xl">Selamat Datang!</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <p className="text-gray-600">
              Cocokkan soal di kolom kiri dengan jawaban di kolom kanan.
              Kamu punya waktu 2 menit untuk mencocokkan sebanyak mungkin!
            </p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="font-bold text-blue-600">Kategori</div>
                <div>Matematika, Bahasa, IPA, IPS</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="font-bold text-green-600">Soal</div>
                <div>8 pasangan per permainan</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="font-bold text-purple-600">Waktu</div>
                <div>2 menit</div>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <div className="font-bold text-orange-600">Skor</div>
                <div>10 poin per pasangan benar</div>
              </div>
            </div>
            <Button onClick={startGame} size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600">
              Mulai Bermain
            </Button>
          </CardContent>
        </Card>
      )}

      {gameState === 'playing' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="bg-white p-4 rounded-lg shadow flex items-center gap-3">
              <Trophy className="w-5 h-5 text-yellow-500" />
              <div>
                <div className="text-sm text-gray-500">Skor</div>
                <div className="text-2xl font-bold">{score}</div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow flex items-center gap-3">
              <Timer className="w-5 h-5 text-blue-500" />
              <div>
                <div className="text-sm text-gray-500">Waktu</div>
                <div className="text-2xl font-bold">{formatTime(timeLeft)}</div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-sm text-gray-500">Pasangan</div>
              <div className="text-2xl font-bold">{matched.length}/{questions.left?.length || 0}</div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle>Soal</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {questions.left?.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item, 'left')}
                    disabled={matched.includes(item.id)}
                    className={`w-full p-4 rounded-lg text-left transition-all ${
                      matched.includes(item.id)
                        ? 'bg-green-100 text-green-800 cursor-not-allowed'
                        : selectedLeft?.id === item.id
                        ? 'bg-blue-500 text-white shadow-lg'
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    {item.text}
                  </button>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Jawaban</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {questions.right?.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item, 'right')}
                    disabled={matched.includes(item.id)}
                    className={`w-full p-4 rounded-lg text-left transition-all ${
                      matched.includes(item.id)
                        ? 'bg-green-100 text-green-800 cursor-not-allowed'
                        : selectedRight?.id === item.id
                        ? 'bg-purple-500 text-white shadow-lg'
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    {item.text}
                  </button>
                ))}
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
            <div className="text-6xl">🎉</div>
            <div>
              <div className="text-gray-600 mb-2">Skor Akhir</div>
              <div className="text-5xl font-bold text-blue-600">{score}</div>
            </div>
            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-500">Pasangan Benar</div>
                <div className="text-2xl font-bold">{matched.length}</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-500">Percobaan</div>
                <div className="text-2xl font-bold">{attempts}</div>
              </div>
            </div>
            <Button onClick={startGame} size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600">
              <RotateCcw className="w-5 h-5 mr-2" />
              Main Lagi
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}