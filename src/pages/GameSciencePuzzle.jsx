import React, { useState } from 'react';
import useSchoolJenjang from '@/hooks/useSchoolJenjang';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RotateCcw, CheckCircle } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import StudentBackButton from '@/components/student/StudentBackButton';

const allQuestions = [
  // SD Level
  { question: 'Berapa jumlah planet di tata surya?', options: ['7', '8', '9', '10'], correct: 1, explanation: 'Tata surya memiliki 8 planet.', level: 'SD' },
  { question: 'Organ yang memompa darah adalah?', options: ['Paru-paru', 'Hati', 'Jantung', 'Ginjal'], correct: 2, explanation: 'Jantung adalah organ yang memompa darah ke seluruh tubuh.', level: 'SD' },
  { question: 'Fotosintesis terjadi di bagian tumbuhan mana?', options: ['Akar', 'Batang', 'Daun', 'Bunga'], correct: 2, explanation: 'Fotosintesis terjadi di daun karena mengandung klorofil.', level: 'SD' },
  { question: 'Hewan yang menyusui anaknya disebut?', options: ['Reptil', 'Amfibi', 'Mamalia', 'Aves'], correct: 2, explanation: 'Mamalia adalah hewan yang menyusui anaknya.', level: 'SD' },
  { question: 'Air mendidih pada suhu?', options: ['50°C', '75°C', '100°C', '120°C'], correct: 2, explanation: 'Air mendidih pada suhu 100°C pada tekanan normal.', level: 'SD' },
  { question: 'Matahari terbit dari arah?', options: ['Barat', 'Selatan', 'Utara', 'Timur'], correct: 3, explanation: 'Matahari terbit dari arah Timur.', level: 'SD' },
  { question: 'Benda yang bisa ditarik magnet disebut?', options: ['Plastik', 'Kayu', 'Besi', 'Kertas'], correct: 2, explanation: 'Besi adalah benda magnetis yang bisa ditarik magnet.', level: 'SD' },
  { question: 'Pelangi memiliki berapa warna?', options: ['5', '6', '7', '8'], correct: 2, explanation: 'Pelangi memiliki 7 warna.', level: 'SD' },
  { question: 'Planet yang paling dekat dengan Matahari adalah?', options: ['Venus', 'Bumi', 'Mars', 'Merkurius'], correct: 3, explanation: 'Merkurius adalah planet terdekat dari Matahari.', level: 'SD' },
  { question: 'Proses daur air dimulai dari?', options: ['Hujan', 'Penguapan', 'Embun', 'Sungai'], correct: 1, explanation: 'Daur air dimulai dari penguapan air laut.', level: 'SD' },
  // SMP Level
  { question: 'Berapa banyak tulang pada tubuh manusia dewasa?', options: ['186', '206', '226', '246'], correct: 1, explanation: 'Tubuh manusia dewasa memiliki 206 tulang.', level: 'SMP' },
  { question: 'Fotosintesis menghasilkan apa sebagai produk sampingan?', options: ['Karbon Dioksida', 'Nitrogen', 'Oksigen', 'Hidrogen'], correct: 2, explanation: 'Fotosintesis menghasilkan glukosa dan oksigen.', level: 'SMP' },
  { question: 'Elemen dengan simbol Fe adalah?', options: ['Fluor', 'Besi', 'Fosfor', 'Ferman'], correct: 1, explanation: 'Fe adalah simbol kimia untuk Besi.', level: 'SMP' },
  { question: 'Kecepatan suara di udara adalah?', options: ['300.000 km/s', '340 m/s', '300 km/s', '1000 m/s'], correct: 1, explanation: 'Kecepatan suara di udara sekitar 340 meter per detik.', level: 'SMP' },
  { question: 'Lapisan kulit terluar disebut?', options: ['Dermis', 'Hipodermis', 'Epidermis', 'Subcutis'], correct: 2, explanation: 'Epidermis adalah lapisan kulit terluar.', level: 'SMP' },
  { question: 'Penyakit kekurangan vitamin C disebut?', options: ['Kwashiorkor', 'Beri-beri', 'Skorbut', 'Pellagra'], correct: 2, explanation: 'Skorbut adalah penyakit akibat kekurangan vitamin C.', level: 'SMP' },
  { question: 'Zat yang mempercepat reaksi kimia tanpa habis disebut?', options: ['Reaktan', 'Produk', 'Katalis', 'Inhibitor'], correct: 2, explanation: 'Katalis adalah zat yang mempercepat reaksi tanpa ikut bereaksi.', level: 'SMP' },
  { question: 'Organisme yang dapat membuat makanannya sendiri disebut?', options: ['Heterotrop', 'Autotrop', 'Saprotrop', 'Parasit'], correct: 1, explanation: 'Autotrop adalah organisme yang dapat membuat makanan sendiri.', level: 'SMP' },
  { question: 'Bagian tengah sel disebut?', options: ['Vakuola', 'Sitoplasma', 'Nukleus', 'Kloroplas'], correct: 2, explanation: 'Nukleus adalah bagian yang mengontrol kegiatan sel dan berisi DNA.', level: 'SMP' },
  { question: 'Senyawa yang dihasilkan dari pembakaran sempurna adalah?', options: ['CO dan H2O', 'CO2 dan H2O', 'CO2 dan H2', 'C dan O2'], correct: 1, explanation: 'Pembakaran sempurna menghasilkan CO2 dan H2O.', level: 'SMP' },
  { question: 'Berapa derajat titik beku air di Celsius?', options: ['0°C', '-1°C', '4°C', '100°C'], correct: 0, explanation: 'Titik beku air pada tekanan normal adalah 0°C.', level: 'SMP' },
  { question: 'Proses perubahan tumbuhan menjadi batu bara disebut?', options: ['Fossilisasi', 'Mineralisasi', 'Organifikasi', 'Karbonisasi'], correct: 3, explanation: 'Proses pembentukan batu bara dari tumbuhan mati disebut karbonisasi.', level: 'SMP' },
  // SMP tambahan
  { question: 'Tulang rawan terdapat pada bagian?', options: ['Telapak tangan', 'Hidung dan telinga', 'Ginjal', 'Jantung'], correct: 1, explanation: 'Tulang rawan terdapat pada hidung, telinga, dan persendian.', level: 'SMP' },
  { question: 'Proses pembuatan gula dari tebu menggunakan prinsip?', options: ['Fermentasi', 'Destilasi', 'Kristalisasi', 'Penyaringan'], correct: 2, explanation: 'Gula diperoleh melalui kristalisasi dari larutan tebu.', level: 'SMP' },
  { question: 'Hukum Ohm menyatakan bahwa arus listrik berbanding lurus dengan?', options: ['Hambatan', 'Tegangan', 'Daya', 'Energi'], correct: 1, explanation: 'I = V/R, arus berbanding lurus dengan tegangan.', level: 'SMP' },
  { question: 'Proses pencernaan karbohidrat dimulai di?', options: ['Lambung', 'Usus halus', 'Mulut', 'Hati'], correct: 2, explanation: 'Enzim amilase dalam saliva mulai mencerna karbohidrat di mulut.', level: 'SMP' },
  { question: 'Lapisan ozon berfungsi untuk?', options: ['Menyerap gas buang', 'Menyaring sinar UV berbahaya', 'Menghasilkan oksigen', 'Menahan meteor'], correct: 1, explanation: 'Ozon menyaring radiasi ultraviolet berbahaya dari matahari.', level: 'SMP' },
  { question: 'Reproduksi vegetatif alami pada tumbuhan contohnya?', options: ['Penyerbukan', 'Pembuahan', 'Tunas', 'Perkecambahan'], correct: 2, explanation: 'Tunas adalah contoh reproduksi vegetatif alami.', level: 'SMP' },
  { question: 'Energi kinetik bergantung pada?', options: ['Ketinggian benda', 'Massa dan kecepatan benda', 'Suhu benda', 'Warna benda'], correct: 1, explanation: 'Ek = ½mv², bergantung pada massa dan kecepatan.', level: 'SMP' },
  { question: 'Jaringan yang berfungsi mengangkut air dari akar ke daun adalah?', options: ['Floem', 'Xilem', 'Epidermis', 'Korteks'], correct: 1, explanation: 'Xilem mengangkut air dan mineral dari akar ke daun.', level: 'SMP' },
  { question: 'Zat makanan yang menghasilkan energi terbanyak per gram adalah?', options: ['Karbohidrat', 'Protein', 'Lemak', 'Vitamin'], correct: 2, explanation: 'Lemak menghasilkan 9 kkal/gram, lebih banyak dari karbohidrat dan protein.', level: 'SMP' },
  { question: 'Gerhana bulan terjadi ketika?', options: ['Bulan berada di antara bumi dan matahari', 'Bumi berada di antara bulan dan matahari', 'Matahari berada di antara bumi dan bulan', 'Bumi berada di antara matahari dan venus'], correct: 1, explanation: 'Gerhana bulan terjadi saat bumi menghalangi sinar matahari ke bulan.', level: 'SMP' },
  { question: 'Kalor jenis air adalah?', options: ['1 J/kg°C', '4200 J/kg°C', '420 J/kg°C', '100 J/kg°C'], correct: 1, explanation: 'Kalor jenis air adalah 4200 J/kg°C.', level: 'SMP' },
  { question: 'Sistem saraf pusat terdiri dari?', options: ['Otak dan sumsum tulang belakang', 'Saraf tepi dan otak', 'Otak dan jantung', 'Sumsum tulang dan ginjal'], correct: 0, explanation: 'Sistem saraf pusat terdiri dari otak dan sumsum tulang belakang.', level: 'SMP' },
  { question: 'Proses penguraian bahan organik oleh jamur dan bakteri disebut?', options: ['Fotosintesis', 'Respirasi', 'Dekomposisi', 'Fermentasi'], correct: 2, explanation: 'Dekomposisi adalah penguraian bahan organik oleh dekomposer.', level: 'SMP' },
  { question: 'Massa jenis air adalah?', options: ['500 kg/m³', '1000 kg/m³', '1500 kg/m³', '2000 kg/m³'], correct: 1, explanation: 'Massa jenis air adalah 1000 kg/m³ atau 1 g/cm³.', level: 'SMP' },
  { question: 'Satuan kekuatan lensa adalah?', options: ['Meter', 'Dioptri', 'Watt', 'Newton'], correct: 1, explanation: 'Kekuatan lensa diukur dalam Dioptri (D).', level: 'SMP' },
  { question: 'Perubahan fisika yang tidak dapat kembali ke bentuk semula adalah?', options: ['Mencairnya es', 'Menguapnya air', 'Kertas terbakar menjadi abu', 'Melarutnya gula'], correct: 2, explanation: 'Pembakaran kertas adalah perubahan kimia yang tidak dapat balik.', level: 'SMP' },
  { question: 'Peredaran darah besar (sistemik) mengalirkan darah dari?', options: ['Jantung ke paru-paru', 'Jantung ke seluruh tubuh', 'Paru-paru ke jantung', 'Ginjal ke jantung'], correct: 1, explanation: 'Peredaran darah besar: jantung → seluruh tubuh → jantung.', level: 'SMP' },
  { question: 'Mineral yang paling keras menurut skala Mohs adalah?', options: ['Besi', 'Kuarsa', 'Topaz', 'Intan'], correct: 3, explanation: 'Intan memiliki kekerasan 10 (tertinggi) pada skala Mohs.', level: 'SMP' },
  { question: 'Proses respirasi menghasilkan energi dalam bentuk?', options: ['ATP', 'ADP', 'Glukosa', 'Oksigen'], correct: 0, explanation: 'Respirasi aerob menghasilkan ATP sebagai energi yang dapat digunakan sel.', level: 'SMP' },
  { question: 'Alat gerak aktif pada manusia adalah?', options: ['Tulang', 'Otot', 'Sendi', 'Tendon'], correct: 1, explanation: 'Otot adalah alat gerak aktif karena bisa berkontraksi.', level: 'SMP' },
  { question: 'Efek rumah kaca disebabkan oleh penumpukan gas?', options: ['Oksigen', 'Nitrogen', 'CO2 dan metana', 'Hidrogen'], correct: 2, explanation: 'Gas CO2, metana, dan uap air menyebabkan efek rumah kaca.', level: 'SMP' },
  { question: 'Sel yang tidak memiliki membran inti disebut sel?', options: ['Eukariotik', 'Prokariotik', 'Haploid', 'Diploid'], correct: 1, explanation: 'Sel prokariotik tidak memiliki membran inti, contohnya bakteri.', level: 'SMP' },
  { question: 'Besaran yang tidak memiliki arah disebut?', options: ['Vektor', 'Skalar', 'Tensor', 'Kuartil'], correct: 1, explanation: 'Besaran skalar hanya memiliki nilai, tanpa arah (contoh: massa, suhu).', level: 'SMP' },
  { question: 'Pemantulan cahaya yang sempurna terjadi pada permukaan?', options: ['Kasar', 'Licin dan mengkilap', 'Berwarna gelap', 'Berlubang'], correct: 1, explanation: 'Pemantulan teratur terjadi pada permukaan licin dan mengkilap seperti cermin.', level: 'SMP' },
  { question: 'Tulang yang menghubungkan lengan atas dengan bahu adalah?', options: ['Ulna', 'Radius', 'Humerus', 'Femur'], correct: 2, explanation: 'Humerus adalah tulang lengan atas yang menghubungkan bahu dan siku.', level: 'SMP' },
  { question: 'Batuan yang terbentuk dari magma yang mendingin adalah?', options: ['Batuan sedimen', 'Batuan beku', 'Batuan metamorf', 'Batuan karst'], correct: 1, explanation: 'Batuan beku terbentuk dari magma atau lava yang mendingin.', level: 'SMP' },
  { question: 'Organ yang menghasilkan empedu adalah?', options: ['Pankreas', 'Lambung', 'Hati', 'Usus besar'], correct: 2, explanation: 'Hati menghasilkan empedu yang membantu pencernaan lemak.', level: 'SMP' },
  { question: 'Perpindahan kalor melalui zat tanpa disertai perpindahan zat disebut?', options: ['Konveksi', 'Konduksi', 'Radiasi', 'Evaporasi'], correct: 1, explanation: 'Konduksi adalah perpindahan kalor melalui zat perantara tanpa zat berpindah.', level: 'SMP' },
  { question: 'Tumbuhan yang menggunakan hifa untuk menyerap makanan adalah?', options: ['Alga', 'Lumut', 'Jamur', 'Paku'], correct: 2, explanation: 'Jamur menggunakan hifa untuk menyerap nutrisi dari substrat.', level: 'SMP' },
  { question: 'Getaran yang merambat disebut?', options: ['Frekuensi', 'Amplitudo', 'Gelombang', 'Periode'], correct: 2, explanation: 'Gelombang adalah getaran yang merambat melalui medium.', level: 'SMP' },
  { question: 'Proses pembentukan urin di ginjal melibatkan tiga tahap, salah satunya adalah?', options: ['Absorbsi', 'Filtrasi', 'Kondensasi', 'Evaporasi'], correct: 1, explanation: 'Filtrasi adalah penyaringan darah di glomerulus ginjal.', level: 'SMP' },
  { question: 'Hewan yang termasuk kelas Reptilia adalah?', options: ['Katak', 'Buaya', 'Lumba-lumba', 'Penguin'], correct: 1, explanation: 'Buaya adalah reptilia berdarah dingin dengan sisik tebal.', level: 'SMP' },
  { question: 'Berat benda di bulan dibanding di bumi adalah?', options: ['Sama', 'Lebih besar', '1/6 dari berat di bumi', 'Dua kali lebih besar'], correct: 2, explanation: 'Gravitasi bulan 1/6 gravitasi bumi, sehingga berat di bulan 1/6 berat di bumi.', level: 'SMP' },
  { question: 'Cermin yang digunakan pada spion kendaraan adalah cermin?', options: ['Datar', 'Cekung', 'Cembung', 'Kombinasi'], correct: 2, explanation: 'Cermin cembung digunakan pada spion karena memberikan pandangan yang lebih luas.', level: 'SMP' },
  { question: 'Proses pengeluaran zat sisa melalui kulit disebut?', options: ['Ekskresi', 'Sekresi', 'Keringat', 'Defekasi'], correct: 0, explanation: 'Ekskresi adalah pengeluaran sisa metabolisme, termasuk keringat melalui kulit.', level: 'SMP' },
  { question: 'Unsur kimia dengan nomor atom 1 adalah?', options: ['Helium', 'Hidrogen', 'Karbon', 'Nitrogen'], correct: 1, explanation: 'Hidrogen (H) memiliki nomor atom 1, yang paling ringan.', level: 'SMP' },
  { question: 'Hewan yang berdarah panas (homoiterm) adalah?', options: ['Katak dan ular', 'Ikan dan katak', 'Burung dan mamalia', 'Buaya dan ikan'], correct: 2, explanation: 'Burung dan mamalia adalah hewan berdarah panas.', level: 'SMP' },
  { question: 'Proses pemisahan campuran berdasarkan perbedaan ukuran partikel adalah?', options: ['Destilasi', 'Filtrasi', 'Kristalisasi', 'Evaporasi'], correct: 1, explanation: 'Filtrasi memisahkan campuran berdasarkan ukuran partikel menggunakan saringan.', level: 'SMP' },
  { question: 'Klorofil menyerap cahaya paling efektif pada warna?', options: ['Hijau', 'Merah dan biru', 'Kuning', 'Orange'], correct: 1, explanation: 'Klorofil menyerap cahaya merah dan biru, memantulkan hijau.', level: 'SMP' },
  { question: 'Penyakit yang disebabkan oleh kekurangan yodium adalah?', options: ['Anemia', 'Gondok', 'Rabun', 'Skorbut'], correct: 1, explanation: 'Kekurangan yodium menyebabkan pembesaran kelenjar tiroid (gondok).', level: 'SMP' },
  { question: 'Prinsip tuas (pengungkit) menyatakan bahwa?', options: ['Gaya × lengan gaya = beban × lengan beban', 'Gaya = massa × percepatan', 'Tekanan = gaya/luas', 'Energi = massa × kecepatan²'], correct: 0, explanation: 'Keseimbangan tuas: F × lf = w × lw.', level: 'SMP' },
  { question: 'Organisme yang mampu membuat makanan sendiri disebut?', options: ['Konsumen', 'Produsen', 'Dekomposer', 'Predator'], correct: 1, explanation: 'Produsen (autotrof) mampu membuat makanan sendiri melalui fotosintesis.', level: 'SMP' },
  { question: 'Tekanan darah normal orang dewasa sekitar?', options: ['60/40 mmHg', '120/80 mmHg', '150/100 mmHg', '200/120 mmHg'], correct: 1, explanation: 'Tekanan darah normal adalah sekitar 120/80 mmHg.', level: 'SMP' },
  { question: 'Perubahan energi yang terjadi pada panel surya adalah?', options: ['Kinetik ke listrik', 'Cahaya ke listrik', 'Kimia ke listrik', 'Panas ke listrik'], correct: 1, explanation: 'Panel surya mengubah energi cahaya matahari menjadi listrik.', level: 'SMP' },
  { question: 'Bagian sel yang berfungsi sebagai pusat pengatur sel adalah?', options: ['Mitokondria', 'Vakuola', 'Nukleus', 'Ribosom'], correct: 2, explanation: 'Nukleus mengandung DNA dan mengatur aktivitas sel.', level: 'SMP' },
  { question: 'Fenomena yang menyebabkan langit tampak biru adalah?', options: ['Pemantulan cahaya', 'Pembiasan cahaya', 'Penghamburan cahaya (Rayleigh scattering)', 'Penyerapan cahaya'], correct: 2, explanation: 'Hamburan Rayleigh menyebabkan cahaya biru lebih banyak tersebar sehingga langit tampak biru.', level: 'SMP' },
  { question: 'Organ penyaring darah utama adalah?', options: ['Jantung', 'Hati', 'Ginjal', 'Paru-paru'], correct: 2, explanation: 'Ginjal adalah organ utama penyaring darah dan pembentukan urin.', level: 'SMP' },
  { question: 'Rantai makanan dimulai dari?', options: ['Konsumen', 'Produsen (tumbuhan)', 'Dekomposer', 'Predator puncak'], correct: 1, explanation: 'Rantai makanan dimulai dari produsen (tumbuhan) yang melakukan fotosintesis.', level: 'SMP' },
  { question: 'Logam yang paling ringan adalah?', options: ['Aluminium', 'Besi', 'Litium', 'Emas'], correct: 2, explanation: 'Litium adalah logam paling ringan dengan massa jenis 0,53 g/cm³.', level: 'SMP' },
  { question: 'Hormon yang mengatur kadar gula darah adalah?', options: ['Adrenalin', 'Insulin', 'Tiroksin', 'Kortisol'], correct: 1, explanation: 'Insulin dari pankreas mengatur kadar glukosa darah.', level: 'SMP' },
  { question: 'Sumber energi utama pada makhluk hidup adalah?', options: ['Lemak', 'Protein', 'Karbohidrat (glukosa)', 'Mineral'], correct: 2, explanation: 'Karbohidrat (glukosa) adalah sumber energi utama sel.', level: 'SMP' },
  { question: 'Perubahan wujud dari gas menjadi cair disebut?', options: ['Menguap', 'Membeku', 'Mengembun', 'Menyublim'], correct: 2, explanation: 'Mengembun (kondensasi) adalah perubahan wujud dari gas ke cair.', level: 'SMP' },
  { question: 'Hewan yang berkembang biak dengan bertelur disebut?', options: ['Vivipar', 'Ovipar', 'Ovovivipar', 'Hermafrodit'], correct: 1, explanation: 'Ovipar adalah hewan yang berkembang biak dengan bertelur.', level: 'SMP' },
  { question: 'Gas yang paling banyak di atmosfer bumi adalah?', options: ['Oksigen', 'Karbon dioksida', 'Nitrogen', 'Argon'], correct: 2, explanation: 'Nitrogen menyusun sekitar 78% atmosfer bumi.', level: 'SMP' },
  { question: 'Daya listrik dirumuskan sebagai?', options: ['P = V × R', 'P = V × I', 'P = I / V', 'P = R × I²'], correct: 1, explanation: 'Daya listrik P = V × I (tegangan dikali arus).', level: 'SMP' },
  { question: 'Proses penguapan air dari daun tumbuhan disebut?', options: ['Transpirasi', 'Respirasi', 'Fotosintesis', 'Gutasi'], correct: 0, explanation: 'Transpirasi adalah penguapan air dari tumbuhan melalui stomata daun.', level: 'SMP' },
  { question: 'Warna-warna yang membentuk spektrum cahaya tampak adalah?', options: ['3 warna utama', '5 warna', '7 warna (merah, jingga, kuning, hijau, biru, nila, ungu)', '9 warna'], correct: 2, explanation: 'Spektrum cahaya tampak terdiri dari 7 warna (mejikuhibiniu).', level: 'SMP' },
  { question: 'Zat yang tidak larut dalam air adalah?', options: ['Gula', 'Garam', 'Pasir', 'Asam sitrat'], correct: 2, explanation: 'Pasir tidak larut dalam air, hanya tersuspensi.', level: 'SMP' },
  { question: 'Percepatan gravitasi bumi rata-rata adalah?', options: ['5 m/s²', '7,5 m/s²', '9,8 m/s²', '12 m/s²'], correct: 2, explanation: 'Percepatan gravitasi bumi g ≈ 9,8 m/s².', level: 'SMP' },
  { question: 'Proses penggabungan dua sel kelamin disebut?', options: ['Mitosis', 'Meiosis', 'Fertilisasi', 'Fragmentasi'], correct: 2, explanation: 'Fertilisasi adalah peleburan sel sperma dan sel telur.', level: 'SMP' },
  { question: 'Zat yang dapat menghantarkan panas dengan baik disebut?', options: ['Isolator', 'Konduktor', 'Semikonduktor', 'Kapasitor'], correct: 1, explanation: 'Konduktor adalah zat yang dapat menghantarkan panas atau listrik.', level: 'SMP' },
  { question: 'Hukum kekekalan energi menyatakan bahwa?', options: ['Energi dapat diciptakan', 'Energi dapat dimusnahkan', 'Energi tidak dapat diciptakan atau dimusnahkan', 'Energi selalu berkurang'], correct: 2, explanation: 'Energi tidak dapat diciptakan atau dimusnahkan, hanya dapat berubah bentuk.', level: 'SMP' },
  { question: 'Sel darah merah berfungsi untuk?', options: ['Melawan infeksi', 'Pembekuan darah', 'Mengangkut oksigen', 'Membentuk antibodi'], correct: 2, explanation: 'Sel darah merah (eritrosit) mengangkut oksigen dengan hemoglobin.', level: 'SMP' },
  { question: 'Kelenjar yang menghasilkan hormon pertumbuhan adalah?', options: ['Tiroid', 'Hipofisis', 'Adrenal', 'Pankreas'], correct: 1, explanation: 'Kelenjar hipofisis (pituitari) menghasilkan hormon pertumbuhan (GH).', level: 'SMP' },
  { question: 'Proses fotosintesis menggunakan energi dari?', options: ['Panas bumi', 'Cahaya matahari', 'Angin', 'Air'], correct: 1, explanation: 'Fotosintesis menggunakan energi cahaya matahari.', level: 'SMP' },
  { question: 'Permukaan bumi yang tertutup air adalah sekitar?', options: ['30%', '50%', '71%', '90%'], correct: 2, explanation: 'Sekitar 71% permukaan bumi tertutup air (lautan, danau, sungai, es).', level: 'SMP' },
  { question: 'Lapisan bumi yang paling luar disebut?', options: ['Inti', 'Mantel', 'Kerak', 'Astenosfer'], correct: 2, explanation: 'Kerak bumi adalah lapisan terluar tempat kita berpijak.', level: 'SMP' },
  { question: 'Bakteri yang menguntungkan dalam proses pembuatan yogurt adalah?', options: ['Salmonella', 'Lactobacillus', 'E. coli', 'Staphylococcus'], correct: 1, explanation: 'Lactobacillus digunakan untuk fermentasi susu menjadi yogurt.', level: 'SMP' },
  { question: 'Alat pengukur suhu adalah?', options: ['Barometer', 'Termometer', 'Anemometer', 'Higrometer'], correct: 1, explanation: 'Termometer digunakan untuk mengukur suhu.', level: 'SMP' },
  { question: 'Gaya yang bekerja berlawanan dengan arah gerak benda disebut?', options: ['Gaya gravitasi', 'Gaya gesek', 'Gaya normal', 'Gaya sentripetal'], correct: 1, explanation: 'Gaya gesek selalu berlawanan dengan arah gerak benda.', level: 'SMP' },
  { question: 'Penyakit yang disebabkan oleh nyamuk Aedes aegypti adalah?', options: ['Malaria', 'Demam berdarah', 'Filariasis', 'Cikungunya'], correct: 1, explanation: 'Nyamuk Aedes aegypti menularkan virus dengue penyebab DBD.', level: 'SMP' },
  { question: 'Proses pembelahan sel yang menghasilkan dua sel anak identik disebut?', options: ['Meiosis', 'Mitosis', 'Fertilisasi', 'Fragmentasi'], correct: 1, explanation: 'Mitosis menghasilkan dua sel anak yang identik dengan sel induk.', level: 'SMP' },
  { question: 'Magnet dapat menarik benda yang terbuat dari?', options: ['Plastik', 'Kayu', 'Aluminium', 'Besi dan nikel'], correct: 3, explanation: 'Magnet menarik bahan ferromagnetik seperti besi, nikel, dan kobalt.', level: 'SMP' },
  { question: 'Tulang yang melindungi otak adalah?', options: ['Tulang dada', 'Tulang tengkorak', 'Tulang rusuk', 'Tulang belakang'], correct: 1, explanation: 'Tulang tengkorak berfungsi melindungi otak.', level: 'SMP' },
  { question: 'Zat warna merah pada darah disebut?', options: ['Klorofil', 'Melanin', 'Hemoglobin', 'Bilirubin'], correct: 2, explanation: 'Hemoglobin adalah protein yang mengandung zat besi dan memberi warna merah pada darah.', level: 'SMP' },
  // SMA Level
  { question: 'DNA merupakan singkatan dari?', options: ['Deoxyribose Nucleic Acid', 'Deoxyribonucleic Acid', 'Dynamic Nuclear Acid', 'Deoxyribose Nuclear Antigen'], correct: 1, explanation: 'DNA adalah Deoxyribonucleic Acid yang membawa informasi genetik.', level: 'SMA' },
  { question: 'Berapa jumlah kromosom pada manusia?', options: ['23', '46', '48', '52'], correct: 1, explanation: 'Manusia memiliki 46 kromosom (23 pasang).', level: 'SMA' },
  { question: 'Gelombang elektromagnetik dengan energi tertinggi adalah?', options: ['Gelombang radio', 'Sinar X', 'Cahaya tampak', 'Sinar gamma'], correct: 3, explanation: 'Sinar gamma memiliki panjang gelombang terpendek dan energi tertinggi.', level: 'SMA' },
  { question: 'Proses melewati panjang gelombang cahaya disebut?', options: ['Refraksi', 'Refleksi', 'Difraksi', 'Dispersi'], correct: 0, explanation: 'Refraksi adalah pembelokan cahaya saat memasuki medium berbeda.', level: 'SMA' },
  { question: 'Berapa jumlah kelenjar keringat pada tubuh manusia?', options: ['100.000', '1 juta', '2-4 juta', '5 juta'], correct: 2, explanation: 'Tubuh manusia memiliki sekitar 2-4 juta kelenjar keringat.', level: 'SMA' },
  { question: 'Hukum termodinamika pertama menyatakan?', options: ['Entropi selalu meningkat', 'Energi tidak dapat diciptakan atau dimusnahkan', 'Tekanan berbanding terbalik dengan volume', 'Gaya sama dengan massa kali percepatan'], correct: 1, explanation: 'Hukum pertama termodinamika adalah kekekalan energi.', level: 'SMA' },
  { question: 'Reaksi yang menyerap kalor disebut?', options: ['Eksoterm', 'Endoterm', 'Katalitik', 'Spontan'], correct: 1, explanation: 'Reaksi endoterm adalah reaksi yang menyerap kalor dari lingkungan.', level: 'SMA' },
  { question: 'Potensial listrik diukur dalam satuan?', options: ['Ampere', 'Ohm', 'Volt', 'Watt'], correct: 2, explanation: 'Potensial listrik (tegangan) diukur dalam satuan Volt.', level: 'SMA' },
  // SMA Tambahan
  { question: 'Dalam sel, respirasi aerob terjadi di organel?', options: ['Nukleus', 'Ribosom', 'Mitokondria', 'Kloroplas'], correct: 2, explanation: 'Mitokondria adalah tempat berlangsungnya respirasi aerob.', level: 'SMA' },
  { question: 'Ikatan kimia yang terbentuk oleh pemakaian bersama elektron disebut?', options: ['Ikatan ion', 'Ikatan kovalen', 'Ikatan hidrogen', 'Ikatan logam'], correct: 1, explanation: 'Ikatan kovalen terbentuk dari pemakaian bersama pasangan elektron.', level: 'SMA' },
  { question: 'Teori evolusi Darwin didasarkan pada konsep?', options: ['Mutasi gen', 'Seleksi alam dan variasi', 'Pewarisan sifat yang diperoleh', 'Spontaneous generation'], correct: 1, explanation: 'Darwin mengusulkan seleksi alam sebagai mekanisme evolusi.', level: 'SMA' },
  { question: 'Hukum Mendel pertama menyatakan bahwa?', options: ['Semua gen terpaut pada kromosom yang sama', 'Alel yang berpasangan akan berpisah saat pembentukan gamet', 'Pewarisan sifat bersifat campuran', 'Gen berinteraksi membentuk fenotip baru'], correct: 1, explanation: 'Hukum Pemisahan: sepasang alel berpisah saat pembentukan gamet.', level: 'SMA' },
  { question: 'Sistem imun adaptif menggunakan sel?', options: ['Neutrofil dan makrofag', 'Limfosit T dan B', 'Sel NK', 'Basofil'], correct: 1, explanation: 'Limfosit T dan B berperan dalam respons imun adaptif/spesifik.', level: 'SMA' },
  { question: 'pH 7 menunjukkan larutan bersifat?', options: ['Asam kuat', 'Asam lemah', 'Netral', 'Basa'], correct: 2, explanation: 'pH 7 adalah netral; pH <7 asam, pH >7 basa.', level: 'SMA' },
  { question: 'Prinsip ketidakpastian Heisenberg menyatakan bahwa?', options: ['Energi elektron tidak dapat diukur', 'Posisi dan momentum partikel tidak dapat diketahui secara bersamaan dengan tepat', 'Cahaya berperilaku seperti gelombang saja', 'Atom tidak dapat dibagi'], correct: 1, explanation: 'Prinsip Heisenberg: semakin tepat posisi diketahui, semakin tidak pasti momentumnya.', level: 'SMA' },
  { question: 'Enzim bekerja secara spesifik berdasarkan konsep?', options: ['Kunci dan gembok / Lock and Key', 'Reaksi berantai', 'Katalisator umum', 'Sistem umpan balik'], correct: 0, explanation: 'Model kunci-gembok menjelaskan spesifisitas enzim terhadap substratnya.', level: 'SMA' },
  { question: 'Gaya gravitasi antara dua benda berbanding terbalik dengan?', options: ['Massa benda', 'Kuadrat jarak antara benda', 'Kecepatan benda', 'Suhu lingkungan'], correct: 1, explanation: 'F = G(m₁m₂)/r², gaya berbanding terbalik dengan kuadrat jarak.', level: 'SMA' },
  { question: 'Proses yang mengubah glukosa menjadi asam piruvat adalah?', options: ['Siklus Krebs', 'Fosforilasi oksidatif', 'Glikolisis', 'Fermentasi'], correct: 2, explanation: 'Glikolisis adalah pemecahan glukosa menjadi 2 molekul asam piruvat.', level: 'SMA' },
  { question: 'Tipe hubungan antar spesies di mana satu untung dan satu dirugikan adalah?', options: ['Mutualisme', 'Komensalisme', 'Parasitisme', 'Kompetisi'], correct: 2, explanation: 'Parasitisme: satu spesies (parasit) diuntungkan, inang dirugikan.', level: 'SMA' },
  { question: 'Jumlah elektron maksimal pada kulit M (n=3) adalah?', options: ['2', '8', '18', '32'], correct: 2, explanation: 'Jumlah elektron maksimal = 2n², untuk n=3: 2×9 = 18.', level: 'SMA' },
  { question: 'Hukum Boyle menyatakan bahwa pada suhu tetap?', options: ['Tekanan berbanding lurus dengan volume', 'Tekanan berbanding terbalik dengan volume', 'Volume berbanding lurus dengan suhu', 'Tekanan tidak berpengaruh pada volume'], correct: 1, explanation: 'Hukum Boyle: P × V = konstan (suhu tetap), P berbanding terbalik dengan V.', level: 'SMA' },
  { question: 'Proses transkripsi menghasilkan?', options: ['Protein', 'DNA baru', 'mRNA', 'Ribosom'], correct: 2, explanation: 'Transkripsi adalah proses sintesis mRNA dari cetakan DNA.', level: 'SMA' },
  { question: 'Proses translasi terjadi di?', options: ['Nukleus', 'Mitokondria', 'Ribosom', 'Vakuola'], correct: 2, explanation: 'Translasi (sintesis protein) terjadi di ribosom.', level: 'SMA' },
  { question: 'Jenis radiasi yang paling menembus adalah?', options: ['Alfa (α)', 'Beta (β)', 'Gamma (γ)', 'X-ray'], correct: 2, explanation: 'Sinar gamma paling menembus karena merupakan gelombang elektromagnetik berenergi tinggi.', level: 'SMA' },
  { question: 'Entropi dalam termodinamika mengukur?', options: ['Energi total sistem', 'Energi yang dapat digunakan', 'Derajat ketidakberaturan/kekacauan sistem', 'Suhu sistem'], correct: 2, explanation: 'Entropi mengukur tingkat ketidakberaturan atau ketidakpastian dalam sistem.', level: 'SMA' },
  { question: 'Potensial aksi pada sel saraf terjadi akibat?', options: ['Aliran ion K⁺ keluar sel', 'Aliran ion Na⁺ masuk sel secara cepat', 'Aliran ion Ca²⁺ masuk sel', 'Aliran ion Cl⁻ masuk sel'], correct: 1, explanation: 'Depolarisasi terjadi saat ion Na⁺ masuk sel secara cepat melalui kanal natrium.', level: 'SMA' },
  { question: 'Efek fotolistrik dijelaskan oleh?', options: ['Maxwell', 'Newton', 'Einstein (kuantum cahaya)', 'Faraday'], correct: 2, explanation: 'Einstein menjelaskan efek fotolistrik dengan konsep foton/kuantum cahaya.', level: 'SMA' },
  { question: 'Proses sintesis DNA baru disebut?', options: ['Transkripsi', 'Translasi', 'Replikasi', 'Mutasi'], correct: 2, explanation: 'Replikasi adalah proses penggandaan DNA menghasilkan salinan identik.', level: 'SMA' },
  { question: 'Ikatan peptida menghubungkan?', options: ['Dua basa nitrogen', 'Dua asam amino', 'Dua nukleotida', 'Dua molekul glukosa'], correct: 1, explanation: 'Ikatan peptida menghubungkan gugus amina dan gugus karboksil dua asam amino.', level: 'SMA' },
  { question: 'Hukum Hardy-Weinberg berlaku pada kondisi?', options: ['Populasi kecil dengan seleksi', 'Populasi besar, random mating, tanpa seleksi, mutasi, atau migrasi', 'Adanya mutasi tinggi', 'Terjadi seleksi alam'], correct: 1, explanation: 'Keseimbangan Hardy-Weinberg: populasi besar, perkawinan acak, tanpa gangguan evolusi.', level: 'SMA' },
  { question: 'Sel punca (stem cell) memiliki kemampuan?', options: ['Hanya bereplikasi', 'Berdiferensiasi menjadi berbagai tipe sel', 'Hanya membentuk sel darah', 'Tidak dapat bermitosis'], correct: 1, explanation: 'Sel punca bersifat pluripoten: dapat berdiferensiasi menjadi berbagai tipe sel.', level: 'SMA' },
  { question: 'Hukum termodinamika kedua menyatakan bahwa?', options: ['Energi kekal', 'Entropi semesta selalu meningkat dalam proses spontan', 'Suhu mutlak tidak bisa mencapai nol', 'Kalor mengalir dari dingin ke panas'], correct: 1, explanation: 'Hukum kedua: entropi total semesta selalu meningkat dalam proses alamiah.', level: 'SMA' },
  { question: 'Orbital p dapat menampung maksimum berapa elektron?', options: ['2', '4', '6', '8'], correct: 2, explanation: 'Ada 3 orbital p, masing-masing menampung 2 elektron: total 6 elektron.', level: 'SMA' },
  { question: 'Siklus Krebs terjadi di?', options: ['Sitoplasma', 'Matriks mitokondria', 'Membran tilakoid', 'Ribosom'], correct: 1, explanation: 'Siklus Krebs (siklus asam sitrat) terjadi di matriks mitokondria.', level: 'SMA' },
  { question: 'Model atom modern (orbital/kuantum) dikembangkan oleh?', options: ['Bohr', 'Rutherford', 'Thomson', 'Schrödinger dan Heisenberg'], correct: 3, explanation: 'Model atom mekanika kuantum dikembangkan oleh Schrödinger dan Heisenberg.', level: 'SMA' },
  { question: 'Laju reaksi kimia dipengaruhi oleh, kecuali?', options: ['Suhu', 'Konsentrasi', 'Warna reaktan', 'Katalis'], correct: 2, explanation: 'Warna reaktan tidak mempengaruhi laju reaksi. Faktor: suhu, konsentrasi, katalis, luas permukaan.', level: 'SMA' },
  { question: 'Senyawa organik dengan gugus fungsi -OH pada rantai karbon alkil disebut?', options: ['Aldehida', 'Keton', 'Alkohol', 'Asam karboksilat'], correct: 2, explanation: 'Alkohol memiliki gugus hidroksil (-OH) yang terikat pada atom karbon alifatik.', level: 'SMA' },
  { question: 'Organisme yang mendapat keuntungan dari hubungan simbiosisnya tanpa mempengaruhi inang adalah?', options: ['Parasit', 'Mutualis', 'Komensal', 'Predator'], correct: 2, explanation: 'Komensalisme: satu spesies untung, spesies lain tidak terpengaruh.', level: 'SMA' },
  { question: 'Proses pertukaran gas O2 dan CO2 di paru-paru terjadi secara?', options: ['Osmosis', 'Difusi', 'Aktif transport', 'Filtrasi'], correct: 1, explanation: 'Pertukaran gas terjadi secara difusi dari konsentrasi tinggi ke rendah.', level: 'SMA' },
  { question: 'Rumus kimia asam sulfat adalah?', options: ['HCl', 'HNO3', 'H2SO4', 'H3PO4'], correct: 2, explanation: 'Asam sulfat memiliki rumus H2SO4.', level: 'SMA' },
  { question: 'Bilangan Avogadro (6,022 × 10²³) menyatakan jumlah?', options: ['Atom dalam 1 kg', 'Partikel dalam 1 mol zat', 'Elektron dalam 1 atom', 'Proton dalam 1 gram'], correct: 1, explanation: 'Bilangan Avogadro adalah jumlah partikel dalam 1 mol zat.', level: 'SMA' },
  { question: 'Hormon yang dihasilkan saat stres disebut?', options: ['Insulin', 'Estrogen', 'Adrenalin (epinefrin)', 'Progesteron'], correct: 2, explanation: 'Adrenalin (epinefrin) dilepaskan kelenjar adrenal saat stres/bahaya.', level: 'SMA' },
  { question: 'Resonansi dalam kimia organik mengacu pada?', options: ['Getaran ikatan kimia', 'Delokalisasi elektron dalam beberapa struktur Lewis', 'Reaktivitas senyawa aromatik', 'Kestabilan termal senyawa'], correct: 1, explanation: 'Resonansi: elektron terlokalisasi dalam beberapa struktur kontribusi.', level: 'SMA' },
  { question: 'Hukum kekekalan massa menyatakan?', options: ['Massa tidak bisa berubah', 'Total massa reaktan = total massa produk reaksi', 'Energi berbanding lurus dengan massa', 'Jumlah atom bertambah saat reaksi'], correct: 1, explanation: 'Lavoisier: massa tidak diciptakan/dimusnahkan, hanya berubah bentuk.', level: 'SMA' },
  { question: 'Prinsip kerja mesin MRI (pencitraan resonansi magnetik) didasarkan pada?', options: ['Sinar X', 'Gelombang radio dan medan magnet kuat', 'Radiasi gamma', 'Ultrasonik'], correct: 1, explanation: 'MRI menggunakan medan magnet kuat dan gelombang radio untuk menghasilkan gambar tubuh.', level: 'SMA' },
  { question: 'Fermentasi anaerob pada ragi menghasilkan?', options: ['Asam laktat dan CO2', 'Etanol dan CO2', 'Asam asetat dan air', 'Glukosa dan ATP'], correct: 1, explanation: 'Fermentasi alkohol oleh ragi: glukosa → etanol + CO2.', level: 'SMA' },
  { question: 'Tabel periodik disusun berdasarkan?', options: ['Massa atom', 'Nomor atom (jumlah proton)', 'Jumlah neutron', 'Sifat kimia saja'], correct: 1, explanation: 'Tabel periodik modern disusun berdasarkan nomor atom yang meningkat.', level: 'SMA' },
  { question: 'Gerak melingkar beraturan ditandai dengan?', options: ['Kecepatan linier konstan', 'Laju (speed) konstan tapi kecepatan (velocity) berubah arah', 'Tidak ada percepatan', 'Gaya sentrifugal konstan'], correct: 1, explanation: 'GMB: kelajuan konstan, tetapi arah kecepatan terus berubah (ada percepatan sentripetal).', level: 'SMA' },
  { question: 'Senyawa polimer alami yang terdapat dalam dinding sel tumbuhan adalah?', options: ['Glukogen', 'Selulosa', 'Kitin', 'Keratin'], correct: 1, explanation: 'Selulosa adalah polimer glukosa penyusun utama dinding sel tumbuhan.', level: 'SMA' },
  { question: 'Dalam fisika kuantum, foton adalah?', options: ['Partikel penyusun inti atom', 'Kuantum energi elektromagnetik/cahaya', 'Partikel sub-elektron', 'Partikel dalam nukleus'], correct: 1, explanation: 'Foton adalah kuantum (paket energi terkecil) dari radiasi elektromagnetik.', level: 'SMA' },
  { question: 'Golongan gas mulia dalam tabel periodik memiliki konfigurasi elektron?', options: ['Kulit terluar penuh (oktet/duplet)', 'Kulit terluar kosong', 'Satu elektron di kulit terluar', 'Tujuh elektron di kulit terluar'], correct: 0, explanation: 'Gas mulia memiliki kulit valensi penuh (oktet) sehingga sangat stabil dan tidak reaktif.', level: 'SMA' },
  { question: 'Prinsip kerja elektroforesis DNA didasarkan pada?', options: ['Perbedaan suhu', 'Perbedaan ukuran dan muatan fragmen DNA dalam medan listrik', 'Perbedaan kelarutan', 'Perbedaan warna'], correct: 1, explanation: 'Elektroforesis memisahkan fragmen DNA berdasarkan ukuran melalui medan listrik.', level: 'SMA' },
  { question: 'Reaksi nuklir fisi adalah?', options: ['Penggabungan dua inti ringan', 'Pembelahan inti berat menjadi inti lebih ringan disertai energi besar', 'Peluruhan inti radioaktif', 'Penambahan neutron pada inti'], correct: 1, explanation: 'Fisi nuklir: inti berat (uranium) membelah menjadi inti lebih ringan + energi.', level: 'SMA' },
  { question: 'Jenis ikatan yang terdapat dalam molekul air (H₂O) adalah?', options: ['Ikatan ion', 'Ikatan kovalen polar', 'Ikatan logam', 'Ikatan kovalen nonpolar'], correct: 1, explanation: 'Ikatan O-H dalam air adalah kovalen polar karena perbedaan elektronegativitas O dan H.', level: 'SMA' },
  { question: 'Sistem saraf simpatis bertanggung jawab untuk?', options: ['Respons istirahat dan cerna (rest and digest)', 'Respons fight-or-flight (lawan atau lari)', 'Koordinasi gerakan halus', 'Pengaturan tidur'], correct: 1, explanation: 'Saraf simpatis mengaktifkan respons fight-or-flight saat menghadapi ancaman.', level: 'SMA' },
  { question: 'Induksi elektromagnetik terjadi ketika?', options: ['Arus listrik mengalir melalui kawat', 'Fluks magnetik yang melalui konduktor berubah', 'Dua magnet saling menolak', 'Muatan listrik statis menumpuk'], correct: 1, explanation: 'Hukum Faraday: perubahan fluks magnetik menginduksi GGL (gaya gerak listrik).', level: 'SMA' },
  { question: 'Bilangan oksidasi oksigen dalam senyawa umumnya adalah?', options: ['+1', '-1', '-2', '+2'], correct: 2, explanation: 'Bilangan oksidasi oksigen umumnya -2, kecuali dalam peroksida (-1) dan OF₂ (+2).', level: 'SMA' },
  { question: 'Struktur heliks ganda DNA terdiri dari?', options: ['Dua rantai polinukleotida yang antiparalel', 'Satu rantai polinukleotida yang melingkar', 'Dua rantai paralel', 'Empat rantai terkait'], correct: 0, explanation: 'DNA double helix: dua rantai antiparalel yang saling komplementer dan berikatan hidrogen.', level: 'SMA' },
  { question: 'Proses osmosis adalah perpindahan?', options: ['Zat terlarut dari konsentrasi tinggi ke rendah', 'Air dari larutan hipotonik ke hipertonik melalui membran semipermeabel', 'Zat terlarut melewati membran semipermeabel', 'Partikel besar melalui membran'], correct: 1, explanation: 'Osmosis: air berpindah dari konsentrasi rendah (hipotonik) ke tinggi (hipertonik) melewati membran semipermeabel.', level: 'SMA' },
  { question: 'Energi yang tersimpan dalam ikatan kimia disebut?', options: ['Energi kinetik', 'Energi potensial kimia', 'Energi termal', 'Energi mekanik'], correct: 1, explanation: 'Energi ikatan kimia adalah bentuk energi potensial yang tersimpan dalam ikatan antar atom.', level: 'SMA' },
  { question: 'Hukum kekekalan momentum berlaku pada?', options: ['Sistem dengan gaya luar', 'Sistem tertutup tanpa gaya luar net', 'Benda yang diam saja', 'Sistem dengan energi konstan'], correct: 1, explanation: 'Momentum total sistem tertutup tanpa gaya luar bersih adalah konstan.', level: 'SMA' },
  { question: 'Teknik PCR (Polymerase Chain Reaction) digunakan untuk?', options: ['Memotong DNA', 'Menggandakan segmen DNA spesifik secara in vitro', 'Menentukan urutan DNA', 'Menyisipkan gen ke dalam organisme'], correct: 1, explanation: 'PCR mengamplifikasi (menggandakan) segmen DNA spesifik secara eksponensial.', level: 'SMA' },
  { question: 'Bintang yang meledak pada akhir hidupnya disebut?', options: ['Nova', 'Pulsar', 'Supernova', 'Quasar'], correct: 2, explanation: 'Supernova adalah ledakan bintang masif di akhir evolusinya.', level: 'SMA' },
  { question: 'Dalam elektrokimia, elektrode yang mengalami oksidasi disebut?', options: ['Katode', 'Anode', 'Elektrode inert', 'Elektrode standar'], correct: 1, explanation: 'Oksidasi terjadi di anode: An-Oks (Anode = oksidasi).', level: 'SMA' },
  { question: 'Atom yang kehilangan elektron menjadi?', options: ['Anion (bermuatan negatif)', 'Kation (bermuatan positif)', 'Atom netral', 'Isotop'], correct: 1, explanation: 'Atom yang kehilangan elektron memiliki proton lebih banyak → bermuatan positif (kation).', level: 'SMA' },
  { question: 'Proses fotosintesis terjadi dalam dua tahap, yaitu?', options: ['Glikolisis dan siklus Krebs', 'Reaksi terang dan reaksi gelap (siklus Calvin)', 'Respirasi aerob dan anaerob', 'Transkripsi dan translasi'], correct: 1, explanation: 'Fotosintesis: reaksi terang (di tilakoid) dan reaksi gelap/siklus Calvin (di stroma).', level: 'SMA' },
  { question: 'Partikel yang memiliki massa sama dengan elektron tetapi bermuatan positif adalah?', options: ['Proton', 'Neutron', 'Positron', 'Meson'], correct: 2, explanation: 'Positron adalah antimateri dari elektron: massa sama, muatan +1.', level: 'SMA' },
  { question: 'Sifat koligatif larutan bergantung pada?', options: ['Jenis zat terlarut', 'Jumlah partikel zat terlarut', 'Warna zat terlarut', 'Massa jenis zat terlarut'], correct: 1, explanation: 'Sifat koligatif (titik didih, titik beku, tekanan osmotik) bergantung pada jumlah partikel.', level: 'SMA' },
  { question: 'Mutasi gen adalah perubahan pada?', options: ['Jumlah kromosom', 'Urutan basa nitrogen DNA', 'Struktur kromosom', 'Ekspresi gen'], correct: 1, explanation: 'Mutasi gen terjadi pada tingkat urutan basa nitrogen dalam gen.', level: 'SMA' },
];

