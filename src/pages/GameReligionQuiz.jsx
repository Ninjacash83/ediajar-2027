import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Star, Trophy, RotateCcw, ChevronRight, Clock, CheckCircle, XCircle } from 'lucide-react';

// =================== BANK SOAL ===================

const questionBank = {
  islam: [
    { q: "Berapa jumlah rukun Islam?", a: ["4", "5", "6", "3"], correct: 1 },
    { q: "Siapakah nabi dan rasul terakhir dalam Islam?", a: ["Nabi Isa", "Nabi Musa", "Nabi Muhammad SAW", "Nabi Ibrahim"], correct: 2 },
    { q: "Kitab suci umat Islam adalah?", a: ["Injil", "Taurat", "Zabur", "Al-Qur'an"], correct: 3 },
    { q: "Berapa jumlah rakaat sholat Subuh?", a: ["4", "3", "2", "1"], correct: 2 },
    { q: "Tempat suci umat Islam yang berada di Mekah adalah?", a: ["Masjid Nabawi", "Masjidil Haram", "Masjid Al-Aqsa", "Masjid Quba"], correct: 1 },
    { q: "Puasa Ramadhan dilaksanakan pada bulan ke berapa dalam kalender Hijriah?", a: ["8", "9", "10", "11"], correct: 1 },
    { q: "Zakat fitrah dikeluarkan pada bulan?", a: ["Muharram", "Rajab", "Sya'ban", "Ramadhan"], correct: 3 },
    { q: "Ibadah haji dilaksanakan di kota?", a: ["Madinah", "Yerusalem", "Mekah", "Bagdad"], correct: 2 },
    { q: "Berapa jumlah rakaat sholat Dzuhur?", a: ["2", "3", "4", "5"], correct: 2 },
    { q: "Malaikat yang bertugas mencatat amal baik manusia adalah?", a: ["Jibril", "Mikail", "Raqib", "Munkar"], correct: 2 },
    { q: "Siapakah malaikat yang menyampaikan wahyu kepada para nabi?", a: ["Mikail", "Jibril", "Israfil", "Izrail"], correct: 1 },
    { q: "Nabi yang pertama kali diciptakan oleh Allah SWT adalah?", a: ["Nabi Nuh", "Nabi Ibrahim", "Nabi Adam", "Nabi Idris"], correct: 2 },
    { q: "Surah pertama dalam Al-Qur'an adalah?", a: ["Al-Baqarah", "Al-Fatihah", "Al-Ikhlas", "An-Nas"], correct: 1 },
    { q: "Jumlah surah dalam Al-Qur'an adalah?", a: ["110", "114", "120", "112"], correct: 1 },
    { q: "Berapa jumlah rakaat sholat Ashar?", a: ["2", "3", "4", "5"], correct: 2 },
    { q: "Hari raya yang dirayakan setelah bulan Ramadhan adalah?", a: ["Idul Adha", "Idul Fitri", "Maulid Nabi", "Isra Mi'raj"], correct: 1 },
    { q: "Peristiwa Isra Mi'raj terjadi pada tanggal?", a: ["27 Rajab", "10 Muharram", "12 Rabiul Awal", "1 Syawal"], correct: 0 },
    { q: "Nabi yang membangun Ka'bah bersama putranya adalah?", a: ["Nabi Nuh", "Nabi Ibrahim", "Nabi Musa", "Nabi Daud"], correct: 1 },
    { q: "Berapa jumlah rakaat sholat Maghrib?", a: ["2", "3", "4", "5"], correct: 1 },
    { q: "Berapa jumlah rakaat sholat Isya?", a: ["2", "3", "4", "5"], correct: 2 },
    { q: "Sholat wajib dalam sehari semalam berjumlah?", a: ["3", "4", "5", "6"], correct: 2 },
    { q: "Hewan yang disembelih pada Idul Adha disebut?", a: ["Qurban", "Zakat", "Sedekah", "Infak"], correct: 0 },
    { q: "Air yang digunakan untuk berwudhu harus?", a: ["Panas", "Dingin", "Suci dan mensucikan", "Jernih saja"], correct: 2 },
    { q: "Berapa jumlah nabi dan rasul yang wajib diketahui?", a: ["20", "25", "30", "35"], correct: 1 },
    { q: "Kalimat syahadat terdiri dari berapa bagian?", a: ["1", "2", "3", "4"], correct: 1 },
    { q: "Sholat berjamaah lebih utama dari sholat sendirian dengan berapa derajat?", a: ["17", "20", "27", "30"], correct: 2 },
    { q: "Nabi yang dikenal sebagai 'Ulul Azmi' berjumlah?", a: ["4", "5", "6", "7"], correct: 1 },
    { q: "Malaikat yang bertugas meniup sangkakala adalah?", a: ["Izrail", "Munkar", "Nakir", "Israfil"], correct: 3 },
    { q: "Surat Al-Ikhlas menjelaskan tentang?", a: ["Kisah nabi", "Keesaan Allah", "Hari kiamat", "Surga dan neraka"], correct: 1 },
    { q: "Hijrah Nabi Muhammad SAW dari Mekah ke Madinah terjadi pada tahun?", a: ["610 M", "622 M", "630 M", "632 M"], correct: 1 },
    { q: "Kota Madinah sebelumnya bernama?", a: ["Thaif", "Khaibar", "Yatsrib", "Tabuk"], correct: 2 },
    { q: "Nabi yang dilempar ke dalam api oleh raja Namrudz adalah?", a: ["Nabi Musa", "Nabi Isa", "Nabi Ibrahim", "Nabi Yusuf"], correct: 2 },
    { q: "Sholat Jum'at wajib dilaksanakan oleh?", a: ["Semua muslim", "Muslim laki-laki dewasa", "Muslim perempuan saja", "Anak-anak"], correct: 1 },
    { q: "Rukun iman berjumlah?", a: ["4", "5", "6", "7"], correct: 2 },
    { q: "Percaya kepada qada dan qadar termasuk rukun iman ke?", a: ["4", "5", "6", "7"], correct: 2 },
    { q: "Nabi yang mampu berbicara dengan burung dan binatang adalah?", a: ["Nabi Daud", "Nabi Sulaiman", "Nabi Idris", "Nabi Yunus"], correct: 1 },
    { q: "Kitab Taurat diturunkan kepada nabi?", a: ["Nabi Isa", "Nabi Daud", "Nabi Musa", "Nabi Ibrahim"], correct: 2 },
    { q: "Kitab Injil diturunkan kepada nabi?", a: ["Nabi Musa", "Nabi Isa", "Nabi Daud", "Nabi Ibrahim"], correct: 1 },
    { q: "Kitab Zabur diturunkan kepada nabi?", a: ["Nabi Sulaiman", "Nabi Isa", "Nabi Ibrahim", "Nabi Daud"], correct: 3 },
    { q: "Nabi Yunus pernah berada di perut?", a: ["Buaya", "Ikan Paus", "Ular", "Hiu"], correct: 1 },
    { q: "Perang Badar terjadi pada tahun ke berapa Hijriah?", a: ["1 H", "2 H", "3 H", "4 H"], correct: 1 },
    { q: "Azan dikumandangkan sebagai?", a: ["Tanda masuk sholat", "Panggilan untuk sholat", "Tanda berakhirnya sholat", "Doa sebelum sholat"], correct: 1 },
    { q: "Nabi yang merupakan anak dari Nabi Ibrahim AS adalah?", a: ["Nabi Luth", "Nabi Ismail", "Nabi Idris", "Nabi Ilyas"], correct: 1 },
    { q: "Sholat tahajud dilaksanakan pada?", a: ["Siang hari", "Sore hari", "Malam hari setelah tidur", "Dini hari sebelum tidur"], correct: 2 },
    { q: "Tempat wudhu dalam masjid disebut?", a: ["Mihrab", "Mimbar", "Menara", "Tempat wudhu (mida'ah)"], correct: 3 },
    { q: "Arah kiblat umat Islam menghadap ke?", a: ["Timur", "Barat", "Ka'bah di Mekah", "Masjid Nabawi di Madinah"], correct: 2 },
    { q: "Doa qunut dibaca pada sholat?", a: ["Subuh", "Dzuhur", "Ashar", "Maghrib"], correct: 0 },
    { q: "Nabi yang dilempar ke dalam sumur oleh saudara-saudaranya adalah?", a: ["Nabi Idris", "Nabi Yusuf", "Nabi Ayub", "Nabi Zakaria"], correct: 1 },
    { q: "Istri pertama Nabi Muhammad SAW adalah?", a: ["Aisyah", "Khadijah", "Hafshah", "Fatimah"], correct: 1 },
    { q: "Berapa kali umat Islam membaca sholawat dalam tasyahud akhir?", a: ["1", "2", "3", "4"], correct: 0 },
    { q: "Nabi yang bertugas membangun perahu untuk menyelamatkan diri dari banjir adalah?", a: ["Nabi Ibrahim", "Nabi Musa", "Nabi Nuh", "Nabi Hud"], correct: 2 },
    { q: "Sholat sunah yang dilakukan sebelum dan sesudah sholat fardhu disebut?", a: ["Sholat tahajud", "Sholat dhuha", "Sholat rawatib", "Sholat witir"], correct: 2 },
    { q: "Nama gunung tempat Nabi Muhammad SAW pertama kali menerima wahyu adalah?", a: ["Gunung Uhud", "Gunung Hira", "Gunung Sinai", "Gunung Tsur"], correct: 1 },
    { q: "Ayat pertama yang diturunkan kepada Nabi Muhammad SAW adalah?", a: ["Al-Fatihah", "Al-Mudatsir", "Al-Alaq ayat 1-5", "Al-Baqarah"], correct: 2 },
    { q: "Berapa jumlah juz dalam Al-Qur'an?", a: ["20", "25", "30", "35"], correct: 2 },
    { q: "Hukum membaca Al-Qur'an bagi umat Islam adalah?", a: ["Wajib", "Sunnah", "Mubah", "Makruh"], correct: 1 },
    { q: "Nabi yang mendapatkan mukjizat dapat membelah lautan adalah?", a: ["Nabi Ibrahim", "Nabi Isa", "Nabi Nuh", "Nabi Musa"], correct: 3 },
    { q: "Sholat yang dilaksanakan ketika terjadi gerhana matahari atau bulan disebut?", a: ["Sholat istisqa", "Sholat kusuf/khusuf", "Sholat hajat", "Sholat tasbih"], correct: 1 },
    { q: "Bulan Haram (bulan yang dimuliakan) dalam Islam berjumlah?", a: ["2", "3", "4", "5"], correct: 2 },
    { q: "Nabi Idris dikenal sebagai nabi yang pertama kali?", a: ["Membuat perahu", "Menulis dengan pena", "Membajak sawah", "Berdagang"], correct: 1 },
    { q: "Tata cara sholat yang pertama adalah?", a: ["Rukuk", "Sujud", "Niat", "Takbiratul ihram"], correct: 2 },
    { q: "Air mata air atau sungai termasuk jenis air yang?", a: ["Mutanajis", "Musta'mal", "Mutlak", "Musyammas"], correct: 2 },
    { q: "Bacaan yang dibaca ketika rukuk adalah?", a: ["Subhana rabbiyal a'la", "Subhana rabbiyal adzim", "Sami'allahu liman hamidah", "Rabbighfirli"], correct: 1 },
    { q: "Bacaan yang dibaca ketika sujud adalah?", a: ["Subhana rabbiyal adzim", "Subhana rabbiyal a'la", "Allahu akbar", "Alhamdulillah"], correct: 1 },
    { q: "Iman kepada hari akhir termasuk rukun iman ke?", a: ["3", "4", "5", "6"], correct: 2 },
    { q: "Dalam Islam, baligh bagi laki-laki ditandai dengan?", a: ["Tumbuh kumis", "Mimpi basah (ihtilam)", "Mencapai usia 17 tahun", "Suara membesar"], correct: 1 },
    { q: "Surah Al-Kahfi dianjurkan dibaca pada hari?", a: ["Senin", "Selasa", "Jum'at", "Sabtu"], correct: 2 },
    { q: "Nama putra Nabi Ibrahim yang dikurbankan adalah?", a: ["Ishak", "Ya'qub", "Yusuf", "Ismail"], correct: 3 },
    { q: "Kalimat 'Bismillahirrahmanirrahim' artinya?", a: ["Maha Suci Allah", "Dengan nama Allah Yang Maha Pengasih lagi Maha Penyayang", "Segala puji bagi Allah", "Allah Maha Besar"], correct: 1 },
    { q: "Sholat jenazah hukumnya?", a: ["Wajib ain", "Sunnah muakkad", "Fardhu kifayah", "Mubah"], correct: 2 },
    { q: "Membayar zakat mal (harta) adalah kewajiban bagi muslim yang?", a: ["Kaya saja", "Sudah mencapai nisab dan haul", "Bekerja saja", "Sudah berkeluarga"], correct: 1 },
    { q: "Wali yang berhak menikahkan perempuan dalam urutan pertama adalah?", a: ["Kakek", "Paman", "Ayah kandung", "Saudara laki-laki"], correct: 2 },
    { q: "Islam artinya secara bahasa adalah?", a: ["Perdamaian", "Penyerahan diri / Keselamatan", "Kebaikan", "Kejujuran"], correct: 1 },
    { q: "Sholat yang dilaksanakan pada hari Idul Fitri hukumnya?", a: ["Fardhu ain", "Fardhu kifayah", "Sunnah muakkad", "Sunnah biasa"], correct: 2 },
    { q: "Tarawih adalah sholat sunah yang dikerjakan di bulan?", a: ["Sya'ban", "Rajab", "Muharram", "Ramadhan"], correct: 3 },
    { q: "Nabi Musa menerima wahyu di gunung?", a: ["Hira", "Tsur", "Sinai", "Uhud"], correct: 2 },
    { q: "Sifat wajib Allah SWT berjumlah?", a: ["13", "20", "25", "99"], correct: 1 },
    { q: "Nama lain dari Al-Qur'an yang artinya 'pembeda' adalah?", a: ["Al-Huda", "Al-Furqan", "Al-Kitab", "Az-Zikr"], correct: 1 },
    { q: "Berapa banyak sahabat yang termasuk Khulafaur Rasyidin?", a: ["2", "3", "4", "5"], correct: 2 },
    { q: "Khulafaur Rasyidin pertama adalah?", a: ["Umar bin Khattab", "Abu Bakar As-Shiddiq", "Utsman bin Affan", "Ali bin Abi Thalib"], correct: 1 },
    { q: "Nabi Muhammad SAW lahir pada tahun?", a: ["570 M", "571 M", "572 M", "573 M"], correct: 1 },
    { q: "Kota kelahiran Nabi Muhammad SAW adalah?", a: ["Madinah", "Thaif", "Mekah", "Khaibar"], correct: 2 },
    { q: "Ayah Nabi Muhammad SAW bernama?", a: ["Abu Thalib", "Abdullah", "Abdul Muthalib", "Hamzah"], correct: 1 },
    { q: "Ibu Nabi Muhammad SAW bernama?", a: ["Khadijah", "Fatimah", "Aminah", "Halimah"], correct: 2 },
    { q: "Paman Nabi Muhammad SAW yang terkenal membela Islam adalah?", a: ["Abu Sufyan", "Abu Jahal", "Hamzah", "Abu Lahab"], correct: 2 },
    { q: "Nabi Muhammad SAW wafat pada usia?", a: ["60 tahun", "63 tahun", "65 tahun", "70 tahun"], correct: 1 },
    { q: "Sahabat Nabi yang pertama masuk Islam dari kalangan anak-anak adalah?", a: ["Umar bin Khattab", "Ali bin Abi Thalib", "Utsman bin Affan", "Abu Bakar"], correct: 1 },
    { q: "Sahabat Nabi yang pertama masuk Islam dari kalangan perempuan adalah?", a: ["Aisyah", "Fatimah", "Khadijah", "Ummu Salamah"], correct: 2 },
    { q: "Sahabat Nabi yang dijuluki 'Singa Allah' adalah?", a: ["Ali bin Abi Thalib", "Khalid bin Walid", "Hamzah bin Abdul Muthalib", "Umar bin Khattab"], correct: 2 },
    { q: "Istri Nabi yang dikenal sebagai 'Ummul Mukminin' tertua adalah?", a: ["Aisyah", "Hafshah", "Khadijah", "Ummu Habibah"], correct: 2 },
    { q: "Hari kiamat dalam Al-Qur'an disebut juga?", a: ["Yaumul Hashr", "Yaumul Hisab", "Yaumul Qiyamah", "Semua jawaban benar"], correct: 3 },
    { q: "Surga dalam Al-Qur'an juga disebut?", a: ["Naar", "Jahannam", "Jannah", "Barzakh"], correct: 2 },
    { q: "Neraka dalam Al-Qur'an juga disebut?", a: ["Jannah", "Naar / Jahannam", "Barzakh", "Sidratul Muntaha"], correct: 1 },
    { q: "Alam kubur disebut juga alam?", a: ["Ruh", "Barzakh", "Akhirat", "Ghaib"], correct: 1 },
    { q: "Malaikat yang bertugas menjaga pintu surga adalah?", a: ["Ridwan", "Malik", "Munkar", "Nakir"], correct: 0 },
    { q: "Malaikat yang bertugas menjaga pintu neraka adalah?", a: ["Ridwan", "Malik", "Raqib", "Atid"], correct: 1 },
    { q: "Iblis yang menolak perintah Allah untuk sujud kepada Adam berasal dari golongan?", a: ["Malaikat", "Manusia", "Jin", "Setan"], correct: 2 },
    { q: "Dosa yang tidak diampuni oleh Allah SWT kecuali bertobat sebelum wafat adalah?", a: ["Berzina", "Membunuh", "Syirik kepada Allah", "Berdusta"], correct: 2 },
    { q: "Hukum mempelajari ilmu agama Islam yang wajib bagi setiap muslim adalah?", a: ["Fardhu kifayah", "Fardhu ain", "Sunnah", "Mubah"], correct: 1 },
    { q: "Aqidah Islam yang paling pokok adalah?", a: ["Percaya kepada nabi", "Tauhid (mengesakan Allah)", "Membaca Al-Qur'an", "Sholat 5 waktu"], correct: 1 },
    { q: "Tauhid dibagi menjadi berapa bagian utama?", a: ["2", "3", "4", "5"], correct: 1 },
    { q: "Ibadah yang paling utama dalam Islam adalah?", a: ["Zakat", "Puasa", "Haji", "Sholat"], correct: 3 },
    { q: "Ilmu yang mempelajari cara membaca Al-Qur'an dengan benar disebut?", a: ["Ilmu Nahwu", "Ilmu Tajwid", "Ilmu Balaghah", "Ilmu Fiqh"], correct: 1 },
    { q: "Bacaan 'Allahuakbar' dalam sholat disebut?", a: ["Tahmid", "Tasbih", "Takbir", "Tahlil"], correct: 2 },
    { q: "Bacaan 'Subhanallah' disebut?", a: ["Tahmid", "Tasbih", "Takbir", "Tahlil"], correct: 1 },
    { q: "Bacaan 'Alhamdulillah' disebut?", a: ["Tahmid", "Tasbih", "Takbir", "Tahlil"], correct: 0 },
    { q: "Bacaan 'Lailahaillallah' disebut?", a: ["Tahmid", "Tasbih", "Takbir", "Tahlil"], correct: 3 },
    { q: "Berapa jumlah ayat dalam Al-Qur'an?", a: ["5224", "6236", "6666", "7000"], correct: 1 },
    { q: "Ayat terpanjang dalam Al-Qur'an adalah ayat?", a: ["Al-Baqarah ayat 255", "Al-Baqarah ayat 282", "Ali Imran ayat 103", "An-Nisa ayat 11"], correct: 1 },
    { q: "Ayat Kursi terdapat dalam surah?", a: ["Ali Imran", "An-Nisa", "Al-Baqarah", "Al-Maidah"], correct: 2 },
    { q: "Asmaul Husna adalah?", a: ["99 nama indah Allah SWT", "Nama-nama nabi", "Nama-nama malaikat", "Doa-doa dalam Islam"], correct: 0 },
    { q: "Allah SWT memiliki sifat Al-Hayyuu yang artinya?", a: ["Maha Mendengar", "Maha Hidup", "Maha Mengetahui", "Maha Kuasa"], correct: 1 },
    { q: "Allah SWT memiliki sifat Al-'Aliim yang artinya?", a: ["Maha Mendengar", "Maha Hidup", "Maha Mengetahui", "Maha Kuasa"], correct: 2 },
    { q: "Allah SWT memiliki sifat Al-Qadiir yang artinya?", a: ["Maha Mendengar", "Maha Hidup", "Maha Mengetahui", "Maha Kuasa"], correct: 3 },
    { q: "Allah SWT memiliki sifat As-Samii' yang artinya?", a: ["Maha Mendengar", "Maha Hidup", "Maha Mengetahui", "Maha Melihat"], correct: 0 },
    { q: "Sholat sunah yang dikerjakan pada pagi hari (sekitar jam 7-11) disebut?", a: ["Sholat tahajud", "Sholat dhuha", "Sholat witir", "Sholat rawatib"], correct: 1 },
    { q: "Larangan dalam Islam yang menyebabkan batalnya sholat salah satunya adalah?", a: ["Bersedekap", "Berbicara", "Membaca surah", "Rukuk"], correct: 1 },
    { q: "Hal yang membatalkan puasa antara lain?", a: ["Menelan ludah", "Minum obat tetes mata", "Makan dan minum dengan sengaja", "Lupa makan saat berpuasa"], correct: 2 },
    { q: "Waktu yang dilarang untuk sholat sunah salah satunya adalah?", a: ["Setelah sholat Subuh hingga matahari terbit", "Setelah sholat Dzuhur", "Setelah sholat Ashar hingga matahari terbenam", "Jawaban A dan C benar"], correct: 3 },
    { q: "Hukum menuntut ilmu bagi setiap muslim adalah?", a: ["Sunah", "Mubah", "Wajib (fardhu ain)", "Fardhu kifayah"], correct: 2 },
    { q: "Nabi yang terkenal dengan kesabarannya ketika ditimpa penyakit adalah?", a: ["Nabi Yunus", "Nabi Ayub", "Nabi Zakaria", "Nabi Yahya"], correct: 1 },
    { q: "Nabi Isa AS lahir dari ibu yang bernama?", a: ["Maryam", "Asiyah", "Khadijah", "Fatimah"], correct: 0 },
    { q: "Hari tasyrik jatuh pada tanggal?", a: ["1-3 Dzulhijjah", "10-12 Dzulhijjah", "11-13 Dzulhijjah", "13-15 Dzulhijjah"], correct: 2 },
    { q: "Syarat sah sholat yang pertama adalah?", a: ["Menghadap kiblat", "Suci dari hadats", "Menutup aurat", "Masuk waktu sholat"], correct: 3 },
    { q: "Makna jihad yang paling utama adalah?", a: ["Perang fisik melawan musuh", "Berjuang melawan hawa nafsu", "Berdakwah", "Bekerja keras mencari nafkah"], correct: 1 },
    { q: "Berapa bilangan terbanyak dalam sholat fardhu sehari semalam?", a: ["17 rakaat", "18 rakaat", "19 rakaat", "20 rakaat"], correct: 0 },
    { q: "Umat Islam dilarang memakan daging?", a: ["Ayam", "Kambing", "Babi", "Sapi"], correct: 2 },
    { q: "Menyembelih hewan kurban hukumnya?", a: ["Wajib bagi yang mampu", "Sunah muakkad bagi yang mampu", "Fardhu ain", "Fardhu kifayah"], correct: 1 },
    { q: "Tempat sholat yang paling utama bagi perempuan adalah?", a: ["Masjid", "Mushola", "Di rumah", "Di tempat terbuka"], correct: 2 },
    { q: "Sholat yang dikerjakan ketika hendak menunaikan hajat/keperluan tertentu disebut?", a: ["Sholat istisqa", "Sholat hajat", "Sholat tahajud", "Sholat dhuha"], correct: 1 },
    { q: "Istilah 'nifas' dalam fiqh Islam berkaitan dengan?", a: ["Darah haid", "Darah setelah melahirkan", "Luka pada tubuh", "Sakit perut"], correct: 1 },
    { q: "Golongan yang berhak menerima zakat disebut?", a: ["Muzakki", "Mustahiq", "Amil", "Mualaf"], correct: 1 },
    { q: "Orang yang menunaikan zakat disebut?", a: ["Mustahiq", "Muzakki", "Amil", "Mualaf"], correct: 1 },
    { q: "Pengelola zakat disebut?", a: ["Mustahiq", "Muzakki", "Amil", "Mualaf"], correct: 2 },
    { q: "Orang yang baru masuk Islam disebut?", a: ["Mustahiq", "Muzakki", "Amil", "Mualaf"], correct: 3 },
    { q: "Golongan mustahiq zakat berjumlah?", a: ["6", "7", "8", "9"], correct: 2 },
    { q: "Berapa kali membaca 'Allahu Akbar' saat sholat jenazah?", a: ["3 kali", "4 kali", "5 kali", "7 kali"], correct: 1 },
    { q: "Al-Qur'an diturunkan secara berangsur-angsur selama?", a: ["10 tahun", "20 tahun", "23 tahun", "25 tahun"], correct: 2 },
    { q: "Malam Lailatul Qadar dipercayai terjadi pada malam?", a: ["1-10 Ramadhan", "11-20 Ramadhan", "21-29 Ramadhan (malam-malam ganjil)", "30 Ramadhan"], correct: 2 },
    { q: "Nabi yang mendapat julukan 'Kholilullah' (kekasih Allah) adalah?", a: ["Nabi Muhammad SAW", "Nabi Ibrahim AS", "Nabi Isa AS", "Nabi Musa AS"], correct: 1 },
    { q: "Nabi yang mendapat julukan 'Kalamullah' (yang diajak bicara langsung oleh Allah) adalah?", a: ["Nabi Muhammad SAW", "Nabi Ibrahim AS", "Nabi Isa AS", "Nabi Musa AS"], correct: 3 },
    { q: "Nabi yang mendapat julukan 'Ruhullah' (ruh dari Allah) adalah?", a: ["Nabi Muhammad SAW", "Nabi Ibrahim AS", "Nabi Isa AS", "Nabi Musa AS"], correct: 2 },
    { q: "Ijab dan qabul dalam akad nikah harus dilakukan oleh?", a: ["Pengantin pria dan wali perempuan", "Pengantin pria dan pengantin perempuan", "Orang tua kedua belah pihak", "Saksi-saksi"], correct: 0 },
    { q: "Mahram adalah?", a: ["Orang yang haram dinikahi", "Orang yang boleh dinikahi", "Teman dekat", "Tetangga"], correct: 0 },
    { q: "Wudhu menjadi batal jika?", a: ["Tidur dalam posisi duduk tegak", "Keluar sesuatu dari qubul atau dubur", "Menyentuh mushaf Al-Qur'an", "Berbicara"], correct: 1 },
    { q: "Tayamum dilakukan sebagai pengganti wudhu/mandi wajib ketika?", a: ["Malas", "Tidak ada air atau kondisi tertentu", "Ingin sholat cepat", "Cuaca dingin"], correct: 1 },
    { q: "Media yang digunakan untuk tayamum adalah?", a: ["Air", "Tanah/debu yang suci", "Pasir pantai", "Lumpur"], correct: 1 },
    { q: "Sholat fardu yang apabila dilaksanakan pada waktunya disebut?", a: ["Ada'", "Qadha", "Jamak", "Qashar"], correct: 0 },
    { q: "Sholat fardu yang dilaksanakan di luar waktunya (mengganti) disebut?", a: ["Ada'", "Qadha", "Jamak", "Qashar"], correct: 1 },
    { q: "Menggabungkan dua waktu sholat disebut sholat?", a: ["Ada'", "Qadha", "Jamak", "Qashar"], correct: 2 },
    { q: "Meringkas sholat 4 rakaat menjadi 2 rakaat dalam perjalanan disebut sholat?", a: ["Ada'", "Qadha", "Jamak", "Qashar"], correct: 3 },
    { q: "Bersuci dari hadats besar (junub) dengan cara?", a: ["Berwudhu", "Tayamum saja", "Mandi wajib (mandi junub)", "Cuci tangan saja"], correct: 2 },
    { q: "Hadats kecil dihilangkan dengan cara?", a: ["Berwudhu", "Mandi wajib", "Tayamum wajib", "Istinja saja"], correct: 0 },
    { q: "Istinja adalah?", a: ["Mandi wajib", "Bersuci setelah buang hajat", "Berwudhu sebelum sholat", "Mandi sebelum Jum'at"], correct: 1 },
    { q: "Adab (etika) makan dan minum menurut Islam antara lain?", a: ["Dengan tangan kiri", "Dengan tangan kanan dan membaca bismillah", "Berdiri dan cepat", "Tidak perlu berdoa"], correct: 1 },
    { q: "Shilaturahmi artinya?", a: ["Menghormati orang tua", "Menjaga hubungan persaudaraan/kekeluargaan", "Membantu fakir miskin", "Belajar agama"], correct: 1 },
    { q: "Birrul walidain artinya?", a: ["Berbakti kepada orang tua", "Berbakti kepada guru", "Berbakti kepada bangsa", "Berbakti kepada Allah"], correct: 0 },
    { q: "Amalan yang tidak terputus pahalanya meskipun seseorang telah wafat disebut?", a: ["Shadaqah jariyah, ilmu bermanfaat, doa anak shaleh", "Sholat, puasa, zakat", "Haji, umroh, jihad", "Membaca Al-Qur'an saja"], correct: 0 },
    { q: "Sifat mustahil bagi Allah SWT berjumlah?", a: ["13", "20", "25", "99"], correct: 1 },
    { q: "Mumkinat adalah sifat yang?", a: ["Wajib bagi Allah", "Mustahil bagi Allah", "Boleh ada boleh tidak pada Allah", "Khusus bagi nabi"], correct: 2 },
    { q: "Berapa jumlah sifat wajib bagi rasul?", a: ["2", "4", "6", "8"], correct: 1 },
    { q: "Sifat wajib rasul yang berarti 'benar/jujur' adalah?", a: ["Amanah", "Shiddiq", "Tabligh", "Fathanah"], correct: 1 },
    { q: "Sifat wajib rasul yang berarti 'dapat dipercaya' adalah?", a: ["Amanah", "Shiddiq", "Tabligh", "Fathanah"], correct: 0 },
    { q: "Sifat wajib rasul yang berarti 'menyampaikan' adalah?", a: ["Amanah", "Shiddiq", "Tabligh", "Fathanah"], correct: 2 },
    { q: "Sifat wajib rasul yang berarti 'cerdas' adalah?", a: ["Amanah", "Shiddiq", "Tabligh", "Fathanah"], correct: 3 },
    { q: "Berapa jumlah nabi yang disebutkan dalam Al-Qur'an?", a: ["15", "20", "25", "30"], correct: 2 },
    { q: "Nabi pertama penerima wahyu adalah?", a: ["Nabi Nuh AS", "Nabi Ibrahim AS", "Nabi Adam AS", "Nabi Idris AS"], correct: 2 },
    { q: "Perang Uhud terjadi pada tahun ke berapa Hijriah?", a: ["1 H", "2 H", "3 H", "4 H"], correct: 2 },
    { q: "Piagam Madinah adalah?", a: ["Konstitusi pertama dunia yang dibuat Nabi Muhammad SAW", "Perjanjian damai dengan Romawi", "Aturan perdagangan di Madinah", "Surat dari Nabi kepada raja-raja"], correct: 0 },
    { q: "Fathu Makkah (Pembebasan Mekah) terjadi pada tahun?", a: ["6 H", "7 H", "8 H", "10 H"], correct: 2 },
    { q: "Bulan pertama dalam kalender Hijriah adalah?", a: ["Rajab", "Sya'ban", "Muharram", "Ramadhan"], correct: 2 },
    { q: "Bulan ke-12 dalam kalender Hijriah adalah?", a: ["Ramadhan", "Syawal", "Dzulhijjah", "Dzulqa'dah"], correct: 2 },
    { q: "Ibadah Haji wajib dilaksanakan bagi yang?", a: ["Semua muslim tanpa syarat", "Yang mampu (istitha'ah)", "Hanya yang kaya", "Hanya yang tua"], correct: 1 },
    { q: "Umroh sering disebut sebagai?", a: ["Haji kecil", "Haji besar", "Haji sunah", "Haji wajib"], correct: 0 },
    { q: "Wukuf di Arafah dilaksanakan pada tanggal?", a: ["8 Dzulhijjah", "9 Dzulhijjah", "10 Dzulhijjah", "11 Dzulhijjah"], correct: 1 },
    { q: "Thawaf adalah?", a: ["Berlari-lari kecil antara Shafa dan Marwah", "Mengelilingi Ka'bah 7 kali", "Melempar jumroh", "Wukuf di Arafah"], correct: 1 },
    { q: "Sa'i adalah?", a: ["Berlari-lari kecil antara Shafa dan Marwah 7 kali", "Mengelilingi Ka'bah", "Melempar jumroh", "Wukuf di Arafah"], correct: 0 },
    { q: "Aqiqah adalah?", a: ["Penyembelihan hewan kurban pada Idul Adha", "Penyembelihan hewan saat kelahiran bayi", "Sedekah hari Jum'at", "Pesta pernikahan Islam"], correct: 1 },
    { q: "Jumlah kambing untuk aqiqah anak laki-laki adalah?", a: ["1 ekor", "2 ekor", "3 ekor", "4 ekor"], correct: 1 },
    { q: "Jumlah kambing untuk aqiqah anak perempuan adalah?", a: ["1 ekor", "2 ekor", "3 ekor", "4 ekor"], correct: 0 },
    { q: "Khitan/sunat hukumnya bagi laki-laki adalah?", a: ["Sunah", "Mubah", "Wajib/Fardhu ain", "Makruh"], correct: 2 },
    { q: "Bahasa Al-Qur'an adalah?", a: ["Melayu", "Persia", "Arab", "Ibrani"], correct: 2 },
    { q: "Surah terpendek dalam Al-Qur'an adalah?", a: ["Al-Ikhlas", "Al-Kautsar", "An-Nas", "Al-Falaq"], correct: 1 },
    { q: "Surah terpanjang dalam Al-Qur'an adalah?", a: ["Ali Imran", "An-Nisa", "Al-Baqarah", "Al-Maidah"], correct: 2 },
    { q: "Istilah Makiyyah berarti surah yang diturunkan di?", a: ["Madinah", "Mekah", "Yerusalem", "Thaif"], correct: 1 },
    { q: "Istilah Madaniyyah berarti surah yang diturunkan di?", a: ["Madinah", "Mekah", "Yerusalem", "Thaif"], correct: 0 },
  ],

  kristen: [
    { q: "Kitab suci agama Kristen adalah?", a: ["Al-Qur'an", "Alkitab (Bibel)", "Veda", "Tripitaka"], correct: 1 },
    { q: "Alkitab terdiri dari dua bagian utama, yaitu?", a: ["Buku Doa dan Buku Puji-pujian", "Perjanjian Lama dan Perjanjian Baru", "Kitab Hukum dan Kitab Nubuat", "Injil dan Surat-surat"], correct: 1 },
    { q: "Yesus Kristus lahir di kota?", a: ["Nazaret", "Yerusalem", "Betlehem", "Kapernaum"], correct: 2 },
    { q: "Ibu Yesus Kristus bernama?", a: ["Maria Magdalena", "Maria (ibu Yesus)", "Marta", "Salome"], correct: 1 },
    { q: "Yesus Kristus dibaptis oleh?", a: ["Petrus", "Yohanes Pembaptis", "Paulus", "Andreas"], correct: 1 },
    { q: "Murid Yesus yang mengkhianatinya adalah?", a: ["Petrus", "Yohanes", "Yudas Iskariot", "Tomas"], correct: 2 },
    { q: "Hari kebangkitan Yesus Kristus dirayakan pada perayaan?", a: ["Natal", "Paskah", "Pentakosta", "Epifani"], correct: 1 },
    { q: "Hari kelahiran Yesus Kristus dirayakan pada perayaan?", a: ["Natal (25 Desember)", "Paskah", "Pentakosta", "Epifani"], correct: 0 },
    { q: "Berapa murid Yesus yang dipilih sebagai rasul?", a: ["10", "11", "12", "13"], correct: 2 },
    { q: "Murid Yesus yang dikenal sebagai 'batu karang' gereja adalah?", a: ["Yohanes", "Paulus", "Petrus", "Andreas"], correct: 2 },
    { q: "Siapakah yang menulis sebagian besar surat-surat dalam Perjanjian Baru?", a: ["Petrus", "Yohanes", "Paulus", "Markus"], correct: 2 },
    { q: "Kitab pertama dalam Alkitab adalah?", a: ["Kejadian (Genesis)", "Keluaran", "Mazmur", "Matius"], correct: 0 },
    { q: "Siapakah manusia pertama yang diciptakan Allah menurut Alkitab?", a: ["Kain", "Abel", "Adam dan Hawa", "Nuh"], correct: 2 },
    { q: "Berapa hari menurut Alkitab Allah menciptakan langit dan bumi?", a: ["5 hari", "6 hari", "7 hari", "10 hari"], correct: 1 },
    { q: "Tokoh Alkitab yang membuat bahtera untuk bertahan dari banjir besar adalah?", a: ["Abraham", "Musa", "Nuh", "Daud"], correct: 2 },
    { q: "Tokoh Alkitab yang memimpin bangsa Israel keluar dari Mesir adalah?", a: ["Abraham", "Musa", "Daud", "Salomo"], correct: 1 },
    { q: "Raja Israel yang terkenal dengan kebijaksanaannya adalah?", a: ["Daud", "Saul", "Salomo", "Rehabeam"], correct: 2 },
    { q: "Nabi dalam Alkitab yang ditelan ikan besar adalah?", a: ["Elia", "Yeremia", "Yunus", "Daniel"], correct: 2 },
    { q: "Tokoh Alkitab yang menafsirkan mimpi Firaun adalah?", a: ["Musa", "Yusuf", "Abraham", "Daud"], correct: 1 },
    { q: "Doa yang diajarkan Yesus kepada murid-muridnya disebut?", a: ["Doa Bapa Kami", "Doa Salam Maria", "Doa Rosario", "Doa Syukur"], correct: 0 },
    { q: "Perintah terutama menurut Yesus adalah?", a: ["Jangan membunuh", "Hormati orang tuamu", "Kasihilah Tuhan dan sesamamu", "Jangan mencuri"], correct: 2 },
    { q: "Berapa hukum Taurat yang diterima Musa dari Allah?", a: ["5", "7", "10", "12"], correct: 2 },
    { q: "Tempat Musa menerima Sepuluh Perintah Allah adalah?", a: ["Gunung Sinai", "Gunung Karmel", "Gunung Tabor", "Gunung Zion"], correct: 0 },
    { q: "Injil pertama dalam Perjanjian Baru adalah?", a: ["Markus", "Lukas", "Yohanes", "Matius"], correct: 3 },
    { q: "Ada berapa Injil dalam Perjanjian Baru?", a: ["2", "3", "4", "5"], correct: 2 },
    { q: "Tempat Yesus menghabiskan masa kecilnya adalah?", a: ["Betlehem", "Yerusalem", "Nazaret", "Kapernaum"], correct: 2 },
    { q: "Berapa hari Yesus berpuasa di padang gurun?", a: ["20 hari", "30 hari", "40 hari", "50 hari"], correct: 2 },
    { q: "Siapakah yang menyalibkan Yesus Kristus?", a: ["Orang Yahudi dengan persetujuan Pilatus", "Tentara Romawi atas perintah Herodes", "Yudas Iskariot", "Para imam kepala"], correct: 0 },
    { q: "Apa nama bukit tempat Yesus disalibkan?", a: ["Gunung Zion", "Gunung Sinai", "Golgota (Bukit Tengkorak)", "Taman Getsemani"], correct: 2 },
    { q: "Setelah kebangkitan, berapa lama Yesus berada di bumi sebelum naik ke surga?", a: ["3 hari", "10 hari", "40 hari", "50 hari"], correct: 2 },
    { q: "Hari pencurahan Roh Kudus kepada para murid disebut?", a: ["Natal", "Paskah", "Pentakosta", "Kenaikan"], correct: 2 },
    { q: "Nabi Elia terangkat ke surga dengan?", a: ["Sayap malaikat", "Kereta berapi", "Angin topan", "Awan"], correct: 1 },
    { q: "Dalam Perjanjian Lama, siapakah yang bertarung melawan raksasa Goliat?", a: ["Saul", "Salomo", "Daud", "Yonatan"], correct: 2 },
    { q: "Abraham dipanggil keluar dari kota?", a: ["Yerusalem", "Babel", "Ur di Kasdim", "Mesir"], correct: 2 },
    { q: "Istri Abraham bernama?", a: ["Ribka", "Hagar", "Sara", "Lea"], correct: 2 },
    { q: "Anak perjanjian Abraham dan Sara bernama?", a: ["Ismail", "Ishak", "Yakub", "Esau"], correct: 1 },
    { q: "Yakub memiliki berapa putra?", a: ["10", "11", "12", "13"], correct: 2 },
    { q: "Nama lain Yakub yang diberikan Allah adalah?", a: ["Abraham", "Israel", "Yudah", "Lewi"], correct: 1 },
    { q: "Siapakah yang menulis Kitab Wahyu (Apokalipsis)?", a: ["Paulus", "Petrus", "Yohanes", "Lukas"], correct: 2 },
    { q: "Bagian Alkitab yang berisi puisi dan nyanyian pujian adalah?", a: ["Kejadian", "Mazmur", "Amsal", "Pengkhotbah"], correct: 1 },
    { q: "Mujizat pertama Yesus adalah?", a: ["Menyembuhkan orang buta", "Membangkitkan Lazarus", "Mengubah air menjadi anggur di Kana", "Memberi makan 5000 orang"], correct: 2 },
    { q: "Kisah tentang anak yang hilang (perumpamaan) diceritakan di Injil?", a: ["Matius", "Markus", "Lukas", "Yohanes"], correct: 2 },
    { q: "Yesus membangkitkan siapa dari kematian yang paling terkenal?", a: ["Yairus", "Lazarus", "Petrus", "Marta"], correct: 1 },
    { q: "Tempat Yesus berdoa sebelum ditangkap adalah?", a: ["Gunung Zion", "Golgota", "Taman Getsemani", "Gunung Tabor"], correct: 2 },
    { q: "Siapakah murid Yesus yang menyangkali-Nya tiga kali?", a: ["Yohanes", "Yudas", "Petrus", "Tomas"], correct: 2 },
    { q: "Pembaptisan dalam Kristen melambangkan?", a: ["Permohonan dosa diampuni", "Kelahiran kembali dan menjadi milik Kristus", "Masuk anggota gereja saja", "Dewasa secara rohani"], correct: 1 },
    { q: "Perjamuan Kudus (Ekaristi) dalam Kristen memperingati?", a: ["Kelahiran Yesus", "Kematian dan kebangkitan Yesus", "Baptisan Yesus", "Kenaikan Yesus"], correct: 1 },
    { q: "Siapakah yang menulis Injil Lukas dan Kisah Para Rasul?", a: ["Lukas, seorang tabib", "Paulus", "Petrus", "Yohanes"], correct: 0 },
    { q: "Kitab terakhir dalam Alkitab adalah?", a: ["Yudas", "Wahyu (Apokalipsis)", "Ibrani", "1 Yohanes"], correct: 1 },
    { q: "Gereja pertama setelah Pentakosta berdiri di?", a: ["Roma", "Antiokia", "Yerusalem", "Korintus"], correct: 2 },
    { q: "Orang pertama yang menjadi martir Kristen adalah?", a: ["Paulus", "Stefanus", "Petrus", "Yakobus"], correct: 1 },
    { q: "Konsep Tritunggal (Trinitas) dalam Kristen terdiri dari?", a: ["Allah Bapa, Roh Kudus, dan Yesus", "Allah Bapa, Putra (Yesus), dan Roh Kudus", "Tiga Allah yang berbeda", "Allah, Malaikat, dan Manusia"], correct: 1 },
    { q: "Dalam Perjanjian Baru, 'Logos' (Firman) yang menjadi manusia merujuk kepada?", a: ["Roh Kudus", "Yesus Kristus", "Paulus", "Yohanes Pembaptis"], correct: 1 },
    { q: "Surat Paulus yang pertama dalam Perjanjian Baru secara urutan adalah?", a: ["Roma", "1 Korintus", "Galatia", "Efesus"], correct: 0 },
    { q: "Tanah yang dijanjikan Allah kepada Abraham dan keturunannya adalah?", a: ["Mesir", "Babel", "Kanaan", "Arab"], correct: 2 },
    { q: "Berapa tahun bangsa Israel mengembara di padang gurun setelah keluar dari Mesir?", a: ["20 tahun", "30 tahun", "40 tahun", "50 tahun"], correct: 2 },
    { q: "Yosua memimpin Israel masuk ke?", a: ["Mesir", "Babel", "Kanaan", "Asyur"], correct: 2 },
    { q: "Pemimpin pertama kerajaan Israel adalah?", a: ["Daud", "Saul", "Salomo", "Rehabeam"], correct: 1 },
    { q: "Siapakah yang membangun Bait Allah (Kenisah) pertama di Yerusalem?", a: ["Daud", "Saul", "Salomo", "Rehabeam"], correct: 2 },
    { q: "Nama kitab yang berisi kebijaksanaan dan amsal Salomo adalah?", a: ["Mazmur", "Amsal (Proverbs)", "Pengkhotbah", "Kidung Agung"], correct: 1 },
    { q: "Nabi yang dikenal sebagai 'nabi besar' dalam PL, penulis kitab terpanjang adalah?", a: ["Yesaya", "Yeremia", "Yehezkiel", "Daniel"], correct: 0 },
    { q: "Daniel dilempar ke gua singa karena?", a: ["Mencuri", "Tetap berdoa kepada Allah", "Menghina raja", "Melanggar hukum negara"], correct: 1 },
    { q: "Perayaan Kristen yang memperingati kenaikan Yesus ke surga disebut?", a: ["Natal", "Paskah", "Hari Kenaikan Tuhan", "Pentakosta"], correct: 2 },
    { q: "Kata 'Amin' yang sering diucapkan dalam doa Kristen berarti?", a: ["Selesai", "Tolong", "Sungguh/Demikianlah", "Terima kasih"], correct: 2 },
    { q: "Dalam Kristen, apa itu 'anugerah' (grace)?", a: ["Usaha manusia untuk menyelamatkan diri", "Pemberian keselamatan dari Allah yang tidak layak diterima manusia", "Hukum yang harus ditaati", "Ibadah mingguan"], correct: 1 },
    { q: "Siapakah orang Samaria yang baik hati dalam perumpamaan Yesus?", a: ["Seorang imam yang menolong orang luka", "Orang Lewi yang menolong", "Orang Samaria yang menolong orang yang dirampok", "Murid Yesus"], correct: 2 },
    { q: "Dalam Khotbah di Bukit, Yesus mengajarkan tentang?", a: ["Cara berdoa saja", "Cara berpuasa saja", "Ucapan Bahagia dan etika Kerajaan Allah", "Cara membayar pajak"], correct: 2 },
    { q: "Kitab Kejadian menceritakan?", a: ["Kehidupan Yesus", "Awal mula penciptaan dan sejarah leluhur Israel", "Perjalanan Paulus", "Akhir zaman"], correct: 1 },
    { q: "Musa menemukan Sepuluh Perintah tertulis di?", a: ["Papyrus", "Dua loh batu", "Kulit hewan", "Tanah liat"], correct: 1 },
    { q: "Pelangi dalam Alkitab adalah tanda perjanjian antara Allah dan?", a: ["Abraham", "Musa", "Nuh", "Daud"], correct: 2 },
    { q: "Siapakah yang mengurapi Daud menjadi raja?", a: ["Saul", "Samuel", "Natan", "Elia"], correct: 1 },
    { q: "Kidung Agung dalam Alkitab ditulis oleh?", a: ["Daud", "Musa", "Salomo", "Yesaya"], correct: 2 },
    { q: "Istilah 'Mesias' berarti?", a: ["Raja yang agung", "Nabi besar", "Yang diurapi / Penyelamat", "Imam besar"], correct: 2 },
    { q: "Ester dalam Alkitab adalah seorang?", a: ["Nabi perempuan", "Ratu yang menyelamatkan bangsa Yahudi", "Istri imam besar", "Perempuan yang menjadi hakim"], correct: 1 },
    { q: "Rut dalam Alkitab terkenal karena?", a: ["Keberaniannya berperang", "Kesetiaannya kepada ibu mertuanya Naomi", "Kebijaksanaannya memerintah", "Kemampuannya bernubuat"], correct: 1 },
    { q: "Yerusalem disebut sebagai kota?", a: ["Perdagangan", "Suci / Kota Kudus", "Militer", "Akademis"], correct: 1 },
    { q: "Gelar 'Anak Allah' dalam konteks Kristen mengacu kepada?", a: ["Semua manusia yang beriman", "Yesus Kristus secara khusus", "Para nabi", "Malaikat"], correct: 1 },
    { q: "Dalam Perjanjian Baru, siapakah yang pertama kali menyambut Yesus sebagai Mesias?", a: ["Para imam", "Para murid", "Simeon dan Hana di Bait Allah", "Herodes"], correct: 2 },
    { q: "Pasal terkenal tentang kasih dalam surat Paulus terdapat dalam?", a: ["Roma pasal 8", "1 Korintus pasal 13", "Efesus pasal 6", "Filipi pasal 4"], correct: 1 },
    { q: "Yesus berkata 'Akulah jalan, kebenaran, dan hidup' dalam Injil?", a: ["Matius", "Markus", "Lukas", "Yohanes"], correct: 3 },
    { q: "Siapakah yang memberi makan 5000 orang dengan 5 roti dan 2 ikan?", a: ["Musa", "Elia", "Yesus", "Petrus"], correct: 2 },
    { q: "Paulus sebelum bertobat bernama?", a: ["Stefanus", "Saulus", "Silas", "Silvanus"], correct: 1 },
    { q: "Paulus mengalami pertobatan dalam perjalanan ke?", a: ["Yerusalem", "Antiokia", "Damaskus", "Roma"], correct: 2 },
    { q: "Siapakah yang menemani Paulus dalam perjalanan misi pertamanya?", a: ["Petrus", "Barnabas", "Titus", "Timotius"], correct: 1 },
    { q: "Dalam Perjanjian Baru, gereja pertama di luar Yerusalem yang kuat adalah di?", a: ["Roma", "Antiokia", "Efesus", "Korintus"], correct: 1 },
    { q: "Siapakah yang menulis Injil Markus?", a: ["Markus sendiri, murid Petrus", "Paulus", "Yohanes", "Lukas"], correct: 0 },
    { q: "Kisah Para Rasul menceritakan tentang?", a: ["Kehidupan Yesus", "Penyebaran gereja mula-mula dan Roh Kudus", "Akhir zaman", "Kehidupan nabi-nabi PL"], correct: 1 },
    { q: "Dalam Injil Yohanes, tanda (mujizat) pertama Yesus terjadi di?", a: ["Betlehem", "Yerusalem", "Kana Galilea", "Kapernaum"], correct: 2 },
    { q: "Keselamatan dalam Kristen diperoleh melalui?", a: ["Perbuatan baik semata", "Iman kepada Yesus Kristus", "Membayar dosa", "Ibadah yang rajin saja"], correct: 1 },
    { q: "Perumpamaan tentang Bapa yang baik hati (Anak yang Hilang) ada di Injil?", a: ["Matius", "Markus", "Lukas", "Yohanes"], correct: 2 },
    { q: "Hari ibadah utama umat Kristen pada umumnya adalah?", a: ["Sabtu", "Minggu (Hari Tuhan)", "Jumat", "Senin"], correct: 1 },
    { q: "Gereja Ortodoks Timur dan Gereja Katolik Roma resmi berpisah pada tahun?", a: ["1054 M", "1517 M", "1648 M", "1800 M"], correct: 0 },
    { q: "Reformasi Protestan dimulai oleh Martin Luther pada tahun?", a: ["1417 M", "1517 M", "1617 M", "1717 M"], correct: 1 },
    { q: "Injil Yohanes dimulai dengan kalimat?", a: ["Pada mulanya Allah menciptakan", "Inilah silsilah Yesus Kristus", "Pada mulanya adalah Firman", "Ada seorang yang diutus Allah"], correct: 2 },
    { q: "Siapakah Melkisedek dalam Perjanjian Lama?", a: ["Raja Babel", "Raja dan imam Yerusalem yang memberkati Abraham", "Nabi besar", "Hakim Israel"], correct: 1 },
    { q: "Bacaan Yohanes 3:16 berbunyi?", a: ["Karena begitu besar kasih Allah akan dunia ini, sehingga Ia telah mengaruniakan Anak-Nya yang tunggal...", "Allah adalah kasih", "Yesus Kristus sama, baik kemarin maupun hari ini dan sampai selama-lamanya", "Percayalah kepada Tuhan Yesus Kristus dan kamu akan selamat"], correct: 0 },
    { q: "Dalam Alkitab, 'Logos' yang ada pada mulanya sebelum penciptaan adalah konsep dari Injil?", a: ["Matius", "Markus", "Lukas", "Yohanes"], correct: 3 },
    { q: "Siapakah hakim perempuan dalam Alkitab yang memimpin Israel?", a: ["Ester", "Rut", "Debora", "Hana"], correct: 2 },
    { q: "Epifani adalah perayaan Kristen yang memperingati?", a: ["Kelahiran Yesus", "Penampakan Yesus kepada orang Majus/Pembaptisan Yesus", "Kebangkitan Yesus", "Kenaikan Yesus"], correct: 1 },
    { q: "Adventus adalah masa?", a: ["Setelah Natal", "Persiapan menyambut Natal", "Setelah Paskah", "Sebelum Pentakosta"], correct: 1 },
    { q: "Dalam 10 Perintah Allah, hukum ke-4 berbunyi?", a: ["Jangan membunuh", "Kuduskan hari Sabat", "Jangan berzina", "Hormati ayah dan ibumu"], correct: 1 },
    { q: "Dalam 10 Perintah Allah, hukum ke-5 berbunyi?", a: ["Jangan membunuh", "Kuduskan hari Sabat", "Jangan berzina", "Hormati ayah dan ibumu"], correct: 3 },
    { q: "Alkitab pertama kali dicetak menggunakan mesin cetak oleh?", a: ["Martin Luther", "Johannes Gutenberg", "William Tyndale", "John Wycliffe"], correct: 1 },
    { q: "Siapakah yang menerjemahkan Alkitab ke dalam bahasa Latin (Vulgata)?", a: ["Augustinus", "Origenes", "Hieronimus (Jerome)", "Ambrosius"], correct: 2 },
    { q: "Bunga Easter (Lily Paskah) melambangkan?", a: ["Kematian Kristus", "Kebangkitan dan kemurnian Kristus", "Kelahiran Kristus", "Kenaikan Kristus"], correct: 1 },
    { q: "Dalam Kristen, sakramen yang dilakukan saat seseorang bergabung dengan gereja dewasa disebut?", a: ["Baptisan", "Perjamuan Kudus", "Krisma/Sidi/Konfirmasi", "Pengurapan"], correct: 2 },
    { q: "Siapakah yang mengurapi kaki Yesus dengan minyak wangi yang mahal?", a: ["Maria ibu Yesus", "Maria Magdalena atau Maria adik Lazarus", "Marta", "Salome"], correct: 1 },
    { q: "Tanda salib dalam Kristen melambangkan?", a: ["Keselamatan melalui kematian Yesus di kayu salib", "Lambang gereja Katolik saja", "Tanda berkat saja", "Permohonan perlindungan"], correct: 0 },
    { q: "Nabi Yesaya bernubuat tentang Mesias yang akan lahir dari seorang?", a: ["Janda", "Perawan", "Ratu", "Imam"], correct: 1 },
    { q: "Berapa banyak saudara Yesuf (anak Yakub) yang pergi ke Mesir mencari makanan?", a: ["8", "10", "12", "15"], correct: 1 },
    { q: "Kota Roma dalam Perjanjian Baru berperan sebagai?", a: ["Pusat Yahudi", "Pusat Kekaisaran yang mempengaruhi penyebaran Injil", "Kota suci Kristen", "Tempat Yesus mengajar"], correct: 1 },
    { q: "Mesias yang dijanjikan Allah kepada Adam dan Hawa setelah kejatuhan disebut sebagai?", a: ["Mujizat pembebasan", "Protoevangelium (janji keselamatan pertama)", "Perjanjian Nuh", "Perjanjian Abraham"], correct: 1 },
    { q: "Kitab Mazmur ke-23 terkenal dengan ayat pertamanya?", a: ["Puji Tuhan, segala bangsa", "Tuhan adalah gembalaku", "Berbahagialah orang yang tidak berjalan", "Langit menceritakan kemuliaan Allah"], correct: 1 },
    { q: "Siapakah yang menemani Musa di Sinai dan menjadi penerusnya?", a: ["Kaleb", "Harun", "Yosua", "Pinehas"], correct: 2 },
    { q: "Nabi Elia dalam PL mengalami burnout rohani dan dikuatkan oleh malaikat di?", a: ["Padang gurun Sinai", "Gunung Karmel", "Gunung Horeb", "Lembah Yordan"], correct: 2 },
    { q: "Siapakah yang menulis sebagian besar Kitab Mazmur?", a: ["Musa", "Salomo", "Daud", "Asaf"], correct: 2 },
    { q: "Konsep 'lahir baru' (born again) dalam Injil Yohanes disampaikan Yesus kepada?", a: ["Petrus", "Nikodemus", "Maria", "Zakhaeus"], correct: 1 },
    { q: "Paulus menulis surat kepada jemaat di kota mana yang banyak dipengaruhi filsafat Yunani?", a: ["Roma", "Galatia", "Korintus", "Efesus"], correct: 2 },
    { q: "Kejatuhan Yerusalem dan Bait Allah kedua terjadi pada tahun?", a: ["70 M", "100 M", "135 M", "200 M"], correct: 0 },
    { q: "Simbol Kristen awal berupa ikan (Ichthus) melambangkan?", a: ["Yesus Kristus Putra Allah Juruselamat", "Baptisan dalam air", "Mujizat penggandaan ikan", "Pekerjaan para nelayan murid Yesus"], correct: 0 },
  ],

  katolik: [
    { q: "Pemimpin tertinggi Gereja Katolik disebut?", a: ["Kardinal", "Uskup", "Paus", "Pastor"], correct: 2 },
    { q: "Tempat tinggal resmi Paus berada di?", a: ["Roma, Italia", "Vatikan", "Yerusalem", "Konstantinopel"], correct: 1 },
    { q: "Sakramen dalam Gereja Katolik berjumlah?", a: ["5", "6", "7", "9"], correct: 2 },
    { q: "Sakramen pertama yang diterima seorang Katolik biasanya adalah?", a: ["Krisma", "Ekaristi", "Baptis", "Pengakuan Dosa"], correct: 2 },
    { q: "Ekaristi dalam Gereja Katolik dirayakan dalam perayaan?", a: ["Kebaktian", "Misa Kudus", "Kebangunan Rohani", "Sidang Agung"], correct: 1 },
    { q: "Doa Rosario dalam Katolik merenungkan kehidupan?", a: ["Para Santo/Santa", "Yesus Kristus dan Bunda Maria", "Para Rasul", "Para Paus"], correct: 1 },
    { q: "Pesta Maria Dikandung Tanpa Noda Dosa dirayakan pada?", a: ["15 Agustus", "8 Desember", "25 Maret", "1 Januari"], correct: 1 },
    { q: "Pesta Maria Diangkat ke Surga dirayakan pada?", a: ["15 Agustus", "8 Desember", "25 Maret", "1 Januari"], correct: 0 },
    { q: "Pesta Kabar Sukacita (Annunciasi) dirayakan pada?", a: ["15 Agustus", "8 Desember", "25 Maret", "1 Januari"], correct: 2 },
    { q: "Konsili Vatikan II berlangsung pada tahun?", a: ["1945-1947", "1950-1952", "1962-1965", "1970-1972"], correct: 2 },
    { q: "Dogma 'Infalibilitas Paus' (ketidakdapatan salah Paus) ditetapkan pada Konsili?", a: ["Trente", "Vatikan I", "Vatikan II", "Nicea"], correct: 1 },
    { q: "Patron gereja perdana yang menjadi dasar Gereja Katolik adalah?", a: ["Santo Paulus", "Santo Yohanes", "Santo Petrus", "Santo Yakobus"], correct: 2 },
    { q: "Dalam Misa Katolik, bagian pertama disebut?", a: ["Liturgi Sabda", "Liturgi Ekaristi", "Ritus Pembuka", "Doa Pembuka"], correct: 2 },
    { q: "Injil dibacakan dalam bagian misa?", a: ["Ritus Pembuka", "Liturgi Sabda", "Liturgi Ekaristi", "Ritus Penutup"], correct: 1 },
    { q: "Transubstansiasi dalam Katolik berarti?", a: ["Roti dan anggur tetap sebagai simbol saja", "Roti dan anggur benar-benar berubah menjadi Tubuh dan Darah Kristus", "Persekutuan rohani saja", "Peringatan kematian Kristus saja"], correct: 1 },
    { q: "Sakramen Tobat (Pengakuan Dosa) dalam Gereja Katolik dilakukan kepada?", a: ["Langsung kepada Allah", "Imam (Bapa Pengakuan)", "Uskup saja", "Diakon"], correct: 1 },
    { q: "Sakramen Krisma (Penguatan) memberikan?", a: ["Penghapusan dosa", "Penguatan Roh Kudus untuk menjadi prajurit Kristus", "Keselamatan awal", "Status imam"], correct: 1 },
    { q: "Imamat (Tahbisan) dalam Katolik terdiri dari berapa tingkat?", a: ["2 tingkat", "3 tingkat (Diakon, Imam, Uskup)", "4 tingkat", "5 tingkat"], correct: 1 },
    { q: "Perkawinan Kudus dalam Gereja Katolik pada dasarnya bersifat?", a: ["Bisa cerai jika ada alasan", "Tak terceraikan (indissolubilitas)", "Bisa diulang kapan saja", "Hanya sipil saja"], correct: 1 },
    { q: "Pengurapan Orang Sakit (dulu disebut Perminyakan Terakhir) diberikan kepada?", a: ["Hanya orang yang sekarat saja", "Orang yang sakit serius atau lanjut usia", "Semua orang setiap tahun", "Hanya anak-anak"], correct: 1 },
    { q: "Siapakah Santo pelindung Italia dan penggagas Ordo Fransiskan?", a: ["Santo Dominikus", "Santo Agustinus", "Santo Fransiskus dari Assisi", "Santo Benediktus"], correct: 2 },
    { q: "Ordo Dominikan didirikan oleh?", a: ["Santo Fransiskus", "Santo Dominikus", "Santo Benediktus", "Santo Ignatius"], correct: 1 },
    { q: "Serikat Yesus (Yesuit) didirikan oleh?", a: ["Santo Fransiskus Xavier", "Santo Petrus Kanisius", "Santo Ignatius dari Loyola", "Santo Roberto Bellarmino"], correct: 2 },
    { q: "Doa 'Salam Maria' (Ave Maria) diawali dengan kata-kata?", a: ["Salam Maria, penuh rahmat", "Maria Bunda Allah", "Ave Maria, Mater Dei", "Salam Ratu, Bunda belaskasihan"], correct: 0 },
    { q: "Doa 'Salam Ratu' (Salve Regina) adalah?", a: ["Doa pembuka Misa", "Doa penutup Rosario", "Doa sebelum makan", "Doa mohon pertobatan"], correct: 1 },
    { q: "Liturgi Jam (Breviari) adalah?", a: ["Doa harian resmi Gereja yang terdiri dari beberapa jam doa", "Doa sebelum Misa", "Buku panduan imam", "Kumpulan nyanyian liturgi"], correct: 0 },
    { q: "Katekismus dalam Gereja Katolik adalah?", a: ["Buku peraturan pastor", "Kompendium ajaran iman Katolik", "Kitab hukum Gereja", "Buku doa Misa"], correct: 1 },
    { q: "Hukum Kanonik (Kitab Hukum Kanonik) terakhir direvisi pada tahun?", a: ["1917", "1963", "1983", "2000"], correct: 2 },
    { q: "Mater Ecclesiae berarti?", a: ["Bunda Gereja (gelar Maria)", "Bapa Gereja", "Guru Gereja", "Pilar Gereja"], correct: 0 },
    { q: "Triduum Paskah terdiri dari?", a: ["Kamis Putih, Jumat Agung, Sabtu Suci / Malam Paskah", "Minggu Palma, Kamis Putih, Jumat Agung", "Rabu Abu, Kamis Putih, Jumat Agung", "Jumat Agung, Sabtu Suci, Minggu Paskah"], correct: 0 },
    { q: "Rabu Abu menandai dimulainya?", a: ["Masa Adven", "Masa Prapaskah (40 hari)", "Masa Biasa", "Masa Natal"], correct: 1 },
    { q: "Masa Adven berlangsung selama?", a: ["2 minggu", "3 minggu", "4 minggu", "5 minggu"], correct: 2 },
    { q: "Setelah Konsili Nicea I (325 M), doktrin yang disepakati tentang Yesus adalah?", a: ["Yesus hanyalah manusia biasa", "Yesus adalah ciptaan Allah", "Yesus sehakikat dengan Allah Bapa (homoousios)", "Yesus lebih rendah dari Bapa"], correct: 2 },
    { q: "Konsili Efesus (431 M) menetapkan Maria sebagai?", a: ["Bunda Allah (Theotokos)", "Ratu Surga", "Mediatrix (Pengantara)", "Bunda Gereja"], correct: 0 },
    { q: "Siapakah Bapa Gereja yang menulis 'Confessiones' dan 'De Civitate Dei'?", a: ["Hieronimus", "Ambrosius", "Gregorius Agung", "Agustinus dari Hippo"], correct: 3 },
    { q: "Ensiklik adalah?", a: ["Surat pastoral Uskup kepada umatnya", "Surat edaran resmi dari Paus kepada seluruh Gereja", "Hukum Gereja", "Doa resmi Paus"], correct: 1 },
    { q: "Paus pertama dalam sejarah Gereja Katolik adalah?", a: ["Santo Paulus", "Santo Yohanes", "Santo Petrus", "Santo Linus"], correct: 2 },
    { q: "Siapakah Paus yang mengumpulkan Konsili Vatikan II?", a: ["Paus Pius XII", "Paus Yohanes XXIII", "Paus Paulus VI", "Paus Yohanes Paulus II"], correct: 1 },
    { q: "Sistine Chapel (Kapel Sistina) terkenal dengan lukisan langit-langitnya karya?", a: ["Leonardo da Vinci", "Rafael", "Michelangelo", "Botticelli"], correct: 2 },
    { q: "Konklaf adalah?", a: ["Pertemuan para Uskup sedunia", "Pemilihan Paus baru oleh para Kardinal", "Sidang pengadilan Gereja", "Perayaan jubileum"], correct: 1 },
    { q: "Asap putih saat Konklaf berarti?", a: ["Belum ada Paus terpilih", "Paus baru telah terpilih", "Pemilihan dibatalkan", "Sedang berdoa"], correct: 1 },
    { q: "Yubileum (Tahun Suci) dalam Gereja Katolik dirayakan setiap?", a: ["10 tahun", "20 tahun", "25 tahun", "50 tahun / 25 tahun tergantung jenis"], correct: 3 },
    { q: "Gereja yang didirikan di atas makam Santo Petrus di Roma adalah?", a: ["Basilika Santo Yohanes Lateran", "Basilika Santo Paulus di Luar Tembok", "Basilika Santo Petrus di Vatikan", "Santa Maria Maggiore"], correct: 2 },
    { q: "Simbol IHS yang sering terlihat di gereja Katolik adalah singkatan dari?", a: ["Iesus Hominum Salvator (Yesus Penyelamat Manusia)", "In Hoc Signo", "Inri", "Iesus Hikmat Sejati"], correct: 0 },
    { q: "INRI yang tertulis di atas salib Yesus adalah singkatan dari?", a: ["Iesus Nazarenus Rex Iudaeorum (Yesus Orang Nazaret Raja Orang Yahudi)", "Iesus Natus Rex Israel", "In Nomine Regis Infiniti", "Iesus Noster Redemptor Infinitus"], correct: 0 },
    { q: "Dalam Gereja Katolik, imam tidak boleh menikah berdasarkan disiplin?", a: ["Selibat (Celibacy)", "Hukum ilahi", "Hukum kanonik khusus", "Keputusan Paus saja"], correct: 0 },
    { q: "Devosi Jalan Salib (Via Crucis) terdiri dari berapa perhentian?", a: ["10", "12", "14", "16"], correct: 2 },
    { q: "Pengakuan iman dalam Misa menggunakan 'Syahadat' yang disebut?", a: ["Doa Bapa Kami", "Kredo Nicea-Konstantinopel atau Kredo Apostolik", "Doa Salam Maria", "Doa Aku Percaya saja"], correct: 1 },
    { q: "Dalam hierarki Gereja Katolik, jabatan di bawah Uskup adalah?", a: ["Paus", "Kardinal", "Imam (Presbiter)", "Diakon"], correct: 2 },
    { q: "Dokumen Konsili Vatikan II yang mengatur hubungan Gereja dengan agama-agama lain disebut?", a: ["Lumen Gentium", "Gaudium et Spes", "Nostra Aetate", "Dei Verbum"], correct: 2 },
    { q: "Konstitusi Dogmatis Konsili Vatikan II tentang Gereja disebut?", a: ["Lumen Gentium", "Gaudium et Spes", "Sacrosanctum Concilium", "Dei Verbum"], correct: 0 },
    { q: "Konstitusi Pastoral tentang 'Gereja di Dunia Modern' disebut?", a: ["Lumen Gentium", "Gaudium et Spes", "Nostra Aetate", "Ad Gentes"], correct: 1 },
    { q: "Bunda Teresa dari Kalkuta berasal dari negara?", a: ["India", "Albania", "Italia", "Polandia"], correct: 1 },
    { q: "Paus Yohanes Paulus II berasal dari negara?", a: ["Italia", "Jerman", "Polandia", "Spanyol"], correct: 2 },
    { q: "Paus Fransiskus (saat ini) berasal dari negara?", a: ["Italia", "Spanyol", "Argentina", "Brazil"], correct: 2 },
    { q: "Kanonisasi adalah proses?", a: ["Pengangkatan Uskup baru", "Penetapan seseorang sebagai Santo/Santa oleh Paus", "Pernikahan kudus", "Pengudusan gereja baru"], correct: 1 },
    { q: "Beatifikasi dalam proses kanonisasi berarti?", a: ["Sudah menjadi Santo resmi", "Dinyatakan 'Terberkati' sebagai langkah menuju kanonisasi", "Dinyatakan suci oleh uskup setempat", "Meninggal sebagai martir"], correct: 1 },
    { q: "Purgatorium dalam ajaran Katolik adalah?", a: ["Neraka sementara", "Tempat pemurnian sebelum masuk surga", "Surga tingkat bawah", "Tempat orang yang belum dibaptis"], correct: 1 },
    { q: "Indulgensi dalam ajaran Katolik adalah?", a: ["Izin berbuat dosa", "Pengampunan hukuman temporal atas dosa yang sudah diampuni", "Penghapusan semua dosa", "Keselamatan gratis"], correct: 1 },
    { q: "Siapakah yang memprovokasi perdebatan tentang Indulgensi dan memicu Reformasi?", a: ["Yohanes Calvin", "Martin Luther", "Huldrych Zwingli", "John Knox"], correct: 1 },
    { q: "Katedral biasanya merupakan gereja?", a: ["Terbesar di setiap kota", "Gereja yang memiliki 'cathedra' (kursi Uskup)", "Gereja nasional", "Gereja pusat Paus"], correct: 1 },
    { q: "Basilika Minor berbeda dari gereja biasa karena memiliki?", a: ["Ukuran yang lebih besar", "Hak istimewa liturgi dan arsitektur tertentu yang diakui Paus", "Imam lebih banyak", "Relik Santo yang lebih banyak"], correct: 1 },
    { q: "Kongregasi dalam hierarki Vatikan adalah?", a: ["Kelompok umat di paroki", "Lembaga pemerintahan Gereja (setara kementerian)", "Kumpulan biarawan", "Dewan para Uskup"], correct: 1 },
    { q: "Siapakah pendiri Ordo Benediktin?", a: ["Santo Fransiskus", "Santo Agustinus", "Santo Benediktus dari Nursia", "Santo Dominikus"], correct: 2 },
    { q: "Moto Santo Benediktus yang terkenal adalah?", a: ["Paupertas et Humilitas", "Ora et Labora (Berdoa dan Bekerja)", "In Hoc Signo Vinces", "Laudetur Iesus Christus"], correct: 1 },
    { q: "Kitab Hukum Kanonik (Codex Iuris Canonici) pertama kali diterbitkan pada tahun?", a: ["1870", "1917", "1963", "1983"], correct: 1 },
    { q: "Konsili Trente (1545-1563) merupakan tanggapan Gereja Katolik terhadap?", a: ["Invasi Islam", "Reformasi Protestan", "Skisma Timur-Barat", "Kekuasaan raja-raja Eropa"], correct: 1 },
    { q: "Dalam liturgi Katolik, warna liturgi untuk masa Adven adalah?", a: ["Merah", "Putih", "Hijau", "Ungu/Violet"], correct: 3 },
    { q: "Warna liturgi untuk hari Pentakosta adalah?", a: ["Putih", "Merah", "Hijau", "Ungu"], correct: 1 },
    { q: "Warna liturgi untuk Masa Biasa dalam kalender liturgi adalah?", a: ["Putih", "Ungu", "Hijau", "Merah"], correct: 2 },
    { q: "Warna liturgi untuk Natal dan Paskah adalah?", a: ["Putih/Emas", "Merah", "Hijau", "Ungu"], correct: 0 },
    { q: "Siapakah dokter Gereja perempuan pertama yang ditetapkan oleh Paus Paulus VI?", a: ["Santa Teresa dari Avila dan Santa Katarina dari Siena", "Santa Bernadette Soubirous", "Santa Teresius dari Lisieux", "Santa Hildegard dari Bingen"], correct: 0 },
    { q: "Penampakan Bunda Maria di Lourdes, Prancis terjadi kepada?", a: ["Santa Teresa", "Bernadette Soubirous", "Lucia dos Santos", "Catarina Emmerich"], correct: 1 },
    { q: "Penampakan Bunda Maria di Fatima, Portugal terjadi pada tahun?", a: ["1854", "1879", "1917", "1950"], correct: 2 },
    { q: "Siapakah yang mendirikan Misi Kerahiman Ilahi dan memopulerkan devosi Kerahiman Ilahi?", a: ["Santa Teresa dari Avila", "Santa Faustina Kowalska", "Santa Teresius dari Lisieux", "Bunda Teresa"], correct: 1 },
    { q: "Angelus adalah doa yang?", a: ["Diucapkan saat Misa", "Diucapkan 3 kali sehari (pagi, tengah hari, sore) menghormati Inkarnasi", "Hanya diucapkan pada hari Minggu", "Doa resmi Paus saja"], correct: 1 },
    { q: "Gereja Ortodoks Timur memisahkan diri dari Roma dalam peristiwa yang disebut?", a: ["Reformasi Protestan", "Skisma Besar (1054)", "Konsili Khalsedon (451)", "Konsili Nicea II (787)"], correct: 1 },
    { q: "Dalam Misa, homili adalah?", a: ["Doa Syukur Agung", "Renungan imam tentang Kitab Suci", "Doa Bapa Kami bersama", "Persembahan roti dan anggur"], correct: 1 },
    { q: "Doa Syukur Agung (Anafora) dalam Misa Katolik adalah?", a: ["Doa pembuka Misa", "Doa inti Misa di mana konsekrasi terjadi", "Doa setelah komuni", "Doa penutup Misa"], correct: 1 },
    { q: "Konsekrasi dalam Misa terjadi ketika?", a: ["Imam masuk", "Imam membacakan Sabda Institusi (kata-kata Yesus) atas roti dan anggur", "Umat komuni", "Misa dimulai"], correct: 1 },
    { q: "Adorasi (Adorasi Sakramen Mahakudus) adalah devosi di mana umat?", a: ["Bernyanyi bersama", "Berdoa di hadapan Sakramen Mahakudus yang dipamerkan dalam monstrans", "Membaca Alkitab bersama", "Mengaku dosa"], correct: 1 },
    { q: "Novena adalah?", a: ["Doa selama 3 hari berturut-turut", "Doa selama 9 hari berturut-turut", "Doa selama 40 hari", "Doa selama sebulan"], correct: 1 },
    { q: "Siapakah Santo pelindung Gereja Universal?", a: ["Santo Petrus", "Santo Paulus", "Santo Yoseph (suami Maria)", "Santo Yohanes Rasul"], correct: 2 },
    { q: "Dogma Immaculata Conceptio (Dikandung Tanpa Noda) didefinisikan secara resmi oleh Paus?", a: ["Paus Leo XIII", "Paus Pius IX", "Paus Pius XII", "Paus Yohanes XXIII"], correct: 1 },
    { q: "Dogma Assumptio (Diangkat ke Surga) didefinisikan secara resmi oleh Paus?", a: ["Paus Leo XIII", "Paus Pius IX", "Paus Pius XII", "Paus Yohanes XXIII"], correct: 2 },
    { q: "Relik dalam Gereja Katolik adalah?", a: ["Gambar orang kudus", "Sisa-sisa tubuh atau benda yang berkaitan dengan seorang Santo", "Kitab doa kuno", "Benda yang diberkati Paus"], correct: 1 },
    { q: "Siapakah pelindung para misionaris yang terkenal?", a: ["Santo Petrus", "Santo Dominikus", "Santo Fransiskus Xaverius", "Santo Ignatius Loyola"], correct: 2 },
    { q: "Pertobatan Saulus menjadi Paulus terjadi dalam perjalanan ke?", a: ["Yerusalem", "Damaskus", "Roma", "Antiokia"], correct: 1 },
    { q: "Gereja Katolik menetapkan kanon Alkitab secara resmi pada Konsili?", a: ["Nicea", "Konstantinopel", "Efesus", "Hippo dan Kartago, dikonfirmasi Trente"], correct: 3 },
    { q: "Deuterokanonika (buku-buku yang ada di Alkitab Katolik tapi tidak di Protestan) berjumlah?", a: ["5 buku", "7 buku + bagian tambahan 2 kitab", "10 buku", "12 buku"], correct: 1 },
    { q: "Siapakah yang menjadi paus pertama dari Amerika?", a: ["Tidak ada", "Paus Fransiskus dari Argentina (Amerika Selatan)", "Paus dari Meksiko", "Paus dari Brazil"], correct: 1 },
    { q: "Siapakah Paus yang memimpin Gereja selama Perang Dunia II?", a: ["Paus Pius X", "Paus Benediktus XV", "Paus Pius XII", "Paus Yohanes XXIII"], correct: 2 },
    { q: "Santo Tomas Aquinas terkenal sebagai?", a: ["Pendiri ordo Fransiskan", "Teolog besar yang menulis Summa Theologiae", "Martir pertama Gereja", "Paus abad pertengahan"], correct: 1 },
    { q: "Anamnesis dalam Misa Katolik adalah?", a: ["Kenangan/peringatan akan Paskah Kristus yang dirayakan kembali", "Doa untuk orang yang meninggal", "Lagu pujian setelah komuni", "Kata pembuka Misa"], correct: 0 },
    { q: "Epiklesis dalam Doa Syukur Agung adalah?", a: ["Permohonan agar Roh Kudus mengubah roti dan anggur", "Doa syukur atas ciptaan", "Pengakuan dosa sebelum Misa", "Doa untuk para pemimpin Gereja"], correct: 0 },
    { q: "Ite Missa Est (atau variannya) di akhir Misa berarti?", a: ["Beginilah Misa kudus", "Pergilah, Misa telah selesai", "Terpujilah Allah", "Berjagalah dalam kasih"], correct: 1 },
    { q: "Gereja Katolik mengakui Tradisi Suci dan Kitab Suci sebagai?", a: ["Kitab Suci lebih penting dari Tradisi", "Tradisi lebih penting dari Kitab Suci", "Keduanya merupakan sumber Wahyu Allah yang setara", "Keduanya tidak penting karena hati nurani yang utama"], correct: 2 },
    { q: "Sensus Fidelium dalam Gereja Katolik berarti?", a: ["Sensus perasa dalam liturgi", "Kepekaan iman yang dimiliki seluruh umat beriman", "Hitung-hitungan suara dalam sinode", "Survei kepuasan umat"], correct: 1 },
    { q: "Santo pelindung Indonesia secara tidak resmi sering dikaitkan dengan?", a: ["Santo Petrus", "Santo Fransiskus Xaverius", "Santo Yoseph", "Santo Benediktus"], correct: 1 },
    { q: "Keuskupan dipimpin oleh?", a: ["Pastor", "Diakon", "Uskup", "Kardinal"], correct: 2 },
    { q: "Paroki dipimpin oleh?", a: ["Uskup", "Imam Paroki (Pastor Paroki)", "Diakon", "Prodiakon"], correct: 1 },
    { q: "Biarawan/biarawati yang mengucapkan kaul (janji) adalah mereka yang?", a: ["Hanya menjadi sukarelawan gereja", "Mengikat diri dengan kaul kemiskinan, selibat, dan ketaatan", "Hanya bekerja di sekolah Katolik", "Hanya berdoa di gereja"], correct: 1 },
    { q: "Tertullianus adalah tokoh penting Gereja awal dari wilayah?", a: ["Roma", "Alexandria", "Kartago, Afrika Utara", "Antiokia"], correct: 2 },
    { q: "Origenes adalah teolog Gereja awal dari?", a: ["Roma", "Alexandria, Mesir", "Kartago", "Konstantinopel"], correct: 1 },
    { q: "Konsili Nicea I (325 M) terutama menanggapi ajaran sesat?", a: ["Gnostisisme", "Nestorianisme", "Arianisme (Arius menyangkal keilahian Kristus)", "Donatisme"], correct: 2 },
    { q: "Konsili Khalsedon (451 M) menetapkan bahwa Kristus memiliki?", a: ["Satu hakikat (Monofisisme)", "Dua hakikat (ilahi dan manusiawi) dalam satu Pribadi", "Tiga hakikat", "Tidak ada hakikat"], correct: 1 },
    { q: "Monstrans digunakan dalam liturgi Katolik untuk?", a: ["Menyimpan Alkitab", "Memperlihatkan Hosti Kudus (Tubuh Kristus) dalam adorasi", "Tempat air suci", "Wadah minyak sakramental"], correct: 1 },
    { q: "Tabernakulum dalam gereja Katolik adalah?", a: ["Tempat duduk imam", "Tempat menyimpan Sakramen Mahakudus", "Bak baptis", "Meja altar"], correct: 1 },
    { q: "Lampu merah (atau lilin) yang selalu menyala di depan Tabernakel melambangkan?", a: ["Ingatan akan orang meninggal", "Kehadiran Kristus dalam Sakramen Mahakudus", "Cahaya Roh Kudus", "Lambang semangat umat"], correct: 1 },
    { q: "Siapakah Paus yang mengucilkan Martin Luther?", a: ["Paus Klemens VII", "Paus Leo X", "Paus Paulus III", "Paus Julius II"], correct: 1 },
    { q: "Dalam Syahadat (Kredo), kata 'Katolik' berarti?", a: ["Gereja Roma saja", "Universal / Menyeluruh", "Taat kepada Paus", "Gereja tertua"], correct: 1 },
    { q: "Ekumene dalam konteks Gereja Katolik berarti?", a: ["Pertemuan para Uskup sedunia", "Gerakan menuju persatuan semua orang Kristen", "Pertemuan dengan agama-agama lain", "Kongres Gereja Katolik"], correct: 1 },
    { q: "Agape dalam tradisi Gereja awal merujuk kepada?", a: ["Perjamuan kasih bersama umat Kristen awal", "Nama lain Ekaristi saja", "Doa pagi hari", "Tanda damai dalam Misa"], correct: 0 },
    { q: "Septuaginta (LXX) adalah?", a: ["Terjemahan Alkitab ke bahasa Latin", "Terjemahan Perjanjian Lama ke bahasa Yunani", "Kumpulan tulisan Bapa Gereja", "Versi Alkitab yang dipakai Protestanisme"], correct: 1 },
    { q: "Apokhrifa / Deuterokanonika dalam Alkitab Katolik termasuk kitab?", a: ["Kolose, Efesus, Filemon", "Tobit, Yudit, 1-2 Makabe, Sirakh, Kebijaksanaan, Barukh", "Yesaya, Yeremia, Yehezkiel", "Matius, Markus, Lukas, Yohanes"], correct: 1 },
  ],

  hindu: [
    { q: "Kitab suci agama Hindu adalah?", a: ["Al-Qur'an", "Alkitab", "Weda", "Tripitaka"], correct: 2 },
    { q: "Konsep Tuhan Yang Maha Esa dalam agama Hindu disebut?", a: ["Allah", "Brahman", "Wisnu", "Siwa"], correct: 1 },
    { q: "Trinitas Hindu (Trimurti) terdiri dari?", a: ["Brahma, Wisnu, Siwa", "Indra, Waruna, Agni", "Rama, Kresna, Siwa", "Ganesha, Durga, Siwa"], correct: 0 },
    { q: "Dewa pencipta dalam Trimurti Hindu adalah?", a: ["Wisnu", "Siwa", "Brahma", "Indra"], correct: 2 },
    { q: "Dewa pemelihara dalam Trimurti Hindu adalah?", a: ["Brahma", "Siwa", "Indra", "Wisnu"], correct: 3 },
    { q: "Dewa pelebur/penghancur dalam Trimurti Hindu adalah?", a: ["Brahma", "Wisnu", "Siwa", "Indra"], correct: 2 },
    { q: "Konsep reinkarnasi dalam Hindu disebut?", a: ["Karma", "Dharma", "Samsara", "Moksha"], correct: 2 },
    { q: "Konsep hukum sebab-akibat perbuatan dalam Hindu disebut?", a: ["Dharma", "Karma", "Moksha", "Atman"], correct: 1 },
    { q: "Tujuan tertinggi dalam Hindu yang berarti 'pembebasan jiwa' adalah?", a: ["Karma", "Dharma", "Samsara", "Moksha"], correct: 3 },
    { q: "Jiwa individu dalam Hindu disebut?", a: ["Brahman", "Atman", "Karma", "Dharma"], correct: 1 },
    { q: "Kitab Weda yang tertua dan paling pokok adalah?", a: ["Yajur Weda", "Sama Weda", "Atharwa Weda", "Reg Weda"], correct: 3 },
    { q: "Kitab Weda terdiri dari berapa bagian pokok?", a: ["2", "3", "4", "5"], correct: 2 },
    { q: "Upanisad adalah bagian dari Weda yang berisi tentang?", a: ["Upacara ritual", "Filsafat dan hakikat Tuhan, jiwa, dan alam semesta", "Nyanyian pujian", "Mantra magis"], correct: 1 },
    { q: "Bagavad Gita adalah bagian dari epik?", a: ["Ramayana", "Mahabharata", "Purana", "Upanisad"], correct: 1 },
    { q: "Bhagavad Gita berisi percakapan antara?", a: ["Rama dan Hanuman", "Wisnu dan Brahma", "Kresna dan Arjuna", "Siwa dan Parwati"], correct: 2 },
    { q: "Epik Hindu yang menceritakan kisah Rama adalah?", a: ["Mahabharata", "Purana", "Ramayana", "Bhagavad Gita"], correct: 2 },
    { q: "Istri Dewa Rama dalam Ramayana bernama?", a: ["Durga", "Dewi Sri", "Sita", "Parwati"], correct: 2 },
    { q: "Raksasa yang menculik Sita dalam Ramayana adalah?", a: ["Kumbakarna", "Rawana", "Hanoman", "Indrajit"], correct: 1 },
    { q: "Dewa monyet yang setia kepada Rama adalah?", a: ["Ganesha", "Garuda", "Hanoman", "Nandi"], correct: 2 },
    { q: "Garuda adalah kendaraan (wahana) dari Dewa?", a: ["Brahma", "Siwa", "Wisnu", "Indra"], correct: 2 },
    { q: "Nandi (lembu jantan) adalah wahana dari Dewa?", a: ["Brahma", "Wisnu", "Siwa", "Indra"], correct: 2 },
    { q: "Angsa (hamsa) adalah wahana dari Dewa?", a: ["Brahma", "Wisnu", "Siwa", "Indra"], correct: 0 },
    { q: "Dewa yang berkepala gajah dalam Hindu adalah?", a: ["Brahma", "Ganesha", "Kartikeya", "Hanoman"], correct: 1 },
    { q: "Ganesha adalah putra dari Dewa?", a: ["Wisnu", "Brahma", "Siwa dan Parwati", "Indra"], correct: 2 },
    { q: "Sistem kasta dalam masyarakat Hindu terdiri dari berapa kasta utama (Warna)?", a: ["3", "4", "5", "6"], correct: 1 },
    { q: "Kasta Brahmana dalam Hindu terdiri dari golongan?", a: ["Ksatria (prajurit/raja)", "Brahmana (pendeta/sarjana)", "Waisya (pedagang/petani)", "Sudra (pelayan)"], correct: 1 },
    { q: "Kasta Ksatria dalam Hindu terdiri dari golongan?", a: ["Brahmana", "Ksatria (prajurit/penguasa)", "Waisya", "Sudra"], correct: 1 },
    { q: "Empat tujuan hidup (Catur Purusartha) dalam Hindu adalah?", a: ["Dharma, Artha, Kama, Moksha", "Karma, Dharma, Samsara, Moksha", "Satya, Dharma, Shanti, Prema", "Yoga, Meditasi, Bhakti, Puja"], correct: 0 },
    { q: "Empat jalan menuju Moksha (Catur Yoga) dalam Hindu salah satunya adalah?", a: ["Hatha Yoga, Raja Yoga, Karma Yoga, Jnana Yoga", "Bhakti Yoga, Karma Yoga, Jnana Yoga, Raja Yoga", "Kundalini Yoga, Bhakti Yoga, Mantra Yoga, Yantra Yoga", "Semua jawaban kurang tepat"], correct: 1 },
    { q: "Hari raya Hindu yang merayakan kemenangan kebaikan atas kejahatan (Rama mengalahkan Rawana) adalah?", a: ["Siwaratri", "Nyepi", "Saraswati", "Diwali/Deepawali"], correct: 3 },
    { q: "Hari Raya Nyepi adalah?", a: ["Tahun Baru Masehi", "Tahun Baru Saka Hindu (Hari Penyepian)", "Hari Kemenangan Kebaikan", "Hari Pemuja Saraswati"], correct: 1 },
    { q: "Dewi ilmu pengetahuan dalam Hindu adalah?", a: ["Laksmi", "Durga", "Parwati", "Saraswati"], correct: 3 },
    { q: "Dewi kemakmuran dan keberuntungan dalam Hindu adalah?", a: ["Saraswati", "Durga", "Kali", "Laksmi"], correct: 3 },
    { q: "Dewi yang bersifat keras dan pejuang (shakti Siwa) adalah?", a: ["Laksmi", "Saraswati", "Durga / Kali", "Radha"], correct: 2 },
    { q: "Om (Aum) dalam Hindu adalah?", a: ["Nama Dewa Brahma", "Suara suci/mantra yang melambangkan alam semesta dan Brahman", "Judul kitab suci", "Nama surga"], correct: 1 },
    { q: "Puja dalam Hindu adalah?", a: ["Upacara pernikahan", "Ritual pemujaan kepada Tuhan/dewa", "Kitab hukum", "Sistem kasta"], correct: 1 },
    { q: "Mantra dalam Hindu adalah?", a: ["Tarian upacara", "Kata-kata/suara sakral yang diulang dalam meditasi/ritual", "Gambar suci", "Kurban hewan"], correct: 1 },
    { q: "Yantra dalam Hindu adalah?", a: ["Diagram geometris sakral yang digunakan untuk meditasi/ritual", "Tarian suci", "Kata-kata mantra", "Alat musik suci"], correct: 0 },
    { q: "Tantra dalam Hindu adalah?", a: ["Sistem ajaran dan praktik ritual/meditasi esoteris", "Seni tari Hindu", "Jenis kitab Weda", "Sistem kasta"], correct: 0 },
    { q: "Panca Sradha dalam Hindu Bali adalah lima keyakinan, salah satunya adalah?", a: ["Percaya kepada Tuhan (Ida Sang Hyang Widhi)", "Percaya kepada alam semesta saja", "Percaya kepada karma saja", "Percaya kepada sistem kasta"], correct: 0 },
    { q: "Tri Murti dalam konteks Hindu Bali adalah?", a: ["Brahma, Wisnu, Siwa sebagai perwujudan Ida Sang Hyang Widhi", "Tiga alam semesta", "Tiga upacara pokok", "Tiga jenis kurban"], correct: 0 },
    { q: "Ngaben adalah upacara dalam Hindu Bali yang berkaitan dengan?", a: ["Pernikahan", "Kelahiran bayi", "Pembakaran jenazah (kremasi)", "Panen raya"], correct: 2 },
    { q: "Upacara Potong Gigi (Metatah) dalam Hindu Bali melambangkan?", a: ["Dewasa secara fisik", "Menghilangkan sifat-sifat buruk manusia (sad ripu)", "Masuk kasta lebih tinggi", "Tanda pernikahan"], correct: 1 },
    { q: "Sad Ripu dalam Hindu adalah enam musuh dalam diri manusia, salah satunya adalah?", a: ["Kama (hawa nafsu)", "Dharma", "Bakti", "Karma baik"], correct: 0 },
    { q: "Tri Hita Karana dalam Hindu Bali adalah tiga hubungan harmonis, yaitu?", a: ["Manusia-Tuhan, Manusia-Manusia, Manusia-Alam", "Tubuh-Pikiran-Jiwa", "Karma-Dharma-Moksha", "Brahma-Wisnu-Siwa"], correct: 0 },
    { q: "Odalan dalam Hindu Bali adalah?", a: ["Upacara kematian", "Hari jadi / peringatan pendirian pura (setiap 210 hari)", "Upacara pernikahan", "Upacara potong gigi"], correct: 1 },
    { q: "Canang Sari adalah?", a: ["Nama tarian Bali", "Sarana persembahan/sesajen dalam Hindu Bali", "Kitab suci Hindu Bali", "Doa pembuka upacara"], correct: 1 },
    { q: "Tirta dalam Hindu Bali adalah?", a: ["Nama dewa air", "Air suci yang diberkati dalam upacara", "Sastra suci", "Lambang Tuhan"], correct: 1 },
    { q: "Padmasana adalah?", a: ["Nama tarian suci", "Tempat pemujaan/shrine untuk Ida Sang Hyang Widhi Wasa", "Upacara besar Hindu", "Posisi meditasi"], correct: 1 },
    { q: "Pura Besakih di Bali dikenal sebagai?", a: ["Pura kecil di desa", "Pura Agung (Ibu dari semua pura di Bali)", "Pura di tepi pantai", "Pura untuk dewi laut"], correct: 1 },
    { q: "Konsep Rwa Bhineda dalam Hindu Bali adalah?", a: ["Dua kekuatan yang berlawanan namun saling melengkapi (baik-buruk)", "Dua dewa utama", "Dua kitab suci utama", "Dua jenis upacara"], correct: 0 },
    { q: "Catur Weda adalah?", a: ["Empat filsuf Hindu", "Empat bagian kitab Weda (Reg, Yajur, Sama, Atharwa)", "Empat tingkatan yoga", "Empat dewa utama"], correct: 1 },
    { q: "Brahmanda berarti?", a: ["Tempat para Brahmin", "Telur/bola kosmik yang melambangkan alam semesta", "Nama kitab suci", "Raja para Dewa"], correct: 1 },
    { q: "Konsep Ahimsa dalam Hindu berarti?", a: ["Kebenaran", "Tidak menyakiti makhluk hidup (non-kekerasan)", "Pemujaan dewa", "Penghancuran kejahatan"], correct: 1 },
    { q: "Satya dalam Hindu berarti?", a: ["Keteguhan", "Kebenaran/kejujuran", "Cinta kasih", "Non-kekerasan"], correct: 1 },
    { q: "Tokoh yang mempopulerkan filsafat Advaita Vedanta (Non-dualisme) adalah?", a: ["Ramanuja", "Madhwa", "Adi Shankara", "Vivekananda"], correct: 2 },
    { q: "Mahatma Gandhi mengembangkan konsep Satyagraha yang berarti?", a: ["Perlawanan senjata", "Kekuatan/keteguhan kebenaran (perlawanan tanpa kekerasan)", "Hak kemerdekaan", "Kemandirian ekonomi"], correct: 1 },
    { q: "Kresna adalah awatara (penjelmaan) dari Dewa?", a: ["Brahma", "Siwa", "Wisnu", "Indra"], correct: 2 },
    { q: "Rama adalah awatara ke berapa dari Dewa Wisnu?", a: ["6", "7", "8", "9"], correct: 1 },
    { q: "Kresna adalah awatara ke berapa dari Dewa Wisnu?", a: ["6", "7", "8", "9"], correct: 2 },
    { q: "Dashawatara adalah?", a: ["10 awatara/penjelmaan Dewa Wisnu", "10 dewa Hindu", "10 upacara pokok", "10 kitab suci"], correct: 0 },
    { q: "Awatara pertama Wisnu yang berwujud ikan adalah?", a: ["Kurma (kura-kura)", "Matsya (ikan)", "Waraha (babi hutan)", "Narasingha (manusia-singa)"], correct: 1 },
    { q: "Siwa dalam aspek penciptaannya melakukan tarian kosmis yang disebut?", a: ["Tandawa", "Bharatanatyam", "Kuchipudi", "Kathak"], correct: 0 },
    { q: "Lingga dan Yoni dalam Hindu melambangkan?", a: ["Dua kitab suci", "Prinsip maskulin (Siwa) dan feminin (Parwati) yang mencipta", "Dua kasta utama", "Dua planet utama"], correct: 1 },
    { q: "Sapta Rsi adalah?", a: ["Tujuh planet suci", "Tujuh orang bijak suci dalam tradisi Weda", "Tujuh tarian suci", "Tujuh dewa air"], correct: 1 },
    { q: "Ashram dalam Hindu adalah?", a: ["Kuil", "Tempat pertapaan/komunitas spiritual di bawah bimbingan guru", "Ritual kurban", "Festival Hindu"], correct: 1 },
    { q: "Guru dalam Hindu memiliki peran?", a: ["Hanya mengajarkan teks", "Membimbing murid secara spiritual menuju pencerahan", "Memimpin upacara saja", "Memungut biaya pengajaran"], correct: 1 },
    { q: "Chakra dalam konsep spiritual Hindu adalah?", a: ["Senjata Wisnu", "Pusat energi spiritual dalam tubuh manusia", "Simbol roda dharma", "Festival Hindu"], correct: 1 },
    { q: "Kundalini dalam Hindu adalah?", a: ["Nama dewa ular", "Energi spiritual laten di dasar tulang belakang", "Mantra tertentu", "Jenis meditasi"], correct: 1 },
    { q: "Surga tertinggi dalam Hindu untuk penganut Wisnu disebut?", a: ["Kailash", "Swarga", "Vaikuntha", "Brahmaloka"], correct: 2 },
    { q: "Kailash adalah tempat tinggal?", a: ["Wisnu", "Brahma", "Siwa", "Indra"], correct: 2 },
    { q: "Sungai suci yang paling utama dalam Hindu adalah?", a: ["Yamuna", "Gangga (Ganga)", "Saraswati", "Sindhu"], correct: 1 },
    { q: "Kumbh Mela adalah?", a: ["Festival musik Hindu", "Ziarah massal terbesar di dunia yang dilakukan di tepi sungai suci", "Upacara kematian massal", "Festival panen"], correct: 1 },
    { q: "Konsep waktu kosmis Hindu (Yuga) terdiri dari berapa zaman?", a: ["2", "3", "4", "5"], correct: 2 },
    { q: "Zaman terbaik dan termulia dalam konsep Yuga Hindu adalah?", a: ["Kali Yuga", "Dwapara Yuga", "Treta Yuga", "Satya/Krita Yuga"], correct: 3 },
    { q: "Zaman sekarang menurut Hindu berada dalam?", a: ["Satya Yuga", "Treta Yuga", "Dwapara Yuga", "Kali Yuga"], correct: 3 },
    { q: "Vastu Shastra dalam Hindu adalah?", a: ["Tari suci", "Ilmu arsitektur/tata ruang berdasarkan prinsip Hindu", "Kitab hukum", "Sistem meditasi"], correct: 1 },
    { q: "Dalam Hindu, apa yang dimaksud dengan 'Sanathana Dharma'?", a: ["Nama kitab suci", "Nama lain untuk agama Hindu (hukum/dharma yang kekal abadi)", "Nama dewa tertentu", "Festival tahunan"], correct: 1 },
    { q: "Bindi (titik merah) di dahi wanita Hindu melambangkan?", a: ["Tanda pernikahan saja", "Titik energi ketiga (ajna chakra) atau tanda keberuntungan", "Tanda kasta tertentu saja", "Tanda dukacita"], correct: 1 },
    { q: "Salam/sapaan dalam Hindu adalah?", a: ["Namaste (Saya menghormati cahaya ilahi dalam dirimu)", "Namo Buddhaya", "Jai Hind", "Shalom"], correct: 0 },
    { q: "Panca Yadnya dalam Hindu Bali adalah lima upacara pokok, salah satunya adalah?", a: ["Dewa Yadnya (upacara untuk Tuhan/dewa)", "Dharma Yadnya", "Karma Yadnya", "Bhakti Yadnya"], correct: 0 },
    { q: "Manusa Yadnya dalam Panca Yadnya adalah?", a: ["Upacara untuk Tuhan", "Upacara untuk manusia (sejak dalam kandungan hingga meninggal)", "Upacara untuk leluhur", "Upacara untuk alam"], correct: 1 },
    { q: "Pitra Yadnya dalam Panca Yadnya adalah?", a: ["Upacara untuk Tuhan", "Upacara untuk manusia", "Upacara untuk leluhur/roh nenek moyang", "Upacara untuk alam/tumbuhan"], correct: 2 },
    { q: "Bhuta Yadnya dalam Panca Yadnya adalah?", a: ["Upacara untuk Tuhan", "Upacara untuk manusia", "Upacara untuk leluhur", "Upacara untuk Bhuta Kala / keseimbangan alam"], correct: 3 },
    { q: "Rsi Yadnya dalam Panca Yadnya adalah?", a: ["Upacara untuk Tuhan", "Upacara penghormatan kepada para rsi/pendeta/guru kerohanian", "Upacara untuk manusia", "Upacara untuk alam"], correct: 1 },
    { q: "Kawi adalah?", a: ["Nama dewa", "Bahasa Jawa Kuno yang digunakan dalam sastra Hindu Jawa", "Jenis meditasi", "Upacara Hindu Jawa"], correct: 1 },
    { q: "Candi Prambanan di Indonesia adalah kuil Hindu yang didedikasikan untuk?", a: ["Brahma saja", "Wisnu saja", "Siwa saja", "Trimurti (Brahma, Wisnu, Siwa)"], correct: 3 },
    { q: "Candi Borobudur adalah candi?", a: ["Hindu", "Buddha", "Hindu-Buddha", "Islam"], correct: 1 },
    { q: "Agama Hindu masuk ke Indonesia diperkirakan pada abad?", a: ["1-2 M", "4-5 M", "7-8 M", "10-11 M"], correct: 0 },
    { q: "Kerajaan Hindu pertama di Indonesia adalah?", a: ["Sriwijaya", "Majapahit", "Kutai", "Tarumanagara"], correct: 2 },
    { q: "Prasasti Yupa dari Kerajaan Kutai menggunakan bahasa?", a: ["Jawa Kuno", "Melayu Kuno", "Sansekerta", "Tamil"], correct: 2 },
    { q: "Mpu Tantular adalah pujangga Hindu dari kerajaan?", a: ["Kutai", "Tarumanagara", "Sriwijaya", "Majapahit"], correct: 3 },
    { q: "Kitab Sutasoma karya Mpu Tantular terkenal dengan semboyan?", a: ["Gemah Ripah Loh Jinawi", "Bhinneka Tunggal Ika", "Tut Wuri Handayani", "Hamemayu Hayuning Bawana"], correct: 1 },
    { q: "Raja Majapahit yang terkenal dengan Sumpah Palapa-nya adalah?", a: ["Raden Wijaya", "Hayam Wuruk", "Gajah Mada", "Kertanagara"], correct: 2 },
    { q: "Patih Majapahit yang terkenal adalah?", a: ["Raden Wijaya", "Hayam Wuruk", "Gajah Mada", "Adityawarman"], correct: 2 },
    { q: "Persatuan dalam perbedaan 'Bhinneka Tunggal Ika' berasal dari kitab?", a: ["Ramayana", "Mahabharata", "Sutasoma", "Arjunawiwaha"], correct: 2 },
    { q: "Sanghyang Widhi Wasa adalah sebutan untuk Tuhan Yang Maha Esa dalam?", a: ["Hindu Jawa", "Hindu Bali", "Hindu India", "Hindu Sunda"], correct: 1 },
    { q: "Trisandya adalah doa yang diucapkan oleh umat Hindu Bali sebanyak?", a: ["1 kali sehari", "2 kali sehari", "3 kali sehari", "5 kali sehari"], correct: 2 },
    { q: "Waisak (Waisaka) juga merupakan hari suci dalam?", a: ["Hindu saja", "Buddha saja", "Hindu dan Buddha", "Jainisme"], correct: 2 },
    { q: "Surya adalah Dewa?", a: ["Bulan", "Matahari", "Angin", "Petir"], correct: 1 },
    { q: "Indra dalam Hindu adalah Dewa?", a: ["Perang dan hujan/badai/petir (raja para dewa)", "Matahari", "Api", "Angin"], correct: 0 },
    { q: "Agni dalam Hindu adalah Dewa?", a: ["Air", "Angin", "Api", "Bumi"], correct: 2 },
    { q: "Waruna dalam Hindu adalah Dewa?", a: ["Api", "Air dan samudra", "Langit dan hukum kosmis", "Angin"], correct: 2 },
    { q: "Bayu dalam Hindu adalah Dewa?", a: ["Api", "Air", "Bumi", "Angin"], correct: 3 },
    { q: "Dewi Sri dalam kebudayaan Jawa/Bali adalah Dewi?", a: ["Ilmu pengetahuan", "Kemakmuran dan padi/kesuburan", "Kematian", "Laut"], correct: 1 },
    { q: "Istilah 'Puja Tri Sandya' merujuk kepada?", a: ["Tiga jenis upacara besar", "Doa tiga waktu dalam sehari umat Hindu Bali", "Tiga kitab suci utama", "Tiga dewa utama"], correct: 1 },
    { q: "Moksha dalam Hindu dapat dicapai melalui?", a: ["Karma Yoga (jalan perbuatan)", "Bhakti Yoga (jalan cinta/pengabdian)", "Jnana Yoga (jalan pengetahuan)", "Semua cara tersebut"], correct: 3 },
    { q: "Rig Weda berisi tentang?", a: ["Mantra-mantra untuk upacara korban", "Nyanyian pujian kepada para Dewa", "Mantra-mantra sihir dan pengobatan", "Melodi nyanyian suci"], correct: 1 },
    { q: "Yajur Weda berisi tentang?", a: ["Nyanyian pujian kepada Dewa", "Mantra untuk upacara korban (yajna)", "Mantra sihir", "Melodi nyanyian"], correct: 1 },
    { q: "Sama Weda berisi tentang?", a: ["Nyanyian pujian", "Mantra upacara korban", "Mantra sihir", "Melodi nyanyian liturgi yang diambil dari Rig Weda"], correct: 3 },
    { q: "Atharwa Weda berisi tentang?", a: ["Nyanyian pujian", "Mantra upacara korban", "Mantra untuk pengobatan, sihir putih, dan kehidupan sehari-hari", "Melodi liturgi"], correct: 2 },
    { q: "Bhagwad Gita dalam bahasa Sansekerta berarti?", a: ["Nyanyian Tuhan", "Ajaran Wisnu", "Kisah Kresna", "Jalan Keselamatan"], correct: 0 },
    { q: "Siapakah penulis epos Mahabharata menurut tradisi Hindu?", a: ["Valmiki", "Vyasa (Wiyasa)", "Narada", "Suka"], correct: 1 },
    { q: "Siapakah penulis epos Ramayana menurut tradisi Hindu?", a: ["Vyasa", "Narada", "Valmiki", "Tulsidas"], correct: 2 },
    { q: "Pandawa Lima dalam Mahabharata terdiri dari, salah satunya?", a: ["Arjuna, saudara tengah Pandawa", "Duryudana, kakak Pandawa", "Karna, musuh Pandawa", "Drona, guru Pandawa"], correct: 0 },
    { q: "Kurukshetra adalah nama?", a: ["Kota suci Hindu", "Medan perang antara Pandawa dan Kurawa", "Raja besar Hindu", "Nama kitab suci"], correct: 1 },
  ],

  buddha: [
    { q: "Pendiri agama Buddha adalah?", a: ["Brahma", "Wisnu", "Sidharta Gautama", "Mahawira"], correct: 2 },
    { q: "Nama asli Sang Buddha sebelum mencapai pencerahan adalah?", a: ["Dewadatta", "Ananda", "Sidharta Gautama", "Mahakassapa"], correct: 2 },
    { q: "Kitab suci agama Buddha adalah?", a: ["Weda", "Alkitab", "Tripitaka", "Al-Qur'an"], correct: 2 },
    { q: "Tiga permata (Triratna) dalam Buddha adalah?", a: ["Buddha, Dharma, Sangha", "Buddha, Karma, Nirvana", "Dharma, Karma, Sangha", "Buddha, Nirvana, Karma"], correct: 0 },
    { q: "Nirvana dalam Buddha adalah?", a: ["Surga", "Keadaan bebas dari penderitaan dan siklus kelahiran kembali", "Karma baik", "Tahap meditasi"], correct: 1 },
    { q: "Empat Kebenaran Mulia (Catur Arya Satya) yang pertama adalah?", a: ["Ada jalan menuju penghentian penderitaan", "Penderitaan (Dukkha) adalah bagian dari kehidupan", "Ada penghentian penderitaan", "Penyebab penderitaan adalah keinginan"], correct: 1 },
    { q: "Empat Kebenaran Mulia yang keempat adalah?", a: ["Penderitaan ada", "Penyebab penderitaan", "Penghentian penderitaan mungkin", "Jalan Mulia Berunsur Delapan menuju penghentian penderitaan"], correct: 3 },
    { q: "Jalan Mulia Berunsur Delapan (Ariya Atthangika Magga) terdiri dari berapa unsur?", a: ["5", "6", "7", "8"], correct: 3 },
    { q: "Penyebab penderitaan menurut Buddha adalah?", a: ["Dosa/kesalahan masa lalu", "Keinginan/keserakahan (Tanha)", "Takdir dari Tuhan", "Hukum alam semesta"], correct: 1 },
    { q: "Tempat kelahiran Sidharta Gautama adalah?", a: ["Bodh Gaya, India", "Sarnath, India", "Lumbini, Nepal", "Kushinagar, India"], correct: 2 },
    { q: "Di mana Sang Buddha mencapai pencerahan?", a: ["Lumbini", "Sarnath", "Bodh Gaya (di bawah pohon Bodhi)", "Kushinagar"], correct: 2 },
    { q: "Di mana Sang Buddha pertama kali mengajarkan Dharma?", a: ["Lumbini", "Sarnath (Taman Rusa/Deer Park)", "Bodh Gaya", "Kushinagar"], correct: 1 },
    { q: "Di mana Sang Buddha mencapai Parinirvana (meninggal)?", a: ["Lumbini", "Sarnath", "Bodh Gaya", "Kushinagar"], correct: 3 },
    { q: "Sangha dalam Buddha adalah?", a: ["Kitab suci", "Komunitas para biksu/biksuni dan umat Buddha", "Tempat suci", "Ajaran Buddha"], correct: 1 },
    { q: "Biksu dalam Buddha adalah?", a: ["Umat awam Buddha", "Biarawan/pertapa Buddha", "Pemimpin tertinggi Buddha", "Guru dharma awam"], correct: 1 },
    { q: "Lima Sila (Pancasila Buddhis) adalah lima aturan moral, salah satunya adalah?", a: ["Rajin bekerja", "Tidak membunuh makhluk hidup", "Berdana ke semua orang", "Meditasi setiap hari"], correct: 1 },
    { q: "Karma dalam Buddha berarti?", a: ["Takdir yang sudah ditentukan", "Hukum sebab-akibat dari setiap perbuatan, pikiran, dan ucapan", "Sistem kasta", "Penderitaan hidup"], correct: 1 },
    { q: "Samsara dalam Buddha adalah?", a: ["Keselamatan abadi", "Siklus kelahiran, kematian, dan kelahiran kembali", "Meditasi mendalam", "Nirvana yang tertunda"], correct: 1 },
    { q: "Hari raya Buddha yang memperingati kelahiran, pencerahan, dan kematian Buddha adalah?", a: ["Asadha", "Kathina", "Vihara", "Waisak (Vesak)"], correct: 3 },
    { q: "Pohon Bodhi dalam agama Buddha adalah pohon?", a: ["Cemara", "Pinus", "Ara/Beringin (Ficus religiosa)", "Bambu"], correct: 2 },
    { q: "Ajaran Tiga Corak Universal (Tilakhana) dalam Buddha meliputi?", a: ["Anicca (ketidakkekalan), Dukkha (penderitaan), Anatta (tanpa diri)", "Karma, Dharma, Nirvana", "Cinta, Damai, Kebijaksanaan", "Buddha, Dharma, Sangha"], correct: 0 },
    { q: "Anicca dalam Buddha berarti?", a: ["Penderitaan", "Tanpa diri/tidak ada jiwa kekal", "Ketidakkekalan/ketidakabadian segala sesuatu", "Keserakahan"], correct: 2 },
    { q: "Anatta dalam Buddha berarti?", a: ["Penderitaan", "Ketidakkekalan", "Tidak adanya diri/jiwa yang tetap dan kekal", "Keserakahan"], correct: 2 },
    { q: "Meditasi dalam Buddha bertujuan untuk?", a: ["Memperoleh kekuatan gaib", "Mencapai ketenangan batin, kebijaksanaan, dan akhirnya Nirvana", "Menyembuhkan penyakit", "Mendapatkan kekayaan"], correct: 1 },
    { q: "Dua aliran besar dalam agama Buddha adalah?", a: ["Theravada dan Mahayana", "Hinayana dan Tantrayana", "Zen dan Tantra", "Vajrayana dan Theravada"], correct: 0 },
    { q: "Aliran Buddha yang lebih banyak dianut di Asia Tenggara (Thailand, Myanmar, Sri Lanka) adalah?", a: ["Mahayana", "Vajrayana", "Theravada", "Zen"], correct: 2 },
    { q: "Aliran Buddha yang lebih banyak dianut di Asia Timur (China, Jepang, Korea) adalah?", a: ["Theravada", "Vajrayana", "Zen saja", "Mahayana"], correct: 3 },
    { q: "Bodhisattva dalam Mahayana adalah?", a: ["Orang yang sudah mencapai Nirvana", "Makhluk yang menunda Nirvana untuk membantu semua makhluk mencapai pembebasan", "Pemimpin biksu", "Jenis meditasi"], correct: 1 },
    { q: "Dalai Lama adalah pemimpin agama Buddha dari aliran?", a: ["Theravada", "Mahayana Zen", "Vajrayana (Tantrayana Tibet)", "Theravada Sri Lanka"], correct: 2 },
    { q: "Stupa adalah?", a: ["Nama biksu terkenal", "Bangunan suci Buddha berbentuk kubah untuk menyimpan relik", "Bagian dari Tripitaka", "Gelar bagi orang yang tercerahkan"], correct: 1 },
    { q: "Vihara adalah?", a: ["Nama naskah Buddha", "Tempat ibadah/biara umat Buddha", "Jenis meditasi", "Konsep filsafat Buddha"], correct: 1 },
    { q: "Pagoda adalah?", a: ["Menara suci berlantai banyak dalam arsitektur Buddha Asia Timur", "Kitab suci Buddha", "Nama biksu terkenal", "Aliran Buddha"], correct: 0 },
    { q: "Candi Borobudur di Indonesia adalah candi?", a: ["Hindu", "Budha Mahayana", "Hindu-Buddha", "Jain"], correct: 1 },
    { q: "Agama Buddha masuk ke Indonesia diperkirakan pada abad?", a: ["1-2 M", "5-7 M", "10-11 M", "13-14 M"], correct: 0 },
    { q: "Kerajaan Buddha terbesar di Indonesia adalah?", a: ["Kutai", "Majapahit", "Sriwijaya", "Tarumanagara"], correct: 2 },
    { q: "Siapakah raja Ashoka yang menyebarkan ajaran Buddha?", a: ["Raja India dari dinasti Maurya yang menjadi Buddha dan menyebarkan Dharma", "Raja Sri Lanka", "Raja Nepal", "Raja Thailand"], correct: 0 },
    { q: "Metta dalam Buddha berarti?", a: ["Penderitaan", "Cinta kasih universal/kebaikan hati kepada semua makhluk", "Keserakahan", "Ketenangan batin"], correct: 1 },
    { q: "Karuna dalam Buddha berarti?", a: ["Sukacita simpatis", "Keseimbangan batin", "Belas kasihan / perasaan ingin meringankan penderitaan makhluk lain", "Cinta kasih"], correct: 2 },
    { q: "Mudita dalam Buddha berarti?", a: ["Cinta kasih", "Belas kasihan", "Sukacita simpatik (ikut berbahagia atas kebahagiaan orang lain)", "Keseimbangan batin"], correct: 2 },
    { q: "Upekkha dalam Buddha berarti?", a: ["Cinta kasih", "Belas kasihan", "Sukacita simpatik", "Keseimbangan batin / ekuanimitas"], correct: 3 },
    { q: "Empat sifat luhur (Brahma Vihara) dalam Buddha adalah?", a: ["Metta, Karuna, Mudita, Upekkha", "Karma, Dharma, Nirvana, Samsara", "Sila, Samadhi, Panna, Karuna", "Dukkha, Anicca, Anatta, Nirvana"], correct: 0 },
    { q: "Pali adalah bahasa yang digunakan dalam kitab suci?", a: ["Buddha Mahayana", "Buddha Theravada (Tripitaka Pali)", "Buddha Vajrayana Tibet", "Hindu"], correct: 1 },
    { q: "Sila dalam Buddha merujuk kepada?", a: ["Meditasi", "Kebijaksanaan", "Moralitas/kesusilaan (aturan perilaku)", "Konsentrasi"], correct: 2 },
    { q: "Samadhi dalam Buddha merujuk kepada?", a: ["Moralitas", "Meditasi/konsentrasi mendalam", "Kebijaksanaan", "Cinta kasih"], correct: 1 },
    { q: "Panna/Prajna dalam Buddha merujuk kepada?", a: ["Moralitas", "Meditasi", "Kebijaksanaan/pemahaman mendalam", "Cinta kasih"], correct: 2 },
    { q: "Tiga Latihan Mulia (Sila, Samadhi, Panna) dalam Buddha adalah fondasi dari?", a: ["Meditasi saja", "Jalan Mulia Berunsur Delapan yang mengarah ke Nirvana", "Pancasila Buddhis", "Upacara ritual"], correct: 1 },
    { q: "Vipassana dalam Buddha adalah jenis?", a: ["Meditasi wawasan/kesadaran penuh untuk melihat realitas apa adanya", "Upacara ritual", "Teks suci", "Aliran Buddha"], correct: 0 },
    { q: "Samatha dalam Buddha adalah jenis?", a: ["Meditasi ketenangan (konsentrasi) untuk menenangkan pikiran", "Ajaran etika", "Teks suci", "Aliran Buddha"], correct: 0 },
    { q: "Dhammapada adalah?", a: ["Nama biksu terkenal", "Kumpulan ayat-ayat ajaran Buddha yang terkenal dalam Tripitaka", "Aliran Buddha", "Nama vihara"], correct: 1 },
    { q: "Jataka Tales (Kisah Jataka) berisi?", a: ["Kehidupan para biksu", "Kisah-kisah kehidupan lampau Bodhisattva (calon Buddha)", "Aturan biara", "Filsafat metafisika"], correct: 1 },
    { q: "Vinaya Pitaka dalam Tripitaka berisi?", a: ["Khotbah-khotbah Buddha", "Aturan disiplin bagi para biksu dan biksuni", "Filsafat Abhidharma", "Kisah kehidupan Buddha"], correct: 1 },
    { q: "Sutta Pitaka dalam Tripitaka berisi?", a: ["Aturan disiplin biksu", "Khotbah-khotbah dan ajaran Buddha", "Filsafat Abhidharma", "Kisah kehidupan lampau"], correct: 1 },
    { q: "Abhidhamma Pitaka dalam Tripitaka berisi?", a: ["Aturan disiplin biksu", "Khotbah Buddha", "Analisis filsafat dan psikologi Buddha yang sangat mendalam", "Kisah kehidupan Buddha"], correct: 2 },
    { q: "Koan dalam Zen Buddha adalah?", a: ["Nama meditasi duduk", "Teka-teki atau pertanyaan paradoks untuk melampaui logika menuju pencerahan", "Upacara teh", "Kitab suci Zen"], correct: 1 },
    { q: "Zazen dalam Zen Buddha adalah?", a: ["Meditasi duduk diam yang menjadi praktik inti Zen", "Upacara minum teh", "Kaligrafi Zen", "Taman batu"], correct: 0 },
    { q: "Mantra 'Om Mani Padme Hum' berasal dari tradisi Buddha?", a: ["Theravada", "Zen", "Vajrayana/Tantrayana Tibet", "Mahayana China"], correct: 2 },
    { q: "Pengaruh agama Buddha terhadap filosofi Jawa terlihat dalam konsep?", a: ["Gotong royong", "Rukun", "Kejawen dan perpaduan Hindu-Buddha dalam budaya Jawa", "Sistem tata negara"], correct: 2 },
    { q: "Hari Asadha dalam Buddha memperingati?", a: ["Kelahiran Buddha", "Pencerahan Buddha", "Khotbah pertama Buddha di Sarnath (memutar Roda Dharma)", "Kematian Buddha"], correct: 2 },
    { q: "Hari Kathina dalam Buddha adalah?", a: ["Hari kelahiran Buddha", "Upacara persembahan jubah kepada para biksu setelah musim hujan (Vassa)", "Hari pencerahan Buddha", "Hari kematian Buddha"], correct: 1 },
    { q: "Vassa (Masa Panjat/Penyepian) dalam Buddha adalah periode selama?", a: ["1 bulan", "2 bulan", "3 bulan (musim hujan)", "4 bulan"], correct: 2 },
    { q: "Delapan aturan sila bagi umat awam pada hari-hari khusus dalam Buddha disebut?", a: ["Pancasila", "Atthasila (Uposatha Sila)", "Vinaya", "Bodhisattva Sila"], correct: 1 },
    { q: "Mudra dalam Buddha adalah?", a: ["Nyanyian suci", "Gerakan tangan simbolis yang memiliki makna spiritual", "Jenis meditasi", "Nama biksu terkenal"], correct: 1 },
    { q: "Mandala dalam Buddha (khususnya Vajrayana) adalah?", a: ["Nama stupa", "Diagram kosmis sakral yang digunakan dalam meditasi dan ritual", "Nama sutra", "Jenis jubah biksu"], correct: 1 },
    { q: "Amitabha dalam Buddha Mahayana adalah?", a: ["Buddha dari arah timur", "Buddha dari arah barat (Sukhavati/Tanah Suci)", "Bodhisattva kebijaksanaan", "Bodhisattva belas kasihan"], correct: 1 },
    { q: "Guan Yin (Kwan Im/Avalokitesvara) adalah Bodhisattva?", a: ["Kebijaksanaan", "Kekuatan", "Belas kasihan universal", "Penjaga dunia"], correct: 2 },
    { q: "Kuen Im atau Kwan Im yang populer di Asia Timur dan Indonesia adalah perwujudan feminin dari?", a: ["Maitreya", "Manjushri", "Avalokitesvara", "Samantabhadra"], correct: 2 },
    { q: "Maitreya dalam Buddha adalah?", a: ["Buddha masa lalu", "Buddha masa kini", "Buddha masa depan yang akan datang", "Bodhisattva tertinggi"], correct: 2 },
    { q: "Konsep 'Anatta' (tanpa diri) dalam Buddha bertentangan dengan konsep apa dalam Hindu?", a: ["Karma", "Dharma", "Atman (jiwa kekal individu)", "Moksha"], correct: 2 },
    { q: "Agama Jain dan Buddha sama-sama menekankan pentingnya?", a: ["Pemujaan dewa", "Ahimsa (non-kekerasan) dan penolakan sistem kasta", "Kitab Weda", "Ritual pengorbanan"], correct: 1 },
    { q: "Warna jubah biksu Theravada biasanya adalah?", a: ["Putih", "Hitam", "Kuning saffron/oranye", "Merah"], correct: 2 },
    { q: "Warna jubah biksu Vajrayana Tibet biasanya adalah?", a: ["Kuning saffron", "Putih", "Merah/Maroon", "Hitam"], correct: 2 },
    { q: "Biksu Buddha Indonesia yang terkenal pada zaman Sriwijaya yang berziarah ke India adalah?", a: ["Mpu Tantular", "Mpu Kanwa", "I-Tsing (Yijing)", "Fa Hien"], correct: 2 },
    { q: "Dalam tradisi Buddha, bunga teratai melambangkan?", a: ["Kematian", "Kesucian dan pencerahan yang tumbuh dari lumpur penderitaan", "Keberuntungan saja", "Kemakmuran"], correct: 1 },
    { q: "Roda Dharma (Dharmachakra) dalam simbol Buddha melambangkan?", a: ["Samsara (siklus kelahiran)", "Ajaran Buddha (Dharma) yang terus berputar/disebarkan", "Nirvana", "Karma"], correct: 1 },
    { q: "Simbol jejak telapak kaki (Buddhapada) dalam Buddha awal melambangkan?", a: ["Perjalanan jauh Buddha", "Kehadiran Buddha (sebelum digambarkan dalam bentuk manusia)", "Tempat suci yang harus dikunjungi", "Kematian Buddha"], correct: 1 },
    { q: "Konsep 'Pratityasamutpada' (Kemunculan Bergantungan) dalam Buddha berarti?", a: ["Setiap fenomena muncul bergantung pada sebab dan kondisi lain", "Karma yang baik menghasilkan kebaikan", "Semua makhluk memiliki Buddha-alam", "Nirwana ada setelah samsara"], correct: 0 },
    { q: "Dhamma/Dharma dalam Buddha berarti?", a: ["Dewa tertentu", "Ajaran/kebenaran Buddha dan juga fenomena/realitas", "Hukum kasta", "Jenis meditasi"], correct: 1 },
    { q: "Konsep Buddha 'Sunyata' (Kekosongan) merujuk kepada?", a: ["Kehampaan dalam arti nihilisme", "Tidak adanya hakikat diri yang berdiri sendiri pada semua fenomena", "Nirvana sebagai kekosongan mutlak", "Dunia ini tidak nyata"], correct: 1 },
    { q: "Nagarjuna adalah filsuf Buddha terkenal yang mengembangkan?", a: ["Filsafat Madhyamaka (jalan tengah filsafat)", "Aliran Zen", "Tantra Tibet", "Theravada Sri Lanka"], correct: 0 },
    { q: "Sangha sebagai sumber perlindungan dalam 'Tiga Permata' merujuk kepada?", a: ["Hanya para biksu saja", "Komunitas para biksu, biksuni, umat pria, dan umat wanita Buddha", "Para Bodhisattva saja", "Para guru spiritual saja"], correct: 1 },
    { q: "Siapakah yang pertama kali bergabung dalam Sangha sebagai biksu setelah Buddha mencapai pencerahan?", a: ["Ananda", "Sariputta", "Moggallana", "Lima pertapa di Sarnath (Pancavaggi)"], correct: 3 },
    { q: "Dana dalam Buddha berarti?", a: ["Penderitaan", "Kemurahan hati/memberi (akar kebajikan)", "Meditasi", "Aturan biksu"], correct: 1 },
    { q: "Berapa jumlah aturan sila bagi para biksu Theravada (Patimokkha)?", a: ["108", "218 (untuk bhikkhu)", "300", "500"], correct: 1 },
    { q: "Hari Waisak di Indonesia diperingati sebagai hari besar nasional karena?", a: ["Sebagai agama mayoritas di Indonesia", "Sebagai penghormatan terhadap keberadaan agama Buddha di Indonesia dan nilai toleransi", "Karena kerajaan Sriwijaya menganut Buddha", "Karena Borobudur adalah warisan dunia"], correct: 1 },
    { q: "Manfaat utama dari praktik meditasi mindfulness (kesadaran penuh) menurut ajaran Buddha adalah?", a: ["Mendapatkan kekuatan supernatural", "Mengembangkan kejernihan pikiran dan pemahaman yang mendalam tentang realitas", "Mendapatkan kekayaan materi", "Menghilangkan semua masalah duniawi"], correct: 1 },
    { q: "Tiga racun pikiran (Kilesa) dalam Buddha yang harus diatasi adalah?", a: ["Kebodohan, keangkuhan, dan kecemburuan", "Keserakahan (Lobha), Kebencian (Dosa), Kebodohan/Kegelapan batin (Moha)", "Ketakutan, keserakahan, dan kecemburuan", "Malas, sombong, dan iri"], correct: 1 },
    { q: "Konsep 'Mazhab Tanah Suci' (Pure Land) dalam Mahayana berpusat pada?", a: ["Meditasi Zen", "Pemujaan dan kepercayaan kepada Buddha Amitabha untuk terlahir di Sukhavati", "Ajaran Nagarjuna", "Praktik Vajrayana"], correct: 1 },
    { q: "Bodhi dalam Buddha berarti?", a: ["Pohon suci", "Pencerahan/kebangunan sempurna", "Nama biara Buddha", "Jenis meditasi"], correct: 1 },
    { q: "Arhat dalam Theravada adalah?", a: ["Calon Buddha yang menunda pencerahan untuk menolong semua makhluk", "Seseorang yang telah mencapai pencerahan dan bebas dari samsara", "Gelar bagi biksu senior saja", "Nama lain untuk Buddha"], correct: 1 },
    { q: "Siapakah murid terdekat Buddha yang terkenal karena ingatannya yang luar biasa?", a: ["Sariputta", "Moggallana", "Ananda", "Mahakassapa"], correct: 2 },
    { q: "Raja Kanishka terkenal dalam sejarah Buddha karena?", a: ["Memerangi agama Buddha", "Menyelenggarakan Konsili Buddha keempat dan menyebarkan Mahayana", "Mendirikan kerajaan Theravada", "Menghancurkan Stupa"], correct: 1 },
    { q: "Fa Hien dan Xuanzang adalah peziarah dari?", a: ["India yang pergi ke Nepal", "China yang pergi ke India untuk mempelajari dan membawa naskah Buddha", "Sri Lanka yang pergi ke Burma", "Tibet yang pergi ke China"], correct: 1 },
    { q: "Menurut Buddha, 'aku' atau 'diri' sejatinya adalah?", a: ["Jiwa kekal yang ada setelah kematian", "Kumpulan dari lima kelompok kemelekatan (Pancakhanda/Skandha) yang selalu berubah", "Ciptaan Tuhan", "Tidak ada sama sekali (nihilisme)"], correct: 1 },
  ],

  konghucu: [
    { q: "Pendiri ajaran Konghucu adalah?", a: ["Laozi", "Mencius", "Kongfuzi (Konfusius)", "Zhuangzi"], correct: 2 },
    { q: "Kitab suci utama agama Konghucu adalah?", a: ["Tao Te Ching", "Si Shu Wu Jing (Empat Kitab, Lima Klasik)", "Tripitaka", "Vedas"], correct: 1 },
    { q: "Konsep utama ajaran Konghucu tentang cinta kasih dan kemanusiaan disebut?", a: ["Yi", "Zhi", "Li", "Ren (Jen)"], correct: 3 },
    { q: "Konsep kebenaran dan keadilan dalam ajaran Konghucu disebut?", a: ["Ren", "Yi", "Li", "Zhi"], correct: 1 },
    { q: "Konsep kesusilaan/tata krama/ritual dalam Konghucu disebut?", a: ["Ren", "Yi", "Li", "Zhi"], correct: 2 },
    { q: "Konsep kebijaksanaan dalam Konghucu disebut?", a: ["Ren", "Yi", "Li", "Zhi"], correct: 3 },
    { q: "Konfusius lahir di negara bagian?", a: ["Qi", "Lu", "Wei", "Chu"], correct: 1 },
    { q: "Konfusius hidup pada masa Dinasti?", a: ["Han", "Tang", "Zhou", "Qin"], correct: 2 },
    { q: "Salah satu kitab utama ajaran Konghucu yang berisi dialog Konfusius adalah?", a: ["I Ching", "Lun Yu (Analects)", "Shi Jing", "Shu Jing"], correct: 1 },
    { q: "Lima Hubungan (Wu Lun) dalam Konghucu mengatur hubungan antara?", a: ["Manusia dan Tuhan saja", "Manusia dan alam saja", "Penguasa-rakyat, orang tua-anak, suami-istri, kakak-adik, teman-teman", "Manusia dan leluhur saja"], correct: 2 },
    { q: "Pemujaan leluhur dalam Konghucu melambangkan?", a: ["Politeisme", "Rasa hormat, bakti, dan kesinambungan antara generasi (Xiao/Hsiao)", "Penyembahan berhala", "Animisme"], correct: 1 },
    { q: "Xiao (Hsiao) dalam Konghucu berarti?", a: ["Cinta kasih", "Bakti kepada orang tua dan leluhur", "Keadilan", "Kebijaksanaan"], correct: 1 },
    { q: "Zhong (Chung) dalam Konghucu berarti?", a: ["Kejujuran pada diri sendiri", "Kesetiaan kepada penguasa dan masyarakat", "Keadilan", "Bakti keluarga"], correct: 1 },
    { q: "Shu dalam Konghucu berarti?", a: ["Kesetiaan", "Bakti", "Hati yang saling memahami / timbal balik (Reciprocity)", "Keadilan"], correct: 2 },
    { q: "Aturan Emas (Golden Rule) versi Konfusius berbunyi?", a: ["Lakukan kepada orang lain apa yang ingin kamu perbuat", "Jangan lakukan kepada orang lain apa yang tidak ingin kamu terima", "Kasihi sesamamu seperti dirimu sendiri", "Cintailah musuhmu"], correct: 1 },
    { q: "Junzi (Chun Tzu) dalam Konghucu adalah?", a: ["Penguasa yang baik", "Manusia sempurna/mulia yang menjadi contoh kebajikan", "Dewa kebajikan", "Gelar akademis tertinggi"], correct: 1 },
    { q: "Tian (T'ien) dalam ajaran Konghucu mengacu kepada?", a: ["Surga dan juga prinsip kosmis/Tuhan/kekuatan ilahi tertinggi", "Hanya langit secara fisik", "Nama dewa perang", "Nama raja surga"], correct: 0 },
    { q: "Tao dalam konteks Konghucu mengacu kepada?", a: ["Jalan Tuhan/prinsip moral tertinggi yang harus dijalani manusia", "Nama dewa", "Kosong dan tak terdefinisi", "Alam semesta"], correct: 0 },
    { q: "Kitab Perubahan (I Ching / Yi Jing) yang termasuk Wu Jing berisi tentang?", a: ["Kisah raja-raja China", "Nyanyian puisi kuno", "Sistem ramalan dan filsafat perubahan kosmik", "Upacara ritual"], correct: 2 },
    { q: "Kitab Puisi (Shi Jing) yang termasuk Wu Jing berisi?", a: ["Kisah sejarah", "Kumpulan puisi/nyanyian kuno China", "Filsafat perubahan", "Aturan upacara"], correct: 1 },
    { q: "Kitab Sejarah (Shu Jing) yang termasuk Wu Jing berisi?", a: ["Dokumen dan pidato raja-raja China kuno", "Puisi kuno", "Aturan upacara", "Filsafat perubahan"], correct: 0 },
    { q: "Kitab Kesusilaan (Li Ji) yang termasuk Wu Jing berisi?", a: ["Sejarah", "Puisi", "Aturan dan kode etik perilaku/ritual sosial", "Filsafat kosmik"], correct: 2 },
    { q: "Musim Semi dan Gugur Annals (Chun Qiu) yang termasuk Wu Jing berisi?", a: ["Kisah musim", "Kronik sejarah negara bagian Lu pada zaman Konfusius", "Filosofi musim", "Upacara pertanian"], correct: 1 },
    { q: "Empat Kitab (Si Shu) dalam Konghucu meliputi?", a: ["Analects, Mencius, Doktrin Tengah, Karya Besar", "Analects, I Ching, Shi Jing, Li Ji", "Mencius, I Ching, Shu Jing, Chun Qiu", "Karya Besar, Analects, Shu Jing, Li Ji"], correct: 0 },
    { q: "Mengzi (Mencius) adalah murid/penerus Konfusius yang terkenal mengajarkan?", a: ["Manusia pada dasarnya jahat", "Manusia pada dasarnya baik dan moral bersifat alami", "Kekuasaan raja adalah mutlak", "Tao lebih penting dari Ren"], correct: 1 },
    { q: "Xunzi adalah tokoh Konfusianisme yang mengajarkan?", a: ["Manusia pada dasarnya baik", "Manusia pada dasarnya netral", "Manusia pada dasarnya buruk dan perlu dididik dengan Li", "Tao adalah yang utama"], correct: 2 },
    { q: "Pemerintahan berdasarkan kebajikan ('Rule by Virtue' / De) dalam Konghucu mengajarkan bahwa?", a: ["Raja harus kuat secara militer", "Penguasa yang baik memerintah dengan contoh moral, bukan hanya dengan hukum dan paksaan", "Rakyat harus selalu patuh tanpa syarat", "Kekayaan adalah tanda kebajikan"], correct: 1 },
    { q: "Zhengming (Rectification of Names) dalam Konghucu berarti?", a: ["Mengubah nama negara", "Setiap orang harus bertindak sesuai dengan perannya ('raja seperti raja, menteri seperti menteri')", "Memberi nama yang tepat pada benda", "Ritual penamaan bayi"], correct: 1 },
    { q: "Neo-Konfusianisme yang berkembang pada Dinasti Song dikembangkan oleh?", a: ["Mencius", "Xunzi", "Zhu Xi", "Han Fei"], correct: 2 },
    { q: "Konsep Taiji (Tài Jí) dalam Neo-Konfusianisme dan Taoisme merujuk kepada?", a: ["Manusia sempurna", "Prinsip kosmis tertinggi / asal mula segala sesuatu", "Raja yang bijaksana", "Ritual upacara"], correct: 1 },
    { q: "Hari besar Konghucu yang merayakan Tahun Baru Imlek (Sincia) disebut?", a: ["Cap Go Meh", "Ceng Beng (Qingming)", "Yuan Dan / Imlek (Chun Jie)", "Duan Wu Jie"], correct: 2 },
    { q: "Ceng Beng (Qingming) adalah hari?", a: ["Tahun Baru Imlek", "Ziarah dan membersihkan makam leluhur (bakti kepada leluhur)", "Festival bulan", "Ulang tahun Konfusius"], correct: 1 },
    { q: "Cap Go Meh adalah?", a: ["Hari pertama Imlek", "Hari ke-15 Imlek (malam bulan purnama, penutup Imlek)", "Festival musim gugur", "Hari ulang tahun Konfusius"], correct: 1 },
    { q: "Festival Bulan / Kue Bulan (Zhong Qiu Jie) dirayakan pada?", a: ["15 bulan 1 Imlek", "15 bulan 7 Imlek", "15 bulan 8 Imlek", "15 bulan 12 Imlek"], correct: 2 },
    { q: "Upacara ziarah ke makam leluhur yang dilakukan pada perayaan Ceng Beng melambangkan nilai?", a: ["Bakti filial (Xiao) kepada leluhur", "Pemujaan berhala", "Kesetiaan kepada penguasa", "Kecintaan pada alam"], correct: 0 },
    { q: "Simbol Yin-Yang dalam kebudayaan China yang berkaitan dengan Konghucu dan Taoisme melambangkan?", a: ["Kebaikan dan kejahatan yang terpisah", "Dua kekuatan berlawanan yang saling melengkapi dan berpadu", "Dua dewa yang bertentangan", "Masa lalu dan masa depan"], correct: 1 },
    { q: "Agama Konghucu masuk ke Indonesia terutama dibawa oleh?", a: ["Pedagang Arab", "Imigran/pedagang Tionghoa", "Penjajah Belanda", "Misionaris Portugis"], correct: 1 },
    { q: "Klenteng dalam tradisi Konghucu/Tionghoa berfungsi sebagai?", a: ["Istana raja", "Tempat ibadah dan juga pusat kegiatan budaya komunitas Tionghoa", "Pasar tradisional", "Perpustakaan"], correct: 1 },
    { q: "Dewa Rezeki (Cai Shen) yang populer dalam kebudayaan Tionghoa/Konghucu adalah?", a: ["Guan Yu", "Cai Shen Ye", "Kwan Im", "Tho Ti Kong"], correct: 1 },
    { q: "Guan Yu (Kwan Kong) dalam klenteng Tionghoa dipuja sebagai?", a: ["Dewa kekayaan", "Dewa keberuntungan", "Dewa perang, kesetiaan, dan keadilan", "Dewa panen"], correct: 2 },
    { q: "Pendidikan dalam ajaran Konghucu dianggap sangat penting karena?", a: ["Hanya orang terpelajar yang bisa memerintah", "Pendidikan moral membentuk manusia yang baik (junzi) yang membangun masyarakat harmonis", "Hanya untuk mengisi posisi pemerintahan", "Merupakan jalan menuju kekayaan"], correct: 1 },
    { q: "Ujian kekaisaran (Keju) di China kuno didasarkan pada?", a: ["Kemampuan militer", "Pengetahuan tentang ajaran Konfusius dan klasik-klasik Konghucu", "Status kasta/keluarga", "Kemampuan dagang"], correct: 1 },
    { q: "Konsep 'Da Tong' (Masyarakat Agung) dalam Konghucu adalah?", a: ["Nama dinasti China", "Visi masyarakat yang harmonis, adil, dan damai (utopia Konfusian)", "Nama kitab suci", "Gelar raja tertinggi"], correct: 1 },
    { q: "Konfusius meninggal pada usia sekitar?", a: ["60 tahun", "65 tahun", "72 tahun", "80 tahun"], correct: 2 },
    { q: "Konfusius lahir pada sekitar tahun?", a: ["351 SM", "451 SM", "551 SM", "651 SM"], correct: 2 },
    { q: "Kemanusiaan (Ren) dalam Konghucu dicapai melalui?", a: ["Meditasi mendalam", "Praktik keseharian: mencintai sesama, mengendalikan diri, dan menegakkan Li", "Ritual keagamaan semata", "Kekuasaan politik"], correct: 1 },
    { q: "Dinasti Han di China terkenal karena?", a: ["Memperkenalkan Taoisme sebagai agama negara", "Menjadikan Konfusianisme sebagai ideologi negara resmi", "Membangun Tembok Besar China", "Memperkenalkan agama Buddha dari India"], correct: 1 },
    { q: "Konfusius pernah menjabat sebagai menteri di negara bagian?", a: ["Qi", "Lu", "Wei", "Chu"], correct: 1 },
    { q: "Murid Konfusius yang paling setia dan dicintai yang meninggal muda adalah?", a: ["Mencius", "Zilu", "Yan Hui (Yen Hui)", "Zengzi"], correct: 2 },
    { q: "Sifat utama seorang Junzi (manusia mulia) menurut Konghucu adalah?", a: ["Kekayaan dan kekuasaan", "Ren, Yi, Li, Zhi, dan Xin (kepercayaan)", "Keberanian perang", "Kecantikan fisik"], correct: 1 },
    { q: "Xin (Hsin) dalam Lima Kebajikan (Wu Chang) Konghucu berarti?", a: ["Ren (cinta kasih)", "Yi (keadilan)", "Li (kesusilaan)", "Kepercayaan/kejujuran/integritas"], correct: 3 },
    { q: "Lima Kebajikan Utama (Wu Chang) dalam Konghucu adalah?", a: ["Ren, Yi, Li, Zhi, Xin", "Zhong, Shu, Xiao, Li, Ren", "Da, Tong, He, Ping, Jing", "Wen, Wu, Zhong, Xin, Xiao"], correct: 0 },
    { q: "Ajaran Konfusius terutama berfokus pada?", a: ["Masalah metafisika dan alam semesta", "Hubungan manusia dengan manusia dan tata cara hidup bermasyarakat yang baik", "Moksha dan keselamatan spiritual individual", "Cara mencapai kekayaan material"], correct: 1 },
    { q: "Festival Duan Wu Jie (Festival Perahu Naga) dikaitkan dengan?", a: ["Ulang tahun Konfusius", "Peringatan penyair patriotik Qu Yuan yang bunuh diri karena patriotisme", "Perayaan panen musim gugur", "Tahun Baru Imlek"], correct: 1 },
    { q: "Hubungan antara penguasa dan rakyat dalam Konghucu bersifat?", a: ["Penguasa segalanya benar", "Timbal balik: penguasa harus adil dan bijaksana, rakyat harus setia", "Rakyat tidak punya hak", "Ditentukan oleh nasib/takdir"], correct: 1 },
    { q: "Mandat Surga (Tian Ming/Tianming) dalam tradisi Konghucu berarti?", a: ["Raja adalah anak Tuhan secara literal", "Legitimasi memerintah yang diberikan Tuhan kepada penguasa yang bajik, dan bisa dicabut jika penguasa lalim", "Raja tidak bisa salah", "Takdir sudah ditetapkan dan tidak bisa diubah"], correct: 1 },
    { q: "Taoisme yang berkaitan dengan Konghucu dalam tradisi China berakar pada pemikiran?", a: ["Konfusius", "Laozi dan Zhuangzi", "Mencius", "Xunzi"], correct: 1 },
    { q: "Laozi yang menulis Tao Te Ching hidup sekitar zaman?", a: ["Jauh sebelum Konfusius / sezaman dengan Konfusius", "Setelah Konfusius 200 tahun", "Dinasti Han", "Dinasti Tang"], correct: 0 },
    { q: "San Jiao (Tiga Ajaran) di China mengacu kepada perpaduan?", a: ["Konfusianisme, Taoisme, dan Buddhisme", "Konfusianisme, Legisme, dan Moisme", "Taoisme, Buddhisme, dan Animisme", "Konfusianisme, Hindu, dan Buddhisme"], correct: 0 },
    { q: "Pengaruh Konghucu di Indonesia pada masa modern diakui secara resmi sebagai agama pada masa pemerintahan?", a: ["Orde Lama (Soekarno)", "Orde Baru (Soeharto)", "Presiden Abdurrahman Wahid (Gus Dur)", "Presiden Megawati"], correct: 2 },
    { q: "Majelis Tinggi Agama Khonghucu Indonesia (MATAKIN) berfungsi sebagai?", a: ["Lembaga pendidikan Tionghoa", "Organisasi resmi agama Konghucu di Indonesia", "Organisasi budaya Tionghoa", "Yayasan klenteng"], correct: 1 },
    { q: "Upacara Weh Sui (Sembahyang Air) dalam Konghucu dilakukan untuk?", a: ["Meminta hujan", "Menyucikan diri dari energi negatif / menyambut keberuntungan", "Menghormati dewa air", "Memperingati banjir besar"], correct: 1 },
    { q: "Kitab Daxue (Karya Besar/Great Learning) mengajarkan tentang?", a: ["Filsafat perang", "Tahapan pembentukan diri hingga memerintah negara dan membawa damai di dunia", "Ritual upacara keagamaan", "Ramalan I Ching"], correct: 1 },
    { q: "Kitab Zhongyong (Doktrin Tengah/Doctrine of the Mean) mengajarkan tentang?", a: ["Perang dan strategi", "Jalan tengah, keseimbangan, dan harmoni dalam kehidupan", "Ritual peningkatan spiritual", "Cara mencapai kekayaan"], correct: 1 },
    { q: "Nabi Khongcu (Konfusius) dalam agama Konghucu dianggap sebagai?", a: ["Dewa tertinggi", "Putra Tuhan", "Nabi/Guru suci yang membawa ajaran kebajikan", "Raja Tuhan"], correct: 2 },
    { q: "Sembahyang kepada Tian (Shangdi) dalam Konghucu dilakukan untuk?", a: ["Meminta kekayaan", "Mengungkapkan syukur dan bakti kepada Tuhan Yang Maha Esa", "Mengusir setan", "Meramal masa depan"], correct: 1 },
    { q: "He (Harmony) atau keselarasan adalah nilai penting dalam Konghucu yang berarti?", a: ["Semua orang harus sama persis", "Keselarasan dalam perbedaan dan keseimbangan hubungan", "Tidak boleh ada konflik sama sekali", "Kekuasaan yang seimbang"], correct: 1 },
    { q: "Ajaran Konfusius dalam aspek musik mengajarkan bahwa?", a: ["Musik hanyalah hiburan", "Musik yang baik mencerminkan dan mendukung keharmonisan moral dan sosial", "Musik berbahaya bagi moralitas", "Musik untuk ritual saja"], correct: 1 },
    { q: "Dalam Konghucu, konsep pendidikan yang paling penting adalah?", a: ["Pendidikan teknis dan militer", "Pendidikan moral karakter yang berkelanjutan sepanjang hayat", "Pendidikan untuk memperkaya diri", "Pendidikan khusus kelas bangsawan"], correct: 1 },
    { q: "Siapakah yang menyusun dan mengedit Analects (Lun Yu) setelah kematian Konfusius?", a: ["Mencius", "Xunzi", "Murid-murid Konfusius (generasi pertama dan kedua)", "Zhu Xi"], correct: 2 },
    { q: "Prinsip 'Kesetiaan Pada Diri Sendiri' (Zhong) dalam Konghucu berarti?", a: ["Mengikuti semua keinginan hati", "Bertindak dengan sepenuh hati dan integritas penuh dalam segala hal", "Hanya setia kepada diri dan keluarga", "Mengorbankan diri untuk orang lain"], correct: 1 },
    { q: "Warisan Konfusius yang paling berkelanjutan dalam sejarah China adalah?", a: ["Sistem kekaisaran", "Sistem ujian kekaisaran berdasarkan klasik Konfusius yang berlangsung ribuan tahun", "Arsitektur istana", "Seni perang"], correct: 1 },
    { q: "Konsep 'De' (Kebajikan/Virtue) dalam Konghucu berarti?", a: ["Kekuatan militer", "Kekuatan moral/kualitas batin yang membuat seseorang layak memimpin", "Kekayaan materi", "Popularitas di masyarakat"], correct: 1 },
    { q: "Ruang Suci (Sheng Tang) dalam klenteng Konghucu adalah?", a: ["Ruang makan", "Tempat paling suci untuk ibadah kepada Tuhan dan Konfusius", "Ruang belajar", "Ruang tamu"], correct: 1 },
    { q: "Nian Gao (kue tahun baru) yang dibuat saat Imlek melambangkan?", a: ["Kesucian", "Kemajuan dan keberuntungan di tahun yang baru", "Kematian leluhur", "Kedamaian"], correct: 1 },
    { q: "Konfusius pernah menjelajah ke beberapa negara bagian China mencari penguasa yang mau menerapkan ajarannya. Usahanya ini?", a: ["Sangat berhasil dan langsung diterima", "Sebagian besar gagal karena situasi politik, namun ajarannya bertahan melalui murid-muridnya", "Sama sekali tidak berhasil dan dia kecewa berat", "Berhasil di semua tempat"], correct: 1 },
    { q: "Keharmonisan dalam keluarga menurut Konghucu adalah fondasi dari?", a: ["Kekayaan keluarga", "Keharmonisan dalam masyarakat dan negara", "Kekuasaan politik", "Pencapaian spiritual individual"], correct: 1 },
    { q: "Wen dalam Konghucu berhubungan dengan?", a: ["Kemiliteran", "Seni dan budaya, pembelajaran, dan kesusastraan", "Pertanian", "Perdagangan"], correct: 1 },
    { q: "Siapakah yang membakukan Konfusianisme sebagai ideologi negara China pertama kali secara formal?", a: ["Kaisar Qin Shi Huang", "Kaisar Wu dari Dinasti Han", "Kaisar Tang Taizong", "Kaisar Song Taizu"], correct: 1 },
    { q: "Siapakah filsuf China yang terkenal dengan teks 'Zhuangzi' yang merupakan dasar Taoisme?", a: ["Laozi", "Kongfuzi", "Zhuangzi", "Mozi"], correct: 2 },
    { q: "Dalam tradisi Konghucu/Tionghoa, warna merah melambangkan?", a: ["Duka cita dan kematian", "Keberuntungan, kebahagiaan, dan kemakmuran", "Kesucian", "Netralitas"], correct: 1 },
    { q: "Angpao (hongbao) dalam tradisi Imlek adalah?", a: ["Buku doa", "Amplop merah berisi uang sebagai simbol keberuntungan dan kebaikan", "Nama makanan tradisional", "Pakaian adat"], correct: 1 },
    { q: "Konfusius berkata: 'Belajar tanpa berpikir adalah sia-sia; berpikir tanpa belajar adalah...'?", a: ["Hebat", "Bijaksana", "Berbahaya", "Tidak berguna"], correct: 2 },
    { q: "Ajaran Konghucu tentang 'jalan tengah' (Zhongyong) mengajarkan untuk menghindari?", a: ["Belajar dan bekerja", "Ekstremisme dan ketidakseimbangan", "Hubungan sosial", "Ritual dan upacara"], correct: 1 },
    { q: "Siapakah orang yang dijuluki 'Konfusius Kedua' karena melanjutkan dan mengembangkan ajaran Konfusius?", a: ["Xunzi", "Mengzi (Mencius)", "Zhuangzi", "Han Fei"], correct: 1 },
    { q: "Maraknya gerakan 'May Fourth' di China (1919) salah satunya mengkritik?", a: ["Imperialisme Barat saja", "Konfusianisme yang dianggap sebagai penghambat modernisasi", "Buddhisme", "Taoisme"], correct: 1 },
    { q: "Filsafat Konghucu mempengaruhi sistem pendidikan di negara-negara Asia Timur seperti?", a: ["Hanya China saja", "China, Jepang, Korea, Vietnam, dan Singapura (kawasan Konfusian)", "Hanya Korea saja", "Hanya Jepang saja"], correct: 1 },
  ],
};

