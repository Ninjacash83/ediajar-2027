import React, { useState, useEffect, useRef, useMemo } from 'react';
import useSchoolJenjang from '@/hooks/useSchoolJenjang';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dices, RotateCcw, Trophy, ArrowUp, ArrowDown, Minus, Plus, Star } from 'lucide-react';
import confetti from 'canvas-confetti';
import StudentBackButton from '@/components/student/StudentBackButton';

// Definisi ular dan tangga
const SNAKES = {
  99: 21, 89: 51, 76: 14, 66: 32, 54: 19, 43: 9, 40: 4, 27: 5
};
const LADDERS = {
  3: 38, 8: 30, 15: 44, 22: 56, 25: 68, 35: 77, 47: 83, 60: 91, 71: 90
};

const PLAYER_COLORS = [
  { bg: 'bg-red-500', text: 'text-red-600', border: 'border-red-500', light: 'bg-red-100', hex: '#ef4444', label: 'Merah', shape: 'circle' },
  { bg: 'bg-blue-500', text: 'text-blue-600', border: 'border-blue-500', light: 'bg-blue-100', hex: '#3b82f6', label: 'Biru', shape: 'square' },
  { bg: 'bg-green-500', text: 'text-green-600', border: 'border-green-500', light: 'bg-green-100', hex: '#22c55e', label: 'Hijau', shape: 'triangle' },
  { bg: 'bg-yellow-500', text: 'text-yellow-600', border: 'border-yellow-500', light: 'bg-yellow-100', hex: '#eab308', label: 'Kuning', shape: 'pentagon' },
];

// Komponen bentuk pemain
const PlayerShape = ({ playerIndex, size = 'md' }) => {
  const color = PLAYER_COLORS[playerIndex];
  const sizeClass = size === 'sm' ? 'w-2.5 h-2.5 lg:w-4 lg:h-4' : 'w-4 h-4';
  
  if (color.shape === 'circle') {
    return <div className={`${sizeClass} rounded-full border border-white shadow-sm ${color.bg}`} />;
  }
  
  if (color.shape === 'square') {
    return <div className={`${sizeClass} border border-white shadow-sm ${color.bg}`} />;
  }
  
  if (color.shape === 'triangle') {
    return (
      <div className={`${sizeClass} relative`}>
        <div 
          className={`absolute inset-0 ${color.bg} shadow-sm`}
          style={{
            clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
            border: '1px solid white'
          }}
        />
      </div>
    );
  }
  
  if (color.shape === 'pentagon') {
    return (
      <div className={`${sizeClass} relative`}>
        <div 
          className={`absolute inset-0 ${color.bg} shadow-sm`}
          style={{
            clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)',
            border: '1px solid white'
          }}
        />
      </div>
    );
  }
  
  return <div className={`${sizeClass} rounded-full border border-white shadow-sm ${color.bg}`} />;
};

