import React, { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Star, RotateCcw, ChevronRight, Heart, CheckCircle, XCircle } from 'lucide-react';

const QURAN_QUESTIONS = [
  { q: "Berapa jumlah surat dalam Al-Qur'an?", a: "114", options: ["110", "112", "114", "116"] },
  { q: "Berapa jumlah juz dalam Al-Qur'an?", a: "30", options: ["25", "28", "30", "32"] },
  { q: "Surat pertama dalam Al-Qur'an adalah?", a: "Al-Fatihah", options: ["Al-Baqarah", "Al-Fatihah", "Al-Ikhlas", "Al-Falaq"] },
  { q: "Surat terakhir dalam Al-Qur'an adalah?", a: "An-Nas", options: ["Al-Ikhlas", "Al-Falaq", "An-Nas", "Al-Kafirun"] },
  { q: "Surat terpanjang dalam Al-Qur'an adalah?", a: "Al-Baqarah", options: ["Ali Imran", "An-Nisa", "Al-Baqarah", "Al-Maidah"] },
  { q: "Surat terpendek dalam Al-Qur'an adalah?", a: "Al-Kautsar", options: ["Al-Ikhlas", "Al-Kautsar", "Al-Falaq", "An-Nas"] },
  { q: "Surat yang disebut 'Ummul Kitab' (Induk Al-Qur'an) adalah?", a: "Al-Fatihah", options: ["Al-Baqarah", "Al-Fatihah", "Yasin", "Al-Mulk"] },
  { q: "Surat yang disebut 'jantung Al-Qur'an' adalah?", a: "Yasin", options: ["Al-Baqarah", "Al-Fatihah", "Yasin", "Al-Mulk"] },
  { q: "Al-Qur'an diturunkan dalam bahasa?", a: "Arab", options: ["Persia", "Arab", "Ibrani", "Aram"] },
  { q: "Al-Qur'an diturunkan selama berapa tahun?", a: "23 tahun", options: ["10 tahun", "15 tahun", "23 tahun", "30 tahun"] },
  { q: "Wahyu pertama Al-Qur'an turun di?", a: "Gua Hira", options: ["Gua Tsur", "Gua Hira", "Jabal Uhud", "Masjidil Haram"] },
  { q: "Wahyu pertama Al-Qur'an adalah surat?", a: "Al-Alaq ayat 1-5", options: ["Al-Fatihah", "Al-Muddatstsir", "Al-Alaq ayat 1-5", "Al-Baqarah"] },
  { q: "Ayat pertama yang diturunkan dimulai dengan kata?", a: "Iqra' (Bacalah)", options: ["Bismillah", "Alhamdulillah", "Iqra' (Bacalah)", "Subhanallah"] },
  { q: "Al-Qur'an dikodifikasi menjadi mushaf pertama kali pada masa Khalifah?", a: "Abu Bakar Ash-Shiddiq", options: ["Umar bin Khattab", "Ali bin Abi Thalib", "Abu Bakar Ash-Shiddiq", "Utsman bin Affan"] },
  { q: "Al-Qur'an diseragamkan menjadi satu mushaf resmi pada masa Khalifah?", a: "Utsman bin Affan", options: ["Abu Bakar", "Umar bin Khattab", "Utsman bin Affan", "Ali bin Abi Thalib"] },
  { q: "Mushaf Al-Qur'an yang diseragamkan disebut?", a: "Mushaf Utsmani", options: ["Mushaf Ahmadi", "Mushaf Utsmani", "Mushaf Syami", "Mushaf Makki"] },
  { q: "Malaikat yang menyampaikan wahyu Al-Qur'an kepada Nabi Muhammad adalah?", a: "Jibril", options: ["Mikail", "Israfil", "Jibril", "Izrail"] },
  { q: "Berapa jumlah ayat dalam surat Al-Fatihah?", a: "7 ayat", options: ["5 ayat", "6 ayat", "7 ayat", "8 ayat"] },
  { q: "Berapa jumlah ayat dalam surat Al-Baqarah?", a: "286 ayat", options: ["280 ayat", "283 ayat", "286 ayat", "289 ayat"] },
  { q: "Berapa jumlah ayat dalam surat Al-Kautsar?", a: "3 ayat", options: ["2 ayat", "3 ayat", "4 ayat", "5 ayat"] },
  { q: "Surat Al-Ikhlas disebut juga sepertiga Al-Qur'an karena?", a: "Mengandung inti tauhid", options: ["Paling sering dibaca", "Mengandung inti tauhid", "Paling pendek", "Paling mudah dihafal"] },
  { q: "Ayat Kursi terdapat dalam surat?", a: "Al-Baqarah ayat 255", options: ["Ali Imran ayat 18", "Al-Baqarah ayat 255", "An-Nisa ayat 1", "Al-Maidah ayat 3"] },
  { q: "Ayat Kursi adalah ayat yang paling agung karena?", a: "Menggambarkan keagungan Allah", options: ["Paling panjang", "Menggambarkan keagungan Allah", "Paling mudah dihafal", "Pertama turun"] },
  { q: "Surat Yasin sering disebut sebagai?", a: "Qalbul Quran (Jantung Al-Qur'an)", options: ["Ummul Quran", "Qalbul Quran (Jantung Al-Qur'an)", "Sayyidul Quran", "Fatihatil Quran"] },
  { q: "Surat Al-Mulk juga disebut?", a: "Al-Mani'ah (yang melindungi)", options: ["Al-Waqiah", "Al-Mani'ah (yang melindungi)", "Al-Muzammil", "Al-Insan"] },
  { q: "Surat yang di dalamnya tidak terdapat Basmalah adalah?", a: "At-Taubah", options: ["Al-Anfal", "At-Taubah", "Al-Baqarah", "Yasin"] },
  { q: "Surat yang mengandung Basmalah dua kali adalah?", a: "An-Naml", options: ["Al-Fatihah", "An-Naml", "Yasin", "Al-Baqarah"] },
  { q: "Berapa jumlah huruf dalam Al-Qur'an secara umum?", a: "Sekitar 323.000 huruf", options: ["200.000 huruf", "Sekitar 323.000 huruf", "500.000 huruf", "100.000 huruf"] },
  { q: "Berapa jumlah kata dalam Al-Qur'an secara umum?", a: "Sekitar 77.000 kata", options: ["50.000 kata", "Sekitar 77.000 kata", "100.000 kata", "30.000 kata"] },
  { q: "Berapa jumlah total ayat dalam Al-Qur'an?", a: "6.236 ayat", options: ["5.000 ayat", "6.000 ayat", "6.236 ayat", "7.000 ayat"] },
  { q: "Surat-surat Makkiyah adalah surat yang turun sebelum?", a: "Hijrah ke Madinah", options: ["Wafatnya Nabi", "Hijrah ke Madinah", "Perang Badar", "Fathu Makkah"] },
  { q: "Surat-surat Madaniyah adalah surat yang turun?", a: "Setelah hijrah ke Madinah", options: ["Di Mekah saja", "Setelah hijrah ke Madinah", "Di Madinah sebelum hijrah", "Saat perang"] },
  { q: "Berapa jumlah surat Makkiyah?", a: "86 surat", options: ["75 surat", "80 surat", "86 surat", "90 surat"] },
  { q: "Berapa jumlah surat Madaniyah?", a: "28 surat", options: ["20 surat", "24 surat", "28 surat", "32 surat"] },
  { q: "Ilmu yang mempelajari cara membaca Al-Qur'an dengan benar disebut?", a: "Tajwid", options: ["Tafsir", "Tajwid", "Tahfidz", "Tartil"] },
  { q: "Membaca Al-Qur'an dengan pelan dan jelas disebut?", a: "Tartil", options: ["Hadr", "Tartil", "Tadwir", "Taghanni"] },
  { q: "Membaca Al-Qur'an dengan cepat namun tetap memenuhi tajwid disebut?", a: "Hadr", options: ["Hadr", "Tartil", "Tadwir", "Taghanni"] },
  { q: "Tanda baca dalam Al-Qur'an seperti fathah, kasrah, dhammah disebut?", a: "Harakat/Syakal", options: ["Tajwid", "Harakat/Syakal", "Mad", "Waqaf"] },
  { q: "Tanda berhenti dalam bacaan Al-Qur'an disebut?", a: "Waqaf", options: ["Washal", "Waqaf", "Ibtida", "Saktah"] },
  { q: "Tanda untuk melanjutkan bacaan tanpa berhenti disebut?", a: "Washal", options: ["Waqaf", "Washal", "Saktah", "Ibtida"] },
  { q: "Hukum mim mati bertemu dengan mim disebut?", a: "Idgham Mimi/Mutamatsilain", options: ["Ikhfa Syafawi", "Idgham Mimi/Mutamatsilain", "Izhar Syafawi", "Iqlab"] },
  { q: "Hukum nun mati atau tanwin bertemu dengan huruf halqi disebut?", a: "Izhar Halqi", options: ["Ikhfa", "Idgham", "Iqlab", "Izhar Halqi"] },
  { q: "Hukum nun mati bertemu dengan huruf ba' disebut?", a: "Iqlab", options: ["Ikhfa", "Idgham", "Iqlab", "Izhar"] },
  { q: "Mad Thabi'i (Mad Asli) panjangnya?", a: "2 harakat", options: ["1 harakat", "2 harakat", "4 harakat", "6 harakat"] },
  { q: "Mad Wajib Muttashil panjangnya?", a: "4-5 harakat", options: ["2 harakat", "3 harakat", "4-5 harakat", "6 harakat"] },
  { q: "Mad Lazim panjangnya?", a: "6 harakat", options: ["2 harakat", "4 harakat", "6 harakat", "8 harakat"] },
  { q: "Surat yang menceritakan kisah Nabi Yusuf secara lengkap adalah?", a: "Surat Yusuf", options: ["Surat Yunus", "Surat Yusuf", "Surat Hud", "Surat Ibrahim"] },
  { q: "Surat yang menceritakan kisah Nabi Musa secara paling banyak adalah?", a: "Surat Al-A'raf, Thaha, Al-Qashash", options: ["Surat Al-Baqarah", "Surat Al-A'raf, Thaha, Al-Qashash", "Surat An-Naml", "Surat Yasin"] },
  { q: "Surat yang diawali dengan huruf-huruf muqaththa'ah (potongan huruf) contohnya?", a: "Alif Lam Mim pada Al-Baqarah", options: ["Bismillah pada Al-Fatihah", "Alif Lam Mim pada Al-Baqarah", "Qul pada Al-Ikhlas", "Ha Mim pada Al-Ghafir"] },
  { q: "Jumlah surat yang diawali huruf muqaththa'ah adalah?", a: "29 surat", options: ["20 surat", "25 surat", "29 surat", "33 surat"] },
  { q: "Surat Al-Waqiah menceritakan tentang?", a: "Hari Kiamat dan tiga golongan manusia", options: ["Kisah para nabi", "Hari Kiamat dan tiga golongan manusia", "Kisah Nabi Musa", "Perang Badar"] },
  { q: "Surat Ar-Rahman berulang kali menyebutkan ayat?", a: "Fa bi ayyi alaa'i Rabbikuma tukadzdziban", options: ["Bismillahirrahmanirrahim", "Fa bi ayyi alaa'i Rabbikuma tukadzdziban", "Alhamdulillahi Rabbil 'alamin", "Inna lillahi wa inna ilaihi raji'un"] },
  { q: "Surat Ar-Rahman termasuk surat ke berapa dalam Al-Qur'an?", a: "55", options: ["50", "53", "55", "57"] },
  { q: "Surat Al-Baqarah termasuk surat ke berapa dalam Al-Qur'an?", a: "2", options: ["1", "2", "3", "4"] },
  { q: "Surat Yasin termasuk surat ke berapa dalam Al-Qur'an?", a: "36", options: ["34", "35", "36", "37"] },
  { q: "Surat Al-Mulk termasuk surat ke berapa dalam Al-Qur'an?", a: "67", options: ["65", "66", "67", "68"] },
  { q: "Surat Al-Kahfi termasuk surat ke berapa dalam Al-Qur'an?", a: "18", options: ["16", "17", "18", "19"] },
  { q: "Surat Al-Kahfi mengandung kisah?", a: "Ashabul Kahfi, Dzulqarnain, Nabi Musa dan Khidir", options: ["Nabi Ibrahim saja", "Ashabul Kahfi, Dzulqarnain, Nabi Musa dan Khidir", "Perang Badar", "Kisah surga dan neraka"] },
  { q: "Membaca surat Al-Kahfi pada hari Jumat memiliki keutamaan?", a: "Mendapat cahaya antara dua Jumat", options: ["Mendapat pahala haji", "Mendapat cahaya antara dua Jumat", "Diampuni semua dosa", "Dijamin masuk surga"] },
  { q: "Surat yang disunnahkan dibaca saat akan tidur adalah?", a: "Al-Mulk", options: ["Al-Baqarah", "Al-Mulk", "Al-Ikhlas", "Al-Fatihah"] },
  { q: "Tiga surat Qul (Al-Mu'awwidzat dan Al-Ikhlas) adalah?", a: "Al-Ikhlas, Al-Falaq, An-Nas", options: ["Al-Fatihah, Al-Ikhlas, Al-Falaq", "Al-Ikhlas, Al-Falaq, An-Nas", "An-Nas, Al-Falaq, Al-Kafirun", "Al-Ikhlas, Al-Kafirun, Al-Falaq"] },
  { q: "Surat Al-Falaq berisi permohonan perlindungan dari?", a: "Kejahatan makhluk, malam, sihir, hasad", options: ["Setan saja", "Kejahatan makhluk, malam, sihir, hasad", "Manusia saja", "Jin saja"] },
  { q: "Surat An-Nas berisi permohonan perlindungan dari?", a: "Bisikan setan jin dan manusia", options: ["Sihir", "Bisikan setan jin dan manusia", "Penyakit", "Musuh"] },
  { q: "Surat Al-Ikhlas menjelaskan tentang?", a: "Keesaan dan kesempurnaan Allah", options: ["Surga dan neraka", "Keesaan dan kesempurnaan Allah", "Hari kiamat", "Kisah nabi"] },
  { q: "Allah dalam surat Al-Ikhlas disebut sebagai 'Ash-Shamad' yang berarti?", a: "Yang bergantung kepada-Nya segala sesuatu", options: ["Yang Maha Esa", "Yang Maha Kuasa", "Yang bergantung kepada-Nya segala sesuatu", "Yang Maha Abadi"] },
  { q: "Surat Al-Kafirun menceritakan tentang?", a: "Kebebasan beragama dan ketegasan tidak mencampur ibadah", options: ["Orang-orang kafir yang akan masuk neraka", "Kebebasan beragama dan ketegasan tidak mencampur ibadah", "Jihad melawan kafir", "Kisah kafir Mekah"] },
  { q: "Surat Al-Lahab (Al-Masad) menceritakan tentang?", a: "Abu Lahab dan istrinya yang menentang Islam", options: ["Neraka yang menyala", "Abu Lahab dan istrinya yang menentang Islam", "Kayu api neraka", "Kisah perang Badar"] },
  { q: "Surat An-Nashr menceritakan tentang?", a: "Kemenangan Islam dan Fathu Makkah", options: ["Kemenangan perang Badar", "Kemenangan Islam dan Fathu Makkah", "Kemenangan perang Uhud", "Kemenangan perang Khandaq"] },
  { q: "Surat Al-Kautsar mengabarkan Allah memberikan kepada Nabi Muhammad?", a: "Al-Kautsar (kebaikan berlimpah/telaga di surga)", options: ["Harta kekayaan dunia", "Al-Kautsar (kebaikan berlimpah/telaga di surga)", "Banyak anak keturunan", "Kemenangan perang"] },
  { q: "Surat Al-Asr menjelaskan bahwa semua manusia dalam?", a: "Kerugian kecuali yang beriman dan beramal shalih", options: ["Keberuntungan", "Kerugian kecuali yang beriman dan beramal shalih", "Kebahagiaan", "Kesengsaraan"] },
  { q: "Surat Al-Humazah menceritakan tentang ancaman bagi orang yang?", a: "Suka mengumpat dan mencela serta menumpuk harta", options: ["Malas beribadah", "Suka mengumpat dan mencela serta menumpuk harta", "Kafir dan musyrik", "Tidak berzakat"] },
  { q: "Surat Al-Fil menceritakan tentang kisah?", a: "Tentara Gajah yang dipimpin Abrahah", options: ["Perang Badar", "Tentara Gajah yang dipimpin Abrahah", "Perang Uhud", "Perang Khandaq"] },
  { q: "Surat Quraisy menceritakan tentang nikmat Allah kepada?", a: "Kaum Quraisy Mekah", options: ["Kaum Anshar", "Kaum Quraisy Mekah", "Kaum Muhajirin", "Kaum Arab Badui"] },
  { q: "Surat Al-Ma'un menceritakan tentang orang yang mendustakan?", a: "Agama (menolak memberi pertolongan pada anak yatim dan miskin)", options: ["Al-Qur'an", "Agama (menolak memberi pertolongan pada anak yatim dan miskin)", "Nabi Muhammad", "Hari kiamat"] },
  { q: "Surat Al-Alaq ayat 1-5 berisi perintah utama yaitu?", a: "Membaca (Iqra')", options: ["Shalat", "Membaca (Iqra')", "Berpuasa", "Berhaji"] },
  { q: "Surat Al-Qadr menceritakan tentang?", a: "Malam Lailatul Qadar yang lebih baik dari 1000 bulan", options: ["Kiamat", "Malam Lailatul Qadar yang lebih baik dari 1000 bulan", "Hari penghisaban", "Neraka"] },
  { q: "Malam Lailatul Qadar jatuh pada malam-malam ganjil di sepuluh hari?", a: "Terakhir Ramadhan", options: ["Pertama Ramadhan", "Pertengahan Ramadhan", "Terakhir Ramadhan", "Awal Syawal"] },
  { q: "Surat Al-Bayyinah menceritakan tentang?", a: "Bukti/keterangan bagi ahli kitab dan orang musyrik", options: ["Hari kiamat", "Bukti/keterangan bagi ahli kitab dan orang musyrik", "Surga dan neraka", "Kisah nabi"] },
  { q: "Surat Az-Zalzalah menceritakan tentang?", a: "Gempa bumi dahsyat pada hari kiamat", options: ["Gempa bumi di dunia", "Gempa bumi dahsyat pada hari kiamat", "Tanda-tanda kiamat kecil", "Kebangkitan manusia"] },
  { q: "Surat Al-Adiyat menceritakan tentang?", a: "Kuda perang yang berlari kencang (sebagai sumpah Allah)", options: ["Hari kiamat", "Kuda perang yang berlari kencang (sebagai sumpah Allah)", "Kisah perang Badar", "Manusia yang zalim"] },
  { q: "Surat Al-Qari'ah menceritakan tentang?", a: "Hari kiamat dan timbangan amal", options: ["Surga", "Hari kiamat dan timbangan amal", "Neraka", "Kehidupan dunia"] },
  { q: "Surat At-Takatsur menceritakan tentang?", a: "Bermegah-megahan harta hingga lupa akhirat", options: ["Kekayaan halal", "Bermegah-megahan harta hingga lupa akhirat", "Orang kikir", "Orang yang bersedekah"] },
  { q: "Surat Al-Ashr menceritakan bahwa manusia merugi kecuali?", a: "Yang beriman, beramal shalih, saling menasehati dalam kebenaran dan kesabaran", options: ["Yang banyak harta", "Yang beriman, beramal shalih, saling menasehati dalam kebenaran dan kesabaran", "Yang rajin beribadah saja", "Yang memiliki ilmu tinggi"] },
  { q: "Surat Al-Fath merupakan?", a: "Surat tentang kemenangan dan Perjanjian Hudaibiyah", options: ["Surat tentang Fathu Makkah saja", "Surat tentang kemenangan dan Perjanjian Hudaibiyah", "Surat tentang perang Badar", "Surat tentang hijrah"] },
  { q: "Surat yang berisi perintah untuk melaksanakan haji adalah?", a: "Al-Hajj", options: ["Al-Baqarah saja", "Ali Imran saja", "Al-Hajj", "An-Nisa"] },
  { q: "Surat yang namanya diambil dari nama serangga adalah?", a: "An-Naml (Semut) dan An-Nahl (Lebah)", options: ["Al-Fil (Gajah) dan Al-Baqarah (Sapi)", "An-Naml (Semut) dan An-Nahl (Lebah)", "Al-Ankabut (Laba-laba) dan An-Naml", "Semua benar"] },
  { q: "Surat Al-Baqarah dinamakan 'Sapi Betina' karena?", a: "Terdapat kisah penyembelihan sapi di dalamnya", options: ["Sapi adalah hewan suci", "Terdapat kisah penyembelihan sapi di dalamnya", "Tentang larangan makan sapi", "Kisah sapi emas"] },
  { q: "Surat Ali Imran termasuk surat ke berapa dalam Al-Qur'an?", a: "3", options: ["2", "3", "4", "5"] },
  { q: "Surat An-Nisa' menceritakan banyak tentang?", a: "Hukum-hukum tentang wanita dan keluarga", options: ["Hukum perdagangan", "Hukum-hukum tentang wanita dan keluarga", "Kisah para nabi", "Hari kiamat"] },
  { q: "Surat Al-Maidah mengandung ayat?", a: "Ayat tentang penyempurnaan agama Islam", options: ["Ayat Kursi", "Ayat tentang penyempurnaan agama Islam", "Ayat tentang puasa", "Ayat syahadat"] },
  { q: "Ayat penyempurnaan agama Islam (Al-Maidah: 3) berbunyi?", a: "Al-yauma akmaltu lakum diinakum...", options: ["Inna diina 'indallahil Islam", "Al-yauma akmaltu lakum diinakum...", "Bismillahirrahmanirrahim", "Qul huwallahu ahad"] },
  { q: "Surat Al-An'am termasuk surat ke berapa?", a: "6", options: ["5", "6", "7", "8"] },
  { q: "Surat Al-A'raf termasuk surat ke berapa?", a: "7", options: ["6", "7", "8", "9"] },
  { q: "Surat Al-Anfal menceritakan tentang?", a: "Harta rampasan perang Badar", options: ["Harta rampasan perang Uhud", "Harta rampasan perang Badar", "Kisah perang Khandaq", "Perjanjian Hudaibiyah"] },
  { q: "Surat At-Taubah tidak diawali Basmalah karena?", a: "Merupakan lanjutan dari surat Al-Anfal (pendapat ulama)", options: ["Salah cetak mushaf pertama", "Merupakan lanjutan dari surat Al-Anfal (pendapat ulama)", "Dilarang oleh Nabi", "Tidak memerlukan Basmalah"] },
  { q: "Surat At-Taubah berisi perintah?", a: "Berlepas diri dari orang musyrik yang melanggar perjanjian", options: ["Berdamai dengan musuh", "Berlepas diri dari orang musyrik yang melanggar perjanjian", "Berziarah ke Mekah", "Membangun masjid"] },
  { q: "Surat Yunus, Hud, Yusuf, Ibrahim bercerita tentang?", a: "Kisah para nabi", options: ["Hukum-hukum Islam", "Kisah para nabi", "Hari kiamat", "Surga dan neraka"] },
  { q: "Surat Ibrahim menceritakan tentang?", a: "Doa Nabi Ibrahim dan kisahnya", options: ["Kisah perang Ibrahim", "Doa Nabi Ibrahim dan kisahnya", "Hukum keluarga Ibrahim", "Perintah haji dari Ibrahim"] },
  { q: "Surat Al-Hijr, An-Nahl, Al-Isra' berturut-turut merupakan surat ke berapa?", a: "15, 16, 17", options: ["14, 15, 16", "15, 16, 17", "16, 17, 18", "13, 14, 15"] },
  { q: "Surat Al-Isra' juga disebut sebagai?", a: "Bani Israil", options: ["Al-Kahfi", "Bani Israil", "Al-Anbiya", "Al-Hajj"] },
  { q: "Surat Al-Isra' dimulai dengan?", a: "Subhana alladzii asraa bi'abdihi lailan...", options: ["Alif lam mim", "Bismi rabbika alladzi khalaq", "Subhana alladzii asraa bi'abdihi lailan...", "Inna a'thaynaaka al-kautsar"] },
  { q: "Surat Al-Anbiya' (Nabi-nabi) termasuk surat ke berapa?", a: "21", options: ["19", "20", "21", "22"] },
  { q: "Surat Al-Mu'minun mengisahkan tentang?", a: "Sifat-sifat orang mukmin yang beruntung", options: ["Perang melawan kafir", "Sifat-sifat orang mukmin yang beruntung", "Hukum bagi orang beriman", "Kisah orang munafik"] },
  { q: "Surat An-Nur berisi hukum-hukum tentang?", a: "Zina, tuduhan palsu, etika pergaulan, dan cahaya Allah", options: ["Pernikahan saja", "Zina, tuduhan palsu, etika pergaulan, dan cahaya Allah", "Hukum talak", "Hukum warisan"] },
  { q: "Ayat tentang larangan zina terdapat dalam surat?", a: "Al-Isra' ayat 32 dan An-Nur ayat 2", options: ["Al-Baqarah", "Al-Isra' ayat 32 dan An-Nur ayat 2", "An-Nisa", "Al-Maidah"] },
  { q: "Surat Al-Furqan berarti?", a: "Pembeda (antara yang hak dan batil)", options: ["Kemenangan", "Pembeda (antara yang hak dan batil)", "Cahaya", "Petunjuk"] },
  { q: "Surat Asy-Syu'ara' menceritakan tentang?", a: "Kisah beberapa nabi dan para penyair", options: ["Hukum perdagangan", "Kisah beberapa nabi dan para penyair", "Kisah perang", "Hari kiamat"] },
  { q: "Surat Al-Qashash menceritakan kisah?", a: "Nabi Musa secara lengkap", options: ["Nabi Ibrahim saja", "Nabi Musa secara lengkap", "Nabi Yusuf", "Nabi Isa"] },
  { q: "Surat Al-Ankabut (Laba-laba) menggunakan laba-laba sebagai perumpamaan?", a: "Kelemahan sesembahan selain Allah", options: ["Kekuatan iman", "Kelemahan sesembahan selain Allah", "Sarang yang kuat", "Kehidupan dunia"] },
  { q: "Surat Ar-Rum menceritakan tentang?", a: "Kemenangan Romawi atas Persia yang diramalkan", options: ["Kemenangan Islam atas Romawi", "Kemenangan Romawi atas Persia yang diramalkan", "Perang antar bangsa", "Kejatuhan Romawi"] },
  { q: "Surat Luqman mengisahkan tentang?", a: "Nasihat Luqman kepada anaknya", options: ["Kisah Nabi Luqman", "Nasihat Luqman kepada anaknya", "Hukum Islam tentang keluarga", "Kisah orang beriman"] },
  { q: "Surat As-Sajdah dinamakan demikian karena?", a: "Terdapat ayat sujud di dalamnya", options: ["Perintah sujud 5 waktu", "Terdapat ayat sujud di dalamnya", "Kisah orang yang bersujud", "Tentang sujud tilawah"] },
  { q: "Surat Al-Ahzab menceritakan tentang?", a: "Perang Khandaq (Perang Ahzab/Konfederasi)", options: ["Perang Badar", "Perang Khandaq (Perang Ahzab/Konfederasi)", "Perang Uhud", "Fathu Makkah"] },
  { q: "Surat Saba' mengisahkan tentang?", a: "Kerajaan Saba' (Ratu Balqis) dan Nabi Sulaiman", options: ["Kerajaan Mesir", "Kerajaan Saba' (Ratu Balqis) dan Nabi Sulaiman", "Kerajaan Persia", "Kerajaan Romawi"] },
  { q: "Surat Fathir juga disebut sebagai?", a: "Al-Mala'ikah (Para Malaikat)", options: ["Al-Jin", "Al-Mala'ikah (Para Malaikat)", "Al-Ins", "Al-Anbiya"] },
  { q: "Surat Az-Zumar berarti?", a: "Rombongan-rombongan (kelompok penghuni surga dan neraka)", options: ["Pertolongan", "Rombongan-rombongan (kelompok penghuni surga dan neraka)", "Kemenangan", "Kebangkitan"] },
  { q: "Surat Al-Ghafir (Al-Mu'min) berarti?", a: "Yang Maha Pengampun", options: ["Yang Maha Penyayang", "Yang Maha Pengampun", "Yang Maha Pemberi", "Yang Maha Mengetahui"] },
  { q: "Kelompok surat Ha Mim (Hawamim) berjumlah?", a: "7 surat", options: ["5 surat", "6 surat", "7 surat", "8 surat"] },
  { q: "Surat Asy-Syura' berarti?", a: "Musyawarah", options: ["Kemenangan", "Musyawarah", "Persatuan", "Keadilan"] },
  { q: "Surat Al-Hujurat berisi tentang?", a: "Adab bergaul, persaudaraan Islam, dan larangan buruk sangka", options: ["Hukum perang", "Adab bergaul, persaudaraan Islam, dan larangan buruk sangka", "Kisah para sahabat", "Hukum keluarga"] },
  { q: "Surat Al-Hadid (Besi) berisi tentang?", a: "Keutamaan berjihad dan bersedekah di jalan Allah", options: ["Kisah peleburan besi", "Keutamaan berjihad dan bersedekah di jalan Allah", "Hukum menggunakan besi", "Kisah Nabi Dawud pembuat baju besi"] },
  { q: "Surat Al-Mujadilah menceritakan tentang?", a: "Seorang perempuan yang mengadu kepada Nabi tentang dzihar", options: ["Perang melawan kafir", "Seorang perempuan yang mengadu kepada Nabi tentang dzihar", "Hukum perceraian biasa", "Kisah perempuan sahabat"] },
  { q: "Surat Al-Hasyr menceritakan tentang?", a: "Pengusiran Bani Nadhir dari Madinah", options: ["Hari kiamat", "Pengusiran Bani Nadhir dari Madinah", "Perang Badar", "Hukum harta rampasan"] },
  { q: "Surat Al-Mumtahanah berisi tentang?", a: "Larangan menjadikan orang kafir sebagai teman dekat/pemimpin", options: ["Ujian iman", "Larangan menjadikan orang kafir sebagai teman dekat/pemimpin", "Hukum jihad", "Kisah Perang Badar"] },
  { q: "Surat Ash-Shaf berisi tentang?", a: "Kewajiban berjihad di jalan Allah dengan barisan yang teratur", options: ["Shalat berjamaah", "Kewajiban berjihad di jalan Allah dengan barisan yang teratur", "Keutamaan shaf pertama shalat", "Kisah tentara Islam"] },
  { q: "Surat Al-Jumu'ah berisi tentang?", a: "Kewajiban shalat Jumat dan keutamaannya", options: ["Keutamaan hari Jumat saja", "Kewajiban shalat Jumat dan keutamaannya", "Hukum meninggalkan shalat Jumat", "Khutbah Jumat"] },
  { q: "Surat Al-Munafiqun berisi tentang?", a: "Sifat-sifat orang munafik", options: ["Azab orang munafik saja", "Sifat-sifat orang munafik", "Kisah orang munafik di zaman Nabi saja", "Larangan menjadi munafik"] },
  { q: "Surat At-Taghabun berarti?", a: "Hari Penampakan Kesalahan / Hari Saling Menipu", options: ["Hari Kebangkitan", "Hari Penampakan Kesalahan / Hari Saling Menipu", "Hari Pembalasan", "Hari Perhitungan"] },
  { q: "Surat At-Talaq berisi tentang?", a: "Hukum-hukum talak (cerai)", options: ["Hukum pernikahan", "Hukum-hukum talak (cerai)", "Hukum waris", "Hukum mahar"] },
  { q: "Surat At-Tahrim menceritakan tentang?", a: "Teguran terhadap Nabi yang mengharamkan yang dihalalkan Allah", options: ["Makanan yang diharamkan", "Teguran terhadap Nabi yang mengharamkan yang dihalalkan Allah", "Hukum sumpah", "Hukum makanan haram"] },
  { q: "Surat Al-Qalam juga dikenal sebagai?", a: "Nun (karena dimulai dengan huruf Nun)", options: ["Al-Malam (Pena)", "Nun (karena dimulai dengan huruf Nun)", "Al-Kitab", "Al-Wahy"] },
  { q: "Surat Al-Haqqah menceritakan tentang?", a: "Hari kiamat yang pasti terjadi", options: ["Surga yang nyata", "Hari kiamat yang pasti terjadi", "Neraka yang sesungguhnya", "Kebenaran Al-Qur'an"] },
  { q: "Surat Al-Ma'arij menceritakan tentang?", a: "Tempat-tempat naik (dan hari pembalasan)", options: ["Tangga menuju surga", "Tempat-tempat naik (dan hari pembalasan)", "Mikraj Nabi", "Derajat manusia"] },
  { q: "Surat Nuh menceritakan tentang?", a: "Dakwah Nabi Nuh kepada kaumnya", options: ["Banjir besar zaman Nuh", "Dakwah Nabi Nuh kepada kaumnya", "Pembuatan bahtera Nuh", "Kisah keturunan Nuh"] },
  { q: "Surat Al-Jin menceritakan tentang?", a: "Sekelompok jin yang mendengarkan Al-Qur'an dan beriman", options: ["Sihir dan jin", "Sekelompok jin yang mendengarkan Al-Qur'an dan beriman", "Jin yang jahat", "Jin yang diusir oleh Nabi"] },
  { q: "Surat Al-Muzammil berisi perintah kepada Nabi untuk?", a: "Bangun malam untuk shalat dan membaca Al-Qur'an", options: ["Berdakwah keras", "Bangun malam untuk shalat dan membaca Al-Qur'an", "Berpuasa wajib", "Berhaji"] },
  { q: "Surat Al-Muddatstsir berisi perintah kepada Nabi untuk?", a: "Bangkit dan memberi peringatan kepada manusia", options: ["Bersabar menghadapi cobaan", "Bangkit dan memberi peringatan kepada manusia", "Berdakwah secara rahasia", "Mendirikan shalat"] },
  { q: "Surat Al-Insan (Ad-Dahr) menceritakan tentang?", a: "Nikmat surga bagi orang yang beriman dan sabar", options: ["Penciptaan manusia saja", "Nikmat surga bagi orang yang beriman dan sabar", "Kehidupan di dunia", "Azab neraka"] },
  { q: "Surat Al-Mursalat menceritakan tentang?", a: "Sumpah Allah atas angin dan hari kiamat", options: ["Para malaikat", "Sumpah Allah atas angin dan hari kiamat", "Hari penghitungan amal", "Para rasul"] },
  { q: "Surat An-Naba' menceritakan tentang?", a: "Berita besar tentang hari kiamat", options: ["Berita perang", "Berita besar tentang hari kiamat", "Wahyu Al-Qur'an", "Berita tentang surga"] },
  { q: "Surat An-Nazi'at menceritakan tentang?", a: "Malaikat pencabut nyawa dan hari kiamat", options: ["Orang yang tenggelam", "Malaikat pencabut nyawa dan hari kiamat", "Kisah orang yang lalai", "Azab di dunia"] },
  { q: "Surat Abasa menceritakan tentang?", a: "Nabi yang bermuka masam kepada orang buta yang datang", options: ["Larangan bermuka masam secara umum", "Nabi yang bermuka masam kepada orang buta yang datang", "Kisah orang buta yang mulia", "Hukum menerima tamu"] },
  { q: "Surat At-Takwir menceritakan tentang?", a: "Tanda-tanda kiamat (matahari digulung, bintang berjatuhan)", options: ["Pembuatan Al-Qur'an", "Tanda-tanda kiamat (matahari digulung, bintang berjatuhan)", "Kebangkitan manusia", "Hari pembalasan"] },
  { q: "Surat Al-Infithar menceritakan tentang?", a: "Langit terbelah pada hari kiamat", options: ["Bumi dibelah", "Langit terbelah pada hari kiamat", "Air laut meluap", "Gunung-gunung terbang"] },
  { q: "Surat Al-Mutaffifin menceritakan tentang?", a: "Ancaman bagi yang berbuat curang dalam timbangan", options: ["Hukum jual beli", "Ancaman bagi yang berbuat curang dalam timbangan", "Hukum riba", "Kisah pedagang kafir"] },
  { q: "Surat Al-Inshiqaq menceritakan tentang?", a: "Langit terbelah dan manusia menerima kitab amalnya", options: ["Gempa bumi", "Langit terbelah dan manusia menerima kitab amalnya", "Bumi menjadi rata", "Kebangkitan dari kubur"] },
  { q: "Surat Al-Buruj menceritakan tentang?", a: "Kisah para penghuni parit (Ashabul Ukhdud)", options: ["Bintang-bintang di langit", "Kisah para penghuni parit (Ashabul Ukhdud)", "Hari kiamat", "Kisah para malaikat"] },
  { q: "Surat Ath-Thariq menceritakan tentang?", a: "Bintang yang menembus malam dan Al-Qur'an sebagai pemisah", options: ["Perjalanan malam Nabi", "Bintang yang menembus malam dan Al-Qur'an sebagai pemisah", "Shalat malam", "Cahaya Allah"] },
  { q: "Surat Al-A'la berisi perintah untuk?", a: "Mensucikan nama Tuhan Yang Maha Tinggi", options: ["Bersedekah", "Mensucikan nama Tuhan Yang Maha Tinggi", "Berpuasa", "Melaksanakan haji"] },
  { q: "Surat Al-Ghasyiyah menceritakan tentang?", a: "Hari pembalasan dan keadaan surga-neraka", options: ["Hari kiamat secara umum", "Hari pembalasan dan keadaan surga-neraka", "Banjir besar zaman Nuh", "Kisah para kafir"] },
  { q: "Surat Al-Fajr menceritakan tentang?", a: "Sumpah Allah atas fajar dan azab bagi kaum yang durhaka", options: ["Waktu fajar/subuh", "Sumpah Allah atas fajar dan azab bagi kaum yang durhaka", "Keutamaan shalat subuh", "Penciptaan alam fajar"] },
  { q: "Surat Al-Balad menceritakan tentang?", a: "Kehormatan kota Mekah dan dua jalan kebaikan", options: ["Kemakmuran suatu kota", "Kehormatan kota Mekah dan dua jalan kebaikan", "Hukum tinggal di kota", "Kisah penduduk Mekah"] },
  { q: "Surat Asy-Syams menceritakan tentang?", a: "Sumpah Allah atas matahari, jiwa, dan azab kaum Tsamud", options: ["Keutamaan matahari", "Sumpah Allah atas matahari, jiwa, dan azab kaum Tsamud", "Kisah tentang siang", "Perintah mengamati alam"] },
  { q: "Surat Al-Lail menceritakan tentang?", a: "Sumpah atas malam dan perbedaan antara yang dermawan dan kikir", options: ["Keutamaan malam", "Sumpah atas malam dan perbedaan antara yang dermawan dan kikir", "Shalat malam", "Kegelapan sebagai cobaan"] },
  { q: "Surat Adh-Dhuha menceritakan tentang?", a: "Kenikmatan Allah kepada Nabi dan perintah bersyukur", options: ["Keutamaan waktu dhuha", "Kenikmatan Allah kepada Nabi dan perintah bersyukur", "Shalat dhuha", "Perlindungan pada siang hari"] },
  { q: "Surat Asy-Syarh (Al-Insyirah) menceritakan tentang?", a: "Kelapangan dada Nabi dan janji kemudahan setelah kesulitan", options: ["Cara melapangkan hati", "Kelapangan dada Nabi dan janji kemudahan setelah kesulitan", "Hukum puasa", "Keutamaan sabar"] },
  { q: "Surat At-Tin menceritakan tentang?", a: "Sumpah atas Tin dan Zaitun, penciptaan manusia sempurna", options: ["Manfaat buah tin dan zaitun", "Sumpah atas Tin dan Zaitun, penciptaan manusia sempurna", "Penciptaan alam semesta", "Keutamaan tanah suci"] },
  { q: "Berapa kali nama 'Muhammad' disebutkan dalam Al-Qur'an?", a: "4 kali", options: ["2 kali", "3 kali", "4 kali", "5 kali"] },
  { q: "Berapa kali nama 'Isa' disebutkan dalam Al-Qur'an?", a: "25 kali", options: ["15 kali", "20 kali", "25 kali", "30 kali"] },
  { q: "Nama 'Musa' adalah nama nabi yang paling sering disebut dalam Al-Qur'an, yaitu?", a: "136 kali", options: ["75 kali", "100 kali", "136 kali", "150 kali"] },
  { q: "Berapa kali kata 'shalat' (sembahyang) disebutkan dalam Al-Qur'an?", a: "67 kali", options: ["50 kali", "57 kali", "67 kali", "77 kali"] },
  { q: "Al-Qur'an menyebutkan kata 'aqlu' (akal) dan turunannya berapa kali?", a: "49 kali", options: ["30 kali", "40 kali", "49 kali", "60 kali"] },
  { q: "Surat Al-Qur'an yang seluruh ayatnya berbicara tentang wanita tertentu adalah?", a: "Maryam (Surat ke-19)", options: ["An-Nisa (Surat ke-4)", "Maryam (Surat ke-19)", "Al-Mumtahanah (Surat ke-60)", "Az-Zukhruf (Surat ke-43)"] },
  { q: "Surat yang menceritakan kisah Ashabul Kahfi (pemuda dalam gua) adalah?", a: "Al-Kahfi", options: ["Al-Jinn", "Al-Kahfi", "Az-Zumar", "Al-A'raf"] },
  { q: "Pemuda Ashabul Kahfi tidur dalam gua selama?", a: "309 tahun", options: ["100 tahun", "200 tahun", "309 tahun", "400 tahun"] },
  { q: "Surat yang menceritakan tentang Dzulqarnain adalah?", a: "Al-Kahfi", options: ["Al-Anbiya'", "Al-Kahfi", "Al-A'raf", "Al-Qashash"] },
  { q: "Dzulqarnain membangun tembok untuk mengurung?", a: "Ya'juj dan Ma'juj", options: ["Iblis dan syaitan", "Ya'juj dan Ma'juj", "Kaum yang jahat", "Bangsa yang kafir"] },
  { q: "Surat yang menceritakan Ratu Balqis (Saba') adalah?", a: "An-Naml dan Saba'", options: ["Al-Kahfi", "An-Naml dan Saba'", "Al-A'raf", "Al-Anbiya'"] },
  { q: "Berapa jumlah sujud tilawah dalam Al-Qur'an?", a: "14 tempat sujud tilawah", options: ["10 tempat", "12 tempat", "14 tempat sujud tilawah", "15 tempat"] },
  { q: "Surat manakah yang dimulai dengan kata-kata 'Qad aflaha al-mu'minun'?", a: "Al-Mu'minun", options: ["Al-Mu'minun", "Al-Anfal", "Al-Fath", "Al-Hajj"] },
  { q: "Dalam surat Al-Mu'minun, ciri orang beriman yang beruntung dimulai dengan?", a: "Khusyu' dalam shalatnya", options: ["Banyak bersedekah", "Khusyu' dalam shalatnya", "Rajin berpuasa", "Hafal Al-Qur'an"] },
  { q: "Surat Al-Furqan ayat 63 menyebutkan ciri hamba Allah yang baik adalah?", a: "Berjalan di bumi dengan rendah hati", options: ["Rajin shalat malam", "Berjalan di bumi dengan rendah hati", "Banyak bersedekah", "Hafal Al-Qur'an"] },
  { q: "Surat Al-'Alaq termasuk surat ke berapa dalam Al-Qur'an?", a: "96", options: ["94", "95", "96", "97"] },
  { q: "Surat Al-Qadr termasuk surat ke berapa dalam Al-Qur'an?", a: "97", options: ["95", "96", "97", "98"] },
  { q: "Surat Al-Ikhlas termasuk surat ke berapa?", a: "112", options: ["110", "111", "112", "113"] },
  { q: "Surat Al-Falaq termasuk surat ke berapa?", a: "113", options: ["111", "112", "113", "114"] },
  { q: "Surat An-Nas termasuk surat ke berapa?", a: "114", options: ["112", "113", "114", "115"] },
  { q: "Berapa jumlah ayat dalam surat Al-Ikhlas?", a: "4 ayat", options: ["3 ayat", "4 ayat", "5 ayat", "6 ayat"] },
  { q: "Berapa jumlah ayat dalam surat Al-Mulk?", a: "30 ayat", options: ["25 ayat", "28 ayat", "30 ayat", "33 ayat"] },
  { q: "Berapa jumlah ayat dalam surat Yasin?", a: "83 ayat", options: ["78 ayat", "80 ayat", "83 ayat", "86 ayat"] },
  { q: "Surat yang berisi kisah Nabi Sulaiman dan semut adalah?", a: "An-Naml", options: ["Al-Baqarah", "An-Naml", "An-Nahl", "Al-A'raf"] },
  { q: "Surat yang membahas tentang lebah (An-Nahl) termasuk surat ke berapa?", a: "16", options: ["14", "15", "16", "17"] },
  { q: "Dalam Al-Qur'an, kisah Nabi Adam disebutkan dalam surat?", a: "Al-Baqarah, Al-A'raf, Thaha", options: ["Al-Baqarah saja", "Al-Baqarah, Al-A'raf, Thaha", "An-Nisa saja", "Yasin saja"] },
  { q: "Surat yang menceritakan tentang penciptaan manusia dari tanah liat adalah?", a: "Al-Mu'minun ayat 12-14", options: ["Al-Baqarah ayat 30", "Al-Mu'minun ayat 12-14", "Al-Hajj ayat 5", "Az-Zumar ayat 6"] },
  { q: "Perintah shalat lima waktu diterima Nabi saat peristiwa?", a: "Isra' Mi'raj", options: ["Malam Qadar", "Isra' Mi'raj", "Malam Badar", "Haji Wada'"] },
  { q: "Al-Qur'an menyebut dirinya sebagai petunjuk bagi?", a: "Orang-orang yang bertakwa (Al-Muttaqin)", options: ["Seluruh manusia saja", "Orang-orang yang bertakwa (Al-Muttaqin)", "Orang-orang beriman saja", "Para ulama"] },
  { q: "Surat yang berisi perintah membayar zakat bersama shalat paling banyak adalah?", a: "Al-Baqarah", options: ["An-Nisa", "Al-Baqarah", "Al-Maidah", "At-Taubah"] },
  { q: "Surat Al-Baqarah ayat 183 berisi perintah?", a: "Berpuasa Ramadhan", options: ["Shalat wajib", "Berpuasa Ramadhan", "Membayar zakat", "Melaksanakan haji"] },
  { q: "Surat Al-Baqarah ayat 275 membahas tentang?", a: "Haramnya riba", options: ["Halalnya jual beli saja", "Haramnya riba", "Wajibnya sedekah", "Hukum hutang piutang"] },
  { q: "Ayat tentang wajibnya haji terdapat dalam surat?", a: "Ali Imran ayat 97", options: ["Al-Baqarah ayat 196", "Ali Imran ayat 97", "Al-Hajj ayat 27", "An-Nisa ayat 43"] },
  { q: "Surat yang berisi kisah tentang Nabi Nuh membuat kapal adalah?", a: "Hud ayat 36-48", options: ["Al-A'raf", "Hud ayat 36-48", "Al-Anbiya'", "Al-Qashash"] },
  { q: "Surat yang berisi kisah Nabi Ibrahim dilempar ke dalam api adalah?", a: "Al-Anbiya' ayat 68-70", options: ["Al-Baqarah", "Al-Anbiya' ayat 68-70", "Ibrahim", "Ash-Shaffat"] },
  { q: "Kisah Nabi Yunus di dalam perut ikan terdapat dalam surat?", a: "Al-Anbiya' dan Ash-Shaffat", options: ["Al-Baqarah", "Al-Anbiya' dan Ash-Shaffat", "An-Naml", "Al-Qashash"] },
  { q: "Surat Ash-Shaffat menceritakan tentang?", a: "Kisah para nabi dan orang-orang yang shalih berjajar di surga", options: ["Perang Badar", "Kisah para nabi dan orang-orang yang shalih berjajar di surga", "Malaikat berbaris", "Hari kiamat"] },
  { q: "Surat yang bernama Al-Kahfi (Gua) merujuk kepada?", a: "Gua tempat berlindung Ashabul Kahfi", options: ["Gua Hira tempat wahyu pertama", "Gua tempat berlindung Ashabul Kahfi", "Gua Tsur tempat hijrah", "Gua di Jabal Uhud"] },
  { q: "Surat yang paling banyak mengandung hukum-hukum fikih adalah?", a: "Al-Baqarah", options: ["An-Nisa", "Al-Baqarah", "Al-Maidah", "Al-Ahzab"] },
  { q: "Bacaan yang dianjurkan setelah membaca Al-Qur'an adalah?", a: "Shadaqallahul 'Adzim", options: ["Alhamdulillah", "Subhanallah", "Shadaqallahul 'Adzim", "Allahu Akbar"] },
  { q: "Nama lain Al-Qur'an yang berarti 'Penyembuh' adalah?", a: "Asy-Syifa'", options: ["Al-Furqan", "Asy-Syifa'", "Al-Huda", "Al-Kitab"] },
  { q: "Nama lain Al-Qur'an yang berarti 'Petunjuk' adalah?", a: "Al-Huda", options: ["Al-Furqan", "Asy-Syifa'", "Al-Huda", "Al-Kitab"] },
];

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const QUESTIONS_PER_SESSION = 15;