const filterByJenjang = (questions, jenjang) => {
  const filtered = questions.filter(q => q.level === jenjang);
  return filtered.length >= 10 ? filtered : questions;
};

export default function GameSciencePuzzle() {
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
    setAnswered(true);
    if (index === questions[currentQuestion].correct) {
      setScore(score + 10);
    }
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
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
    return <><StudentBackButton /><PageHeader title="🔬 Teka-teki Sains" description="Jawab pertanyaan sains dan tingkatkan pengetahuanmu" /></>;
  }

  if (showScore) {
    return (
      <div>
        <StudentBackButton />
        <PageHeader title="🔬 Teka-teki Sains" description="Jawab pertanyaan sains dan tingkatkan pengetahuanmu" />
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
      <PageHeader title="🔬 Teka-teki Sains" description="Jawab pertanyaan sains dan tingkatkan pengetahuanmu" />
      
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-gray-600">Soal {currentQuestion + 1}/10</p>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${((currentQuestion + 1) / 10) * 100}%` }}
              />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-gray-600">Skor</p>
            <p className="text-3xl font-bold text-blue-600">{score}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardContent className="p-8">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">{q.question}</h2>
          <div className="space-y-3">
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
                    : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
                } ${answered ? 'cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <div className="flex items-center justify-between">
                  <span>{option}</span>
                  {answered && index === q.correct && <CheckCircle className="w-5 h-5 text-green-600" />}
                </div>
              </button>
            ))}
          </div>

          {answered && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="font-semibold text-blue-900 mb-2">Penjelasan:</p>
              <p className="text-blue-800">{q.explanation}</p>
            </div>
          )}

          {answered && (
            <Button
              onClick={nextQuestion}
              className="w-full mt-6 bg-blue-600 hover:bg-blue-700 py-3"
            >
              {currentQuestion === 9 ? 'Lihat Skor' : 'Soal Berikutnya'}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}