// Soal kuis edukatif untuk kotak spesial - 200 pertanyaan
const QUIZ_QUESTIONS = [
  { q: 'Ibukota Indonesia adalah...', options: ['Bandung', 'Jakarta', 'Surabaya', 'Medan'], answer: 1 },
  { q: '7 × 8 = ?', options: ['54', '56', '58', '60'], answer: 1 },
  { q: 'Planet terbesar di tata surya adalah...', options: ['Bumi', 'Mars', 'Jupiter', 'Saturnus'], answer: 2 },
  { q: 'Air membeku pada suhu...', options: ['0°C', '4°C', '-4°C', '10°C'], answer: 0 },
  { q: 'Berapa jumlah provinsi di Indonesia?', options: ['34', '35', '37', '38'], answer: 3 },
  { q: 'Pancasila disahkan pada tanggal...', options: ['17 Agustus 1945', '18 Agustus 1945', '1 Juni 1945', '28 Oktober 1928'], answer: 1 },
  { q: '√144 = ?', options: ['11', '12', '13', '14'], answer: 1 },
  { q: 'Siapa penemu telepon?', options: ['Edison', 'Newton', 'Graham Bell', 'Einstein'], answer: 2 },
  { q: 'Fotosintesis menghasilkan...', options: ['CO₂', 'N₂', 'O₂', 'H₂'], answer: 2 },
  { q: 'Proklamasi RI dibacakan oleh...', options: ['Soeharto', 'Soekarno-Hatta', 'Soekarno', 'Hatta'], answer: 1 },
  { q: '15% dari 200 adalah...', options: ['25', '30', '35', '40'], answer: 1 },
  { q: 'Rumus luas lingkaran adalah...', options: ['2πr', 'πr²', 'πd', '2πr²'], answer: 1 },
  { q: 'Hewan pemakan tumbuhan disebut...', options: ['Karnivora', 'Omnivora', 'Herbivora', 'Insektivora'], answer: 2 },
  { q: 'Bahasa resmi PBB berjumlah...', options: ['4', '5', '6', '7'], answer: 2 },
  { q: 'Lagu Indonesia Raya diciptakan oleh...', options: ['Ismail Marzuki', 'W.R. Supratman', 'Kusbini', 'C. Simanjuntak'], answer: 1 },
  { q: '12 + 15 - 7 = ?', options: ['18', '20', '22', '24'], answer: 1 },
  { q: 'Benua terbesar di dunia adalah...', options: ['Afrika', 'Amerika', 'Asia', 'Eropa'], answer: 2 },
  { q: 'Gas yang digunakan tumbuhan untuk fotosintesis adalah...', options: ['Oksigen', 'Nitrogen', 'Karbon dioksida', 'Hidrogen'], answer: 2 },
  { q: 'Jumlah hari dalam 1 tahun kabisat adalah...', options: ['365', '366', '364', '367'], answer: 1 },
  { q: 'Alat pernapasan ikan adalah...', options: ['Paru-paru', 'Insang', 'Kulit', 'Trakea'], answer: 1 },
  { q: 'Sumber energi terbesar di bumi adalah...', options: ['Angin', 'Air', 'Matahari', 'Batu bara'], answer: 2 },
  { q: '9 × 9 = ?', options: ['72', '81', '90', '99'], answer: 1 },
  { q: 'Ibu kota Jawa Barat adalah...', options: ['Bandung', 'Bogor', 'Cirebon', 'Bekasi'], answer: 0 },
  { q: 'Hewan berkaki empat disebut...', options: ['Bipedal', 'Quadrupedal', 'Tripedal', 'Multipedal'], answer: 1 },
  { q: 'Rumus keliling persegi adalah...', options: ['s × s', '4 × s', '2 × s', 's + s'], answer: 1 },
  { q: 'Presiden pertama Indonesia adalah...', options: ['Soeharto', 'Habibie', 'Soekarno', 'Megawati'], answer: 2 },
  { q: '24 : 6 = ?', options: ['3', '4', '5', '6'], answer: 1 },
  { q: 'Satelit alami bumi adalah...', options: ['Mars', 'Bulan', 'Venus', 'Jupiter'], answer: 1 },
  { q: 'Metamorfosis sempurna terjadi pada...', options: ['Belalang', 'Kupu-kupu', 'Kecoak', 'Jangkrik'], answer: 1 },
  { q: 'Suhu normal tubuh manusia adalah...', options: ['35°C', '36°C', '37°C', '38°C'], answer: 2 },
  { q: 'Benua yang disebut benua hitam adalah...', options: ['Asia', 'Amerika', 'Afrika', 'Australia'], answer: 2 },
  { q: '√81 = ?', options: ['7', '8', '9', '10'], answer: 2 },
  { q: 'Hewan yang bernapas dengan paru-paru dan kulit adalah...', options: ['Ikan', 'Katak', 'Burung', 'Ular'], answer: 1 },
  { q: 'Warna primer adalah...', options: ['Merah, Kuning, Biru', 'Merah, Hijau, Biru', 'Merah, Oranye, Kuning', 'Hitam, Putih, Abu'], answer: 0 },
  { q: '3² + 4² = ?', options: ['24', '25', '26', '27'], answer: 1 },
  { q: 'Organ tubuh manusia yang memompa darah adalah...', options: ['Paru-paru', 'Hati', 'Jantung', 'Ginjal'], answer: 2 },
  { q: 'Hari kemerdekaan Indonesia adalah...', options: ['17 Agustus', '1 Juni', '28 Oktober', '20 Mei'], answer: 0 },
  { q: 'Planet terdekat dengan matahari adalah...', options: ['Venus', 'Merkurius', 'Bumi', 'Mars'], answer: 1 },
  { q: '50% dari 80 adalah...', options: ['30', '35', '40', '45'], answer: 2 },
  { q: 'Alat pencernaan yang menghasilkan enzim pencernaan adalah...', options: ['Lambung', 'Usus', 'Mulut', 'Semua benar'], answer: 3 },
  { q: 'Jumlah sila dalam Pancasila adalah...', options: ['3', '4', '5', '6'], answer: 2 },
  { q: 'Hewan yang hidup di dua alam disebut...', options: ['Mamalia', 'Reptil', 'Amfibi', 'Aves'], answer: 2 },
  { q: '6 × 7 = ?', options: ['40', '41', '42', '43'], answer: 2 },
  { q: 'Negara tetangga Indonesia di utara adalah...', options: ['Malaysia', 'Singapura', 'Thailand', 'Brunei'], answer: 0 },
  { q: 'Proses perubahan wujud dari cair ke gas disebut...', options: ['Mencair', 'Menguap', 'Membeku', 'Mengembun'], answer: 1 },
  { q: 'Laut terluas di dunia adalah...', options: ['Laut Atlantik', 'Laut Hindia', 'Laut Pasifik', 'Laut Mediterania'], answer: 2 },
  { q: 'Rumus luas segitiga adalah...', options: ['1/2 × a × t', 'a × t', '2 × a × t', 'a + t'], answer: 0 },
  { q: 'Tulang terkuat dalam tubuh manusia adalah...', options: ['Tulang paha', 'Tulang tengkorak', 'Tulang rusuk', 'Tulang belakang'], answer: 0 },
  { q: 'Urutan warna pelangi adalah...', options: ['Merah-Oranye-Kuning-Hijau-Biru-Nila-Ungu', 'Merah-Kuning-Oranye-Hijau-Biru-Nila-Ungu', 'Merah-Kuning-Hijau-Oranye-Biru-Nila-Ungu', 'Oranye-Merah-Kuning-Hijau-Biru-Nila-Ungu'], answer: 0 },
  { q: 'Hewan tercepat di darat adalah...', options: ['Singa', 'Cheetah', 'Harimau', 'Kuda'], answer: 1 },
  { q: '2 + 2 = ?', options: ['3', '4', '5', '6'], answer: 1 },
  { q: 'Ibu kota Jawa Timur adalah...', options: ['Malang', 'Surabaya', 'Semarang', 'Yogyakarta'], answer: 1 },
  { q: 'Gajah adalah hewan...', options: ['Karnivora', 'Herbivora', 'Omnivora', 'Insektivora'], answer: 1 },
  { q: '10 × 10 = ?', options: ['90', '100', '110', '120'], answer: 1 },
  { q: 'Pulau terbesar di Indonesia adalah...', options: ['Jawa', 'Sumatra', 'Kalimantan', 'Papua'], answer: 2 },
  { q: 'Hari Pendidikan Nasional diperingati tanggal...', options: ['2 Mei', '20 Mei', '28 Oktober', '10 November'], answer: 0 },
  { q: '√100 = ?', options: ['8', '9', '10', '11'], answer: 2 },
  { q: 'Zat hijau daun disebut...', options: ['Klorofil', 'Hemoglobin', 'Melanin', 'Karoten'], answer: 0 },
  { q: 'Hewan yang berkembang biak dengan bertelur disebut...', options: ['Vivipar', 'Ovipar', 'Ovovivipar', 'Aseksual'], answer: 1 },
  { q: '5 × 12 = ?', options: ['50', '55', '60', '65'], answer: 2 },
  { q: 'Samudra terluas di dunia adalah...', options: ['Atlantik', 'Hindia', 'Pasifik', 'Arktik'], answer: 2 },
  { q: 'Organ ekskresi manusia adalah...', options: ['Jantung', 'Paru-paru', 'Ginjal', 'Hati'], answer: 2 },
  { q: '20% dari 50 adalah...', options: ['5', '10', '15', '20'], answer: 1 },
  { q: 'Gunung tertinggi di Indonesia adalah...', options: ['Semeru', 'Rinjani', 'Kerinci', 'Puncak Jaya'], answer: 3 },
  { q: 'Bentuk negara Indonesia adalah...', options: ['Monarki', 'Kesatuan', 'Federal', 'Serikat'], answer: 1 },
  { q: '8 + 7 = ?', options: ['13', '14', '15', '16'], answer: 2 },
  { q: 'Hewan pelompat tertinggi adalah...', options: ['Kucing', 'Kelinci', 'Kanguru', 'Kuda'], answer: 2 },
  { q: 'Ibu kota Jawa Tengah adalah...', options: ['Solo', 'Semarang', 'Yogyakarta', 'Magelang'], answer: 1 },
  { q: '3 × 3 × 3 = ?', options: ['9', '18', '27', '36'], answer: 2 },
  { q: 'Sumpah Pemuda dilaksanakan pada tahun...', options: ['1908', '1918', '1928', '1945'], answer: 2 },
  { q: 'Alat peredaran darah manusia adalah...', options: ['Paru-paru', 'Jantung', 'Ginjal', 'Hati'], answer: 1 },
  { q: '100 - 37 = ?', options: ['61', '62', '63', '64'], answer: 2 },
  { q: 'Danau terbesar di Indonesia adalah...', options: ['Singkarak', 'Maninjau', 'Toba', 'Poso'], answer: 2 },
  { q: 'Proses tumbuhan membuat makanan disebut...', options: ['Respirasi', 'Fotosintesis', 'Transpirasi', 'Evaporasi'], answer: 1 },
  { q: '√169 = ?', options: ['11', '12', '13', '14'], answer: 2 },
  { q: 'Negara dengan penduduk terbanyak di dunia adalah...', options: ['India', 'Amerika', 'Indonesia', 'China'], answer: 3 },
  { q: 'Alat gerak aktif manusia adalah...', options: ['Tulang', 'Otot', 'Sendi', 'Kulit'], answer: 1 },
  { q: '11 × 11 = ?', options: ['111', '121', '131', '141'], answer: 1 },
  { q: 'Pahlawan yang dijuluki Bapak Proklamator adalah...', options: ['Soekarno', 'Hatta', 'Soeharto', 'Sudirman'], answer: 0 },
  { q: 'Hewan yang dapat hidup di air dan darat adalah...', options: ['Ikan', 'Buaya', 'Katak', 'Penyu'], answer: 2 },
  { q: '25 × 4 = ?', options: ['90', '95', '100', '105'], answer: 2 },
  { q: 'Rumus kecepatan adalah...', options: ['Jarak × Waktu', 'Jarak : Waktu', 'Waktu : Jarak', 'Jarak + Waktu'], answer: 1 },
  { q: 'Lapisan atmosfer paling bawah adalah...', options: ['Stratosfer', 'Troposfer', 'Mesosfer', 'Termosfer'], answer: 1 },
  { q: '15 + 28 = ?', options: ['41', '42', '43', '44'], answer: 2 },
  { q: 'Lambang negara Indonesia adalah...', options: ['Garuda', 'Elang', 'Rajawali', 'Burung Merak'], answer: 0 },
  { q: 'Bagian bunga yang berwarna indah adalah...', options: ['Putik', 'Benang sari', 'Mahkota', 'Kelopak'], answer: 2 },
  { q: '√225 = ?', options: ['13', '14', '15', '16'], answer: 2 },
  { q: 'Sungai terpanjang di Indonesia adalah...', options: ['Musi', 'Mahakam', 'Kapuas', 'Ciliwung'], answer: 2 },
  { q: 'Alat indera penglihatan adalah...', options: ['Telinga', 'Mata', 'Hidung', 'Kulit'], answer: 1 },
  { q: '13 × 4 = ?', options: ['48', '50', '52', '54'], answer: 2 },
  { q: 'Kota tempat Candi Borobudur berada adalah...', options: ['Yogyakarta', 'Solo', 'Magelang', 'Semarang'], answer: 2 },
  { q: 'Perubahan wujud gas menjadi cair disebut...', options: ['Menguap', 'Mengembun', 'Menyublim', 'Mencair'], answer: 1 },
  { q: '8 × 8 × 2 = ?', options: ['64', '96', '128', '144'], answer: 2 },
  { q: 'Sistem pemerintahan Indonesia adalah...', options: ['Parlementer', 'Presidensial', 'Monarki', 'Oligarki'], answer: 1 },
  { q: 'Hewan yang melahirkan anaknya disebut...', options: ['Ovipar', 'Vivipar', 'Ovovivipar', 'Hermafrodit'], answer: 1 },
  { q: '75% dari 200 adalah...', options: ['125', '150', '175', '200'], answer: 1 },
  { q: 'Planet yang dijuluki planet merah adalah...', options: ['Venus', 'Mars', 'Jupiter', 'Merkurius'], answer: 1 },
  { q: 'Organ tubuh yang menyaring darah adalah...', options: ['Jantung', 'Paru-paru', 'Ginjal', 'Hati'], answer: 2 },
  { q: '17 + 26 = ?', options: ['41', '42', '43', '44'], answer: 2 },
  { q: 'Burung yang tidak bisa terbang adalah...', options: ['Elang', 'Merpati', 'Pinguin', 'Gagak'], answer: 2 },
  { q: 'Negara tetangga Indonesia di timur adalah...', options: ['Australia', 'Papua Nugini', 'Timor Leste', 'Filipina'], answer: 1 },
  { q: '12 × 12 = ?', options: ['124', '134', '144', '154'], answer: 2 },
  { q: 'Benda yang dapat ditarik magnet adalah...', options: ['Kayu', 'Plastik', 'Besi', 'Kaca'], answer: 2 },
  { q: 'Jumlah benua di dunia adalah...', options: ['5', '6', '7', '8'], answer: 2 },
  { q: '√256 = ?', options: ['14', '15', '16', '17'], answer: 2 },
  { q: 'Tokoh yang menemukan lampu pijar adalah...', options: ['Einstein', 'Edison', 'Newton', 'Tesla'], answer: 1 },
  { q: 'Proses pernapasan mengeluarkan gas...', options: ['Oksigen', 'Nitrogen', 'Karbon dioksida', 'Hidrogen'], answer: 2 },
  { q: '19 + 34 = ?', options: ['51', '52', '53', '54'], answer: 2 },
  { q: 'Pahlawan yang dijuluki Macan Asia adalah...', options: ['Sudirman', 'Diponegoro', 'Cut Nyak Dien', 'Ahmad Yani'], answer: 0 },
  { q: 'Makhluk hidup terkecil adalah...', options: ['Virus', 'Bakteri', 'Protozoa', 'Jamur'], answer: 1 },
  { q: '14 × 5 = ?', options: ['60', '65', '70', '75'], answer: 2 },
  { q: 'Rumus luas persegi panjang adalah...', options: ['s × s', 'p × l', '2(p + l)', 'p + l'], answer: 1 },
  { q: 'Ibu kota Provinsi Bali adalah...', options: ['Denpasar', 'Singaraja', 'Ubud', 'Kuta'], answer: 0 },
  { q: '4² + 3² = ?', options: ['23', '24', '25', '26'], answer: 2 },
  { q: 'Hewan yang mengalami metamorfosis tidak sempurna adalah...', options: ['Kupu-kupu', 'Nyamuk', 'Belalang', 'Katak'], answer: 2 },
  { q: 'Mata uang negara Jepang adalah...', options: ['Won', 'Yuan', 'Yen', 'Ringgit'], answer: 2 },
  { q: '18 × 3 = ?', options: ['52', '54', '56', '58'], answer: 1 },
  { q: 'Kerajaan Islam pertama di Indonesia adalah...', options: ['Demak', 'Mataram', 'Samudera Pasai', 'Banten'], answer: 2 },
  { q: 'Alat transportasi udara adalah...', options: ['Kapal', 'Kereta', 'Pesawat', 'Bus'], answer: 2 },
  { q: '√400 = ?', options: ['18', '19', '20', '21'], answer: 2 },
  { q: 'Nama lain untuk vitamin C adalah...', options: ['Tiamin', 'Riboflavin', 'Asam askorbat', 'Niasin'], answer: 2 },
  { q: 'Benua tempat Indonesia berada adalah...', options: ['Afrika', 'Amerika', 'Asia', 'Eropa'], answer: 2 },
  { q: '16 + 29 = ?', options: ['43', '44', '45', '46'], answer: 2 },
  { q: 'Hewan yang berkembang biak dengan cara bertelur dan melahirkan adalah...', options: ['Vivipar', 'Ovipar', 'Ovovivipar', 'Fragmentasi'], answer: 2 },
  { q: 'Candi peninggalan Buddha di Indonesia adalah...', options: ['Prambanan', 'Borobudur', 'Mendut', 'Kalasan'], answer: 1 },
  { q: '15 × 6 = ?', options: ['80', '85', '90', '95'], answer: 2 },
  { q: 'Proses penguapan air dari permukaan bumi disebut...', options: ['Kondensasi', 'Evaporasi', 'Presipitasi', 'Infiltrasi'], answer: 1 },
  { q: 'Negara yang dijuluki negara Ginseng adalah...', options: ['Jepang', 'China', 'Korea', 'Thailand'], answer: 2 },
  { q: '21 + 37 = ?', options: ['56', '57', '58', '59'], answer: 2 },
  { q: 'Organ tubuh yang berfungsi mengatur suhu tubuh adalah...', options: ['Jantung', 'Paru-paru', 'Kulit', 'Ginjal'], answer: 2 },
  { q: '√625 = ?', options: ['23', '24', '25', '26'], answer: 2 },
  { q: 'Hewan yang bernafas dengan paru-paru buku adalah...', options: ['Serangga', 'Laba-laba', 'Cacing', 'Bekicot'], answer: 1 },
  { q: 'Jumlah pemain sepak bola dalam satu tim adalah...', options: ['9', '10', '11', '12'], answer: 2 },
  { q: '17 × 4 = ?', options: ['64', '66', '68', '70'], answer: 2 },
  { q: 'Negara dengan menara Eiffel adalah...', options: ['Inggris', 'Jerman', 'Prancis', 'Italia'], answer: 2 },
  { q: 'Rumus volume kubus adalah...', options: ['s × s', 's × s × s', '6 × s', '4 × s'], answer: 1 },
  { q: '23 + 48 = ?', options: ['69', '70', '71', '72'], answer: 2 },
  { q: 'Alat musik tradisional dari Jawa Barat adalah...', options: ['Gamelan', 'Angklung', 'Kolintang', 'Sasando'], answer: 1 },
  { q: 'Hewan yang dapat hidup tanpa air dalam waktu lama adalah...', options: ['Sapi', 'Kuda', 'Unta', 'Kambing'], answer: 2 },
  { q: '19 × 5 = ?', options: ['85', '90', '95', '100'], answer: 2 },
  { q: 'Mata uang Indonesia sebelum Rupiah adalah...', options: ['Ringgit', 'Gulden', 'Dollar', 'Yen'], answer: 1 },
  { q: '√900 = ?', options: ['28', '29', '30', '31'], answer: 2 },
  { q: 'Pencipta lagu Bengawan Solo adalah...', options: ['Ismail Marzuki', 'Gesang', 'W.R. Supratman', 'Ibu Sud'], answer: 1 },
  { q: 'Lapisan bumi paling luar adalah...', options: ['Mantel', 'Inti', 'Kerak', 'Litosfer'], answer: 2 },
  { q: '24 + 39 = ?', options: ['61', '62', '63', '64'], answer: 2 },
  { q: 'Hewan yang dapat mengubah warna kulitnya adalah...', options: ['Kadal', 'Ular', 'Bunglon', 'Tokek'], answer: 2 },
  { q: 'Negara terluas di dunia adalah...', options: ['China', 'Amerika', 'Rusia', 'Kanada'], answer: 2 },
  { q: '16 × 7 = ?', options: ['102', '108', '112', '116'], answer: 2 },
  { q: 'Proses pembentukan tulang disebut...', options: ['Osifikasi', 'Pertumbuhan', 'Mineralisasi', 'Kalsifikasi'], answer: 0 },
  { q: 'Benua yang tidak berpenghuni adalah...', options: ['Australia', 'Antartika', 'Amerika', 'Afrika'], answer: 1 },
  { q: '27 + 46 = ?', options: ['71', '72', '73', '74'], answer: 2 },
  { q: 'Alat musik yang dipetik adalah...', options: ['Drum', 'Seruling', 'Gitar', 'Terompet'], answer: 2 },
  { q: '√1024 = ?', options: ['30', '31', '32', '33'], answer: 2 },
  { q: 'Tokoh yang menulis naskah proklamasi adalah...', options: ['Soekarno', 'Hatta', 'Fatmawati', 'Ahmad Soebardjo'], answer: 0 },
  { q: 'Hewan yang memiliki kantung adalah...', options: ['Tikus', 'Kelinci', 'Kanguru', 'Tupai'], answer: 2 },
  { q: '22 × 3 = ?', options: ['62', '64', '66', '68'], answer: 2 },
  { q: 'Negara dengan piramida terkenal adalah...', options: ['Yunani', 'Roma', 'Mesir', 'Irak'], answer: 2 },
  { q: 'Proses fotosintesis terjadi pada bagian daun yang disebut...', options: ['Stomata', 'Epidermis', 'Mesofil', 'Xilem'], answer: 2 },
  { q: '29 + 54 = ?', options: ['81', '82', '83', '84'], answer: 2 },
  { q: 'Tokoh perumus dasar negara Pancasila adalah...', options: ['Hatta', 'Soekarno', 'Soepomo', 'Ahmad Yani'], answer: 1 },
  { q: 'Hewan mamalia terbesar di dunia adalah...', options: ['Gajah', 'Paus', 'Jerapah', 'Badak'], answer: 1 },
  { q: '23 × 4 = ?', options: ['88', '90', '92', '94'], answer: 2 },
  { q: '√1225 = ?', options: ['33', '34', '35', '36'], answer: 2 },
  { q: 'Ibu kota negara Malaysia adalah...', options: ['Bangkok', 'Singapura', 'Kuala Lumpur', 'Manila'], answer: 2 },
  { q: 'Rumus energi kinetik adalah...', options: ['m × v', '1/2 × m × v²', 'm × v²', '1/2 × m × v'], answer: 1 },
  { q: '31 + 62 = ?', options: ['91', '92', '93', '94'], answer: 2 },
  { q: 'Alat musik tradisional dari Sulawesi Utara adalah...', options: ['Angklung', 'Sasando', 'Kolintang', 'Gamelan'], answer: 2 },
  { q: 'Negara yang dijuluki negara Kanguru adalah...', options: ['Selandia Baru', 'Australia', 'Papua Nugini', 'Fiji'], answer: 1 },
  { q: '26 × 3 = ?', options: ['74', '76', '78', '80'], answer: 2 },
  // Tambahan pertanyaan
  { q: 'Berapakah nilai π (pi) yang umum digunakan?', options: ['3.12', '3.14', '3.16', '3.18'], answer: 1 },
  { q: 'Siapa penemu gravitasi?', options: ['Einstein', 'Galileo', 'Newton', 'Archimedes'], answer: 2 },
  { q: 'Jumlah sudut dalam segitiga adalah...', options: ['90°', '180°', '270°', '360°'], answer: 1 },
  { q: 'Mata uang negara Amerika Serikat adalah...', options: ['Euro', 'Pound', 'Dollar', 'Yen'], answer: 2 },
  { q: 'Berapa jumlah huruf dalam alfabet Indonesia?', options: ['24', '25', '26', '27'], answer: 2 },
  { q: 'Peristiwa Sumpah Pemuda terjadi pada 28 Oktober...', options: ['1926', '1927', '1928', '1929'], answer: 2 },
  { q: 'Tulang manusia dewasa berjumlah...', options: ['196', '200', '206', '212'], answer: 2 },
  { q: '45 + 55 = ?', options: ['95', '100', '105', '110'], answer: 1 },
  { q: 'Hewan yang paling lama hidupnya di dunia adalah...', options: ['Gajah', 'Kura-kura', 'Paus', 'Buaya'], answer: 1 },
  { q: 'Rumus kimia air adalah...', options: ['CO₂', 'H₂O', 'NaCl', 'O₂'], answer: 1 },
  { q: 'Ibu kota negara Australia adalah...', options: ['Sydney', 'Melbourne', 'Canberra', 'Brisbane'], answer: 2 },
  { q: 'Peta pertama kali dibuat oleh bangsa...', options: ['Yunani', 'Romawi', 'Mesir', 'Arab'], answer: 0 },
  { q: '72 : 8 = ?', options: ['7', '8', '9', '10'], answer: 2 },
  { q: 'Fungsi darah putih adalah...', options: ['Membawa oksigen', 'Membekukan darah', 'Melawan penyakit', 'Mengangkut sari makanan'], answer: 2 },
  { q: 'Negara manakah yang berbatasan langsung dengan Indonesia di darat?', options: ['Australia', 'Filipina', 'Malaysia', 'Thailand'], answer: 2 },
  { q: 'Serangga yang memiliki 6 kaki adalah...', options: ['Laba-laba', 'Kalajengking', 'Kupu-kupu', 'Kelabang'], answer: 2 },
  { q: 'Berapa jumlah gigi susu pada anak-anak?', options: ['18', '20', '22', '24'], answer: 1 },
  { q: '9 × 6 = ?', options: ['52', '54', '56', '58'], answer: 1 },
  { q: 'Alat pengukur suhu disebut...', options: ['Barometer', 'Termometer', 'Hygrometer', 'Manometer'], answer: 1 },
  { q: 'Siapakah Bapak Pendidikan Indonesia?', options: ['Soekarno', 'Ki Hajar Dewantara', 'Moh. Hatta', 'HOS Cokroaminoto'], answer: 1 },
  { q: 'Hutan yang menutupi wilayah terluas di dunia adalah...', options: ['Hutan Amazon', 'Hutan Borneo', 'Hutan Kongo', 'Hutan Siberia'], answer: 0 },
  { q: '1 km = ... meter', options: ['10', '100', '1000', '10000'], answer: 2 },
  { q: 'Benda langit yang mengelilingi planet disebut...', options: ['Asteroid', 'Komet', 'Satelit', 'Meteor'], answer: 2 },
  { q: 'Bahasa resmi ASEAN adalah...', options: ['Melayu', 'Inggris', 'Mandarin', 'Perancis'], answer: 1 },
  { q: 'Makanan yang mengandung karbohidrat tinggi adalah...', options: ['Daging', 'Telur', 'Nasi', 'Ikan'], answer: 2 },
  { q: '4 × 25 = ?', options: ['80', '90', '100', '110'], answer: 2 },
  { q: 'Gunung berapi tipe perisai terdapat di...', options: ['Indonesia', 'Jepang', 'Hawaii', 'Filipina'], answer: 2 },
  { q: 'Darah manusia berwarna merah karena mengandung...', options: ['Melanin', 'Hemoglobin', 'Klorofil', 'Karoten'], answer: 1 },
  { q: 'Provinsi yang memiliki luas terbesar di Indonesia adalah...', options: ['Kalimantan Barat', 'Kalimantan Tengah', 'Papua', 'Papua Barat'], answer: 2 },
  { q: 'Listrik pertama kali ditemukan oleh...', options: ['Tesla', 'Edison', 'Faraday', 'Franklin'], answer: 3 },
  { q: 'Lambang kimia untuk emas adalah...', options: ['Ag', 'Au', 'Fe', 'Cu'], answer: 1 },
  { q: '63 : 7 = ?', options: ['7', '8', '9', '10'], answer: 2 },
  { q: 'Tokoh yang menjahit bendera merah putih pertama adalah...', options: ['Cut Nyak Dien', 'RA Kartini', 'Fatmawati', 'Dewi Sartika'], answer: 2 },
  { q: 'Berapa jumlah planet di tata surya sekarang?', options: ['7', '8', '9', '10'], answer: 1 },
  { q: 'Organ yang menghasilkan empedu adalah...', options: ['Ginjal', 'Pankreas', 'Hati', 'Lambung'], answer: 2 },
  { q: 'Suhu air mendidih pada tekanan normal adalah...', options: ['90°C', '95°C', '100°C', '105°C'], answer: 2 },
  { q: '17 × 3 = ?', options: ['48', '51', '54', '57'], answer: 1 },
  { q: 'Negara yang pertama kali mengirim manusia ke bulan adalah...', options: ['Rusia', 'Amerika Serikat', 'China', 'Inggris'], answer: 1 },
  { q: 'Alat musik kolintang berasal dari daerah...', options: ['Jawa', 'Bali', 'Sulawesi Utara', 'Kalimantan'], answer: 2 },
  { q: 'Proses pembuatan kertas dari bahan dasar adalah...', options: ['Kayu', 'Bambu', 'Rumput', 'Plastik'], answer: 0 },
  { q: '88 : 8 = ?', options: ['10', '11', '12', '13'], answer: 1 },
  { q: 'Pahlawan yang dikenal sebagai Panglima Besar TNI adalah...', options: ['Sudirman', 'Ahmad Yani', 'A.H. Nasution', 'Urip Sumoharjo'], answer: 0 },
  { q: 'Planet yang memiliki cincin paling terkenal adalah...', options: ['Jupiter', 'Uranus', 'Saturnus', 'Neptunus'], answer: 2 },
  { q: 'Zat yang membuat tulang kuat adalah...', options: ['Protein', 'Kalsium', 'Zat besi', 'Vitamin C'], answer: 1 },
  { q: 'Satu dekade = ... tahun', options: ['5', '10', '15', '20'], answer: 1 },
  { q: '56 + 44 = ?', options: ['90', '95', '100', '105'], answer: 2 },
  { q: 'Alat komunikasi yang menggunakan gelombang radio adalah...', options: ['Telepon', 'Televisi', 'Radio', 'Semua benar'], answer: 3 },
  { q: 'Bunga nasional Indonesia adalah...', options: ['Anggrek', 'Melati', 'Mawar', 'Kamboja'], answer: 1 },
  { q: 'Hewan yang dikenal sebagai raja hutan adalah...', options: ['Harimau', 'Singa', 'Beruang', 'Macan'], answer: 1 },
  { q: 'Kota yang dijuluki Kota Pelajar adalah...', options: ['Bandung', 'Jakarta', 'Yogyakarta', 'Solo'], answer: 2 },
  { q: '7 + 8 + 9 = ?', options: ['22', '23', '24', '25'], answer: 2 },
  { q: 'Bintang yang paling dekat dengan bumi adalah...', options: ['Sirius', 'Matahari', 'Vega', 'Alpha Centauri'], answer: 1 },
  { q: 'Hormon yang mengatur kadar gula darah adalah...', options: ['Adrenalin', 'Tiroksin', 'Insulin', 'Estrogen'], answer: 2 },
  { q: 'Negara yang pernah menjajah Indonesia selama 350 tahun adalah...', options: ['Inggris', 'Portugis', 'Belanda', 'Spanyol'], answer: 2 },
  { q: '120 : 10 = ?', options: ['11', '12', '13', '14'], answer: 1 },
  { q: 'Kumpulan bintang yang membentuk pola disebut...', options: ['Galaksi', 'Rasi bintang', 'Nebula', 'Gugus bintang'], answer: 1 },
  { q: 'Kulit bawang termasuk bagian tumbuhan yang disebut...', options: ['Batang', 'Umbi lapis', 'Daun', 'Akar'], answer: 1 },
  { q: 'Simbol olimpiade berjumlah ... lingkaran', options: ['4', '5', '6', '7'], answer: 1 },
  { q: '35 + 65 = ?', options: ['90', '95', '100', '105'], answer: 2 },
  { q: 'Alat pernapasan burung selain paru-paru adalah...', options: ['Insang', 'Kulit', 'Pundi-pundi udara', 'Trakea'], answer: 2 },
  { q: 'Gunung Merapi terdapat di provinsi...', options: ['Jawa Timur', 'Jawa Tengah/DIY', 'Jawa Barat', 'Sumatra Barat'], answer: 1 },
  { q: 'Pelangi terbentuk karena cahaya matahari mengalami...', options: ['Refleksi', 'Refraksi dan dispersi', 'Difraksi', 'Absorpsi'], answer: 1 },
  { q: '4 × 4 × 4 = ?', options: ['48', '56', '64', '72'], answer: 2 },
  { q: 'Bahasa daerah yang paling banyak penuturnya di Indonesia adalah...', options: ['Sunda', 'Jawa', 'Madura', 'Minang'], answer: 1 },
  { q: 'Alat yang digunakan untuk mengukur gempa bumi adalah...', options: ['Barometer', 'Anemometer', 'Seismograf', 'Sismometer'], answer: 2 },
  { q: '200 - 87 = ?', options: ['111', '112', '113', '114'], answer: 2 },
  { q: 'Negara yang dijuluki Negeri Sakura adalah...', options: ['China', 'Korea', 'Jepang', 'Taiwan'], answer: 2 },
  { q: 'Sel saraf disebut juga...', options: ['Neuron', 'Eritrosit', 'Leukosit', 'Trombosit'], answer: 0 },
  { q: 'Bagian otak yang mengatur keseimbangan adalah...', options: ['Otak besar', 'Otak kecil', 'Batang otak', 'Sumsum tulang'], answer: 1 },
  { q: '3 × 14 = ?', options: ['38', '40', '42', '44'], answer: 2 },
  { q: 'Pahlawan wanita dari Aceh yang terkenal adalah...', options: ['Martha Christina Tiahahu', 'Cut Nyak Dien', 'RA Kartini', 'Dewi Sartika'], answer: 1 },
  { q: 'Kecepatan cahaya dalam vakum adalah...', options: ['200.000 km/s', '300.000 km/s', '400.000 km/s', '500.000 km/s'], answer: 1 },
  { q: 'Satu abad = ... tahun', options: ['50', '75', '100', '150'], answer: 2 },
  { q: '5 × 5 × 5 = ?', options: ['100', '115', '125', '135'], answer: 2 },
  { q: 'Tumbuhan yang dapat membuat makanan sendiri disebut...', options: ['Autotrof', 'Heterotrof', 'Saprofit', 'Parasit'], answer: 0 },
  { q: 'Danau terdalam di dunia adalah...', options: ['Danau Kaspia', 'Danau Superior', 'Danau Baikal', 'Danau Titicaca'], answer: 2 },
  { q: 'Ibukota negara Filipina adalah...', options: ['Jakarta', 'Manila', 'Kuala Lumpur', 'Bangkok'], answer: 1 },
  { q: '250 + 150 = ?', options: ['350', '400', '450', '500'], answer: 1 },
  { q: 'Zat gizi yang berfungsi sebagai sumber energi utama adalah...', options: ['Protein', 'Lemak', 'Karbohidrat', 'Vitamin'], answer: 2 },
  { q: 'Perang Diponegoro berlangsung dari tahun...', options: ['1825-1830', '1830-1835', '1820-1825', '1835-1840'], answer: 0 },
  { q: 'Hewan yang memiliki exoskeleton adalah...', options: ['Ikan', 'Katak', 'Kepiting', 'Ular'], answer: 2 },
  { q: '144 : 12 = ?', options: ['10', '11', '12', '13'], answer: 2 },
  { q: 'Bapak Koperasi Indonesia adalah...', options: ['Soekarno', 'Hatta', 'Sjahrir', 'Tan Malaka'], answer: 1 },
  { q: 'Sumber daya alam yang tidak dapat diperbarui adalah...', options: ['Air', 'Tanah', 'Minyak bumi', 'Udara'], answer: 2 },
  { q: 'Proses masuknya air ke dalam tanah disebut...', options: ['Infiltrasi', 'Evaporasi', 'Kondensasi', 'Presipitasi'], answer: 0 },
  { q: '13 × 7 = ?', options: ['89', '91', '93', '95'], answer: 1 },
  { q: 'Iklim Indonesia termasuk iklim...', options: ['Subtropis', 'Tropis', 'Sedang', 'Dingin'], answer: 1 },
  { q: 'Alat musik sasando berasal dari...', options: ['Nusa Tenggara Timur', 'Sulawesi', 'Maluku', 'Papua'], answer: 0 },
  { q: 'Bentuk bumi yang sebenarnya adalah...', options: ['Bulat sempurna', 'Lonjong', 'Geoid (oblate spheroid)', 'Datar'], answer: 2 },
  { q: '9 × 12 = ?', options: ['98', '102', '108', '114'], answer: 2 },
  { q: 'Siapa yang menemukan penicillin?', options: ['Louis Pasteur', 'Alexander Fleming', 'Jonas Salk', 'Robert Koch'], answer: 1 },
  { q: 'Jenis batuan yang terbentuk dari magma yang mendingin adalah...', options: ['Sedimen', 'Metamorf', 'Beku', 'Karbonat'], answer: 2 },
  { q: 'Organ yang memproduksi insulin adalah...', options: ['Hati', 'Ginjal', 'Pankreas', 'Lambung'], answer: 2 },
  { q: '8 × 15 = ?', options: ['100', '110', '120', '130'], answer: 2 },
  { q: 'Peristiwa reformasi Indonesia terjadi pada tahun...', options: ['1996', '1997', '1998', '1999'], answer: 2 },
  { q: 'Makhluk hidup yang pertama kali menghasilkan oksigen di bumi adalah...', options: ['Tumbuhan', 'Cyanobacteria', 'Alga hijau', 'Jamur'], answer: 1 },
  { q: 'Presiden Indonesia yang ke-7 adalah...', options: ['Soesilo Bambang Yudhoyono', 'Joko Widodo', 'Megawati', 'Habibie'], answer: 1 },
  { q: '6 × 6 × 6 = ?', options: ['186', '206', '216', '226'], answer: 2 },
  { q: 'Gas yang digunakan dalam balon udara adalah...', options: ['Oksigen', 'Nitrogen', 'Helium', 'Karbon dioksida'], answer: 2 },
  { q: 'Kota terbesar di dunia berdasarkan penduduk adalah...', options: ['Tokyo', 'Shanghai', 'New York', 'Mumbai'], answer: 0 },
  { q: 'Tahun berapa Konferensi Asia Afrika di Bandung?', options: ['1953', '1954', '1955', '1956'], answer: 2 },
  { q: '14 × 9 = ?', options: ['116', '118', '124', '126'], answer: 3 },
  { q: 'Fungsi paru-paru adalah...', options: ['Memompa darah', 'Pertukaran gas', 'Menyaring darah', 'Mencerna makanan'], answer: 1 },
  { q: 'Tumbuhan yang tidak punya akar, batang, dan daun sejati adalah...', options: ['Paku', 'Lumut', 'Alga', 'Jamur'], answer: 1 },
  { q: 'Berapa nilai 2⁸?', options: ['128', '256', '512', '64'], answer: 1 },
  { q: 'Kota yang dikenal sebagai kota metropolitan pertama di Indonesia adalah...', options: ['Surabaya', 'Bandung', 'Jakarta', 'Medan'], answer: 2 },
  { q: '500 - 275 = ?', options: ['215', '225', '235', '245'], answer: 1 },
  { q: 'Manakah yang termasuk bilangan prima?', options: ['15', '21', '23', '27'], answer: 2 },
  { q: 'Ciri-ciri makhluk hidup adalah...', options: ['Bergerak, bernapas, berkembang biak', 'Keras dan padat', 'Dapat larut dalam air', 'Tidak bergerak'], answer: 0 },
  { q: 'Siapakah penemu teori relativitas?', options: ['Newton', 'Einstein', 'Darwin', 'Curie'], answer: 1 },
  { q: '7 × 13 = ?', options: ['89', '91', '93', '95'], answer: 1 },
];

