// Bank soal Tes IQ per jenjang — 100 soal per jenjang (20 per kategori × 5 kategori)
// Auto-generated untuk E-DIAJAR

function _parseIQ(raw, jenjang) {
  return raw.trim().split('\n').filter(l => l.trim()).map(line => {
    const parts = line.split('\t');
    return {
      teks_soal: parts[1], opsi_a: parts[2], opsi_b: parts[3],
      opsi_c: parts[4], opsi_d: parts[5], jawaban_benar: parts[6],
      kategori: parts[0], jenjang
    };
  });
}

const _sd = `Verbal	Lawan kata dari 'Besar' adalah...	Gajah	Kecil	Luas	Panjang	B
Verbal	Ikan berenang di...	Darat	Udara	Air	Api	C
Verbal	Sinonim dari 'Senang' adalah...	Sedih	Marah	Gembira	Takut	C
Verbal	Burung terbang dengan...	Kaki	Sayap	Ekor	Paruh	B
Verbal	Lawan kata dari 'Panas' adalah...	Dingin	Hangat	Bakar	Api	A
Verbal	Alat untuk menulis adalah...	Buku	Pensil	Tas	Meja	B
Verbal	Lawan kata dari 'Banyak' adalah...	Banyak	Sikit	Sedikit	Kurang	C
Verbal	Sinonim dari 'Lihat' adalah...	Tatap	Dengar	Rasa	Cium	A
Verbal	Kucing makan...	Rumput	Daging	Biji	Batu	B
Verbal	Lawan kata dari 'Malam' adalah...	Gelap	Siang	Pagi	Sore	B
Verbal	Mobil berjalan di...	Air	Udara	Jalan raya	Rel	C
Verbal	Sinonim dari 'Cepat' adalah...	Lambat	Gesit	Lama	Santai	B
Verbal	Sapi menghasilkan...	Telur	Susu	Madup	Wool	B
Verbal	Lawan kata dari 'Rajin' adalah...	Pintar	Malas	Bodoh	Hebat	B
Verbal	Sinonim dari 'Pintar' adalah...	Pandai	Lambat	Tinggi	Kuat	A
Verbal	Gula rasanya...	Pahit	Asam	Manis	Asin	C
Verbal	Lawan kata dari 'Tinggi' adalah...	Panjang	Pendek	Besar	Jauh	B
Verbal	Buku dibaca di...	Perpustakaan	Dapur	Kamar mandi	Taman	A
Verbal	Sinonim dari 'Cantik' adalah...	Jelek	Elok	Buruk	Kotor	B
Verbal	Lawan kata dari 'Kuat' adalah...	Lemah	Gagah	Sehat	Keras	A
Numerik	2 + 3 = ...	4	5	6	7	B
Numerik	5 - 2 = ...	1	2	3	4	C
Numerik	Urutan: 2, 4, 6, ...	7	8	9	10	B
Numerik	10 + 5 = ...	12	13	14	15	D
Numerik	8 - 4 = ...	2	3	4	5	C
Numerik	Urutan: 5, 10, 15, ...	16	18	20	25	C
Numerik	12 + 3 = ...	14	15	16	17	B
Numerik	20 - 10 = ...	5	10	15	20	B
Numerik	Urutan: 1, 3, 5, ...	6	7	8	9	B
Numerik	7 + 7 = ...	12	13	14	15	C
Numerik	15 - 5 = ...	8	9	10	11	C
Numerik	Urutan: 10, 9, 8, ...	7	6	5	4	A
Numerik	6 + 4 = ...	8	9	10	11	C
Numerik	18 - 3 = ...	14	15	16	17	B
Numerik	Urutan: 2, 4, 8, ...	10	12	14	16	D
Numerik	9 + 1 = ...	8	9	10	11	C
Numerik	12 - 2 = ...	8	9	10	11	C
Numerik	Urutan: 30, 25, 20, ...	15	16	17	18	A
Numerik	5 + 5 = ...	8	9	10	11	C
Numerik	10 - 3 = ...	6	7	8	9	B
Logis	Semua kucing mengeong. Meong adalah seekor kucing. Kesimpulannya...	Meong mengeong	Meong menggonggong	Meong bukan kucing	Meong diam saja	A
Logis	Budi lebih tinggi dari Ani. Ani lebih tinggi dari Iwan. Siapa paling pendek?	Budi	Ani	Iwan	Tidak ada	C
Logis	Jika hari hujan, tanah basah. Sekarang hujan. Maka...	Tanah kering	Tanah basah	Tanah panas	Tanah dingin	B
Logis	Urutan: Senin, Selasa, ...	Minggu	Kamis	Rabu	Jumat	C
Logis	Semua burung punya sayap. Elang adalah burung. Maka elang...	Tidak bersayap	Punya sayap	Tidak bisa terbang	Bukan burung	B
Logis	Urutan: Januari, Februari, ...	April	Maret	Mei	Juni	B
Logis	Ani lapar, maka dia...	Tidur	Makan	Bermain	Menyanyi	B
Logis	Urutan: Pagi, Siang, ...	Malam	Sore	Tengah malam	Subuh	B
Logis	Semua buah butuh air. Apel adalah buah. Maka apel...	Butuh air	Tidak butuh air	Tidak perlu air	Bukan buah	A
Logis	Urutan: 1, 2, 3, ...	5	6	4	7	C
Logis	Jika semua kucing suka ikan, dan Miko adalah seekor kucing, maka Miko...	Suka makan daging	Suka ikan	Adalah anjing	Suka tidur	B
Logis	Ani lebih tinggi dari Budi. Budi lebih tinggi dari Cici. Siapa yang paling pendek?	Ani	Budi	Cici	Tidak tahu	C
Logis	Jika hari ini Senin, besok adalah...	Minggu	Selasa	Rabu	Kamis	B
Logis	Semua burung bisa terbang. Ayam adalah burung. Apakah ayam bisa terbang?	Ya	Tidak	Hanya saat lapar	Hanya saat kecil	A
Logis	Jika 2 + 2 = 4, maka 4 + 4 = ...	6	7	8	9	C
Logis	Budi punya 5 apel, dimakan 2. Sisa berapa?	1	2	3	4	C
Logis	Jika semua buah apel manis, dan apel ini asam, berarti... Ini bukan apel	Apelnya belum matang	Apelnya ajaib	Apelnya busuk	A
Logis	Ibu punya 3 anak laki-laki. Setiap anak laki-laki punya 1 saudara perempuan. Berapa total anak Ibu?	3	4	5	6	B
Logis	Matahari terbit dari arah...	Barat	Selatan	Utara	Timur	D
Logis	Jika kucing mengeong, maka anjing...	Menggonggong	Mengeong	Terbang	Berenang	A
Spasial	Bangun datar yang memiliki 3 sisi adalah...	Persegi	Segitiga	Lingkaran	Persegi panjang	B
Spasial	Berapa jumlah sisi pada persegi?	2	3	4	5	C
Spasial	Jika sebuah kubus dibuka, terdiri dari berapa persegi?	4	5	6	8	C
Spasial	Manakah yang tidak memiliki sudut?	Segitiga	Persegi	Lingkaran	Trapesium	C
Spasial	Berapa sisi pada bangun datar lingkaran?	0	1	2	Tidak terhingga	B
Spasial	Jika segitiga dipotong menjadi dua, kemungkinan besar membentuk...	Dua lingkaran	Dua segitiga kecil	Satu persegi	Satu garis	B
Spasial	Bangun yang memiliki 4 sisi sama panjang disebut...	Persegi	Segitiga	Persegi panjang	Layang-layang	A
Spasial	Berapa titik sudut pada persegi panjang?	2	3	4	6	C
Spasial	Bangun manakah yang memiliki 5 sisi?	Pentagon	Segi empat	Segitiga	Heksagon	A
Spasial	Jika dua segitiga digabung, bisa membentuk...	Lingkaran	Persegi panjang	Segi lima	Heksagon	B
Spasial	Sisi pada kubus berbentuk...	Segitiga	Lingkaran	Persegi	Oval	C
Spasial	Berapa rusuk yang dimiliki sebuah kubus?	8	10	12	16	C
Spasial	Bangun apa yang terlihat seperti bola?	Kubus	Tabung	Bola	Piramida	C
Spasial	Bangun yang alasnya lingkaran dan puncaknya lancip adalah...	Kubus	Kerucut	Balok	Bola	B
Spasial	Jika kamu melihat balok dari depan, bentuk apa yang terlihat?	Segitiga	Lingkaran	Persegi panjang	Heksagon	C
Spasial	Ada berapa sisi pada piramida dengan alas segitiga?	3	4	5	6	B
Spasial	Bangun apa yang permukaannya melengkung semua?	Bola	Kubus	Balok	Limas	A
Spasial	Berapa banyak sudut pada segitiga?	1	2	3	4	C
Spasial	Manakah yang merupakan bangun ruang?	Lingkaran	Persegi	Tabung	Segitiga	C
Spasial	Jika diputar 360 derajat, bentuk lingkaran akan menjadi...	Persegi	Segitiga	Tetap lingkaran	Garis	C
Pola	2, 4, 6, 8, ...	9	10	11	12	B
Pola	A, B, C, D, ...	E	F	G	H	A
Pola	O, X, O, X, O, ...	O	X	OX	XX	B
Pola	10, 9, 8, 7, ...	5	6	4	3	B
Pola	Bintang, Bulan, Bintang, Bulan, ...	Matahari	Bintang	Bulan	Awan	B
Pola	1, 3, 5, 7, ...	8	9	10	11	B
Pola	A, C, E, G, ...	H	I	J	K	B
Pola	Segitiga, Kotak, Segitiga, Kotak, ...	Lingkaran	Segitiga	Kotak	Bintang	B
Pola	5, 10, 15, 20, ...	21	25	30	35	B
Pola	Z, Y, X, W, ...	V	U	T	S	A
Pola	1, 2, 1, 2, 1, ...	1	2	3	0	B
Pola	Merah, Kuning, Merah, Kuning, ...	Biru	Merah	Hijau	Putih	B
Pola	A, A, B, B, C, C, ...	A	B	C	D	D
Pola	100, 90, 80, 70, ...	65	60	55	50	B
Pola	Up, Down, Up, Down, ...	Left	Right	Up	Down	C
Pola	2, 3, 5, 2, 3, 5, ...	2	3	5	1	A
Pola	1, 4, 7, 10, ...	11	12	13	14	C
Pola	Kucing, Anjing, Kucing, Anjing, ...	Burung	Kucing	Anjing	Ikan	B
Pola	3, 6, 9, 12, ...	13	14	15	16	C
Pola	A, Z, B, Y, C, ...	D	X	W	E	B`;