// =================== RELIGION CONFIG ===================
const religions = [
  { id: 'islam', label: 'Islam', color: 'bg-green-600', emoji: '☪️' },
  { id: 'kristen', label: 'Kristen', color: 'bg-blue-600', emoji: '✝️' },
  { id: 'katolik', label: 'Katolik', color: 'bg-purple-600', emoji: '✠' },
  { id: 'hindu', label: 'Hindu', color: 'bg-orange-600', emoji: '🕉️' },
  { id: 'buddha', label: 'Buddha', color: 'bg-yellow-600', emoji: '☸️' },
  { id: 'konghucu', label: 'Konghucu', color: 'bg-red-600', emoji: '☯️' },
];

function shuffleArray(arr) {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

const QUESTIONS_PER_SESSION = 20;

export default function GameReligionQuiz() {
  const [phase, setPhase] = useState('select'); // select | playing | result
  const [selectedReligion, setSelectedReligion] = useState(null);
  const [sessionQuestions, setSessionQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => {
    if (!timerActive) return;
    if (timeLeft <= 0) {
      handleTimeout();
      return;
    }
    const t = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, timerActive]);

  const startSession = (religionId) => {
    const pool = questionBank[religionId];
    const shuffled = shuffleArray(pool).slice(0, QUESTIONS_PER_SESSION);
    setSelectedReligion(religionId);
    setSessionQuestions(shuffled);
    setCurrentIndex(0);
    setScore(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setTimeLeft(20);
    setTimerActive(true);
    setPhase('playing');
  };

  const handleTimeout = () => {
    setIsAnswered(true);
    setTimerActive(false);
    setSelectedAnswer(null);
  };

  const handleAnswer = (idx) => {
    if (isAnswered) return;
    setSelectedAnswer(idx);
    setIsAnswered(true);
    setTimerActive(false);
    if (idx === sessionQuestions[currentIndex].correct) {
      setScore(s => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 >= QUESTIONS_PER_SESSION) {
      setPhase('result');
    } else {
      setCurrentIndex(i => i + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
      setTimeLeft(20);
      setTimerActive(true);
    }
  };

  const religionInfo = religions.find(r => r.id === selectedReligion);
  const currentQ = sessionQuestions[currentIndex];

  // ====== SELECT PHASE ======
  if (phase === 'select') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex flex-col items-center justify-center p-6">
        <div className="max-w-2xl w-full">
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <BookOpen className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800">Kuis Agama</h1>
            <p className="text-gray-500 mt-2">Pilih agama dan uji pengetahuan keagamaanmu!</p>
            <p className="text-sm text-indigo-600 mt-1">200 soal per agama • 20 soal per sesi • Diacak setiap sesi</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {religions.map(r => (
              <button
                key={r.id}
                onClick={() => startSession(r.id)}
                className={`${r.color} text-white rounded-2xl p-6 shadow-lg hover:scale-105 transition-transform flex flex-col items-center gap-2`}
              >
                <span className="text-4xl">{r.emoji}</span>
                <span className="font-bold text-lg">{r.label}</span>
                <span className="text-xs opacity-80">{questionBank[r.id].length} soal tersedia</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ====== RESULT PHASE ======
  if (phase === 'result') {
    const pct = Math.round((score / QUESTIONS_PER_SESSION) * 100);
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
          <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-1">Sesi Selesai!</h2>
          <p className="text-gray-500 mb-6">Kuis {religionInfo?.label} {religionInfo?.emoji}</p>
          <div className="bg-indigo-50 rounded-2xl p-6 mb-6">
            <div className="text-5xl font-bold text-indigo-600 mb-1">{score}/{QUESTIONS_PER_SESSION}</div>
            <div className="text-gray-500">Nilai: {pct}%</div>
            <div className="mt-3">
              {pct >= 80 ? <Badge className="bg-green-100 text-green-800">Sangat Baik! 🌟</Badge>
               : pct >= 60 ? <Badge className="bg-yellow-100 text-yellow-800">Cukup Baik 👍</Badge>
               : <Badge className="bg-red-100 text-red-800">Perlu Belajar Lagi 📚</Badge>}
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <Button onClick={() => startSession(selectedReligion)} className="w-full bg-indigo-600 hover:bg-indigo-700">
              <RotateCcw className="w-4 h-4 mr-2" /> Main Lagi (Soal Baru)
            </Button>
            <Button variant="outline" onClick={() => setPhase('select')} className="w-full">
              Ganti Agama
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ====== PLAYING PHASE ======
  const answered_correct = isAnswered && selectedAnswer === currentQ?.correct;
  const answered_wrong = isAnswered && selectedAnswer !== null && selectedAnswer !== currentQ?.correct;
  const timed_out = isAnswered && selectedAnswer === null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{religionInfo?.emoji}</span>
            <span className="font-bold text-gray-700">{religionInfo?.label}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-yellow-600 font-bold">
              <Star className="w-4 h-4" /> {score}
            </div>
            <div className={`flex items-center gap-1 font-bold ${timeLeft <= 5 ? 'text-red-600' : 'text-gray-600'}`}>
              <Clock className="w-4 h-4" /> {timeLeft}s
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
          <div
            className="bg-indigo-500 h-2 rounded-full transition-all"
            style={{ width: `${((currentIndex) / QUESTIONS_PER_SESSION) * 100}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 text-right mb-2">Soal {currentIndex + 1} / {QUESTIONS_PER_SESSION}</p>

        {/* Timer Bar */}
        <div className="w-full bg-gray-100 rounded-full h-1.5 mb-6">
          <div
            className={`h-1.5 rounded-full transition-all ${timeLeft <= 5 ? 'bg-red-400' : 'bg-green-400'}`}
            style={{ width: `${(timeLeft / 20) * 100}%` }}
          />
        </div>

        {/* Question */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-4">
          <p className="text-lg font-semibold text-gray-800">{currentQ?.q}</p>
        </div>

        {/* Answers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          {currentQ?.a.map((opt, idx) => {
            let btnStyle = 'border-2 border-gray-200 bg-white text-gray-700 hover:border-indigo-400 hover:bg-indigo-50';
            if (isAnswered) {
              if (idx === currentQ.correct) {
                btnStyle = 'border-2 border-green-500 bg-green-50 text-green-700';
              } else if (idx === selectedAnswer) {
                btnStyle = 'border-2 border-red-400 bg-red-50 text-red-700';
              } else {
                btnStyle = 'border-2 border-gray-100 bg-gray-50 text-gray-400';
              }
            }
            return (
              <button
                key={idx}
                onClick={() => handleAnswer(idx)}
                disabled={isAnswered}
                className={`${btnStyle} rounded-xl p-4 text-left font-medium transition-all flex items-center gap-3`}
              >
                <span className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {['A','B','C','D'][idx]}
                </span>
                <span>{opt}</span>
                {isAnswered && idx === currentQ.correct && <CheckCircle className="w-5 h-5 text-green-500 ml-auto flex-shrink-0" />}
                {isAnswered && idx === selectedAnswer && idx !== currentQ.correct && <XCircle className="w-5 h-5 text-red-500 ml-auto flex-shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Feedback & Next */}
        {isAnswered && (
          <div className={`rounded-2xl p-4 mb-4 flex items-center justify-between ${answered_correct ? 'bg-green-50 border border-green-200' : timed_out ? 'bg-gray-50 border border-gray-200' : 'bg-red-50 border border-red-200'}`}>
            <div>
              {answered_correct && <p className="text-green-700 font-semibold">✅ Benar! +1 poin</p>}
              {answered_wrong && <p className="text-red-600 font-semibold">❌ Salah</p>}
              {timed_out && <p className="text-gray-600 font-semibold">⏰ Waktu Habis!</p>}
              {!answered_correct && <p className="text-gray-500 text-sm">Jawaban: <span className="font-semibold">{currentQ?.a[currentQ?.correct]}</span></p>}
            </div>
            <Button onClick={handleNext} size="sm" className="bg-indigo-600 hover:bg-indigo-700 ml-4">
              {currentIndex + 1 >= QUESTIONS_PER_SESSION ? 'Lihat Hasil' : 'Lanjut'} <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}