// Kotak yang mengandung bonus/hukuman khusus - 30 kotak kuis
const SPECIAL_SQUARES = {
  5:  { type: 'quiz', label: '❓ Kuis!' },
  10: { type: 'bonus', label: '⭐ Bonus Maju 3!', value: 3 },
  12: { type: 'quiz', label: '❓ Kuis!' },
  16: { type: 'quiz', label: '❓ Kuis!' },
  18: { type: 'quiz', label: '❓ Kuis!' },
  20: { type: 'quiz', label: '❓ Kuis!' },
  24: { type: 'quiz', label: '❓ Kuis!' },
  26: { type: 'quiz', label: '❓ Kuis!' },
  28: { type: 'quiz', label: '❓ Kuis!' },
  30: { type: 'penalty', label: '💀 Mundur 3!', value: -3 },
  33: { type: 'quiz', label: '❓ Kuis!' },
  36: { type: 'quiz', label: '❓ Kuis!' },
  38: { type: 'quiz', label: '❓ Kuis!' },
  41: { type: 'quiz', label: '❓ Kuis!' },
  42: { type: 'quiz', label: '❓ Kuis!' },
  45: { type: 'quiz', label: '❓ Kuis!' },
  48: { type: 'quiz', label: '❓ Kuis!' },
  50: { type: 'quiz', label: '❓ Kuis!' },
  53: { type: 'quiz', label: '❓ Kuis!' },
  55: { type: 'quiz', label: '❓ Kuis!' },
  58: { type: 'quiz', label: '❓ Kuis!' },
  61: { type: 'quiz', label: '❓ Kuis!' },
  62: { type: 'quiz', label: '❓ Kuis!' },
  65: { type: 'quiz', label: '❓ Kuis!' },
  68: { type: 'quiz', label: '❓ Kuis!' },
  70: { type: 'bonus', label: '⭐ Bonus Maju 5!', value: 5 },
  73: { type: 'quiz', label: '❓ Kuis!' },
  75: { type: 'quiz', label: '❓ Kuis!' },
  78: { type: 'quiz', label: '❓ Kuis!' },
  80: { type: 'quiz', label: '❓ Kuis!' },
  83: { type: 'quiz', label: '❓ Kuis!' },
  85: { type: 'penalty', label: '💀 Mundur 5!', value: -5 },
  88: { type: 'quiz', label: '❓ Kuis!' },
  91: { type: 'quiz', label: '❓ Kuis!' },
  92: { type: 'quiz', label: '❓ Kuis!' },
  95: { type: 'quiz', label: '❓ Kuis!' },
  97: { type: 'quiz', label: '❓ Kuis!' },
};

