import React, { useState } from 'react';
import useSchoolJenjang from '@/hooks/useSchoolJenjang';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/ui/PageHeader';
import StudentBackButton from '@/components/student/StudentBackButton';

const allQuestions = [
  // SD Level
  { question: 'Tahun berapa Indonesia merdeka?', options: ['1943', '1944', '1945', '1946'], correct: 2, level: 'SD' },
  { question: 'Siapa proklamator kemerdekaan Indonesia?', options: ['Soekarno dan Hatta', 'Habibie dan Megawati', 'Soeharto', 'Sultan Agung'], correct: 0, level: 'SD' },
  { question: 'Ibu kota Indonesia adalah?', options: ['Surabaya', 'Jakarta', 'Bandung', 'Medan'], correct: 1, level: 'SD' },
  { question: 'Siapa presiden pertama Indonesia?', options: ['Soeharto', 'Habibie', 'Soekarno', 'Megawati'], correct: 2, level: 'SD' },
  { question: 'Bendera Indonesia berwarna apa?', options: ['Merah, Putih, Biru', 'Merah dan Putih', 'Hijau dan Putih', 'Kuning dan Merah'], correct: 1, level: 'SD' },
  { question: 'Hari Kemerdekaan Indonesia diperingati setiap?', options: ['17 Agustus', '17 Juli', '17 September', '17 Oktober'], correct: 0, level: 'SD' },
  { question: 'Lagu kebangsaan Indonesia adalah?', options: ['Garuda Pancasila', 'Indonesia Raya', 'Bagimu Negeri', 'Satu Nusa Satu Bangsa'], correct: 1, level: 'SD' },
  { question: 'Siapa pahlawan yang dijuluki Bapak Koperasi Indonesia?', options: ['Soekarno', 'Hatta', 'Sjahrir', 'Agus Salim'], correct: 1, level: 'SD' },
  { question: 'Pancasila terdiri dari berapa sila?', options: ['4', '5', '6', '7'], correct: 1, level: 'SD' },
  { question: 'Perang Dunia II berakhir tahun?', options: ['1943', '1944', '1945', '1946'], correct: 2, level: 'SD' },
  // SMP Level
  { question: 'Siapa pahlawan nasional Indonesia yang berasal dari Minangkabau?', options: ['Diponegoro', 'Imam Bonjol', 'Jendral Sudirman', 'Ahmad Yani'], correct: 1, level: 'SMP' },
  { question: 'Siapa pemimpin pertama Amerika Serikat?', options: ['Thomas Jefferson', 'George Washington', 'John Adams', 'Benjamin Franklin'], correct: 1, level: 'SMP' },
  { question: 'Renaissance dimulai di negara mana?', options: ['Prancis', 'Italia', 'Jerman', 'Spanyol'], correct: 1, level: 'SMP' },
  { question: 'Tembok Berlin dibangun tahun?', options: ['1951', '1958', '1961', '1965'], correct: 2, level: 'SMP' },
  { question: 'Kerajaan Majapahit didirikan pada abad ke?', options: ['XII', 'XIII', 'XIV', 'XV'], correct: 1, level: 'SMP' },
  { question: 'Revolusi Perancis terjadi tahun?', options: ['1776', '1789', '1799', '1806'], correct: 1, level: 'SMP' },
  { question: 'Siapa panglima tertinggi dalam Perang Kemerdekaan Indonesia?', options: ['Soeharto', 'Jendral Sudirman', 'Ahmad Yani', 'Nasution'], correct: 1, level: 'SMP' },
  { question: 'Kerajaan Sriwijaya berpusat di?', options: ['Palembang', 'Jakarta', 'Bandung', 'Medan'], correct: 0, level: 'SMP' },
  { question: 'Siapa yang menemukan benua Amerika?', options: ['Amerigo Vespucci', 'Christopher Columbus', 'Vasco da Gama', 'Ferdinand Magellan'], correct: 1, level: 'SMP' },
  { question: 'Perang Dunia I dimulai tahun?', options: ['1910', '1912', '1914', '1916'], correct: 2, level: 'SMP' },
  { question: 'Kerajaan Islam pertama di Indonesia adalah?', options: ['Majapahit', 'Sriwijaya', 'Samudera Pasai', 'Demak'], correct: 2, level: 'SMP' },
  { question: 'Perjanjian Renville ditandatangani tahun?', options: ['1946', '1947', '1948', '1949'], correct: 2, level: 'SMP' },
  { question: 'Peristiwa Sumpah Pemuda terjadi pada tanggal?', options: ['28 Oktober 1928', '17 Agustus 1945', '20 Mei 1908', '1 Juni 1945'], correct: 0, level: 'SMP' },
  { question: 'Budi Utomo didirikan pada tahun?', options: ['1905', '1906', '1907', '1908'], correct: 3, level: 'SMP' },
  { question: 'Proklamasi kemerdekaan Indonesia dibacakan di?', options: ['Istana Negara', 'Lapangan Merdeka', 'Jalan Pegangsaan Timur 56 Jakarta', 'Gedung DPR'], correct: 2, level: 'SMP' },
  { question: 'Organisasi pergerakan nasional pertama di Indonesia adalah?', options: ['Sarekat Islam', 'Budi Utomo', 'Indische Partij', 'PNI'], correct: 1, level: 'SMP' },
  { question: 'Penjajahan Jepang di Indonesia berlangsung selama?', options: ['1 tahun', '2 tahun', '3,5 tahun', '5 tahun'], correct: 2, level: 'SMP' },
  { question: 'Kapan Belanda mulai menjajah Indonesia secara resmi melalui VOC?', options: ['1511', '1602', '1619', '1799'], correct: 1, level: 'SMP' },
  { question: 'Peristiwa Rengasdengklok bertujuan untuk?', options: ['Menculik Soekarno-Hatta agar segera memproklamasikan kemerdekaan', 'Mempersiapkan teks proklamasi', 'Mengumpulkan dukungan rakyat', 'Menghindari serangan Belanda'], correct: 0, level: 'SMP' },
  { question: 'Teks proklamasi kemerdekaan Indonesia diketik oleh?', options: ['Soekarno', 'Hatta', 'Sayuti Melik', 'Soepomo'], correct: 2, level: 'SMP' },
  { question: 'Siapakah penjelajah Portugis yang menemukan jalur laut ke India melewati Tanjung Harapan?', options: ['Columbus', 'Magellan', 'Vasco da Gama', 'Bartolomeu Dias'], correct: 2, level: 'SMP' },
  { question: 'Kerajaan Sriwijaya mencapai puncak kejayaan pada abad ke?', options: ['VII', 'VIII', 'IX', 'X'], correct: 1, level: 'SMP' },
  { question: 'Perang Kemerdekaan Indonesia berakhir dengan?', options: ['Kekalahan Indonesia', 'Pengakuan kedaulatan Indonesia oleh Belanda', 'Gencatan senjata tanpa resolusi', 'Campur tangan PBB tanpa hasil'], correct: 1, level: 'SMP' },
  { question: 'Candi Borobudur dibangun pada masa kerajaan?', options: ['Mataram Kuno (Syailendra)', 'Majapahit', 'Sriwijaya', 'Kediri'], correct: 0, level: 'SMP' },
  { question: 'Siapa pahlawan nasional yang dijuluki Bapak Pendidikan Nasional?', options: ['Ki Hajar Dewantara', 'Wahidin Sudirohusodo', 'Ahmad Dahlan', 'Cipto Mangunkusumo'], correct: 0, level: 'SMP' },
  { question: 'Sidang BPUPKI pertama membahas tentang?', options: ['UUD 1945', 'Dasar negara', 'Proklamasi kemerdekaan', 'Pembentukan kabinet'], correct: 1, level: 'SMP' },
  { question: 'Perjanjian Linggarjati (1946) mengakui kedaulatan RI atas?', options: ['Seluruh bekas Hindia Belanda', 'Jawa, Madura, dan Sumatera', 'Jawa dan Madura saja', 'Jawa saja'], correct: 1, level: 'SMP' },
  { question: 'Konferensi Asia-Afrika (1955) berlangsung di?', options: ['Jakarta', 'Bandung', 'Colombo', 'Beograd'], correct: 1, level: 'SMP' },
  { question: 'Pemberontakan PKI di Madiun terjadi pada?', options: ['1945', '1947', '1948', '1950'], correct: 2, level: 'SMP' },
  { question: 'Siapakah yang memimpin Perang Diponegoro?', options: ['Sultan Hamengkubuwono II', 'Pangeran Diponegoro', 'Sentot Alibasyah', 'Kyai Mojo'], correct: 1, level: 'SMP' },
  { question: 'Sistem Tanam Paksa (Cultuur Stelsel) diterapkan oleh?', options: ['Daendels', 'Raffles', 'Van den Bosch', 'Coen'], correct: 2, level: 'SMP' },
  { question: 'Pertempuran Surabaya 10 November 1945 dipimpin oleh?', options: ['Soekarno', 'Bung Tomo', 'Jendral Sudirman', 'Hatta'], correct: 1, level: 'SMP' },
  { question: 'Siapakah komposer lagu Indonesia Raya?', options: ['Ismail Marzuki', 'Wage Rudolf Supratman', 'Cornel Simanjuntak', 'Gesang'], correct: 1, level: 'SMP' },
  { question: 'Agresi Militer Belanda I terjadi pada?', options: ['Juli 1947', 'Desember 1948', 'Januari 1946', 'Maret 1949'], correct: 0, level: 'SMP' },
  { question: 'Kerajaan Hindu tertua di Indonesia adalah?', options: ['Sriwijaya', 'Majapahit', 'Kutai', 'Tarumanagara'], correct: 2, level: 'SMP' },
  { question: 'Indonesia pernah menjadi negara serikat (RIS) pada?', options: ['1945-1946', '1949-1950', '1950-1957', '1957-1959'], correct: 1, level: 'SMP' },
  { question: 'Siapakah pendiri kerajaan Singasari?', options: ['Kertanagara', 'Ken Angrok', 'Jayawardhana', 'Anusapati'], correct: 1, level: 'SMP' },
  { question: 'ASEAN berdiri pada tahun?', options: ['1945', '1955', '1967', '1970'], correct: 2, level: 'SMP' },
  { question: 'Reformasi di Indonesia dimulai pada tahun?', options: ['1996', '1997', '1998', '1999'], correct: 2, level: 'SMP' },
  { question: 'Presiden Soeharto menjabat selama?', options: ['20 tahun', '25 tahun', '32 tahun', '40 tahun'], correct: 2, level: 'SMP' },
  { question: 'Proklamasi kemerdekaan Amerika Serikat terjadi pada?', options: ['1 Januari 1776', '4 Juli 1776', '4 Juli 1789', '1 Juni 1776'], correct: 1, level: 'SMP' },
  { question: 'Revolusi Rusia (1917) menghasilkan?', options: ['Demokrasi liberal', 'Berdirinya Uni Soviet (negara komunis)', 'Monarki konstitusional', 'Republik parlementer'], correct: 1, level: 'SMP' },
  { question: 'Magna Carta (1215) penting dalam sejarah karena?', options: ['Menyatukan Inggris', 'Membatasi kekuasaan raja dan menjamin hak rakyat', 'Memerdekakan Amerika', 'Mengakhiri Perang Salib'], correct: 1, level: 'SMP' },
  { question: 'Siapakah penggagas Teori Heliosentris?', options: ['Galileo Galilei', 'Isaac Newton', 'Nicolaus Copernicus', 'Tycho Brahe'], correct: 2, level: 'SMP' },
  { question: 'Bom atom pertama dijatuhkan di Hiroshima pada tanggal?', options: ['6 Agustus 1945', '9 Agustus 1945', '15 Agustus 1945', '2 September 1945'], correct: 0, level: 'SMP' },
  { question: 'Siapakah pemimpin Cina yang mendirikan Dinasti Qin dan menyatukan Cina?', options: ['Confucius', 'Liu Bang', 'Qin Shi Huang', 'Kublai Khan'], correct: 2, level: 'SMP' },
  { question: 'Peradaban kuno yang terletak di antara Sungai Tigris dan Eufrat disebut?', options: ['Mesir', 'Yunani', 'Mesopotamia', 'India'], correct: 2, level: 'SMP' },
  { question: 'Piagam Jakarta dirumuskan pada?', options: ['1 Maret 1945', '22 Juni 1945', '17 Agustus 1945', '18 Agustus 1945'], correct: 1, level: 'SMP' },
  { question: 'Siapakah yang mendirikan Taman Siswa sebagai sekolah kebangsaan?', options: ['Ki Hajar Dewantara', 'Wahidin Sudirohusodo', 'Soekarno', 'Ahmad Dahlan'], correct: 0, level: 'SMP' },
  { question: 'Deklarasi Djuanda (1957) menetapkan Indonesia sebagai negara?', options: ['Kesatuan berbentuk republik', 'Kepulauan dengan laut teritorial 12 mil', 'Anggota PBB', 'Anggota ASEAN'], correct: 1, level: 'SMP' },
  { question: 'Demokrasi liberal di Indonesia (1950-1959) berakhir dengan?', options: ['Kudeta militer', 'Dekrit Presiden 5 Juli 1959', 'Pemilu 1955', 'Pengunduran diri kabinet'], correct: 1, level: 'SMP' },
  { question: 'Lima negara pendiri ASEAN adalah?', options: ['Indonesia, Malaysia, Singapura, Filipina, Thailand', 'Indonesia, Malaysia, Vietnam, Filipina, Myanmar', 'Indonesia, Malaysia, Brunei, Filipina, Thailand', 'Indonesia, Vietnam, Singapura, Filipina, Thailand'], correct: 0, level: 'SMP' },
  { question: 'Siapakah tokoh yang memprakarsai pemikiran Pan-Arabisme?', options: ['Gamal Abdul Nasser', 'King Faisal', 'Yasser Arafat', 'Saddam Hussein'], correct: 0, level: 'SMP' },
  { question: 'Tembok Besar China dibangun terutama untuk?', options: ['Pembatas provinsi', 'Melindungi dari serangan bangsa nomaden (Mongol)', 'Jalur perdagangan', 'Irigasi pertanian'], correct: 1, level: 'SMP' },
  { question: 'Perang Dunia II di Eropa berakhir dengan penyerahan Jerman pada?', options: ['8 Mei 1945', '2 September 1945', '6 Juni 1944', '1 September 1939'], correct: 0, level: 'SMP' },
  { question: 'Siapakah tokoh pemimpin India yang memperjuangkan kemerdekaan dengan cara damai?', options: ['Jawaharlal Nehru', 'Muhammad Ali Jinnah', 'Subhas Chandra Bose', 'Mahatma Gandhi'], correct: 3, level: 'SMP' },
  { question: 'Peristiwa Pearl Harbor menyebabkan?', options: ['Jepang menyerah kepada AS', 'Amerika Serikat memasuki Perang Dunia II', 'Jerman mendeklarasikan perang pada Rusia', 'Italia berubah pihak'], correct: 1, level: 'SMP' },
  { question: 'Berakhirnya Perang Dingin ditandai dengan?', options: ['Jatuhnya Tembok Berlin 1989 dan bubarnya USSR 1991', 'Perang Korea berakhir', 'Reunifikasi Vietnam', 'Perang Vietnam berakhir'], correct: 0, level: 'SMP' },
  { question: 'Siapakah yang memimpin Kerajaan Mataram Islam pada puncak kejayaannya?', options: ['Sultan Agung', 'Panembahan Senopati', 'Sultan Hamengkubuwono I', 'Amangkurat I'], correct: 0, level: 'SMP' },
  { question: 'Kaisar Romawi yang pertama kali memeluk Kristen adalah?', options: ['Augustus', 'Nero', 'Konstantinus Agung', 'Diokletian'], correct: 2, level: 'SMP' },
  { question: 'Siapakah penulis Kitab Sutasoma yang memuat semboyan Bhinneka Tunggal Ika?', options: ['Mpu Kanwa', 'Mpu Tantular', 'Mpu Prapanca', 'Mpu Sedah'], correct: 1, level: 'SMP' },
  { question: 'Peristiwa jatuhnya Konstantinopel ke tangan Turki Ottoman terjadi pada?', options: ['1352', '1453', '1492', '1517'], correct: 1, level: 'SMP' },
  { question: 'Revolusi Industri dimulai di negara mana?', options: ['Prancis', 'Jerman', 'Inggris', 'Amerika Serikat'], correct: 2, level: 'SMP' },
  { question: 'Siapakah penemu mesin uap yang memicu Revolusi Industri?', options: ['Thomas Edison', 'James Watt', 'George Stephenson', 'Isaac Newton'], correct: 1, level: 'SMP' },
  { question: 'Perjanjian Westfalia (1648) penting dalam sejarah karena?', options: ['Mengakhiri Perang 100 Tahun', 'Menetapkan prinsip kedaulatan negara dan mengakhiri Perang 30 Tahun di Eropa', 'Membagi Afrika antara negara Eropa', 'Mengakhiri Perang Salib'], correct: 1, level: 'SMP' },
  { question: 'Kapan PBB didirikan?', options: ['1944', '1945', '1946', '1948'], correct: 1, level: 'SMP' },
  { question: 'Siapakah Napoleon Bonaparte?', options: ['Raja Prancis yang digulingkan saat Revolusi', 'Jenderal dan kaisar Prancis yang menguasai sebagian besar Eropa', 'Pemimpin Revolusi Prancis', 'Perdana Menteri Inggris'], correct: 1, level: 'SMP' },
  // SMA Level
  { question: 'Siapa yang menulis Proklamasi Kemerdekaan Indonesia?', options: ['Hatta saja', 'Soekarno saja', 'Soekarno dan Hatta', 'Sukarno dan Soeharto'], correct: 2, level: 'SMA' },
  { question: 'Konferensi Meja Bundar diadakan tahun?', options: ['1945', '1948', '1949', '1950'], correct: 2, level: 'SMA' },
  { question: 'Peristiwa G30S/PKI terjadi tahun?', options: ['1963', '1964', '1965', '1966'], correct: 2, level: 'SMA' },
  { question: 'Berapa lama Indonesia berkoloni di bawah Belanda?', options: ['150 tahun', '250 tahun', '350 tahun', '450 tahun'], correct: 2, level: 'SMA' },
  { question: 'Perang Diponegoro berlangsung selama?', options: ['3 tahun', '5 tahun', '7 tahun', '10 tahun'], correct: 2, level: 'SMA' },
  { question: 'Siapa tokoh PPKI yang menjadi Presiden pertama RI?', options: ['Mohammad Hatta', 'Soekarno', 'Ahmad Sukarno', 'Wahid Hasyim'], correct: 1, level: 'SMA' },
  { question: 'Siapa penemu teori relativitas?', options: ['Isaac Newton', 'Albert Einstein', 'Galileo Galilei', 'Stephen Hawking'], correct: 1, level: 'SMA' },
  { question: 'Perjanjian Linggarjati berisi pengakuan Belanda atas wilayah?', options: ['Seluruh Indonesia', 'Jawa dan Madura', 'Jawa, Madura, dan Sumatera', 'Jawa saja'], correct: 2, level: 'SMA' },
  { question: 'Teori Sosialisme Ilmiah dikembangkan oleh?', options: ['Adam Smith', 'John Locke', 'Karl Marx dan Friedrich Engels', 'John Stuart Mill'], correct: 2, level: 'SMA' },
  { question: 'Perang Vietnam berakhir pada tahun?', options: ['1969', '1971', '1973', '1975'], correct: 3, level: 'SMA' },
  { question: 'Deklarasi Balfour (1917) menyatakan dukungan Inggris untuk?', options: ['Kemerdekaan India', 'Pembentukan tanah air bagi Yahudi di Palestina', 'Kemerdekaan Arab', 'Pembentukan Liga Bangsa-Bangsa'], correct: 1, level: 'SMA' },
  { question: 'Sistem Apartheid di Afrika Selatan resmi dihapus berkat perjuangan?', options: ['Desmond Tutu', 'Nelson Mandela', 'Steve Biko', 'Oliver Tambo'], correct: 1, level: 'SMA' },
  { question: 'Perjanjian Versailles (1919) dikenal karena?', options: ['Memberikan kemerdekaan penuh Jerman', 'Membebani Jerman dengan reparasi besar yang memicu kondisi lahirnya PD II', 'Membentuk PBB', 'Membagi Eropa antara AS dan USSR'], correct: 1, level: 'SMA' },
  { question: 'Revolusi Kebudayaan di China (1966-1976) dipimpin oleh?', options: ['Deng Xiaoping', 'Zhou Enlai', 'Mao Zedong', 'Chiang Kai-shek'], correct: 2, level: 'SMA' },
  { question: 'Konferensi Yalta (Februari 1945) dihadiri oleh?', options: ['Roosevelt, Churchill, Stalin', 'Truman, Churchill, Stalin', 'Roosevelt, Hitler, Stalin', 'Truman, de Gaulle, Stalin'], correct: 0, level: 'SMA' },
  { question: 'Doktrin Monroe (1823) menyatakan bahwa?', options: ['AS akan mendominasi dunia', 'Benua Amerika tidak boleh dijajah atau dicampuri urusan dalamnya oleh Eropa', 'AS mendukung kemerdekaan bangsa Asia', 'AS bersikap isolasionis penuh'], correct: 1, level: 'SMA' },
  { question: 'Imperialisme abad 19 berbeda dengan abad 16-17 karena?', options: ['Lebih bersifat perang', 'Didorong oleh kebutuhan bahan baku industri dan pasar (imperialisme modern)', 'Lebih religius', 'Lebih damai dan diplomatik'], correct: 1, level: 'SMA' },
  { question: 'Program Marshall Plan (1948) bertujuan untuk?', options: ['Menghancurkan ekonomi Jerman', 'Membantu rekonstruksi ekonomi Eropa Barat pasca PD II dan membendung komunisme', 'Membentuk NATO', 'Memperkenalkan demokrasi ke Asia'], correct: 1, level: 'SMA' },
  { question: 'Penyebab utama Perang Dunia I adalah?', options: ['Pembunuhan Franz Ferdinand saja', 'Persaingan imperialisme, aliansi militer, nasionalisme, dan militarisme', 'Ambisi Jerman menguasai Eropa', 'Perebutan koloni antara Inggris dan Jerman'], correct: 1, level: 'SMA' },
  { question: 'Reformasi agraria di Indonesia era Soekarno dilandasi oleh?', options: ['UU No. 5 Tahun 1960 (Pokok Agraria)', 'UU No. 1 Tahun 1945', 'UU No. 3 Tahun 1955', 'PP No. 10 Tahun 1960'], correct: 0, level: 'SMA' },
  { question: 'Gerakan Zionisme yang mendorong pembentukan negara Israel diprakarsai oleh?', options: ['David Ben-Gurion', 'Theodor Herzl', 'Chaim Weizmann', 'Golda Meir'], correct: 1, level: 'SMA' },
  { question: 'Operasi Overlord (D-Day, 6 Juni 1944) adalah?', options: ['Serangan Jerman ke Rusia', 'Invasi Sekutu ke Normandia Prancis untuk membebaskan Eropa Barat', 'Serangan Jepang ke Pearl Harbor', 'Invasi Italia oleh Sekutu'], correct: 1, level: 'SMA' },
  { question: 'Krisis Kuba (1962) hampir memicu Perang Dunia III karena?', options: ['Invasi Kuba ke AS', 'Uni Soviet menempatkan rudal nuklir di Kuba yang mengancam AS', 'AS melakukan blokade Kuba', 'Kuba menembak jatuh pesawat AS'], correct: 1, level: 'SMA' },
  { question: 'Kebijakan Glasnost dan Perestroika di USSR diperkenalkan oleh?', options: ['Brezhnev', 'Andropov', 'Gorbachev', 'Yeltsin'], correct: 2, level: 'SMA' },
  { question: 'Reformasi Deng Xiaoping di China dikenal dengan?', options: ['Revolusi Kebudayaan', 'Kebijakan Empat Modernisasi dan open door policy', 'Lompatan Jauh ke Depan', 'Perestroika ala China'], correct: 1, level: 'SMA' },
  { question: 'Orde Baru Soeharto berakhir setelah?', options: ['Pemilu 1997', 'Krisis ekonomi Asia 1997-98 dan gelombang demonstrasi mahasiswa 1998', 'Keputusan MPR', 'Intervensi militer'], correct: 1, level: 'SMA' },
  { question: 'Revolusi Amerika (1776) dipengaruhi pemikiran pencerahan dari?', options: ['Karl Marx', 'John Locke dan Montesquieu', 'Adam Smith', 'Jean-Jacques Rousseau saja'], correct: 1, level: 'SMA' },
  { question: 'Perjanjian Oslo (1993) mengatur?', options: ['Gencatan senjata antara Iran dan Irak', 'Kerangka perdamaian antara Israel dan PLO', 'Penyatuan kembali Jerman', 'Pengakuan NATO atas negara-negara Baltik'], correct: 1, level: 'SMA' },
  { question: 'Deklarasi Universal Hak Asasi Manusia ditetapkan PBB pada?', options: ['1945', '1947', '1948', '1950'], correct: 2, level: 'SMA' },
  { question: 'Siapakah pemimpin Afrika Selatan pertama yang dipilih secara demokratis pasca-apartheid?', options: ['F.W. de Klerk', 'Nelson Mandela', 'Thabo Mbeki', 'Desmond Tutu'], correct: 1, level: 'SMA' },
  { question: 'Konferensi Bandung 1955 menghasilkan?', options: ['Pembentukan ASEAN', 'Deklarasi 10 Prinsip Bandung (Dasa Sila) fondasi Gerakan Non-Blok', 'Pembentukan PBB', 'Perjanjian perdagangan bebas Asia-Afrika'], correct: 1, level: 'SMA' },
  { question: 'Perang Dingin secara ideologis mempertentangkan?', options: ['Komunisme vs Fasisme', 'Liberalisme-Kapitalisme (AS) vs Komunisme (USSR)', 'Demokrasi vs Teokrasi', 'Nasionalisme vs Internasionalisme'], correct: 1, level: 'SMA' },
  { question: 'Terusan Suez dibuka pada tahun?', options: ['1849', '1869', '1882', '1906'], correct: 1, level: 'SMA' },
  { question: 'Perjanjian Maastricht (1992) penting karena?', options: ['Membentuk NATO', 'Menjadi dasar pembentukan Uni Eropa dan mata uang Euro', 'Mengakhiri Perang Dingin', 'Mempersatukan kembali Jerman'], correct: 1, level: 'SMA' },
  { question: 'Revolusi Prancis berdampak pada Eropa karena?', options: ['Hanya berdampak pada Prancis sendiri', 'Menyebarkan ide kebebasan, kesetaraan, dan nasionalisme ke seluruh Eropa', 'Memperkenalkan sistem monarki absolut ke Eropa', 'Mengakhiri semua kekaisaran di Eropa'], correct: 1, level: 'SMA' },
  { question: 'Gerakan hak sipil di Amerika Serikat dipelopori oleh?', options: ['Malcolm X saja', 'Martin Luther King Jr. dan aktivis lainnya', 'Presiden Kennedy saja', 'Rosa Parks saja'], correct: 1, level: 'SMA' },
  { question: 'Peristiwa Tiananmen 1989 di China adalah?', options: ['Proklamasi kemerdekaan Taiwan', 'Demonstrasi mahasiswa pro-demokrasi yang ditumpas pemerintah China', 'Pengumuman reformasi ekonomi Deng', 'Kunjungan diplomatik Gorbachev ke China'], correct: 1, level: 'SMA' },
  { question: 'Sistem pemerintahan Indonesia sejak Reformasi 1998 adalah?', options: ['Demokrasi Terpimpin', 'Demokrasi Liberal murni', 'Demokrasi Pancasila dengan sistem presidensial', 'Semi-otoriter'], correct: 2, level: 'SMA' },
  { question: 'Siapakah pendiri gerakan Solidaritas di Polandia yang menentang komunisme?', options: ['Pope John Paul II', 'Lech Walesa', 'Vaclav Havel', 'Gorbachev'], correct: 1, level: 'SMA' },
  { question: 'Era kolonialisme di Asia dan Afrika berakhir besar-besaran setelah?', options: ['PD I', 'PD II dengan kebangkitan nasionalisme dan tekanan internasional', 'Liga Bangsa-Bangsa berdiri', 'Revolusi Rusia'], correct: 1, level: 'SMA' },
  { question: 'Piagam PBB ditandatangani di?', options: ['New York', 'Geneva', 'San Fransisco', 'London'], correct: 2, level: 'SMA' },
  { question: 'Berakhirnya Perang Dingin secara resmi ditandai dengan?', options: ['Perjanjian Helsinki 1975', 'Piagam Paris 1990', 'Jatuhnya Tembok Berlin 1989', 'Bubarnya Pakta Warsawa 1991'], correct: 1, level: 'SMA' },
  { question: 'Surat Multatuli (Eduard Douwes Dekker) dalam Max Havelaar mengkritik?', options: ['VOC dan perdagangan rempah-rempah', 'Sistem Tanam Paksa dan penindasan rakyat pribumi oleh Belanda', 'Korupsi pejabat Belanda di Batavia', 'Perlakuan terhadap budak di Indonesia'], correct: 1, level: 'SMA' },
  { question: 'Krisis ekonomi Asia 1997-1998 pertama kali melanda?', options: ['Indonesia', 'Korea Selatan', 'Thailand', 'Malaysia'], correct: 2, level: 'SMA' },
  { question: 'Pembantaian di Rwanda (1994) adalah genosida antara?', options: ['Tutsi dan Hutu', 'Kristen dan Muslim', 'Utara dan Selatan Rwanda', 'Rwanda dan Burundi'], correct: 0, level: 'SMA' },
  { question: 'Perang Iran-Irak (1980-1988) dipicu oleh?', options: ['Perbedaan agama saja', 'Sengketa perbatasan Shatt al-Arab dan ambisi regional kedua negara', 'Intervensi AS', 'Perebutan ladang minyak saja'], correct: 1, level: 'SMA' },
  { question: 'Imperialisme Barat di Indonesia dilatarbelakangi oleh semangat 3G, yaitu?', options: ['Gold, God, Glory (kekayaan, agama, kejayaan)', 'Glory, God, Government', 'Gold, Gun, Glory', 'God, Goods, Glory'], correct: 0, level: 'SMA' },
  { question: 'Perang Boer terjadi di?', options: ['India', 'Australia', 'Afrika Selatan', 'Kanada'], correct: 2, level: 'SMA' },
  { question: 'Kerajaan Romawi Barat jatuh pada tahun?', options: ['376', '410', '455', '476'], correct: 3, level: 'SMA' },
  { question: 'Sistem Internasional pasca PD II ditandai oleh?', options: ['Unipolaritas dominasi AS', 'Bipolaritas AS vs USSR dalam Perang Dingin', 'Multipolaritas seimbang', 'Anarki tanpa kekuatan dominan'], correct: 1, level: 'SMA' },
  { question: 'Konsep realpolitik (politik kekuasaan pragmatis) dikaitkan dengan?', options: ['Woodrow Wilson', 'Otto von Bismarck', 'Metternich', 'Machiavelli'], correct: 1, level: 'SMA' },
  { question: 'Peristiwa berakhirnya penjajahan Indonesia secara hukum internasional adalah?', options: ['17 Agustus 1945', '27 Desember 1949 pengakuan kedaulatan oleh Belanda', 'Agustus 1950 berdiri NKRI', 'Januari 1946'], correct: 1, level: 'SMA' },
];