export default function GameQuranQuiz() {
  const [phase, setPhase] = useState('start'); // start, playing, result
  const [sessionQuestions, setSessionQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [answered, setAnswered] = useState(false);
  const [results, setResults] = useState([]);

  const startGame = useCallback(() => {
    const questions = shuffle(QURAN_QUESTIONS).slice(0, QUESTIONS_PER_SESSION);
    setSessionQuestions(questions);
    setCurrentIdx(0);
    setSelected(null);
    setScore(0);
    setLives(3);
    setAnswered(false);
    setResults([]);
    setPhase('playing');
  }, []);

  const handleAnswer = (option) => {
    if (answered) return;
    setSelected(option);
    setAnswered(true);
    const q = sessionQuestions[currentIdx];
    const correct = option === q.a;
    setResults(prev => [...prev, { q: q.q, correct, selected: option, answer: q.a }]);
    if (correct) {
      setScore(prev => prev + 10);
    } else {
      setLives(prev => prev - 1);
    }
  };

  useEffect(() => {
    if (answered && lives <= 0 && selected !== sessionQuestions[currentIdx]?.a) {
      setTimeout(() => setPhase('result'), 1200);
    }
  }, [answered, lives]);

  const handleNext = () => {
    if (currentIdx + 1 >= sessionQuestions.length) {
      setPhase('result');
      return;
    }
    setCurrentIdx(prev => prev + 1);
    setSelected(null);
    setAnswered(false);
  };

  const q = sessionQuestions[currentIdx];
  const progress = sessionQuestions.length > 0 ? (currentIdx / sessionQuestions.length) * 100 : 0;
  const shuffledOptions = React.useMemo(() => q ? shuffle(q.options) : [], [currentIdx, sessionQuestions]);

  if (phase === 'start') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50 flex items-center justify-center p-4">
        <div className="max-w-lg w-full text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl shadow-xl mb-6">
            <span className="text-4xl">📖</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Kuis Al-Qur'an</h1>
          <p className="text-gray-500 mb-2">Uji pengetahuanmu tentang Al-Qur'an</p>
          <p className="text-sm text-gray-400 mb-8">{QURAN_QUESTIONS.length} soal tersedia • {QUESTIONS_PER_SESSION} soal per sesi • Acak tanpa pengulangan</p>
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-xl p-4 shadow">
              <div className="text-2xl mb-1">🎯</div>
              <div className="text-sm font-semibold text-gray-700">{QUESTIONS_PER_SESSION} Soal</div>
              <div className="text-xs text-gray-400">Per Sesi</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow">
              <div className="text-2xl mb-1">❤️</div>
              <div className="text-sm font-semibold text-gray-700">3 Nyawa</div>
              <div className="text-xs text-gray-400">Per Sesi</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow">
              <div className="text-2xl mb-1">⭐</div>
              <div className="text-sm font-semibold text-gray-700">10 Poin</div>
              <div className="text-xs text-gray-400">Per Benar</div>
            </div>
          </div>
          <Button onClick={startGame} className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white px-12 py-3 text-lg rounded-xl shadow-lg">
            Mulai Kuis
          </Button>
        </div>
      </div>
    );
  }

  if (phase === 'result') {
    const correctCount = results.filter(r => r.correct).length;
    const percentage = Math.round((correctCount / results.length) * 100);
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50 p-4 flex items-center justify-center">
        <div className="max-w-2xl w-full">
          <Card className="shadow-2xl">
            <CardContent className="p-8 text-center">
              <div className="text-6xl mb-4">{percentage >= 80 ? '🏆' : percentage >= 60 ? '⭐' : '📚'}</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-1">Kuis Selesai!</h2>
              <p className="text-gray-500 mb-6">📖 Al-Qur'an</p>
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="bg-green-50 rounded-xl p-4">
                  <div className="text-2xl font-bold text-green-600">{score}</div>
                  <div className="text-xs text-gray-500">Total Poin</div>
                </div>
                <div className="bg-blue-50 rounded-xl p-4">
                  <div className="text-2xl font-bold text-blue-600">{correctCount}/{results.length}</div>
                  <div className="text-xs text-gray-500">Benar</div>
                </div>
                <div className="bg-purple-50 rounded-xl p-4">
                  <div className="text-2xl font-bold text-purple-600">{percentage}%</div>
                  <div className="text-xs text-gray-500">Nilai</div>
                </div>
              </div>
              <div className="text-left mb-6 space-y-2 max-h-64 overflow-y-auto pr-1">
                {results.map((r, i) => (
                  <div key={i} className={`flex items-start gap-2 p-3 rounded-lg text-sm ${r.correct ? 'bg-green-50' : 'bg-red-50'}`}>
                    {r.correct ? <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 shrink-0" /> : <XCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />}
                    <div>
                      <p className="font-medium text-gray-700">{r.q}</p>
                      {!r.correct && <p className="text-green-600 text-xs">Jawaban: {r.answer}</p>}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <Button onClick={startGame} className="flex-1 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700">
                  <RotateCcw className="w-4 h-4 mr-2" /> Main Lagi
                </Button>
                <Button variant="outline" onClick={() => setPhase('start')} className="flex-1">
                  Kembali
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50 p-4 lg:p-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📖</span>
            <span className="font-bold text-gray-700">Kuis Al-Qur'an</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              {[1, 2, 3].map(i => (
                <Heart key={i} className={`w-5 h-5 ${i <= lives ? 'text-red-500 fill-red-500' : 'text-gray-300'}`} />
              ))}
            </div>
            <Badge variant="outline" className="font-bold">
              <Star className="w-3 h-3 mr-1 text-yellow-500" />
              {score}
            </Badge>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Soal {currentIdx + 1} dari {sessionQuestions.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-gradient-to-r from-emerald-500 to-green-500 h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <Card className="shadow-xl mb-6">
          <CardContent className="p-6">
            <p className="text-lg font-semibold text-gray-800 leading-relaxed">{q?.q}</p>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-3 mb-6">
          {shuffledOptions.map((option, i) => {
            let style = 'border-2 border-gray-200 bg-white hover:border-emerald-400 hover:bg-emerald-50';
            if (answered) {
              if (option === q.a) style = 'border-2 border-green-500 bg-green-50';
              else if (option === selected) style = 'border-2 border-red-400 bg-red-50';
              else style = 'border-2 border-gray-200 bg-gray-50 opacity-60';
            }
            return (
              <button
                key={i}
                onClick={() => handleAnswer(option)}
                disabled={answered}
                className={`w-full text-left px-5 py-4 rounded-xl transition-all duration-200 font-medium text-gray-700 ${style}`}
              >
                <span className="mr-2 font-bold text-emerald-600">{['A', 'B', 'C', 'D'][i]}.</span>
                {option}
              </button>
            );
          })}
        </div>

        {answered && (
          <div className="text-center">
            <div className={`mb-4 text-lg font-bold ${selected === q.a ? 'text-green-600' : 'text-red-600'}`}>
              {selected === q.a ? '✅ Benar! +10 poin' : `❌ Salah! Jawaban: ${q.a}`}
            </div>
            {(lives > 0 || selected === q.a) && (
              <Button onClick={handleNext} className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 px-8">
                {currentIdx + 1 >= sessionQuestions.length ? 'Lihat Hasil' : 'Lanjut'} <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}