function buildBoard() {
  // Buat papan 10x10, nomor 1-100
  // Baris dari bawah, bergantian arah (snake pattern)
  const board = [];
  for (let row = 9; row >= 0; row--) {
    const cells = [];
    const fromLeft = (9 - row) % 2 === 0;
    for (let col = 0; col < 10; col++) {
      const num = row * 10 + (fromLeft ? col + 1 : 10 - col);
      cells.push(num);
    }
    board.push(cells);
  }
  return board;
}

const BOARD = buildBoard();

function DiceDisplay({ value, rolling }) {
  const faces = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
  return (
    <div className={`text-7xl select-none transition-all duration-300 ${rolling ? 'animate-spin' : ''}`}>
      {value ? faces[value] : '🎲'}
    </div>
  );
}

export default function GameUlarTangga() {
  const jenjang = useSchoolJenjang();
  const filteredQuizQuestions = useMemo(() => {
    if (jenjang === 'SD') return QUIZ_QUESTIONS.slice(0, 100);
    if (jenjang === 'SMA') return QUIZ_QUESTIONS.slice(200);
    return QUIZ_QUESTIONS.slice(100, 200); // SMP default
  }, [jenjang]);
  const [phase, setPhase] = useState('setup'); // setup | playing | moving | quiz | won
  const [numPlayers, setNumPlayers] = useState(2);
  const [playerNames, setPlayerNames] = useState(['Pemain 1', 'Pemain 2', 'Pemain 3', 'Pemain 4']);
  const [positions, setPositions] = useState([]);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [diceValue, setDiceValue] = useState(null);
  const [rolling, setRolling] = useState(false);
  const [moving, setMoving] = useState(false);
  const [highlightCell, setHighlightCell] = useState(null); // kotak yang sedang dilewati
  const [log, setLog] = useState([]);
  const [winner, setWinner] = useState(null);
  const [skipTurns, setSkipTurns] = useState([]);
  const [quizState, setQuizState] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [quizResult, setQuizResult] = useState(null); // 'correct' | 'wrong'
  const [scores, setScores] = useState([]);
  const [quizPool, setQuizPool] = useState([]); // Pool pertanyaan yang belum digunakan
  const [usedQuestionsBySquare, setUsedQuestionsBySquare] = useState({}); // Pertanyaan yang sudah dipakai per kotak
  const logRef = useRef(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [log]);

  const startGame = () => {
    setPositions(Array(numPlayers).fill(0));
    setCurrentPlayer(0);
    setDiceValue(null);
    setLog([`🎮 Permainan dimulai! Giliran: ${playerNames[0]}`]);
    setWinner(null);
    setSkipTurns(Array(numPlayers).fill(0));
    setScores(Array(numPlayers).fill(0));
    // Acak pertanyaan untuk sesi baru
    const shuffled = [...QUIZ_QUESTIONS].sort(() => Math.random() - 0.5);
    setQuizPool(shuffled);
    setUsedQuestionsBySquare({});
    setPhase('playing');
  };

  const addLog = (msg) => setLog(prev => [...prev, msg]);

  // Animasi pergerakan per langkah
  const animateSteps = (playerIdx, startPos, steps, currentPositions, currentScores) => {
    if (steps <= 0 || startPos + steps > 100) {
      // Tidak bisa maju jika melebihi 100
      const targetPos = startPos + steps;
      if (targetPos > 100) {
        addLog(`${playerNames[playerIdx]} tidak bisa maju, butuh angka pas!`);
        setHighlightCell(null);
        setMoving(false);
        nextTurn(playerIdx, currentPositions, currentScores);
        return;
      }
    }

    let step = 0;
    const target = startPos + steps;
    setMoving(true);

    const interval = setInterval(() => {
      step++;
      const currentStep = startPos + step;
      // Update posisi pemain satu langkah
      const updatedPos = [...currentPositions];
      updatedPos[playerIdx] = currentStep;
      setPositions(updatedPos);
      setHighlightCell(currentStep);

      if (step >= steps) {
        clearInterval(interval);
        setHighlightCell(null);
        // Setelah semua langkah selesai, terapkan efek akhir
        setTimeout(() => {
          setMoving(false);
          applyFinalEffect(playerIdx, target, updatedPos, currentScores);
        }, 300);
      }
    }, 350);
  };

  // Animasi geser per langkah untuk ular/tangga
  const animateSlide = (playerIdx, fromPos, toPos, currentPositions, currentScores, onDone) => {
    const direction = toPos > fromPos ? 1 : -1;
    let current = fromPos;
    setMoving(true);

    const interval = setInterval(() => {
      current += direction;
      const updatedPos = [...currentPositions];
      updatedPos[playerIdx] = current;
      setPositions(updatedPos);
      setHighlightCell(current);

      if (current === toPos) {
        clearInterval(interval);
        setHighlightCell(null);
        setTimeout(() => {
          setMoving(false);
          onDone(updatedPos);
        }, 300);
      }
    }, 200);
  };

  const applyFinalEffect = (playerIdx, landedPos, currentPositions, currentScores) => {
    // Cek ular
    if (SNAKES[landedPos]) {
      const finalPos = SNAKES[landedPos];
      addLog(`${playerNames[playerIdx]} mendarat di kotak ${landedPos}. 🐍 Kena ular! Turun ke kotak ${finalPos}`);
      setMoving(true);
      animateSlide(playerIdx, landedPos, finalPos, currentPositions, currentScores, (updatedPos) => {
        const updatedScores = [...currentScores];
        setPositions(updatedPos);
        setScores(updatedScores);
        if (finalPos === 100) {
          setWinner(playerIdx); updatedScores[playerIdx] += 20; setScores(updatedScores);
          setPhase('won'); confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
        } else {
          nextTurn(playerIdx, updatedPos, updatedScores);
        }
      });
      return;
    }

    // Cek tangga
    if (LADDERS[landedPos]) {
      const finalPos = LADDERS[landedPos];
      addLog(`${playerNames[playerIdx]} mendarat di kotak ${landedPos}. 🪜 Naik tangga! Ke kotak ${finalPos}`);
      setMoving(true);
      animateSlide(playerIdx, landedPos, finalPos, currentPositions, currentScores, (updatedPos) => {
        const updatedScores = [...currentScores];
        updatedScores[playerIdx] += 5;
        setPositions(updatedPos);
        setScores(updatedScores);
        if (finalPos === 100) {
          setWinner(playerIdx); updatedScores[playerIdx] += 20; setScores(updatedScores);
          setPhase('won'); confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
        } else {
          nextTurn(playerIdx, updatedPos, updatedScores);
        }
      });
      return;
    }

    const updatedPos = [...currentPositions];
    const updatedScores = [...currentScores];
    let finalPos = landedPos;

    // Cek kotak spesial
    if (SPECIAL_SQUARES[landedPos]) {
      const special = SPECIAL_SQUARES[landedPos];
      if (special.type === 'quiz') {
        // Pilih pertanyaan yang belum pernah dipakai di kotak ini oleh pemain lain
        const usedForSquare = usedQuestionsBySquare[landedPos] || [];
        const available = filteredQuizQuestions.filter((_, idx) => !usedForSquare.includes(idx));
        let pool = available.length > 0 ? available : filteredQuizQuestions; // reset jika semua sudah dipakai
        const randomIndex = Math.floor(Math.random() * pool.length);
        const q = pool[randomIndex];
        const qOriginalIdx = QUIZ_QUESTIONS.indexOf(q);
        const newUsedForSquare = available.length > 0 
          ? [...usedForSquare, qOriginalIdx] 
          : [qOriginalIdx]; // reset saat semua soal habis
        setUsedQuestionsBySquare(prev => ({ ...prev, [landedPos]: newUsedForSquare }));
        addLog(`${playerNames[playerIdx]} mendarat di kotak ${landedPos}. ${special.label}`);
        setPositions(updatedPos);
        setScores(updatedScores);
        setQuizState({ question: q, pendingPlayer: playerIdx, pendingPositions: updatedPos, pendingScores: updatedScores });
        setSelectedAnswer(null);
        setQuizResult(null);
        setPhase('quiz');
        return;
      } else if (special.type === 'bonus') {
        finalPos = Math.min(landedPos + special.value, 100);
        updatedPos[playerIdx] = finalPos;
        updatedScores[playerIdx] += 3;
        addLog(`${playerNames[playerIdx]} mendarat di kotak ${landedPos}. ${special.label} → Maju ke ${finalPos}`);
      } else if (special.type === 'penalty') {
        finalPos = Math.max(landedPos + special.value, 1);
        updatedPos[playerIdx] = finalPos;
        addLog(`${playerNames[playerIdx]} mendarat di kotak ${landedPos}. ${special.label} → Mundur ke ${finalPos}`);
      }
    } else {
      addLog(`${playerNames[playerIdx]} mendarat di kotak ${finalPos}.`);
    }

    setPositions(updatedPos);
    setScores(updatedScores);

    if (finalPos === 100) {
      setWinner(playerIdx);
      updatedScores[playerIdx] += 20;
      setScores(updatedScores);
      setPhase('won');
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
      return;
    }

    nextTurn(playerIdx, updatedPos, updatedScores);
  };

  const nextTurn = (currentIdx, pos, scr) => {
    let next = (currentIdx + 1) % numPlayers;
    const newSkip = [...skipTurns];
    // Skip pemain yang kehilangan giliran
    let tries = 0;
    while (newSkip[next] > 0 && tries < numPlayers) {
      newSkip[next]--;
      addLog(`${playerNames[next]} melewati giliran (hukuman)`);
      next = (next + 1) % numPlayers;
      tries++;
    }
    setSkipTurns(newSkip);
    setCurrentPlayer(next);
    addLog(`👉 Giliran: ${playerNames[next]}`);
  };

  const rollDice = () => {
    if (rolling || moving || phase !== 'playing') return;
    setRolling(true);
    setDiceValue(null);
    let count = 0;
    const interval = setInterval(() => {
      setDiceValue(Math.floor(Math.random() * 6) + 1);
      count++;
      if (count >= 8) {
        clearInterval(interval);
        const finalRoll = Math.floor(Math.random() * 6) + 1;
        setDiceValue(finalRoll);
        setRolling(false);
        addLog(`${playerNames[currentPlayer]} melempar dadu: ${finalRoll} — bergerak ${finalRoll} langkah`);
        const updatedScores = [...scores];
        updatedScores[currentPlayer] += 1;
        setScores(updatedScores);
        // Animasi per langkah
        animateSteps(currentPlayer, positions[currentPlayer], finalRoll, positions, updatedScores);
      }
    }, 80);
  };

  const handleQuizAnswer = (idx) => {
    if (quizResult) return;
    setSelectedAnswer(idx);
    const correct = idx === quizState.question.answer;
    setQuizResult(correct ? 'correct' : 'wrong');
    const { pendingPlayer, pendingPositions, pendingScores } = quizState;
    const updatedScores = [...pendingScores];
    if (correct) {
      updatedScores[pendingPlayer] += 10;
      addLog(`✅ ${playerNames[pendingPlayer]} menjawab BENAR! +10 poin`);
      setTimeout(() => {
        setPhase('playing');
        setScores(updatedScores);
        if (pendingPositions[pendingPlayer] === 100) {
          setWinner(pendingPlayer);
          setPhase('won');
          confetti({ particleCount: 150, spread: 70 });
        } else {
          nextTurn(pendingPlayer, pendingPositions, updatedScores);
        }
        setQuizState(null);
      }, 1500);
    } else {
      // Salah: mundur 5 kotak
      let penaltyPos = Math.max(pendingPositions[pendingPlayer] - 5, 1);
      const newPos = [...pendingPositions];
      newPos[pendingPlayer] = penaltyPos;
      addLog(`❌ ${playerNames[pendingPlayer]} menjawab SALAH! Mundur ke kotak ${penaltyPos}`);
      setTimeout(() => {
        setPhase('playing');
        setPositions(newPos);
        setScores(updatedScores);
        nextTurn(pendingPlayer, newPos, updatedScores);
        setQuizState(null);
      }, 1500);
    }
  };

  const getCellContent = (num) => {
    const playersHere = positions.map((p, i) => p === num ? i : -1).filter(i => i >= 0);
    const isSnakeHead = Object.keys(SNAKES).map(Number).includes(num);
    const isLadderBottom = Object.keys(LADDERS).map(Number).includes(num);
    const isSpecial = SPECIAL_SQUARES[num];

    return { playersHere, isSnakeHead, isLadderBottom, isSpecial };
  };

  const getCellBg = (num) => {
    if (num === 100) return 'bg-yellow-100 border-yellow-400';
    if (Object.keys(SNAKES).map(Number).includes(num)) return 'bg-red-50 border-red-200';
    if (Object.keys(LADDERS).map(Number).includes(num)) return 'bg-green-50 border-green-200';
    if (SPECIAL_SQUARES[num]) {
      if (SPECIAL_SQUARES[num].type === 'quiz') return 'bg-purple-50 border-purple-200';
      if (SPECIAL_SQUARES[num].type === 'bonus') return 'bg-blue-50 border-blue-200';
      if (SPECIAL_SQUARES[num].type === 'penalty') return 'bg-orange-50 border-orange-200';
    }
    return 'bg-white border-gray-200';
  };

  if (phase === 'setup') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-900 via-emerald-800 to-teal-900 flex items-center justify-center p-4">
        <StudentBackButton />
        <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-lg">
          <div className="text-center mb-8">
            <div className="text-6xl mb-3">🎲</div>
            <h1 className="text-3xl font-bold text-gray-800">Ular Tangga Edukatif</h1>
            <p className="text-gray-500 mt-2">Permainan seru dengan kuis dan tantangan!</p>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-3">Jumlah Pemain</label>
            <div className="flex items-center gap-4 justify-center">
              <Button variant="outline" size="icon" onClick={() => setNumPlayers(p => Math.max(2, p - 1))}>
                <Minus className="w-4 h-4" />
              </Button>
              <span className="text-3xl font-bold text-emerald-600 w-10 text-center">{numPlayers}</span>
              <Button variant="outline" size="icon" onClick={() => setNumPlayers(p => Math.min(4, p + 1))}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-center text-sm text-gray-400 mt-1">Min 2, Max 4 pemain</p>
          </div>

          <div className="mb-8 space-y-3">
            <label className="block text-sm font-semibold text-gray-700">Nama Pemain</label>
            {Array.from({ length: numPlayers }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <PlayerShape playerIndex={i} size="md" />
                <input
                  type="text"
                  value={playerNames[i]}
                  onChange={e => {
                    const n = [...playerNames];
                    n[i] = e.target.value;
                    setPlayerNames(n);
                  }}
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  placeholder={`Nama Pemain ${i + 1}`}
                />
              </div>
            ))}
          </div>

          <div className="bg-emerald-50 rounded-xl p-4 mb-6 text-sm text-emerald-800 space-y-1">
            <p>🐍 <strong>Ular</strong>: Turun ke bawah</p>
            <p>🪜 <strong>Tangga</strong>: Naik ke atas</p>
            <p>❓ <strong>Kotak Kuis</strong>: Jawab pertanyaan (+10 poin jika benar)</p>
            <p>⭐ <strong>Kotak Bonus</strong>: Maju ekstra</p>
            <p>💀 <strong>Kotak Hukuman</strong>: Mundur beberapa langkah</p>
          </div>

          <Button
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 text-lg font-bold rounded-xl"
            onClick={startGame}
          >
            Mulai Bermain!
          </Button>
        </div>
      </div>
    );
  }

  if (phase === 'won') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-900 via-amber-700 to-orange-800 flex items-center justify-center p-4">
        <StudentBackButton />
        <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-md text-center">
          <Trophy className="w-20 h-20 text-yellow-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-800 mb-2">🎉 Selamat!</h1>
          <p className="text-xl text-gray-600 mb-1">
            <span className={`font-bold ${PLAYER_COLORS[winner].text}`}>{playerNames[winner]}</span> MENANG!
          </p>
          <p className="text-gray-400 mb-6">Berhasil mencapai kotak 100!</p>
          
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <p className="font-semibold text-gray-700 mb-3 flex items-center justify-center gap-2"><Star className="w-4 h-4 text-yellow-500" /> Papan Skor</p>
            {scores.map((s, i) => (
              <div key={i} className={`flex justify-between items-center py-2 px-3 rounded-lg mb-1 ${i === winner ? 'bg-yellow-100' : ''}`}>
                <div className="flex items-center gap-2">
                  <PlayerShape playerIndex={i} size="sm" />
                  <span className="text-sm font-medium">{playerNames[i]}</span>
                  {i === winner && <Trophy className="w-4 h-4 text-yellow-500" />}
                </div>
                <span className="font-bold text-gray-700">{s} poin</span>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setPhase('setup')}>
              Pengaturan Baru
            </Button>
            <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700" onClick={startGame}>
              <RotateCcw className="w-4 h-4 mr-2" /> Main Lagi
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-emerald-800 to-teal-900 p-2 lg:p-4">
      <StudentBackButton />
      {/* Quiz Modal */}
      {phase === 'quiz' && quizState && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">❓</div>
              <h2 className="text-lg font-bold text-purple-700">Kotak Kuis!</h2>
              <p className="text-sm text-gray-500">Jawab dengan benar untuk mendapatkan +10 poin. Salah = mundur 5 kotak!</p>
            </div>
            <div className="bg-purple-50 rounded-xl p-4 mb-4">
              <p className="font-semibold text-gray-800 text-center">{quizState.question.q}</p>
            </div>
            <div className="space-y-2">
              {quizState.question.options.map((opt, idx) => {
                let btnClass = 'w-full text-left px-4 py-3 rounded-xl border-2 font-medium transition-all ';
                if (quizResult) {
                  if (idx === quizState.question.answer) btnClass += 'border-green-500 bg-green-100 text-green-800';
                  else if (idx === selectedAnswer && selectedAnswer !== quizState.question.answer) btnClass += 'border-red-400 bg-red-100 text-red-800';
                  else btnClass += 'border-gray-200 bg-gray-50 text-gray-400';
                } else {
                  btnClass += 'border-gray-200 hover:border-purple-400 hover:bg-purple-50 cursor-pointer';
                }
                return (
                  <button key={idx} className={btnClass} onClick={() => handleQuizAnswer(idx)} disabled={!!quizResult}>
                    <span className="font-bold mr-2">{String.fromCharCode(65 + idx)}.</span>{opt}
                  </button>
                );
              })}
            </div>
            {quizResult && (
              <div className={`mt-4 p-3 rounded-xl text-center font-bold ${quizResult === 'correct' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {quizResult === 'correct' ? '✅ Jawaban Benar! +10 Poin!' : '❌ Jawaban Salah! Mundur 5 kotak!'}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center text-white mb-4">
          <h1 className="text-2xl lg:text-3xl font-bold">🎲 Ular Tangga Edukatif</h1>
        </div>

        <div className="flex flex-col xl:flex-row gap-4">
          {/* Board */}
          <div className="flex-1">
            <div className="bg-white rounded-2xl shadow-xl p-2 lg:p-4">
              <div className="grid grid-cols-10 gap-0.5 lg:gap-1">
                {BOARD.map((row, rowIdx) =>
                  row.map((num) => {
                    const { playersHere, isSnakeHead, isLadderBottom, isSpecial } = getCellContent(num);
                    return (
                      <div
                        key={num}
                        className={`relative border rounded aspect-square flex flex-col items-center justify-center text-xs transition-all duration-150 ${getCellBg(num)} ${num === 100 ? 'ring-2 ring-yellow-400' : ''} ${highlightCell === num ? 'ring-2 ring-orange-400 scale-110 z-10 shadow-lg' : ''}`}
                      >
                        <span className={`font-bold leading-none ${num === 100 ? 'text-yellow-600 text-xs' : 'text-gray-500 text-[8px] lg:text-xs'}`}>
                          {num}
                        </span>
                        {isSnakeHead && <span className="text-[8px] lg:text-xs">🐍</span>}
                        {isLadderBottom && <span className="text-[8px] lg:text-xs">🪜</span>}
                        {isSpecial && !isSnakeHead && !isLadderBottom && (
                          <span className="text-[8px] lg:text-[10px]">
                            {isSpecial.type === 'quiz' ? '❓' : isSpecial.type === 'bonus' ? '⭐' : '💀'}
                          </span>
                        )}
                        {num === 100 && <span className="text-base lg:text-xl">🏆</span>}
                        {/* Pemain */}
                        {playersHere.length > 0 && (
                          <div className="flex flex-wrap gap-px justify-center mt-px">
                            {playersHere.map(pi => (
                              <div key={pi} title={playerNames[pi]}>
                                <PlayerShape playerIndex={pi} size="sm" />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-3 mt-3 text-xs text-gray-600 justify-center">
                <span className="flex items-center gap-1"><span className="w-3 h-3 bg-red-50 border border-red-200 rounded inline-block" />🐍 Ular</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 bg-green-50 border border-green-200 rounded inline-block" />🪜 Tangga</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 bg-purple-50 border border-purple-200 rounded inline-block" />❓ Kuis</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 bg-blue-50 border border-blue-200 rounded inline-block" />⭐ Bonus</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 bg-orange-50 border border-orange-200 rounded inline-block" />💀 Hukuman</span>
              </div>
            </div>
          </div>

          {/* Panel Kanan */}
          <div className="xl:w-80 space-y-4">
            {/* Info Giliran */}
            <div className={`rounded-2xl p-4 text-white shadow-lg ${PLAYER_COLORS[currentPlayer].bg}`}>
              <p className="text-sm font-medium opacity-80">Giliran Sekarang</p>
              <p className="text-2xl font-bold">{playerNames[currentPlayer]}</p>
              <p className="text-sm opacity-80">📍 Kotak {positions[currentPlayer]}</p>
            </div>

            {/* Dadu */}
            <div className="bg-white rounded-2xl p-4 shadow-lg text-center">
              <DiceDisplay value={diceValue} rolling={rolling} />
              <Button
                className="mt-3 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 text-base"
                onClick={rollDice}
                disabled={rolling || moving || phase !== 'playing'}
              >
                <Dices className="w-5 h-5 mr-2" />
                {rolling ? 'Melempar...' : moving ? 'Bergerak...' : 'Lempar Dadu!'}
              </Button>
            </div>

            {/* Status Pemain */}
            <div className="bg-white rounded-2xl p-4 shadow-lg">
              <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2"><Star className="w-4 h-4 text-yellow-500" /> Status Pemain</h3>
              <div className="space-y-2">
                {Array.from({ length: numPlayers }).map((_, i) => (
                  <div key={i} className={`flex items-center gap-3 p-2 rounded-lg ${i === currentPlayer ? PLAYER_COLORS[i].light : 'bg-gray-50'}`}>
                    <div className="flex-shrink-0">
                      <PlayerShape playerIndex={i} size="md" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <p className="text-sm font-semibold text-gray-800 truncate">{playerNames[i]}</p>
                        {i === currentPlayer && <Badge className="text-[10px] px-1 py-0 bg-emerald-500">Giliran</Badge>}
                      </div>
                      <p className="text-xs text-gray-500">Kotak {positions[i]} • {scores[i]} poin</p>
                    </div>
                    {positions[i] > 0 && (
                      positions[i] > (i > 0 ? positions[i - 1] : -1) ?
                        <ArrowUp className="w-4 h-4 text-green-500" /> :
                        <ArrowDown className="w-4 h-4 text-red-400" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Log */}
            <div className="bg-white rounded-2xl p-4 shadow-lg">
              <h3 className="font-bold text-gray-700 mb-2">📋 Log Permainan</h3>
              <div ref={logRef} className="h-40 overflow-y-auto space-y-1 text-xs text-gray-600">
                {log.map((entry, i) => (
                  <p key={i} className="py-0.5 border-b border-gray-50">{entry}</p>
                ))}
              </div>
            </div>

            {/* Tombol Reset */}
            <Button
              variant="outline"
              className="w-full"
              onClick={() => { setPhase('setup'); setLog([]); }}
            >
              <RotateCcw className="w-4 h-4 mr-2" /> Kembali ke Menu
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}