const filterByJenjang = (questions, jenjang) => {
  const filtered = questions.filter(q => q.level === jenjang);
  return filtered.length >= 10 ? filtered : questions;
};

export default function GameHistoryTrivia() {
  const jenjang = useSchoolJenjang();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showScore, setShowScore] = useState(false);
  const [questions, setQuestions] = useState([]);

  const startGame = () => {
    const pool = filterByJenjang(allQuestions, jenjang);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    setQuestions(shuffled.slice(0, 10));
    setCurrentQuestion(0);
    setScore(0);
    setAnswered(false);
    setSelectedAnswer(null);
    setShowScore(false);
  };

  React.useEffect(() => {
    startGame();
  }, [jenjang]);

  const handleAnswer = (index) => {
    setSelectedAnswer(index);
    if (index === questions[currentQuestion].correct) {
      setScore(score + 10);
    }
    setAnswered(true);
  };

  const nextQuestion = () => {
    const nextQ = currentQuestion + 1;
    if (nextQ < questions.length) {
      setCurrentQuestion(nextQ);
      setAnswered(false);
      setSelectedAnswer(null);
    } else {
      setShowScore(true);
    }
  };

  const reset = () => {
    startGame();
  };

  if (!questions.length) {
    return <><StudentBackButton /><PageHeader title="📚 Kuis Sejarah" description="Uji pengetahuan sejarah kamu" /></>;
  }

  if (showScore) {
    return (
      <div>
        <StudentBackButton />
        <PageHeader title="📚 Kuis Sejarah" description="Uji pengetahuan sejarah kamu" />
        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-8 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-3xl font-bold mb-4">Skor Akhir</h2>
            <p className="text-5xl font-bold text-blue-600 mb-6">{score}/100</p>
            <Button
              onClick={reset}
              className="bg-blue-600 hover:bg-blue-700 px-8 py-3"
            >
              Main Lagi
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const q = questions[currentQuestion];

  return (
    <div>
      <StudentBackButton />
      <PageHeader title="📚 Kuis Sejarah" description="Uji pengetahuan sejarah kamu" />
      
      <Card className="max-w-2xl mx-auto mb-6">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-4">
            <p className="text-gray-600">Soal {currentQuestion + 1}/10</p>
            <p className="font-bold text-blue-600">Skor: {score}</p>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${((currentQuestion + 1) / 10) * 100}%` }}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-8">
          <h2 className="text-2xl font-bold mb-6">{q.question}</h2>
          <div className="space-y-3 mb-6">
            {q.options.map((option, index) => (
              <button
                key={index}
                onClick={() => !answered && handleAnswer(index)}
                disabled={answered}
                className={`w-full p-4 text-left rounded-lg border-2 font-semibold transition-all ${
                  selectedAnswer === index
                    ? index === q.correct
                      ? 'border-green-500 bg-green-50'
                      : 'border-red-500 bg-red-50'
                    : answered && index === q.correct
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-300 hover:border-blue-400'
                } ${answered ? 'cursor-not-allowed' : 'cursor-pointer'}`}
              >
                {option}
              </button>
            ))}
          </div>

          {answered && (
            <Button
              onClick={nextQuestion}
              className="w-full bg-blue-600 hover:bg-blue-700 py-3"
            >
              {currentQuestion === 9 ? 'Lihat Skor' : 'Berikutnya'}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}