const _smp = `Verbal	Hutan : Pohon = Perpustakaan : ...	Buku	Rak	Pustakawan	Gedung	A
Verbal	Kepala : Helm = Kaki : ...	Kaos kaki	Sepatu	Sandal	Celana	B
Verbal	Sinonim dari kata 'Eksplisit' adalah ...	Implisit	Terang	Rumit	Rahasia	B
Verbal	Antonim dari kata 'Skeptis' adalah ...	Yakin	Ragu	Curiga	Takut	A
Verbal	Matahari : Siang = Bulan : ...	Bintang	Malam	Gelap	Cahaya	B
Verbal	Pesawat : Udara = Kapal : ...	Dermaga	Pelabuhan	Laut	Ikan	C
Verbal	Kering : Basah = Panas : ...	Api	Matahari	Dingin	Hangat	C
Verbal	Sinonim dari 'Kontradiksi' adalah ...	Kesamaan	Pertentangan	Tambahan	Keselarasan	B
Verbal	Antonim dari 'Modern' adalah ...	Baru	Canggih	Tradisional	Maju	C
Verbal	Dokter : Rumah Sakit = Guru : ...	Murid	Papan Tulis	Sekolah	Buku	C
Verbal	Sifat : Karakter = ... : ...	Seni : Indah	Tujuan : Arah	Cerdas : Pintar	Haus : Air	B
Verbal	Padi : Sawah = Kapas : ...	Pabrik	Ladang	Kebun	Hutan	B
Verbal	Sinonim 'Dedikasi' adalah ...	Pengabdian	Kewajiban	Keberanian	Kekuatan	A
Verbal	Antonim 'Canggih' adalah ...	Rumit	Sederhana	Lama	Kuno	B
Verbal	Buku : Membaca = Pensil : ...	Kertas	Menulis	Rautan	Pena	B
Verbal	Keras : Batu = Lembut : ...	Besi	Kapas	Kaca	Tanah	B
Verbal	Pilot : Pesawat = Masinis : ...	Bus	Kereta	Mobil	Kapal	B
Verbal	Sinonim 'Kolektif' adalah ...	Sendiri	Bersama	Kelompok	Pribadi	B
Verbal	Antonim 'Efisien' adalah ...	Boros	Hemat	Cepat	Tepat	A
Verbal	Kaku : Lentur = Tajam : ...	Baja	Tumpul	Pisai	Halus	B
Numerik	2, 4, 8, 16, 32, ...	48	64	72	80	B
Numerik	Jika x + 5 = 12, maka x adalah ...	6	7	8	9	B
Numerik	Berapakah 25% dari 200?	25	40	50	75	C
Numerik	5, 10, 15, 20, 25, ...	30	35	40	45	A
Numerik	Hasil dari 12 x 8 - 15 adalah ...	71	81	91	101	B
Numerik	100, 90, 80, 70, ...	60	55	50	40	A
Numerik	Jika 3n = 27, berapakah n?	7	8	9	10	C
Numerik	1/2 dari 0,8 adalah ...	0,2	0,3	0,4	0,5	C
Numerik	3, 9, 27, 81, ...	162	243	324	486	B
Numerik	Jika harga baju Rp 80.000 diskon 10%, berapa harga setelah diskon?	Rp 70.000	Rp 72.000	Rp 75.000	Rp 78.000	B
Numerik	12 + 8 x 2 = ...	40	28	32	36	B
Numerik	Angka berapakah yang hilang dari deret: 1, 4, 9, 16, ..., 36?	20	24	25	28	C
Numerik	Jika 2x - 4 = 10, maka x = ...	5	6	7	8	C
Numerik	Berapakah 15% dari 1000?	100	125	150	200	C
Numerik	2, 3, 5, 8, 12, ...	15	16	17	18	C
Numerik	Hasil dari (4+6) x 5 : 2 adalah ...	20	25	30	35	B
Numerik	50, 45, 40, 35, ...	30	25	20	15	A
Numerik	Jika a = 3 dan b = 4, maka 2a + 3b adalah ...	15	18	20	24	B
Numerik	1/4 dari 200 adalah ...	25	50	75	100	B
Numerik	Deret: 10, 12, 16, 22, ...	28	30	32	34	B
Logis	Semua siswa memakai seragam. Budi adalah siswa. Kesimpulan:	Budi tidak memakai seragam	Budi memakai seragam	Budi mungkin memakai seragam	Semua orang memakai seragam	B
Logis	Jika hari hujan, tanah basah. Tanah tidak basah. Kesimpulan:	Hari hujan	Hari tidak hujan	Hari mendung	Tanah gersang	B
Logis	Semua burung bisa terbang. Ayam adalah burung. Kesimpulan:	Ayam bisa terbang	Ayam tidak bisa terbang	Beberapa ayam bisa terbang	Ayam bukan burung	A
Logis	Tidak ada manusia yang abadi. Socrates adalah manusia. Kesimpulan:	Socrates abadi	Socrates tidak abadi	Socrates mungkin abadi	Manusia akan punah	B
Logis	Jika Andi rajin, dia lulus. Andi lulus. Kesimpulan:	Andi rajin	Andi belum tentu rajin	Andi tidak rajin	Andi malas	B
Logis	Semua mamalia menyusui. Paus adalah mamalia. Kesimpulan:	Paus bertelur	Paus menyusui	Paus adalah ikan	Paus tidak menyusui	B
Logis	Semua bunga berwarna indah. Mawar adalah bunga. Kesimpulan:	Mawar berwarna indah	Mawar berwarna merah	Semua mawar indah	Bunga belum tentu indah	A
Logis	Jika hari libur, sekolah tutup. Sekolah tidak tutup. Kesimpulan:	Hari libur	Hari bukan libur	Hari minggu	Sekolah rusak	B
Logis	Semua atlet berbakat. Budi adalah atlet. Kesimpulan:	Budi berbakat	Budi tidak berbakat	Budi pemain bola	Atlet belum tentu berbakat	A
Logis	Jika belajar, maka pintar. Rina pintar. Kesimpulan:	Rina belajar	Rina belum tentu belajar	Rina tidak belajar	Rina rajin	B
Logis	Semua siswa SMP memakai seragam. Budi adalah siswa SMP. Maka?	Budi belum tentu memakai seragam	Budi memakai seragam	Budi tidak memakai seragam	Budi adalah guru	B
Logis	Jika hari hujan, maka jalanan basah. Jalanan tidak basah. Maka?	Hari hujan	Hari mendung	Hari tidak hujan	Hari panas	C
Logis	Beberapa mamalia hidup di air. Paus adalah mamalia. Maka?	Semua paus hidup di air	Paus pasti hidup di air	Paus mungkin hidup di air	Paus bukan mamalia	C
Logis	Semua logam memuai jika dipanaskan. Emas adalah logam. Maka?	Emas memuai jika dipanaskan	Emas tidak memuai	Logam lain tidak memuai	Emas mencair jika dipanaskan	A
Logis	Tidak ada burung yang menyusui. Elang adalah burung. Maka?	Elang menyusui	Elang tidak menyusui	Elang adalah mamalia	Burung lain menyusui	B
Logis	Jika belajar, maka pintar. Jika pintar, maka sukses. Maka?	Jika belajar, maka sukses	Jika sukses, maka belajar	Belajar berarti gagal	Pintar berarti tidak belajar	A
Logis	Semua kucing mengeong. Meong adalah kucing. Maka?	Meong mengeong	Meong tidak mengeong	Kucing lain tidak mengeong	Meong adalah anjing	A
Logis	Sebagian buku adalah novel. Novel itu menarik. Maka?	Semua buku menarik	Beberapa buku menarik	Buku tidak menarik	Novel bukan buku	B
Logis	Budi lebih tinggi dari Andi. Cici lebih tinggi dari Budi. Siapa tertinggi?	Budi	Andi	Cici	Sama	C
Logis	Jika hari ini Senin, besok Selasa. Hari ini Senin. Maka?	Besok Rabu	Besok Selasa	Besok bukan Selasa	Kemarin Selasa	B
Spasial	Bangun apa yang memiliki 6 sisi persegi identik?	Balok	Kubus	Prisma	Limas	B
Spasial	Jika sebuah kubus diputar 90 derajat, bentuknya menjadi?	Berubah	Tetap sama	Menjadi balok	Menjadi limas	B
Spasial	Berapa banyak sisi pada sebuah limas segi empat?	4	5	6	8	B
Spasial	Sebuah segitiga diputar 180 derajat, arah puncaknya menjadi?	Ke samping	Ke atas	Ke bawah	Tetap	C
Spasial	Jika sisi kubus 3cm, volumenya adalah?	9 cm3	27 cm3	12 cm3	18 cm3	B
Spasial	Berapa rusuk yang dimiliki prisma segitiga?	6	9	12	5	B
Spasial	Jika sebuah lingkaran dibagi menjadi 4 bagian, disebut?	Sektor	Kuadran	Busur	Tembereng	B
Spasial	Berapa titik sudut pada limas segitiga?	3	4	5	6	B
Spasial	Manakah yang merupakan jaring-jaring kubus?	4 persegi sejajar	Bentuk salib	Segitiga	Lingkaran	B
Spasial	Bangun yang memiliki 1 sisi lengkung dan 1 titik puncak adalah?	Tabung	Bola	Kerucut	Prisma	C
Spasial	Bayangan cermin dari huruf 'F' adalah?	F	J	F terbalik	F menghadap kiri	D
Spasial	Jika balok dipotong diagonal, akan terbentuk?	Segitiga	Trapesium	Persegi panjang	Lingkaran	C
Spasial	Berapa sisi pada tabung?	2	3	4	1	B
Spasial	Sebuah persegi diputar 45 derajat, menjadi?	Belah ketupat	Persegi tetap	Layang-layang	Trapesium	A
Spasial	Bangun ruang yang tidak memiliki rusuk adalah?	Kubus	Bola	Limas	Balok	B
Spasial	Jika persegi panjang dilipat dua, bisa membentuk?	Dua persegi	Dua segitiga	Lingkaran	Belah ketupat	A
Spasial	Berapa sudut pada sebuah segienam beraturan?	6	8	12	4	A
Spasial	Apa yang terjadi jika silinder dipotong mendatar?	Persegi	Lingkaran	Segitiga	Elips	B
Spasial	Garis yang membagi dua lingkaran sama besar disebut?	Jari-jari	Diameter	Busur	Tali busur	B
Spasial	Berapa banyak diagonal pada persegi?	1	2	4	0	B
Pola	2, 4, 8, 16, ...	24	32	20	28	B
Pola	A, C, E, G, ...	H	I	J	K	B
Pola	100, 90, 80, 70, ...	60	65	50	55	A
Pola	1, 1, 2, 3, 5, ...	6	7	8	9	C
Pola	Z, X, V, T, ...	R	S	Q	P	A
Pola	3, 6, 12, 24, ...	36	48	42	30	B
Pola	B, D, F, H, ...	I	J	K	L	B
Pola	5, 10, 15, 20, ...	25	30	35	40	A
Pola	1, 4, 9, 16, ...	20	25	36	49	B
Pola	M, N, O, P, ...	Q	R	S	T	A
Pola	10, 13, 16, 19, ...	20	21	22	23	C
Pola	Y, W, U, S, ...	Q	R	P	O	A
Pola	2, 3, 5, 7, 11, ...	12	13	14	15	B
Pola	A, B, D, G, ...	H	I	K	J	C
Pola	1, 3, 6, 10, ...	12	14	15	16	C
Pola	50, 45, 40, 35, ...	30	25	20	32	A
Pola	C, E, G, I, ...	J	K	L	M	B
Pola	4, 8, 16, 32, ...	48	64	80	96	B
Pola	2, 5, 8, 11, ...	12	13	14	15	C
Pola	Z, Y, X, W, ...	V	U	T	S	A`;

