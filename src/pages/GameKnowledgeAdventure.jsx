import React, { useState, useEffect } from 'react';
import useSchoolJenjang from '@/hooks/useSchoolJenjang';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import PageHeader from '@/components/ui/PageHeader';
import { Map, Award, Star, ArrowRight, Trophy, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

const allQuestions = {
  matematika: [
    { q: 'Berapakah 15 × 12?', a: ['180', '160', '200', '150'], correct: 0 },
    { q: 'Hasil dari 144 ÷ 12 adalah?', a: ['11', '12', '13', '14'], correct: 1 },
    { q: 'Berapakah 25% dari 200?', a: ['25', '50', '75', '100'], correct: 1 },
    { q: 'Hasil dari 45 + 67 adalah?', a: ['112', '102', '122', '132'], correct: 0 },
    { q: 'Berapakah 8 × 9?', a: ['63', '72', '81', '54'], correct: 1 },
    { q: '100 - 37 = ?', a: ['63', '73', '53', '67'], correct: 0 },
    { q: 'Hasil dari 256 ÷ 8 adalah?', a: ['28', '32', '36', '30'], correct: 1 },
    { q: 'Berapakah 20% dari 150?', a: ['20', '30', '40', '50'], correct: 1 },
    { q: '7 × 13 = ?', a: ['81', '91', '101', '71'], correct: 1 },
    { q: 'Hasil dari 625 ÷ 25 adalah?', a: ['20', '25', '30', '35'], correct: 1 },
    { q: 'Berapakah 50% dari 480?', a: ['220', '240', '260', '280'], correct: 1 },
    { q: '15 × 15 = ?', a: ['225', '215', '235', '245'], correct: 0 },
    { q: 'Hasil dari 1000 - 763 adalah?', a: ['237', '247', '227', '257'], correct: 0 },
    { q: 'Berapakah 18 × 6?', a: ['96', '108', '118', '88'], correct: 1 },
    { q: '400 ÷ 16 = ?', a: ['20', '25', '30', '24'], correct: 1 },
    { q: 'Hasil dari 89 + 156 adalah?', a: ['235', '245', '255', '265'], correct: 1 },
    { q: 'Berapakah 75% dari 400?', a: ['250', '300', '350', '400'], correct: 1 },
    { q: '11 × 12 = ?', a: ['122', '132', '142', '112'], correct: 1 },
    { q: 'Hasil dari 500 - 238 adalah?', a: ['262', '272', '252', '242'], correct: 0 },
    { q: 'Berapakah 30% dari 500?', a: ['100', '150', '200', '250'], correct: 1 },
    { q: '14 × 8 = ?', a: ['102', '112', '122', '92'], correct: 1 },
    { q: 'Hasil dari 729 ÷ 9 adalah?', a: ['71', '81', '91', '101'], correct: 1 },
    { q: 'Berapakah 40% dari 250?', a: ['90', '100', '110', '120'], correct: 1 },
    { q: '13 × 7 = ?', a: ['81', '91', '101', '71'], correct: 1 },
    { q: 'Hasil dari 333 + 444 adalah?', a: ['777', '767', '787', '757'], correct: 0 },
    // Tambahan matematika
    { q: '5 + 5 = ?', a: ['8', '9', '10', '11'], correct: 2 },
    { q: '3 × 3 = ?', a: ['6', '8', '9', '12'], correct: 2 },
    { q: '20 ÷ 4 = ?', a: ['3', '4', '5', '6'], correct: 2 },
    { q: '15 - 8 = ?', a: ['5', '6', '7', '8'], correct: 2 },
    { q: '4 × 7 = ?', a: ['24', '26', '28', '30'], correct: 2 },
    { q: '36 ÷ 6 = ?', a: ['5', '6', '7', '8'], correct: 1 },
    { q: '17 + 23 = ?', a: ['38', '39', '40', '41'], correct: 2 },
    { q: '8 × 6 = ?', a: ['42', '44', '46', '48'], correct: 3 },
    { q: '100 - 45 = ?', a: ['53', '54', '55', '56'], correct: 2 },
    { q: 'Berapakah 10% dari 300?', a: ['20', '25', '30', '35'], correct: 2 },
    { q: '11 × 9 = ?', a: ['97', '98', '99', '100'], correct: 2 },
    { q: 'Hasil dari 49 + 51 adalah?', a: ['98', '99', '100', '101'], correct: 2 },
    { q: 'Berapakah akar dari 64?', a: ['6', '7', '8', '9'], correct: 2 },
    { q: '9 × 11 = ?', a: ['97', '98', '99', '100'], correct: 2 },
    { q: 'Luas segitiga dengan alas 10 dan tinggi 4?', a: ['14', '20', '24', '40'], correct: 1 },
    { q: 'Keliling persegi dengan sisi 7?', a: ['21', '28', '35', '49'], correct: 1 },
    { q: '2³ = ?', a: ['6', '8', '10', '12'], correct: 1 },
    { q: '3² = ?', a: ['6', '9', '12', '15'], correct: 1 },
    { q: '4² = ?', a: ['8', '12', '16', '20'], correct: 2 },
    { q: 'FPB dari 12 dan 18 adalah?', a: ['3', '4', '6', '9'], correct: 2 },
    { q: 'KPK dari 4 dan 6 adalah?', a: ['8', '10', '12', '14'], correct: 2 },
    { q: 'Berapakah 5! (faktorial 5)?', a: ['60', '100', '120', '150'], correct: 2 },
    { q: 'Jika x + 3 = 10, maka x = ?', a: ['5', '6', '7', '8'], correct: 2 },
    { q: 'Jika 2x = 14, maka x = ?', a: ['5', '6', '7', '8'], correct: 2 },
    { q: 'Volume kubus dengan sisi 3 adalah?', a: ['9', '18', '27', '36'], correct: 2 },
    { q: 'Luas persegi panjang 8 × 5 adalah?', a: ['30', '35', '40', '45'], correct: 2 },
    { q: 'Diagonal persegi dengan sisi 5 kira-kira?', a: ['5', '7', '10', '25'], correct: 1 },
    { q: 'Rata-rata dari 10, 20, 30 adalah?', a: ['15', '20', '25', '30'], correct: 1 },
    { q: 'Median dari 3, 5, 7, 9, 11 adalah?', a: ['5', '6', '7', '8'], correct: 2 },
    { q: 'Modus dari 2, 3, 3, 4, 5 adalah?', a: ['2', '3', '4', '5'], correct: 1 },
    { q: 'Berapakah 60% dari 300?', a: ['160', '170', '180', '190'], correct: 2 },

    { q: '16 × 5 = ?', a: ['70', '75', '80', '85'], correct: 2 },
    { q: 'Hasil dari 1200 ÷ 40 adalah?', a: ['20', '25', '30', '35'], correct: 2 },
    { q: 'Berapakah 35% dari 200?', a: ['60', '65', '70', '75'], correct: 2 },
    { q: '19 × 4 = ?', a: ['66', '72', '76', '80'], correct: 2 },
    { q: 'Hasil dari 555 - 288 adalah?', a: ['257', '267', '277', '247'], correct: 1 },
    { q: 'Berapakah 15% dari 600?', a: ['80', '85', '90', '95'], correct: 2 },
    { q: '22 × 3 = ?', a: ['56', '62', '66', '72'], correct: 2 },
    { q: 'Hasil dari 841 ÷ 29 adalah?', a: ['27', '28', '29', '30'], correct: 2 },
    { q: 'Berapakah 45% dari 400?', a: ['160', '170', '180', '190'], correct: 2 },
    { q: '17 × 6 = ?', a: ['92', '102', '112', '122'], correct: 1 },
    { q: 'Hasil dari 2000 - 1456 adalah?', a: ['524', '534', '544', '554'], correct: 2 },
    { q: 'Berapakah 80% dari 350?', a: ['260', '270', '280', '290'], correct: 2 },
    { q: '21 × 5 = ?', a: ['95', '100', '105', '110'], correct: 2 },
    { q: 'Hasil dari 961 ÷ 31 adalah?', a: ['29', '30', '31', '32'], correct: 2 },
    // Tambahan lanjutan
    { q: 'Nilai dari 0! (nol faktorial) adalah?', a: ['0', '1', '2', 'tidak terdefinisi'], correct: 1 },
    { q: 'Sudut siku-siku besarnya?', a: ['45°', '60°', '90°', '180°'], correct: 2 },
    { q: 'Bilangan prima antara 20 dan 30 adalah?', a: ['21', '23', '25', '27'], correct: 1 },
    { q: 'Berapa banyak sisi pada segi enam?', a: ['4', '5', '6', '7'], correct: 2 },
    { q: '7² - 3² = ?', a: ['38', '40', '42', '44'], correct: 1 },
    { q: 'Berapakah 125% dari 80?', a: ['90', '95', '100', '105'], correct: 2 },
    { q: 'Jika a:b = 2:3 dan a = 10, maka b = ?', a: ['12', '13', '14', '15'], correct: 3 },
    { q: 'Persamaan garis y = 2x + 1, jika x=3 maka y=?', a: ['5', '6', '7', '8'], correct: 2 },
    { q: 'Sudut dalam segitiga sama sisi masing-masing?', a: ['45°', '60°', '75°', '90°'], correct: 1 },
    { q: 'Berapa digit angka pada bilangan 1.000.000?', a: ['5', '6', '7', '8'], correct: 2 },
  ],
  sains: [
    { q: 'Proses tumbuhan membuat makanan disebut?', a: ['Respirasi', 'Fotosintesis', 'Evaporasi', 'Transpirasi'], correct: 1 },

    { q: 'Planet terbesar di tata surya adalah?', a: ['Mars', 'Venus', 'Jupiter', 'Saturnus'], correct: 2 },
    { q: 'Air membeku pada suhu?', a: ['0°C', '10°C', '100°C', '-10°C'], correct: 0 },
    { q: 'Gas yang diperlukan tumbuhan untuk fotosintesis?', a: ['Oksigen', 'Karbon Dioksida', 'Nitrogen', 'Hidrogen'], correct: 1 },
    { q: 'Organ pernapasan utama manusia adalah?', a: ['Jantung', 'Paru-paru', 'Lambung', 'Ginjal'], correct: 1 },
    { q: 'Satuan gaya dalam fisika adalah?', a: ['Joule', 'Watt', 'Newton', 'Pascal'], correct: 2 },
    { q: 'Air mendidih pada suhu?', a: ['50°C', '75°C', '100°C', '125°C'], correct: 2 },
    { q: 'Planet terdekat dengan matahari adalah?', a: ['Venus', 'Merkurius', 'Bumi', 'Mars'], correct: 1 },
    { q: 'Bagian sel yang mengontrol aktivitas sel?', a: ['Sitoplasma', 'Nukleus', 'Membran', 'Ribosom'], correct: 1 },
    { q: 'Proses perubahan air menjadi uap disebut?', a: ['Kondensasi', 'Evaporasi', 'Sublimasi', 'Presipitasi'], correct: 1 },
    { q: 'Hewan yang berkembang biak dengan bertelur disebut?', a: ['Mamalia', 'Ovipar', 'Vivipar', 'Amfibi'], correct: 1 },
    { q: 'Klorofil pada tumbuhan berfungsi untuk?', a: ['Bernafas', 'Fotosintesis', 'Reproduksi', 'Transpirasi'], correct: 1 },
    { q: 'Energi yang tersimpan dalam makanan adalah energi?', a: ['Kinetik', 'Potensial', 'Kimia', 'Listrik'], correct: 2 },
    { q: 'Lapisan atmosfer terdekat dengan bumi adalah?', a: ['Stratosfer', 'Troposfer', 'Mesosfer', 'Termosfer'], correct: 1 },
    { q: 'Satuan kuat arus listrik adalah?', a: ['Volt', 'Ampere', 'Ohm', 'Watt'], correct: 1 },
    { q: 'Tulang terpanjang dalam tubuh manusia adalah?', a: ['Tulang Lengan', 'Tulang Paha', 'Tulang Rusuk', 'Tulang Betis'], correct: 1 },
    { q: 'Hewan yang dapat hidup di air dan darat disebut?', a: ['Reptil', 'Mamalia', 'Amfibi', 'Aves'], correct: 2 },
    { q: 'Proses pembuatan sel darah merah terjadi di?', a: ['Hati', 'Limpa', 'Sumsum Tulang', 'Jantung'], correct: 2 },
    { q: 'Cahaya merambat dengan kecepatan?', a: ['300.000 km/s', '150.000 km/s', '500.000 km/s', '200.000 km/s'], correct: 0 },
    { q: 'Organ yang menyaring racun dalam tubuh adalah?', a: ['Jantung', 'Paru-paru', 'Hati', 'Ginjal'], correct: 2 },
    { q: 'Sumber energi terbesar di bumi adalah?', a: ['Angin', 'Air', 'Matahari', 'Minyak'], correct: 2 },
    { q: 'Bagian tumbuhan yang menyerap air adalah?', a: ['Batang', 'Daun', 'Akar', 'Bunga'], correct: 2 },
    { q: 'Alat peredaran darah yang memompa darah adalah?', a: ['Vena', 'Arteri', 'Jantung', 'Kapiler'], correct: 2 },
    { q: 'Metamorfosis sempurna terjadi pada?', a: ['Belalang', 'Kupu-kupu', 'Jangkrik', 'Kecoa'], correct: 1 },
    { q: 'Zat hijau daun yang berperan dalam fotosintesis adalah?', a: ['Klorofil', 'Xantofil', 'Karoten', 'Antosianin'], correct: 0 },
    { q: 'Planet yang dijuluki planet merah adalah?', a: ['Venus', 'Mars', 'Jupiter', 'Merkurius'], correct: 1 },
    { q: 'Proses pernapasan menghasilkan gas?', a: ['Oksigen', 'Nitrogen', 'Karbon Dioksida', 'Hidrogen'], correct: 2 },
    { q: 'Alat ekskresi yang mengeluarkan keringat adalah?', a: ['Ginjal', 'Paru-paru', 'Kulit', 'Hati'], correct: 2 },
    { q: 'Bunyi merambat paling cepat melalui?', a: ['Udara', 'Air', 'Besi', 'Vakum'], correct: 2 },
    { q: 'Bagian bunga yang menjadi buah adalah?', a: ['Mahkota', 'Benang Sari', 'Putik', 'Kelopak'], correct: 2 },
    { q: 'Hewan yang tidak memiliki tulang belakang disebut?', a: ['Vertebrata', 'Invertebrata', 'Mamalia', 'Reptil'], correct: 1 },
    { q: 'Proses pencernaan dimulai di?', a: ['Lambung', 'Mulut', 'Usus', 'Kerongkongan'], correct: 1 },
    { q: 'Satelit alami bumi adalah?', a: ['Mars', 'Bulan', 'Matahari', 'Venus'], correct: 1 },
    { q: 'Perubahan wujud dari padat ke gas disebut?', a: ['Menyublim', 'Mencair', 'Menguap', 'Membeku'], correct: 0 },
    { q: 'Rantai makanan dimulai dari?', a: ['Konsumen', 'Produsen', 'Pengurai', 'Karnivora'], correct: 1 },
    { q: 'Bagian mata yang berfungsi mengatur cahaya adalah?', a: ['Kornea', 'Iris', 'Retina', 'Lensa'], correct: 1 },
    { q: 'Gaya yang menarik benda ke pusat bumi disebut?', a: ['Gravitasi', 'Magnet', 'Gesek', 'Pegas'], correct: 0 },
    { q: 'Pencernaan kimiawi dimulai di?', a: ['Mulut', 'Lambung', 'Usus', 'Kerongkongan'], correct: 0 },
    { q: 'Hewan pemakan segala disebut?', a: ['Herbivora', 'Karnivora', 'Omnivora', 'Insektivora'], correct: 2 },
    { q: 'Tempat terjadinya pertukaran oksigen dan CO2 adalah?', a: ['Bronkus', 'Trakea', 'Alveolus', 'Laring'], correct: 2 },
    // Tambahan sains
    { q: 'Manakah yang merupakan zat tunggal?', a: ['Udara', 'Air laut', 'Emas murni', 'Tanah'], correct: 2 },
    { q: 'Proses apa yang terjadi saat lilin mencair?', a: ['Membeku', 'Menguap', 'Mencair', 'Menyublim'], correct: 2 },
    { q: 'Magnet paling kuat di bagian?', a: ['Tengah', 'Ujung/kutub', 'Semua sama', 'Permukaan'], correct: 1 },
    { q: 'Bintang paling dekat dengan bumi setelah matahari?', a: ['Sirius', 'Alpha Centauri', 'Vega', 'Canopus'], correct: 1 },
    { q: 'Organ yang memproduksi empedu?', a: ['Pankreas', 'Ginjal', 'Hati', 'Lambung'], correct: 2 },
    { q: 'Gelombang elektromagnetik yang panjangnya terpendek?', a: ['Radio', 'Inframerah', 'Cahaya tampak', 'Sinar gamma'], correct: 3 },
    { q: 'Arus listrik mengalir dari?', a: ['Kutub negatif ke positif', 'Kutub positif ke negatif', 'Keduanya benar', 'Tidak ada arus'], correct: 1 },
    { q: 'Lapisan ozon melindungi bumi dari?', a: ['Hujan', 'Gravitasi', 'Sinar UV', 'Angin'], correct: 2 },
    { q: 'Jenis batuan yang terbentuk dari endapan?', a: ['Beku', 'Metamorf', 'Sedimen', 'Magmatik'], correct: 2 },
    { q: 'Satuan energi dalam sistem SI?', a: ['Watt', 'Newton', 'Joule', 'Pascal'], correct: 2 },
    { q: 'Apa yang menyebabkan pasang surut air laut?', a: ['Matahari', 'Bulan', 'Keduanya', 'Rotasi bumi'], correct: 2 },
    { q: 'Simbol kimia besi adalah?', a: ['Be', 'Fe', 'Br', 'Bi'], correct: 1 },
    { q: 'Proses pembentukan batu bara membutuhkan berapa lama?', a: ['Ratusan tahun', 'Ribuan tahun', 'Jutaan tahun', 'Satu abad'], correct: 2 },
    { q: 'Berapa banyak kromosom manusia normal?', a: ['23', '44', '46', '48'], correct: 2 },
    { q: 'Tumbuhan berbiji tertutup disebut?', a: ['Gymnospermae', 'Angiospermae', 'Pteridophyta', 'Bryophyta'], correct: 1 },
    { q: 'Getah bening dialirkan oleh sistem?', a: ['Kardiovaskuler', 'Limfatik', 'Saraf', 'Endokrin'], correct: 1 },
    { q: 'Mineral terkeras di bumi adalah?', a: ['Batu rubi', 'Safir', 'Berlian', 'Kwarsa'], correct: 2 },
    { q: 'Proses pembuatan gula dari fotosintesis menghasilkan?', a: ['Protein', 'Lemak', 'Karbohidrat', 'Vitamin'], correct: 2 },
    { q: 'Hewan tanpa tulang belakang disebut?', a: ['Vertebrata', 'Avertebrata', 'Mamalia', 'Reptil'], correct: 1 },
    { q: 'Berapa jarak bumi ke matahari kira-kira?', a: ['50 juta km', '100 juta km', '150 juta km', '200 juta km'], correct: 2 },
    { q: 'Apa fungsi utama sel darah merah?', a: ['Membawa oksigen', 'Melawan infeksi', 'Membekukan darah', 'Mengangkut lemak'], correct: 0 },
    { q: 'Reaksi asam basa menghasilkan?', a: ['Alkohol', 'Garam dan air', 'Karbon dioksida', 'Hidrogen'], correct: 1 },
    { q: 'pH larutan netral adalah?', a: ['0', '7', '10', '14'], correct: 1 },
    { q: 'Indikator alami untuk asam basa adalah?', a: ['Kertas lakmus', 'Kunyit', 'Keduanya', 'Termometer'], correct: 2 },
    { q: 'Matahari memancarkan energi melalui proses?', a: ['Fisi nuklir', 'Fusi nuklir', 'Pembakaran', 'Kimia'], correct: 1 },
    { q: 'Golongan darah universal donor adalah?', a: ['A', 'B', 'AB', 'O'], correct: 3 },
    { q: 'Apa yang membuat tulang keras?', a: ['Protein', 'Kalsium fosfat', 'Zat besi', 'Vitamin A'], correct: 1 },
    { q: 'Berapa lapisan kulit manusia?', a: ['1', '2', '3', '4'], correct: 1 },
    { q: 'Proses pembekuan darah melibatkan?', a: ['Eritrosit', 'Leukosit', 'Trombosit', 'Plasma'], correct: 2 },
    { q: 'Sel yang tidak memiliki nukleus adalah?', a: ['Sel hati', 'Sel otak', 'Sel darah merah', 'Sel otot'], correct: 2 },
  ],
  sejarah: [
    { q: 'Siapa proklamator kemerdekaan Indonesia?', a: ['Soekarno-Hatta', 'Diponegoro', 'Sudirman', 'Kartini'], correct: 0 },

    { q: 'Indonesia merdeka pada tahun?', a: ['1944', '1945', '1946', '1947'], correct: 1 },
    { q: 'Candi Borobudur dibangun pada masa kerajaan?', a: ['Majapahit', 'Sriwijaya', 'Sailendra', 'Mataram'], correct: 2 },
    { q: 'Sumpah Pemuda dikumandangkan pada tahun?', a: ['1926', '1928', '1930', '1932'], correct: 1 },
    { q: 'Perang Diponegoro terjadi pada tahun?', a: ['1825-1830', '1835-1840', '1815-1820', '1845-1850'], correct: 0 },
    { q: 'Organisasi pemuda pertama di Indonesia adalah?', a: ['Jong Java', 'Budi Utomo', 'Sarekat Islam', 'PNI'], correct: 1 },
    { q: 'Pahlawan yang dikenal sebagai Panglima Besar adalah?', a: ['Ahmad Yani', 'Sudirman', 'AH Nasution', 'Soeharto'], correct: 1 },
    { q: 'Peristiwa Rengasdengklok terjadi pada tanggal?', a: ['15 Agustus 1945', '16 Agustus 1945', '17 Agustus 1945', '18 Agustus 1945'], correct: 1 },
    { q: 'Kerajaan maritim terbesar di Nusantara adalah?', a: ['Majapahit', 'Sriwijaya', 'Mataram', 'Demak'], correct: 1 },
    { q: 'Presiden pertama Indonesia adalah?', a: ['Soeharto', 'Soekarno', 'Habibie', 'Megawati'], correct: 1 },
    { q: 'Konferensi Meja Bundar diadakan di?', a: ['Jakarta', 'Den Haag', 'Amsterdam', 'Brussels'], correct: 1 },
    { q: 'Pahlawan wanita dari Aceh adalah?', a: ['Kartini', 'Dewi Sartika', 'Cut Nyak Dien', 'Martha Tiahahu'], correct: 2 },
    { q: 'Agresi Militer Belanda I terjadi pada tahun?', a: ['1945', '1946', '1947', '1948'], correct: 2 },
    { q: 'Kerajaan Islam pertama di Jawa adalah?', a: ['Mataram', 'Demak', 'Banten', 'Cirebon'], correct: 1 },
    { q: 'Pertempuran 10 November terjadi di kota?', a: ['Jakarta', 'Bandung', 'Surabaya', 'Semarang'], correct: 2 },
    { q: 'VOC didirikan pada tahun?', a: ['1600', '1602', '1605', '1610'], correct: 1 },
    { q: 'Siapa yang merancang teks proklamasi?', a: ['Soekarno', 'Hatta', 'Ahmad Soebardjo', 'Fatmawati'], correct: 0 },
    { q: 'Pemberontakan PKI Madiun terjadi pada tahun?', a: ['1946', '1947', '1948', '1949'], correct: 2 },
    { q: 'Gubernur Jenderal VOC pertama adalah?', a: ['Jan Pieterszoon Coen', 'Pieter Both', 'Daendels', 'Raffles'], correct: 1 },
    { q: 'Peristiwa G30S/PKI terjadi pada tahun?', a: ['1963', '1964', '1965', '1966'], correct: 2 },
    { q: 'Pemimpin Kerajaan Majapahit yang terkenal adalah?', a: ['Gajah Mada', 'Hayam Wuruk', 'Ken Arok', 'Brawijaya'], correct: 1 },
    { q: 'Penjajahan Belanda di Indonesia berlangsung selama?', a: ['300 tahun', '350 tahun', '400 tahun', '250 tahun'], correct: 1 },
    { q: 'Pahlawan yang dikenal dengan sebutan Bapak Koperasi Indonesia?', a: ['Ki Hajar Dewantara', 'Mohammad Hatta', 'Soekarno', 'Sudirman'], correct: 1 },
    { q: 'Konferensi Asia-Afrika diadakan di kota?', a: ['Jakarta', 'Bandung', 'Yogyakarta', 'Surabaya'], correct: 1 },
    { q: 'Candi Hindu terbesar di Indonesia adalah?', a: ['Borobudur', 'Prambanan', 'Mendut', 'Pawon'], correct: 1 },
    { q: 'Peristiwa Bandung Lautan Api terjadi pada tahun?', a: ['1945', '1946', '1947', '1948'], correct: 1 },
    { q: 'Pencipta lagu Indonesia Raya adalah?', a: ['WR Supratman', 'Ismail Marzuki', 'C Simanjuntak', 'Ibu Sud'], correct: 0 },
    { q: 'Kerajaan Sriwijaya berpusat di?', a: ['Jawa', 'Sumatera', 'Kalimantan', 'Sulawesi'], correct: 1 },
    { q: 'Peristiwa Supersemar terjadi pada tanggal?', a: ['10 Maret 1966', '11 Maret 1966', '12 Maret 1966', '13 Maret 1966'], correct: 1 },
    { q: 'Pahlawan yang dijuluki Singa Podium adalah?', a: ['Soekarno', 'Hatta', 'Tan Malaka', 'Syahrir'], correct: 0 },
    { q: 'Tanam Paksa dilaksanakan oleh Gubernur Jenderal?', a: ['Daendels', 'Van den Bosch', 'Raffles', 'Pieter Both'], correct: 1 },
    { q: 'Perang Padri terjadi di?', a: ['Jawa', 'Sumatera Barat', 'Sulawesi', 'Kalimantan'], correct: 1 },
    { q: 'Organisasi Budi Utomo didirikan pada tahun?', a: ['1905', '1908', '1910', '1912'], correct: 1 },
    { q: 'Pahlawan yang memimpin perlawanan terhadap Portugis di Maluku?', a: ['Pattimura', 'Imam Bonjol', 'Teuku Umar', 'Diponegoro'], correct: 0 },
    { q: 'Orde Baru dimulai pada tahun?', a: ['1965', '1966', '1967', '1968'], correct: 2 },
    { q: 'Pahlawan yang dikenal sebagai Pangeran Sambernyawa?', a: ['Diponegoro', 'Antasari', 'Pattimura', 'Hasanuddin'], correct: 0 },
    { q: 'Perjanjian Linggarjati ditandatangani pada tahun?', a: ['1945', '1946', '1947', '1948'], correct: 1 },
    { q: 'Kerajaan Kutai adalah kerajaan tertua di?', a: ['Jawa', 'Sumatera', 'Kalimantan', 'Sulawesi'], correct: 2 },
    { q: 'Pahlawan dari Bali yang melawan Belanda adalah?', a: ['I Gusti Ngurah Rai', 'Imam Bonjol', 'Teuku Umar', 'Hasanuddin'], correct: 0 },
    { q: 'Dekrit Presiden 5 Juli 1959 dikeluarkan oleh?', a: ['Soeharto', 'Soekarno', 'Habibie', 'Megawati'], correct: 1 },
    // Tambahan sejarah
    { q: 'Kerajaan Islam pertama di Indonesia adalah?', a: ['Demak', 'Mataram', 'Samudera Pasai', 'Banten'], correct: 2 },
    { q: 'Fatmawati menjahit bendera merah putih pertama?', a: ['Benar', 'Salah, itu Kartini', 'Salah, itu Dewi Sartika', 'Tidak diketahui'], correct: 0 },
    { q: 'Semboyan Bhinneka Tunggal Ika berasal dari?', a: ['Al Quran', 'Kakawin Sutasoma', 'Negarakertagama', 'Pararaton'], correct: 1 },
    { q: 'Hari Pendidikan Nasional diperingati tanggal?', a: ['20 Mei', '2 Mei', '21 April', '28 Oktober'], correct: 1 },
    { q: 'Siapakah Bapak Pendidikan Nasional Indonesia?', a: ['Soekarno', 'Ki Hajar Dewantara', 'Hatta', 'Sudirman'], correct: 1 },
    { q: 'Peristiwa Tritura terjadi pada tahun?', a: ['1964', '1965', '1966', '1967'], correct: 2 },
    { q: 'Perjanjian KMB ditandatangani di?', a: ['Jakarta', 'Den Haag', 'Yogyakarta', 'Amsterdam'], correct: 1 },
    { q: 'Kabinet pertama RI dipimpin oleh?', a: ['Sjahrir', 'Hatta', 'Soekiman', 'Natsir'], correct: 0 },
    { q: 'Peristiwa PRRI terjadi di?', a: ['Jawa', 'Kalimantan', 'Sumatera', 'Sulawesi'], correct: 2 },
    { q: 'Operasi Trikora berkaitan dengan wilayah?', a: ['Aceh', 'Papua', 'Timor Timur', 'Kalimantan'], correct: 1 },
    { q: 'Siapa yang mengeluarkan Supersemar?', a: ['Soekarno', 'Soeharto', 'Keduanya', 'MPR'], correct: 0 },
    { q: 'Deklarasi Djuanda berkaitan dengan?', a: ['Batas darat', 'Batas laut', 'Hak udara', 'Batas udara'], correct: 1 },
    { q: 'Kongres Bahasa Indonesia pertama diadakan di?', a: ['Jakarta', 'Yogyakarta', 'Solo', 'Bandung'], correct: 2 },
    { q: 'Cut Nyak Dien berasal dari?', a: ['Medan', 'Aceh', 'Padang', 'Palembang'], correct: 1 },
    { q: 'Kapan Hari Kartini diperingati?', a: ['8 Maret', '21 April', '22 April', '24 April'], correct: 1 },
    { q: 'VOC dibubarkan pada tahun?', a: ['1799', '1800', '1801', '1802'], correct: 0 },
    { q: 'Sultan Agung dari kerajaan?', a: ['Demak', 'Cirebon', 'Mataram', 'Banten'], correct: 2 },
    { q: 'Perang Salib terjadi di abad?', a: ['10-11', '11-13', '13-15', '15-17'], correct: 1 },
    { q: 'Renaisans dimulai dari negara?', a: ['Prancis', 'Inggris', 'Spanyol', 'Italia'], correct: 3 },
    { q: 'Columbus tiba di Amerika tahun?', a: ['1490', '1491', '1492', '1493'], correct: 2 },
    { q: 'Revolusi Amerika terjadi tahun?', a: ['1765', '1776', '1785', '1793'], correct: 1 },
    { q: 'Revolusi Perancis dimulai tahun?', a: ['1775', '1783', '1789', '1793'], correct: 2 },
    { q: 'Napoleon kalah di pertempuran?', a: ['Trafalgar', 'Waterloo', 'Austerlitz', 'Leipzig'], correct: 1 },
    { q: 'Perang Dunia I dimulai karena?', a: ['Invasi Polandia', 'Pembunuhan Archduke Franz Ferdinand', 'Serangan Pearl Harbor', 'Invasi Ethiopia'], correct: 1 },
    { q: 'Liga Bangsa-Bangsa dibentuk setelah?', a: ['Perang Dunia I', 'Perang Dunia II', 'Perang Dingin', 'Krisis Kuba'], correct: 0 },
    { q: 'Perang Dingin berlangsung antara?', a: ['AS dan Inggris', 'AS dan China', 'AS dan USSR', 'NATO dan Warsaw Pact'], correct: 2 },
    { q: 'Israel berdiri tahun?', a: ['1946', '1947', '1948', '1949'], correct: 2 },
    { q: 'China menjadi negara komunis tahun?', a: ['1947', '1948', '1949', '1950'], correct: 2 },
    { q: 'Konfrontasi Indonesia-Malaysia terjadi era presiden?', a: ['Soeharto', 'Soekarno', 'Habibie', 'Megawati'], correct: 1 },
  ],
  bahasa: [
    { q: 'Kata baku dari "kwalitas" adalah?', a: ['Kualitas', 'Kwalitet', 'Quality', 'Kuwalitas'], correct: 0 },

    { q: 'Sinonim dari kata "rajin" adalah?', a: ['Malas', 'Tekun', 'Bodoh', 'Lelah'], correct: 1 },
    { q: 'Antonim dari kata "gelap" adalah?', a: ['Hitam', 'Terang', 'Suram', 'Malam'], correct: 1 },
    { q: 'Kata baku dari "atlit" adalah?', a: ['Atlet', 'Atlit', 'Athlet', 'Athlete'], correct: 0 },
    { q: 'Sinonim dari kata "cerdas" adalah?', a: ['Bodoh', 'Pandai', 'Malas', 'Lambat'], correct: 1 },
    { q: 'Antonim dari kata "tinggi" adalah?', a: ['Pendek', 'Besar', 'Kecil', 'Lebar'], correct: 0 },
    { q: 'Kata baku dari "apotek" adalah?', a: ['Apotik', 'Apotek', 'Apothek', 'Apotex'], correct: 1 },
    { q: 'Sinonim dari kata "indah" adalah?', a: ['Jelek', 'Cantik', 'Buruk', 'Kotor'], correct: 1 },
    { q: 'Antonim dari kata "cepat" adalah?', a: ['Lambat', 'Tinggi', 'Besar', 'Kuat'], correct: 0 },
    { q: 'Kata baku dari "praktek" adalah?', a: ['Praktek', 'Praktik', 'Practice', 'Praktex'], correct: 1 },
    { q: 'Sinonim dari kata "senang" adalah?', a: ['Sedih', 'Gembira', 'Marah', 'Takut'], correct: 1 },
    { q: 'Antonim dari kata "panas" adalah?', a: ['Dingin', 'Hangat', 'Lembab', 'Kering'], correct: 0 },
    { q: 'Kata baku dari "nasehat" adalah?', a: ['Nasehat', 'Nasihat', 'Nasehad', 'Nasihad'], correct: 1 },
    { q: 'Sinonim dari kata "berani" adalah?', a: ['Takut', 'Gagah', 'Lemah', 'Pengecut'], correct: 1 },
    { q: 'Antonim dari kata "dekat" adalah?', a: ['Jauh', 'Tinggi', 'Rendah', 'Lebar'], correct: 0 },
    { q: 'Kata baku dari "system" adalah?', a: ['Sistem', 'Sisdem', 'Systhm', 'Sytem'], correct: 0 },
    { q: 'Sinonim dari kata "kaya" adalah?', a: ['Miskin', 'Berada', 'Papa', 'Melarat'], correct: 1 },
    { q: 'Antonim dari kata "besar" adalah?', a: ['Kecil', 'Tinggi', 'Lebar', 'Panjang'], correct: 0 },
    { q: 'Kata baku dari "ijazah" adalah?', a: ['Ijazah', 'Ijasah', 'Ijazad', 'Izajah'], correct: 0 },
    { q: 'Sinonim dari kata "pintar" adalah?', a: ['Bodoh', 'Cerdik', 'Malas', 'Lambat'], correct: 1 },
    { q: 'Antonim dari kata "keras" adalah?', a: ['Lunak', 'Kasar', 'Kuat', 'Padat'], correct: 0 },
    { q: 'Kata baku dari "analisa" adalah?', a: ['Analisa', 'Analisis', 'Analisys', 'Analize'], correct: 1 },
    { q: 'Sinonim dari kata "gembira" adalah?', a: ['Sedih', 'Riang', 'Murung', 'Galau'], correct: 1 },
    { q: 'Antonim dari kata "tebal" adalah?', a: ['Tipis', 'Besar', 'Lebar', 'Panjang'], correct: 0 },
    { q: 'Kata baku dari "survai" adalah?', a: ['Survai', 'Survei', 'Survey', 'Survay'], correct: 1 },
    { q: 'Sinonim dari kata "mahal" adalah?', a: ['Murah', 'Tinggi', 'Rendah', 'Kecil'], correct: 1 },
    { q: 'Antonim dari kata "ramai" adalah?', a: ['Sepi', 'Gaduh', 'Bising', 'Ribut'], correct: 0 },
    { q: 'Kata baku dari "tehnik" adalah?', a: ['Tehnik', 'Teknik', 'Techniq', 'Technic'], correct: 1 },
    { q: 'Sinonim dari kata "cantik" adalah?', a: ['Jelek', 'Molek', 'Buruk', 'Kotor'], correct: 1 },
    { q: 'Antonim dari kata "maju" adalah?', a: ['Mundur', 'Tinggi', 'Naik', 'Besar'], correct: 0 },
    { q: 'Kata baku dari "pasien" adalah?', a: ['Pasien', 'Pasyen', 'Patient', 'Passien'], correct: 0 },
    { q: 'Sinonim dari kata "gagah" adalah?', a: ['Lemah', 'Perkasa', 'Kecil', 'Pendek'], correct: 1 },
    { q: 'Antonim dari kata "suka" adalah?', a: ['Benci', 'Cinta', 'Sayang', 'Senang'], correct: 0 },
    { q: 'Kata baku dari "resiko" adalah?', a: ['Resiko', 'Risiko', 'Resko', 'Risko'], correct: 1 },
    { q: 'Sinonim dari kata "bersih" adalah?', a: ['Kotor', 'Suci', 'Jorok', 'Kumuh'], correct: 1 },
    { q: 'Antonim dari kata "luas" adalah?', a: ['Sempit', 'Besar', 'Tinggi', 'Panjang'], correct: 0 },
    { q: 'Kata baku dari "standart" adalah?', a: ['Standart', 'Standar', 'Standard', 'Standrd'], correct: 1 },
    { q: 'Sinonim dari kata "halus" adalah?', a: ['Kasar', 'Lembut', 'Keras', 'Kaku'], correct: 1 },
    { q: 'Antonim dari kata "kuat" adalah?', a: ['Lemah', 'Besar', 'Tinggi', 'Tebal'], correct: 0 },
    { q: 'Kata baku dari "metode" adalah?', a: ['Metoda', 'Metode', 'Method', 'Metod'], correct: 1 },
    // Tambahan bahasa
    { q: 'Kata baku dari "foto kopi" adalah?', a: ['Fotokopi', 'Foto Kopi', 'Photo Copy', 'Foto copy'], correct: 0 },
    { q: 'Sinonim dari "gemilang" adalah?', a: ['Redup', 'Cemerlang', 'Suram', 'Biasa'], correct: 1 },
    { q: 'Antonim dari "cermat" adalah?', a: ['Teliti', 'Hati-hati', 'Sembrono', 'Akurat'], correct: 2 },
    { q: 'Kata "berdiri" menggunakan imbuhan?', a: ['me-', 'ber-', 'pe-', 'ter-'], correct: 1 },
    { q: 'Kalimat aktif adalah kalimat dengan subjek yang?', a: ['Dikenai tindakan', 'Melakukan tindakan', 'Diam saja', 'Tidak jelas'], correct: 1 },
    { q: 'Kalimat pasif ditandai oleh imbuhan?', a: ['me-', 'ber-', 'di-', 'ter-'], correct: 2 },
    { q: 'Frasa adalah gabungan dari?', a: ['Dua klausa', 'Dua kalimat', 'Dua kata atau lebih', 'Satu kata'], correct: 2 },
    { q: 'Klausa berbeda dari kalimat karena?', a: ['Tidak mengandung subjek', 'Tidak mengandung predikat', 'Belum memiliki intonasi final', 'Terlalu pendek'], correct: 2 },
    { q: 'Majas metonimia menggunakan?', a: ['Perbandingan', 'Nama lain objek', 'Hiperbola', 'Personifikasi'], correct: 1 },
    { q: 'Pantun jenaka bertujuan untuk?', a: ['Mendidik', 'Menghibur', 'Meratap', 'Berdoa'], correct: 1 },
    { q: 'Kata "menyanyi" berasal dari kata dasar?', a: ['nyanyi', 'anyi', 'sanyi', 'yanyi'], correct: 0 },
    { q: 'Kata serapan "manajemen" berasal dari bahasa?', a: ['Belanda', 'Prancis', 'Inggris', 'Latin'], correct: 2 },
    { q: 'Kata ganti orang pertama jamak adalah?', a: ['Saya', 'Kami/kita', 'Mereka', 'Kalian'], correct: 1 },
    { q: 'Kata keterangan waktu adalah?', a: ['Sangat', 'Kemarin', 'Sudah', 'Dengan'], correct: 1 },
    { q: 'Konjungsi "meskipun" menyatakan?', a: ['Sebab', 'Akibat', 'Tujuan', 'Perlawanan'], correct: 3 },
    { q: 'Teks persuasi bertujuan untuk?', a: ['Menghibur', 'Menginformasikan', 'Mempengaruhi pembaca', 'Menganalisis'], correct: 2 },
    { q: 'Kata "mempermasalahkan" terdiri dari berapa morfem?', a: ['2', '3', '4', '5'], correct: 3 },
    { q: 'Huruf kapital digunakan untuk nama?', a: ['Benda', 'Tempat/orang/jabatan', 'Semua kata', 'Kata sifat'], correct: 1 },
    { q: 'Cerita fiksi adalah cerita yang?', a: ['Benar-benar terjadi', 'Rekaan/imajinatif', 'Berdasarkan riset', 'Tentang sejarah'], correct: 1 },
    { q: 'Tema adalah?', a: ['Judul cerita', 'Pokok pikiran cerita', 'Pesan cerita', 'Tokoh utama'], correct: 1 },
    { q: 'Amanat dalam karya sastra adalah?', a: ['Tema utama', 'Pesan moral yang disampaikan', 'Judul karya', 'Nama pengarang'], correct: 1 },
    { q: 'Setting dalam cerita mencakup?', a: ['Tokoh saja', 'Tempat, waktu, suasana', 'Alur saja', 'Sudut pandang'], correct: 1 },
    { q: 'Sudut pandang orang ketiga menggunakan?', a: ['Aku', 'Saya', 'Dia/ia/mereka', 'Kamu'], correct: 2 },
    { q: 'Alur maju adalah alur yang?', a: ['Mundur ke masa lalu', 'Maju ke masa depan', 'Bergerak dari awal ke akhir', 'Melompat-lompat'], correct: 2 },
    { q: 'Flashback adalah teknik alur?', a: ['Maju', 'Mundur', 'Campuran', 'Sorot balik'], correct: 3 },
    { q: 'Konflik dalam cerita adalah?', a: ['Penyelesaian masalah', 'Pertentangan yang mendorong cerita', 'Awal cerita', 'Akhir cerita'], correct: 1 },
    { q: 'Klimaks adalah?', a: ['Awal cerita', 'Puncak ketegangan', 'Penyelesaian masalah', 'Pengenalan tokoh'], correct: 1 },
    { q: 'Prolog adalah?', a: ['Bagian akhir', 'Bagian pembuka', 'Bagian tengah', 'Penutup'], correct: 1 },
    { q: 'Epilog adalah?', a: ['Bagian pembuka', 'Bagian tengah', 'Bagian penutup', 'Bagian konflik'], correct: 2 },
  ],
  umum: [
    { q: 'Apa ibu kota Indonesia?', a: ['Bandung', 'Surabaya', 'Jakarta', 'Medan'], correct: 2 },

    { q: 'Benua terbesar di dunia adalah?', a: ['Afrika', 'Asia', 'Eropa', 'Amerika'], correct: 1 },
    { q: 'Berapa jumlah provinsi di Indonesia (2024)?', a: ['33', '34', '37', '38'], correct: 3 },
    { q: 'Ibu kota negara Jepang adalah?', a: ['Seoul', 'Tokyo', 'Beijing', 'Bangkok'], correct: 1 },
    { q: 'Laut terluas di dunia adalah?', a: ['Atlantik', 'Hindia', 'Pasifik', 'Artik'], correct: 2 },
    { q: 'Gunung tertinggi di dunia adalah?', a: ['K2', 'Everest', 'Kilimanjaro', 'Fuji'], correct: 1 },
    { q: 'Negara dengan penduduk terbanyak di dunia adalah?', a: ['India', 'Indonesia', 'Amerika', 'China'], correct: 0 },
    { q: 'Mata uang negara Jepang adalah?', a: ['Won', 'Yen', 'Yuan', 'Ringgit'], correct: 1 },
    { q: 'Bendera Indonesia memiliki warna?', a: ['Merah Hijau', 'Merah Putih', 'Biru Putih', 'Merah Kuning'], correct: 1 },
    { q: 'Hari Kemerdekaan Indonesia adalah?', a: ['17 Juni', '17 Juli', '17 Agustus', '17 September'], correct: 2 },
    { q: 'Lambang negara Indonesia adalah?', a: ['Harimau', 'Garuda', 'Naga', 'Singa'], correct: 1 },
    { q: 'Sungai terpanjang di dunia adalah?', a: ['Amazon', 'Nil', 'Yangtze', 'Mississippi'], correct: 1 },
    { q: 'Ibu kota negara Thailand adalah?', a: ['Manila', 'Bangkok', 'Hanoi', 'Kuala Lumpur'], correct: 1 },
    { q: 'Bahasa resmi PBB yang paling banyak digunakan adalah?', a: ['Inggris', 'Prancis', 'Spanyol', 'Arab'], correct: 0 },
    { q: 'Negara yang dijuluki negeri Kangguru adalah?', a: ['New Zealand', 'Australia', 'Afrika Selatan', 'Brazil'], correct: 1 },
    { q: 'Bendera Amerika Serikat memiliki berapa bintang?', a: ['48', '49', '50', '51'], correct: 2 },
    { q: 'Menara tertinggi di dunia berada di?', a: ['Malaysia', 'China', 'Dubai', 'Amerika'], correct: 2 },
    { q: 'Olahraga paling populer di dunia adalah?', a: ['Basket', 'Sepak Bola', 'Tenis', 'Voli'], correct: 1 },
    { q: 'Negara yang dijuluki negeri Sakura adalah?', a: ['China', 'Korea', 'Jepang', 'Vietnam'], correct: 2 },
    { q: 'Piramida terkenal berada di negara?', a: ['Mesir', 'Meksiko', 'Peru', 'India'], correct: 0 },
    { q: 'Ibu kota negara Malaysia adalah?', a: ['Jakarta', 'Singapore', 'Kuala Lumpur', 'Bandar Seri Begawan'], correct: 2 },
    { q: 'Benua yang dijuluki benua Hitam adalah?', a: ['Asia', 'Afrika', 'Amerika', 'Australia'], correct: 1 },
    { q: 'Negara penghasil minyak terbesar di dunia adalah?', a: ['Arab Saudi', 'Iran', 'Rusia', 'Amerika'], correct: 0 },
    { q: 'Gunung tertinggi di Indonesia adalah?', a: ['Semeru', 'Rinjani', 'Jaya Wijaya', 'Kerinci'], correct: 2 },
    { q: 'Ibu kota negara Inggris adalah?', a: ['Paris', 'Berlin', 'London', 'Rome'], correct: 2 },
    { q: 'Negara terluas di dunia adalah?', a: ['Kanada', 'China', 'Amerika', 'Rusia'], correct: 3 },
    { q: 'Danau terbesar di Indonesia adalah?', a: ['Toba', 'Poso', 'Singkarak', 'Tempe'], correct: 0 },
    { q: 'Organisasi negara-negara ASEAN didirikan pada tahun?', a: ['1965', '1967', '1970', '1975'], correct: 1 },
    { q: 'Pulau terbesar di Indonesia adalah?', a: ['Jawa', 'Sumatera', 'Kalimantan', 'Papua'], correct: 3 },
    { q: 'Ibu kota negara Prancis adalah?', a: ['London', 'Paris', 'Berlin', 'Rome'], correct: 1 },
    { q: 'Negara yang dijuluki negeri Gajah Putih adalah?', a: ['India', 'Thailand', 'Myanmar', 'Sri Lanka'], correct: 1 },
    { q: 'Gunung berapi paling aktif di Indonesia adalah?', a: ['Merapi', 'Krakatau', 'Semeru', 'Bromo'], correct: 0 },
    { q: 'Ibu kota negara Belanda adalah?', a: ['Brussels', 'Amsterdam', 'Copenhagen', 'Vienna'], correct: 1 },
    { q: 'Negara yang tidak memiliki pantai adalah?', a: ['Nepal', 'Mongolia', 'Laos', 'Semua benar'], correct: 3 },
    { q: 'Samudra terkecil di dunia adalah?', a: ['Artik', 'Hindia', 'Atlantik', 'Pasifik'], correct: 0 },
    { q: 'Ibu kota negara Italia adalah?', a: ['Milan', 'Venice', 'Rome', 'Florence'], correct: 2 },
    { q: 'Negara dengan julukan negeri Tulip adalah?', a: ['Belgia', 'Belanda', 'Denmark', 'Swedia'], correct: 1 },
    { q: 'Gunung Fuji berada di negara?', a: ['China', 'Korea', 'Jepang', 'Taiwan'], correct: 2 },
    { q: 'Ibu kota negara Mesir adalah?', a: ['Alexandria', 'Cairo', 'Luxor', 'Giza'], correct: 1 },
    { q: 'Negara yang dijuluki negeri Seribu Pagoda adalah?', a: ['Thailand', 'Myanmar', 'Kamboja', 'Vietnam'], correct: 1 },
    // Tambahan umum
    { q: 'Bahasa yang paling banyak dipakai di dunia adalah?', a: ['Inggris', 'Mandarin', 'Spanyol', 'Arab'], correct: 1 },
    { q: 'Olimpiade modern pertama diadakan di?', a: ['Paris', 'London', 'Athena', 'Berlin'], correct: 2 },
    { q: 'Jumlah anggota PBB saat ini sekitar?', a: ['150', '175', '193', '210'], correct: 2 },
    { q: 'Negara dengan garis pantai terpanjang adalah?', a: ['Indonesia', 'Kanada', 'Australia', 'Rusia'], correct: 1 },
    { q: 'Kota tertinggi di dunia adalah?', a: ['Quito', 'La Paz', 'Denver', 'Lhasa'], correct: 1 },
    { q: 'Sungai Amazon ada di benua?', a: ['Afrika', 'Asia', 'Amerika Selatan', 'Amerika Utara'], correct: 2 },
    { q: 'Big Ben ada di kota?', a: ['Paris', 'London', 'Berlin', 'Roma'], correct: 1 },
    { q: 'Taj Mahal ada di negara?', a: ['Pakistan', 'Bangladesh', 'India', 'Nepal'], correct: 2 },
    { q: 'Colosseum ada di kota?', a: ['Athena', 'Madrid', 'Roma', 'Lisbon'], correct: 2 },
    { q: 'Gurun Sahara ada di benua?', a: ['Asia', 'Afrika', 'Amerika', 'Australia'], correct: 1 },
    { q: 'Hutan Amazon dikenal sebagai?', a: ['Padang rumput terluas', 'Paru-paru dunia', 'Gurun terbesar', 'Lembah terdalam'], correct: 1 },
    { q: 'Mount Everest ada di perbatasan?', a: ['India-Pakistan', 'China-India', 'Nepal-China', 'Nepal-India'], correct: 2 },
    { q: 'Negara kepulauan terbesar di dunia adalah?', a: ['Filipina', 'Jepang', 'Indonesia', 'Maladewa'], correct: 2 },
    { q: 'Bahasa Melayu menjadi dasar?', a: ['Bahasa Indonesia', 'Bahasa Malaysia', 'Keduanya', 'Tidak keduanya'], correct: 2 },
    { q: 'Danau terbesar di dunia adalah?', a: ['Danau Superior', 'Laut Kaspia', 'Danau Victoria', 'Danau Baikal'], correct: 1 },
    { q: 'Padang pasir arktik disebut?', a: ['Savanna', 'Tundra', 'Taiga', 'Prairie'], correct: 1 },
    { q: 'Binatang nasional India adalah?', a: ['Gajah', 'Singa', 'Harimau Bengal', 'Ular Kobra'], correct: 2 },
    { q: 'Negara yang tidak punya tentara adalah?', a: ['Swiss', 'Kosta Rika', 'Swedia', 'Belanda'], correct: 1 },
    { q: 'Ibu kota negara Kanada adalah?', a: ['Toronto', 'Vancouver', 'Ottawa', 'Montreal'], correct: 2 },
    { q: 'Negara Vatikan ada di kota?', a: ['Milan', 'Naples', 'Venezia', 'Roma'], correct: 3 },
    { q: 'Kalkulator ditemukan oleh?', a: ['Pascal', 'Newton', 'Leibniz', 'Babbage'], correct: 0 },
    { q: 'Penisilin ditemukan oleh?', a: ['Fleming', 'Pasteur', 'Koch', 'Lister'], correct: 0 },
    { q: 'Telepon ditemukan oleh?', a: ['Edison', 'Bell', 'Morse', 'Marconi'], correct: 1 },
    { q: 'Internet dikembangkan awalnya oleh?', a: ['NASA', 'DARPA', 'MIT', 'Stanford'], correct: 1 },
    { q: 'Komputer pertama bernama?', a: ['ENIAC', 'IBM 360', 'Apple I', 'Colossus'], correct: 0 },
    { q: 'Tahun berapa manusia pertama mendarat di bulan?', a: ['1965', '1967', '1969', '1971'], correct: 2 },
    { q: 'Siapakah astronot pertama yang pergi ke luar angkasa?', a: ['Neil Armstrong', 'Buzz Aldrin', 'Yuri Gagarin', 'John Glenn'], correct: 2 },
    { q: 'World Cup sepak bola pertama diadakan di?', a: ['Brazil', 'Prancis', 'Uruguay', 'Italia'], correct: 2 },
    { q: 'Maraton sejauh berapa kilometer?', a: ['38,195', '40,195', '42,195', '44,195'], correct: 2 },
    { q: 'Olahraga apa yang menggunakan bola dengan 32 panel?', a: ['Basket', 'Voli', 'Sepak bola', 'Rugby'], correct: 2 },
  ]
};

const getRandomQuestions = (category, count = 5, jenjang = 'SMP') => {
  const all = allQuestions[category];
  const third = Math.floor(all.length / 3);
  let pool;
  if (jenjang === 'SD') pool = all.slice(0, third);
  else if (jenjang === 'SMA') pool = all.slice(third * 2);
  else pool = all.slice(third, third * 2);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};

const locations = [
  {
    id: 1,
    name: 'Hutan Matematika',
    icon: '🌲',
    position: { x: 10, y: 70 },
    category: 'matematika'
  },
  {
    id: 2,
    name: 'Gunung Sains',
    icon: '⛰️',
    position: { x: 30, y: 50 },
    category: 'sains'
  },
  {
    id: 3,
    name: 'Danau Sejarah',
    icon: '🏛️',
    position: { x: 55, y: 65 },
    category: 'sejarah'
  },
  {
    id: 4,
    name: 'Kastil Bahasa',
    icon: '🏰',
    position: { x: 75, y: 40 },
    category: 'bahasa'
  },
  {
    id: 5,
    name: 'Istana Juara',
    icon: '👑',
    position: { x: 90, y: 20 },
    category: 'umum'
  },
];

export default function GameKnowledgeAdventure() {
  const jenjang = useSchoolJenjang();
  const [gameState, setGameState] = useState('start'); // start, playing, quiz, won
  const [currentLocation, setCurrentLocation] = useState(0);
  const [score, setScore] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [playerPosition, setPlayerPosition] = useState({ x: 5, y: 85 });
  const [showResult, setShowResult] = useState(false);
  const [lastAnswer, setLastAnswer] = useState(null);
  const [locationQuestions, setLocationQuestions] = useState([]);

  const startGame = () => {
    setGameState('playing');
    setCurrentLocation(0);
    setScore(0);
    setCurrentQuestion(0);
    setPlayerPosition({ x: 5, y: 85 });
    setShowResult(false);
    setLastAnswer(null);
  };

  const moveToLocation = (locationIndex) => {
    const location = locations[locationIndex];
    setPlayerPosition(location.position);
    
    setTimeout(() => {
      setCurrentLocation(locationIndex);
      setCurrentQuestion(0);
      setLocationQuestions(getRandomQuestions(location.category, 5, jenjang));
      setGameState('quiz');
    }, 800);
  };

  const answerQuestion = (answerIndex) => {
    const question = locationQuestions[currentQuestion];
    const isCorrect = answerIndex === question.correct;
    
    setLastAnswer(isCorrect);
    setShowResult(true);
    
    if (isCorrect) {
      setScore(score + 10);
    }

    setTimeout(() => {
      setShowResult(false);
      setLastAnswer(null);
      
      if (currentQuestion < locationQuestions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
      } else {
        if (currentLocation < locations.length - 1) {
          setCurrentLocation(currentLocation + 1);
          setGameState('playing');
        } else {
          setGameState('won');
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
        }
      }
    }, 1500);
  };

  if (gameState === 'start') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-8">
        <PageHeader title="🗺️ Petualangan Pengetahuan" description="Jelajahi lokasi dan jawab tantangan edukatif!" />
        
        <Card className="max-w-2xl mx-auto p-8 text-center">
          <div className="mb-6">
            <Map className="w-24 h-24 mx-auto text-blue-600 mb-4" />
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Selamat Datang, Penjelajah!</h2>
            <p className="text-gray-600 mb-6">
              Berpetualang melalui 5 lokasi menarik dan jawab pertanyaan edukatif di setiap tempat. 
              Kumpulkan poin dan raih gelar Juara Pengetahuan!
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            {locations.map((loc) => (
              <div key={loc.id} className="bg-gradient-to-br from-blue-100 to-purple-100 p-4 rounded-lg">
                <div className="text-4xl mb-2">{loc.icon}</div>
                <p className="text-sm font-semibold text-gray-700">{loc.name}</p>
              </div>
            ))}
          </div>
          
          <Button onClick={startGame} size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
            <Sparkles className="mr-2" /> Mulai Petualangan
          </Button>
        </Card>
      </div>
    );
  }

  if (gameState === 'won') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50 p-8">
        <Card className="max-w-2xl mx-auto p-8 text-center">
          <Trophy className="w-32 h-32 mx-auto text-yellow-500 mb-4" />
          <h2 className="text-4xl font-bold text-gray-800 mb-4">🎉 Selamat, Juara Pengetahuan!</h2>
          <p className="text-2xl text-gray-700 mb-6">Skor Akhir: <span className="font-bold text-blue-600">{score}</span></p>
          <p className="text-gray-600 mb-8">Kamu telah menyelesaikan semua petualangan dengan gemilang!</p>
          <Button onClick={startGame} size="lg" className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700">
            Main Lagi
          </Button>
        </Card>
      </div>
    );
  }

  if (gameState === 'quiz') {
    const location = locations[currentLocation];
    const question = locationQuestions[currentQuestion];
    
    if (!question) return null;

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 p-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <span className="text-4xl">{location.icon}</span>
              <h2 className="text-2xl font-bold text-gray-800">{location.name}</h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-white px-4 py-2 rounded-lg shadow">
                <Star className="inline w-5 h-5 text-yellow-500 mr-1" />
                <span className="font-bold text-gray-800">{score}</span>
              </div>
            </div>
          </div>

          <Card className="p-8">
            <div className="mb-6">
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm font-semibold text-gray-600">
                  Pertanyaan {currentQuestion + 1} dari {locationQuestions.length}
                </span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-6">{question.q}</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {question.a.map((answer, idx) => (
                <Button
                  key={idx}
                  onClick={() => !showResult && answerQuestion(idx)}
                  disabled={showResult}
                  className={`h-auto py-4 px-6 text-left justify-start ${
                    showResult && idx === question.correct
                      ? 'bg-green-500 hover:bg-green-600'
                      : showResult && lastAnswer === false && idx !== question.correct
                      ? 'bg-gray-300'
                      : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600'
                  }`}
                >
                  <span className="font-semibold mr-2">{String.fromCharCode(65 + idx)}.</span>
                  {answer}
                </Button>
              ))}
            </div>

            {showResult && (
              <div className={`mt-6 p-4 rounded-lg text-center font-semibold ${
                lastAnswer ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {lastAnswer ? '✅ Benar! +10 poin' : '❌ Salah! Jawaban yang benar: ' + question.a[question.correct]}
              </div>
            )}
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">🗺️ Peta Petualangan</h2>
          <div className="bg-white px-4 py-2 rounded-lg shadow">
            <Star className="inline w-5 h-5 text-yellow-500 mr-1" />
            <span className="font-bold text-gray-800">{score}</span>
          </div>
        </div>

        <Card className="relative h-[600px] bg-gradient-to-br from-green-200 via-blue-200 to-purple-200 overflow-hidden">
          {/* Map Background Elements */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-10 left-10 w-32 h-32 bg-green-400 rounded-full blur-3xl"></div>
            <div className="absolute bottom-10 right-10 w-40 h-40 bg-blue-400 rounded-full blur-3xl"></div>
            <div className="absolute top-1/2 left-1/2 w-36 h-36 bg-purple-400 rounded-full blur-3xl"></div>
          </div>

          {/* Path Lines */}
          <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
            {locations.slice(0, -1).map((loc, idx) => (
              <line
                key={idx}
                x1={`${loc.position.x}%`}
                y1={`${loc.position.y}%`}
                x2={`${locations[idx + 1].position.x}%`}
                y2={`${locations[idx + 1].position.y}%`}
                stroke="#8B5CF6"
                strokeWidth="3"
                strokeDasharray="10,5"
              />
            ))}
          </svg>

          {/* Locations */}
          {locations.map((loc, idx) => (
            <button
              key={loc.id}
              onClick={() => idx === currentLocation && moveToLocation(idx)}
              disabled={idx !== currentLocation}
              className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                idx === currentLocation 
                  ? 'scale-110 cursor-pointer hover:scale-125' 
                  : idx < currentLocation 
                  ? 'scale-90 opacity-60' 
                  : 'scale-90 opacity-40'
              }`}
              style={{ 
                left: `${loc.position.x}%`, 
                top: `${loc.position.y}%`,
                zIndex: 2
              }}
            >
              <div className={`w-20 h-20 rounded-full flex items-center justify-center text-4xl shadow-lg ${
                idx === currentLocation 
                  ? 'bg-gradient-to-br from-yellow-300 to-orange-400 animate-pulse' 
                  : idx < currentLocation 
                  ? 'bg-gradient-to-br from-green-300 to-green-500' 
                  : 'bg-gradient-to-br from-gray-300 to-gray-400'
              }`}>
                {loc.icon}
              </div>
              <div className="mt-2 text-center">
                <p className="text-xs font-bold text-gray-800 bg-white/80 px-2 py-1 rounded shadow">
                  {loc.name}
                </p>
              </div>
              {idx < currentLocation && (
                <Award className="absolute -top-2 -right-2 w-6 h-6 text-green-600" />
              )}
            </button>
          ))}

          {/* Player Character */}
          <div
            className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-700 ease-in-out"
            style={{ 
              left: `${playerPosition.x}%`, 
              top: `${playerPosition.y}%`,
              zIndex: 3
            }}
          >
            <div className="text-5xl animate-bounce">🚶</div>
          </div>
        </Card>

        <div className="mt-4 text-center">
          <p className="text-gray-600">
            {currentLocation === 0 ? '👆 Klik lokasi yang menyala untuk memulai petualangan!' : 'Selesaikan kuis untuk melanjutkan ke lokasi berikutnya!'}
          </p>
        </div>
      </div>
    </div>
  );
}