const _sma = `Verbal	EPISTIMOLOGI : PENGETAHUAN :: ONTOLOGI : ...	Eksistensi	Kebenaran	Metode	Logika	A
Verbal	Pilih kata yang paling tidak sepadan:	Efemeral	Transien	Fana	Abadi	D
Verbal	Semua cendekiawan adalah pemikir. Sebagian pemikir adalah filsuf. Maka:	Semua filsuf adalah cendekiawan	Sebagian filsuf adalah cendekiawan	Semua pemikir adalah cendekiawan	Tidak dapat ditarik kesimpulan	D
Verbal	REKALSITRAN : PATUH :: VENERASI : Hormat	Klandestin : Rahasia	Ekuivokal : Jelas	Pusilanimi : Penakut	C
Verbal	Arti kata 'EKSASERBASI' adalah:	Perbaikan kondisi	Peningkatan keparahan	Penyusutan ukuran	Penyebaran luas	B
Verbal	Jika semua delegasi hadir, maka rapat dimulai. Ternyata rapat tidak dimulai. Kesimpulannya:	Sebagian delegasi hadir	Semua delegasi tidak hadir	Tidak semua delegasi hadir	Rapat dibatalkan	C
Verbal	SINERGI : KOLABORASI :: DISPARITAS : ...	Persamaan	Ketimpangan	Keselarasan	Keteraturan	B
Verbal	Antonim dari kata 'EKLEKTIK' adalah:	Selektif	Campuran	Monolitik	Variatif	C
Verbal	Semua mamalia bernapas dengan paru-paru. Ikan paus bernapas dengan paru-paru. Maka:	Ikan paus adalah mamalia	Ikan paus bukan mamalia	Ikan paus mungkin mamalia	Tidak dapat ditarik kesimpulan	D
Verbal	FULMINASI : KECAMAN :: DENUNSASI : Tuduhan	Pujian : Elogium	Apresiasi : Kritikan	Kompensasi : Hadiah	B
Verbal	Arti kata 'ADAGIUM' adalah:	Peribahasa	Laporan	Perjanjian	Penelitian	A
Verbal	Tidak ada atlet yang merokok. Beberapa mahasiswa adalah atlet. Maka:	Beberapa mahasiswa merokok	Beberapa mahasiswa tidak merokok	Semua mahasiswa tidak merokok	Tidak ada mahasiswa yang merokok	B
Verbal	PANDEMIK : LOKAL :: Utopia : Realitas	Eksodus : Migrasi	Akurasi : Presisi	Efisiensi : Hemat	B
Verbal	Sinonim dari 'VERITAS' adalah:	Kebohongan	Kebenaran	Kecepatan	Kekuatan	B
Verbal	Semua buku di perpustakaan memiliki kode klasifikasi. Beberapa buku adalah novel. Maka:	Semua novel memiliki kode klasifikasi	Beberapa novel memiliki kode klasifikasi	Tidak ada novel yang memiliki kode klasifikasi	Semua novel bukan buku	B
Verbal	OBFUSKASI : KEJELASAN :: Stagnasi : Pergerakan	Akselerasi : Kecepatan	Degradasi : Kemunduran	Instruksi : Perintah	B
Verbal	Antonim 'PARSIMONIUS' adalah:	Hemat	Boros	Kikir	Cerdas	B
Verbal	Barang pecah belah harus dibungkus dengan plastik. Barang ini dibungkus dengan plastik. Kesimpulannya:	Barang ini pecah belah	Barang ini bukan pecah belah	Barang ini mungkin pecah belah	Barang ini tidak mungkin pecah belah	C
Verbal	KRONIK : WAKTU :: Atlas : Geografi	Kamus : Bahasa	Ensiklopedi : Pengetahuan	Katalog : Buku	A
Verbal	Arti 'ELUSIF' adalah:	Mudah dipahami	Sulit ditangkap	Sangat jelas	Sangat terang	B
Numerik	Jika 3^x + 3^(x+1) = 108, berapakah nilai x?	2	3	4	5	B
Numerik	Diketahui barisan: 2, 6, 12, 20, 30, ... berapakah angka selanjutnya?	40	42	44	46	B
Numerik	Seorang pedagang menjual barang dengan diskon 20%, lalu memberikan potongan tambahan 10% dari harga setelah diskon pertama. Berapa total persentase potongan harga sebenarnya?	28%	30%	32%	35%	A
Numerik	Jika x/y = 3/4 dan y/z = 2/5, berapakah nilai x : z?	3:10	2:5	3:8	5:9	A
Numerik	Rata-rata 5 bilangan adalah 12. Jika ditambah satu bilangan, rata-ratanya menjadi 14. Berapakah bilangan yang ditambahkan?	20	22	24	26	C
Numerik	Berapakah nilai dari (0,25)^-2 + 8^(2/3)?	16	20	24	28	B
Numerik	Sebuah proyek selesai dalam 12 hari oleh 10 pekerja. Jika ingin selesai dalam 8 hari, berapa pekerja tambahan yang dibutuhkan?	2	4	5	6	C
Numerik	Tentukan nilai x dari: 2x^2 - 7x + 3 = 0	0,5 dan 3	1 dan 2	0,5 dan 2	1 dan 3	A
Numerik	Jika a = 2b dan b = 3c, berapakah nilai a + b + c jika c = 2?	12	14	16	18	B
Numerik	Berapakah akar kuadrat dari (144^2 - 143^2)?	15	16	17	18	C
Numerik	Deret: 1, 4, 9, 16, 25, ... angka ke-8 adalah?	49	64	81	100	B
Numerik	Harga sebuah baju naik 25%. Agar kembali ke harga semula, persentase penurunan yang harus diberikan adalah?	15%	20%	25%	30%	B
Numerik	Nilai dari log_2(32) + log_3(27) adalah?	7	8	9	10	B
Numerik	Jika 5(x - 3) = 2(x + 6), berapakah x?	7	8	9	10	C
Numerik	Sebuah mobil menempuh 60 km dengan kecepatan 40 km/jam, lalu 60 km berikutnya dengan 60 km/jam. Kecepatan rata-rata adalah?	45 km/jam	48 km/jam	50 km/jam	52 km/jam	B
Numerik	Jika x + y = 10 dan x^2 - y^2 = 40, berapakah nilai x - y?	2	4	6	8	B
Numerik	Berapakah 15% dari 2/3 dari 900?	80	90	100	120	B
Numerik	Dalam sebuah kelas, 60% siswa laki-laki. Jika 10% siswa laki-laki berkacamata dan 20% siswa perempuan berkacamata, berapakah total siswa berkacamata?	12%	14%	16%	18%	B
Numerik	Berapakah sisa pembagian 2^10 oleh 7?	1	2	3	4	B
Numerik	Diberikan barisan 1, 3, 7, 15, 31, ... angka berikutnya adalah?	62	63	64	65	B
Logis	Jika semua ilmuwan adalah pemikir dan beberapa pemikir adalah penulis, maka manakah pernyataan yang pasti benar?	Semua ilmuwan adalah penulis	Beberapa ilmuwan adalah penulis	Beberapa penulis adalah pemikir	Semua penulis adalah ilmuwan	C
Logis	Jika hujan turun, maka tanah menjadi basah. Tanah tidak basah. Maka kesimpulannya adalah:	Hujan tidak turun	Hujan turun	Tanah basah karena sebab lain	Tanah mungkin basah	A
Logis	Semua mamalia bernapas dengan paru-paru. Ikan paus adalah mamalia. Maka:	Ikan paus bukan mamalia	Ikan paus bernapas dengan insang	Ikan paus bernapas dengan paru-paru	Beberapa mamalia tidak bernapas dengan paru-paru	C
Logis	Jika hari ini Selasa, maka saya ujian. Jika saya ujian, maka saya belajar. Jika hari ini bukan Selasa, maka:	Saya belajar	Saya tidak belajar	Saya ujian	Tidak dapat disimpulkan	D
Logis	Hanya orang berani yang layak mendapat hadiah. Andi tidak berani. Maka:	Andi tidak layak mendapat hadiah	Andi layak mendapat hadiah	Orang berani tidak mendapat hadiah	Andi mungkin mendapat hadiah	A
Logis	Semua A adalah B. Tidak ada B yang C. Maka:	Semua A adalah C	Tidak ada A yang C	Beberapa A adalah C	Semua C adalah A	B
Logis	Jika X maka Y. Jika Y maka Z. Jika Z maka tidak W. Jika X benar, maka:	W benar	W mungkin benar	W salah	Y salah	C
Logis	Semua buku di rak adalah karya sastra. Beberapa buku di rak berwarna merah. Maka:	Semua buku berwarna merah adalah sastra	Beberapa karya sastra berwarna merah	Semua karya sastra ada di rak	Tidak ada buku merah yang sastra	B
Logis	Jika Andi datang, Budi pergi. Jika Budi pergi, Caca menangis. Caca tidak menangis. Maka:	Andi datang	Budi tidak pergi	Andi tidak datang	Caca tidak pergi	C
Logis	Setiap atlet yang disiplin akan menang. Beberapa atlet tidak menang. Maka:	Semua atlet disiplin	Beberapa atlet tidak disiplin	Semua atlet tidak disiplin	Atlet yang menang pasti disiplin	B
Logis	Jika matahari terbit, ayam berkokok. Ayam tidak berkokok. Maka:	Matahari belum terbit	Matahari sudah terbit	Ayam sakit	Matahari tidak bersinar	A
Logis	Semua yang cerdas adalah pekerja keras. Beberapa pekerja keras bukan orang sukses. Maka:	Beberapa orang cerdas bukan orang sukses	Semua orang cerdas sukses	Semua orang sukses cerdas	Tidak dapat disimpulkan	D
Logis	Jika P maka Q. Jika tidak R maka tidak Q. Kesimpulan dari P adalah:	R	tidak R	tidak Q	P dan R	A
Logis	Tidak ada kucing yang bisa terbang. Semua yang bisa terbang memiliki sayap. Maka:	Semua kucing memiliki sayap	Tidak ada kucing yang memiliki sayap	Beberapa kucing tidak memiliki sayap	Beberapa yang bersayap bukan kucing	D
Logis	Jika Andi rajin, dia lulus. Andi tidak rajin. Maka:	Andi tidak lulus	Andi lulus	Andi mungkin lulus	Andi gagal	C
Logis	Semua X adalah Y. Semua Y adalah Z. Maka:	Semua Z adalah X	Semua X adalah Z	Beberapa Z adalah X	Tidak ada Z yang X	B
Logis	Jika hari ini libur, saya pergi ke bioskop. Saya tidak pergi ke bioskop. Maka:	Hari ini libur	Hari ini tidak libur	Saya sedang sibuk	Bioskop tutup	B
Logis	Semua manusia fana. Socrates adalah manusia. Maka:	Socrates tidak fana	Socrates fana	Beberapa manusia fana	Manusia adalah Socrates	B
Logis	Jika A maka B. Jika B maka C. Jika A benar, maka:	C benar	C salah	B salah	A salah	A
Logis	Beberapa mahasiswa adalah atlet. Semua atlet adalah pelajar. Maka:	Semua mahasiswa adalah pelajar	Semua pelajar adalah atlet	Beberapa mahasiswa adalah pelajar	Tidak ada mahasiswa yang pelajar	C
Spasial	Jika sebuah kubus dengan panjang rusuk 6 cm dipotong menjadi 216 kubus satuan, berapa luas permukaan total dari seluruh kubus satuan tersebut?	1296 cm2	3888 cm2	7776 cm2	15552 cm2	C
Spasial	Sebuah titik (3, 4) dirotasikan 90 derajat berlawanan arah jarum jam terhadap titik asal (0,0), kemudian dicerminkan terhadap garis y = x. Di manakah posisi akhir titik tersebut?	(4, 3)	(-4, -3)	(3, 4)	(-3, 4)	A
Spasial	Sebuah limas segi empat beraturan memiliki alas persegi dengan sisi 10 cm dan tinggi limas 12 cm. Berapakah luas permukaan total limas tersebut?	240 cm2	340 cm2	360 cm2	400 cm2	C
Spasial	Manakah proyeksi ortogonal yang benar jika sebuah kerucut dilihat tepat dari arah atas (top view)?	Segitiga sama kaki	Garis lurus	Lingkaran dengan titik pusat	Elips	C
Spasial	Sebuah balok berukuran 8x6x4 cm diiris secara diagonal melalui titik-titik sudut yang berhadapan. Berapakah luas bidang irisan tersebut?	20 cm2	40 cm2	40 akar2 cm2	20 akar5 cm2	D
Spasial	Jika koordinat A(1, 2) ditranslasikan oleh vektor (3, -1) kemudian didilatasi dengan faktor skala 2 berpusat di (0,0), koordinat akhirnya adalah?	(8, 2)	(4, 1)	(6, 4)	(8, 0)	A
Spasial	Sebuah bola dimasukkan ke dalam tabung yang pas (bola menyinggung sisi dan alas tabung). Jika volume bola 36 pi, berapakah volume tabung tersebut?	48 pi	54 pi	64 pi	72 pi	B
Spasial	Jika dua bidang sejajar dipotong oleh sebuah garis transversal, besar sudut dalam sepihak adalah 180 derajat. Bagaimana jika bidang tersebut dirotasi 30 derajat?	Tetap 180 derajat	Berubah menjadi 150 derajat	Berubah menjadi 210 derajat	Sudut tidak lagi konstan	A
Spasial	Sebuah kubus dengan rusuk 's' memiliki diagonal ruang sepanjang 10 akar3. Berapakah luas salah satu sisi kubus tersebut?	25	50	100	200	C
Spasial	Pada sistem koordinat 3D, jarak antara titik P(1, 2, 3) dan Q(4, 6, 3) adalah?	3	4	5	7	C
Spasial	Berapa banyak rusuk yang dimiliki oleh sebuah bangun ruang limas segi-n jika memiliki 10 sisi?	12	15	18	20	C
Spasial	Jika sebuah bangun datar layang-layang memiliki diagonal 8 cm dan 10 cm, berapakah luas bangun tersebut?	40 cm2	80 cm2	20 cm2	60 cm2	A
Spasial	Sebuah segitiga siku-siku memiliki panjang sisi 6, 8, dan 10. Jika segitiga ini diputar 360 derajat pada sisi panjang 8, bangun apakah yang terbentuk dan berapa volumenya?	Kerucut, 96 pi	Kerucut, 128 pi	Kerucut, 72 pi	Tabung, 96 pi	A
Spasial	Titik P(x, y) dicerminkan terhadap sumbu Y menjadi P'(-x, y). Jika titik tersebut kemudian digeser sejauh 2 unit ke bawah, koordinat akhirnya adalah?	(-x, y-2)	(-x, y+2)	(x, y-2)	(-x, -y-2)	A
Spasial	Manakah dari berikut ini yang merupakan sifat dari transformasi dilatasi?	Mengubah orientasi benda	Mengubah ukuran tanpa mengubah bentuk	Menggeser posisi ke arah sumbu X	Memutar objek sebesar 180 derajat	B
Spasial	Sebuah prisma segitiga memiliki luas alas 20 cm2 dan tinggi 10 cm. Jika prisma tersebut dipotong miring, volumenya akan?	Berkurang setengahnya	Tetap 200 cm3	Tergantung sudut potongnya	Menjadi 100 cm3	B
Spasial	Dalam trigonometri ruang, jika sudut antara garis dan bidang adalah 45 derajat, maka perbandingan tinggi dan jarak proyeksinya adalah?	1:1	1:akar2	akar3:1	1:2	A
Spasial	Berapa banyak diagonal ruang yang dimiliki oleh sebuah balok?	2	4	6	8	B
Spasial	Sebuah lingkaran dengan persamaan x2 + y2 = 16 digeser ke kanan sejauh 3 unit. Persamaan lingkaran yang baru adalah?	(x-3)2 + y2 = 16	(x+3)2 + y2 = 16	x2 + (y-3)2 = 16	(x-3)2 + (y-3)2 = 16	A
Spasial	Jika sisi sebuah kubus diperbesar 3 kali lipat, berapa kali lipat volume kubus tersebut akan meningkat?	3 kali	6 kali	9 kali	27 kali	D
Pola	Tentukan angka berikutnya: 2, 6, 12, 20, 30, ...	40	42	44	46	B
Pola	Tentukan angka berikutnya: 3, 7, 15, 31, 63, ...	125	126	127	128	C
Pola	Tentukan angka berikutnya: 1, 4, 9, 16, 25, ...	36	35	49	64	A
Pola	Tentukan angka berikutnya: 0, 3, 8, 15, 24, ...	33	34	35	36	C
Pola	Tentukan angka berikutnya: 2, 5, 11, 23, 47, ...	94	95	96	97	B
Pola	Tentukan angka berikutnya: 5, 6, 9, 14, 21, ...	28	29	30	31	C
Pola	Tentukan angka berikutnya: 1, 1, 2, 6, 24, ...	100	120	144	150	B
Pola	Tentukan angka berikutnya: 1, 2, 6, 15, 31, ...	50	55	56	60	C
Pola	Tentukan angka berikutnya: 4, 12, 36, 108, ...	324	312	216	432	A
Pola	Tentukan angka berikutnya: 100, 95, 85, 70, 50, ...	20	25	30	35	B
Pola	Tentukan angka berikutnya: 2, 3, 5, 8, 12, 17, ...	22	23	24	25	B
Pola	Tentukan angka berikutnya: 7, 10, 16, 28, 52, ...	90	94	100	104	C
Pola	Tentukan angka berikutnya: 1, 8, 27, 64, 125, ...	200	216	225	256	B
Pola	Tentukan angka berikutnya: 2, 4, 12, 48, 240, ...	1200	1440	1680	1800	B
Pola	Tentukan angka berikutnya: 1, 3, 7, 13, 21, ...	29	30	31	32	C
Pola	Tentukan angka berikutnya: 3, 4, 7, 11, 18, 29, ...	40	45	47	48	C
Pola	Tentukan angka berikutnya: 2, 3, 6, 11, 18, 27, ...	36	38	40	42	B
Pola	Tentukan angka berikutnya: 1, 2, 4, 8, 16, 32, ...	48	64	80	96	B
Pola	Tentukan angka berikutnya: 80, 78, 74, 68, 60, ...	50	52	54	56	A
Pola	Tentukan angka berikutnya: 0, 1, 4, 9, 16, 25, ...	30	36	42	49	B`;

export const IQ_QUESTIONS_SD = _parseIQ(_sd, 'SD');
export const IQ_QUESTIONS_SMP = _parseIQ(_smp, 'SMP');
export const IQ_QUESTIONS_SMA = _parseIQ(_sma, 'SMA');