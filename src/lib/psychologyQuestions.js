// Bank soal Tes Psikologi (Multiple Intelligences) per jenjang
// Setiap jenjang: 72 soal (8 per aspek × 9 aspek)
// Auto-generated untuk E-DIAJAR

const _CODES = { LI:'Linguistik', LM:'Logis-Matematis', SV:'Spasial-Visual', KN:'Kinestetik', MU:'Musikal', IP:'Interpersonal', IR:'Intrapersonal', NA:'Naturalis', EK:'Eksistensial' };

function _parse(raw, jenjang) {
  return raw.trim().split('\n').filter(l => l.trim()).map(line => {
    const idx = line.indexOf('\t');
    const code = line.substring(0, idx);
    const teks = line.substring(idx + 1);
    return { teks_soal: teks, aspek: _CODES[code] || 'Linguistik', jenjang };
  });
}

const _sd = `LI	Saya suka membaca buku cerita.
LI	Saya senang menulis cerita pendek.
LI	Saya suka bermain tebak kata.
LI	Saya bisa menceritakan kembali film dengan seru.
LI	Saya suka mengumpulkan kata-kata baru.
LI	Saya cepat menghafal syair lagu.
LI	Saya suka bicara di depan kelas.
LI	Saya senang belajar bahasa baru.
LM	Saya suka menghitung benda-benda.
LM	Saya senang bermain teka-teki angka.
LM	Saya suka mengelompokkan mainan saya.
LM	Saya tahu cara kerja mainan saya.
LM	Saya suka pelajaran berhitung.
LM	Saya suka bertanya kenapa sesuatu terjadi.
LM	Saya suka mencari pola pada benda.
LM	Saya bisa menebak hasil penjumlahan dengan cepat.
SV	Saya suka menggambar pemandangan.
SV	Saya senang mewarnai gambar.
SV	Saya bisa membayangkan bentuk benda.
SV	Saya suka menyusun puzzle gambar.
SV	Saya suka melihat foto-foto lama.
SV	Saya mudah menemukan jalan di sekolah.
SV	Saya suka membangun rumah dari balok.
SV	Saya suka memperhatikan bentuk awan.
KN	Saya suka berlari dan melompat.
KN	Saya senang bermain bola.
KN	Saya suka menari mengikuti irama.
KN	Saya suka membuat kerajinan tangan.
KN	Saya tidak bisa diam terlalu lama.
KN	Saya suka belajar sambil bergerak.
KN	Saya pandai meniru gaya orang lain.
KN	Saya suka bermain sepeda.
MU	Saya suka mendengarkan lagu.
MU	Saya suka bernyanyi sendiri.
MU	Saya bisa mengetuk meja mengikuti irama.
MU	Saya mudah ingat nada lagu.
MU	Saya suka mendengarkan suara alam.
MU	Saya suka bermain alat musik.
MU	Saya bisa membuat lagu lucu.
MU	Saya peka terhadap suara di sekitar.
IP	Saya suka bermain bersama teman.
IP	Saya senang berbagi mainan.
IP	Saya suka membantu teman yang sedih.
IP	Saya punya banyak teman di kelas.
IP	Saya suka bekerja dalam kelompok.
IP	Saya bisa jadi pemimpin kelompok.
IP	Saya mengerti perasaan teman saya.
IP	Saya suka menasihati teman yang salah.
IR	Saya suka bermain sendirian.
IR	Saya tahu apa yang saya sukai.
IR	Saya sering memikirkan keinginan saya.
IR	Saya berani mengakui kesalahan saya.
IR	Saya suka mencatat isi hati saya.
IR	Saya tahu kapan saya merasa marah.
IR	Saya percaya pada kemampuan saya.
IR	Saya suka belajar dengan cara saya sendiri.
NA	Saya suka merawat tanaman.
NA	Saya suka bermain dengan hewan peliharaan.
NA	Saya senang pergi ke taman.
NA	Saya hafal nama-nama jenis bunga.
NA	Saya suka mengumpulkan batu-batu unik.
NA	Saya peduli pada kebersihan lingkungan.
NA	Saya suka melihat bintang di malam hari.
NA	Saya suka mengamati perilaku serangga.
EK	Saya sering bertanya tentang asal manusia.
EK	Saya tahu mana perbuatan baik dan buruk.
EK	Saya penasaran mengapa dunia ini ada.
EK	Saya suka memikirkan tentang masa depan.
EK	Saya sering bertanya tentang Tuhan.
EK	Saya merasa penting untuk menyayangi sesama.
EK	Saya suka mencari arti dari sebuah kejadian.
EK	Saya ingin tahu apa yang terjadi setelah mati.`;

const _smp = `LI	Saya senang menulis cerita pendek atau puisi di waktu luang.
LI	Saya suka membaca buku novel atau artikel di internet.
LI	Saya mudah mengingat kata-kata baru dalam bahasa asing.
LI	Saya sering menang saat bermain permainan tebak kata atau teka-teki silang.
LI	Saya senang menyampaikan pendapat saat diskusi kelompok di kelas.
LI	Saya lebih suka menulis pesan panjang daripada sekadar mengirim stiker.
LI	Saya sangat suka mendengarkan orang lain bercerita.
LI	Saya merasa percaya diri saat harus berpidato atau tampil berbicara di depan umum.
LM	Saya mudah memahami rumus matematika yang rumit.
LM	Saya sering bertanya mengapa sesuatu terjadi dan bagaimana cara kerjanya.
LM	Saya suka memecahkan teka-teki logika atau soal matematika yang menantang.
LM	Saya senang menyusun langkah-langkah kerja secara sistematis.
LM	Saya sering menghitung peluang dalam sebuah permainan atau kegiatan.
LM	Saya lebih suka mengklasifikasikan barang agar mudah dicari.
LM	Saya merasa senang jika berhasil menyelesaikan soal ujian dengan logika yang tepat.
LM	Saya sering menggunakan data atau fakta saat berargumen.
SV	Saya senang menggambar atau mencorat-coret di buku catatan.
SV	Saya mudah membaca peta atau denah lokasi.
SV	Saya lebih cepat mengerti pelajaran jika ada gambar atau diagramnya.
SV	Saya sering membayangkan desain atau bentuk sebuah benda di pikiran saya.
SV	Saya suka menyusun tata letak barang agar terlihat estetik.
SV	Saya memperhatikan detail warna dan bentuk benda di sekitar saya.
SV	Saya hobi mengedit foto atau membuat video kreatif.
SV	Saya sering melihat pola visual yang menarik dari pemandangan sekitar.
KN	Saya merasa tidak bisa diam dan harus terus bergerak.
KN	Saya senang berolahraga atau menari.
KN	Saya lebih mudah belajar dengan cara praktik langsung daripada membaca.
KN	Saya terampil menggunakan tangan untuk membuat kerajinan atau memperbaiki barang.
KN	Saya merasa energi saya tersalurkan dengan baik saat aktif bergerak.
KN	Saya senang mencoba aktivitas fisik baru seperti mendaki atau bela diri.
KN	Saya menggunakan gerakan tubuh untuk mengekspresikan perasaan saya.
KN	Saya merasa tubuh saya sangat fleksibel dan sigap saat beraktivitas.
MU	Saya sering mendengarkan musik saat sedang belajar atau mengerjakan tugas.
MU	Saya mudah mengingat nada lagu setelah mendengarnya sekali saja.
MU	Saya bisa mengikuti ketukan lagu dengan kaki atau jemari saya.
MU	Saya tertarik belajar alat musik atau bernyanyi.
MU	Saya peka terhadap suara-suara di lingkungan sekitar saya.
MU	Saya bisa membedakan berbagai jenis instrumen dalam sebuah lagu.
MU	Saya sering bersenandung atau menciptakan lagu sendiri secara iseng.
MU	Saya merasa suasana hati saya berubah tergantung musik yang saya dengarkan.
IP	Saya senang bekerja dalam tim untuk menyelesaikan tugas.
IP	Saya merasa mudah memahami perasaan teman-teman saya.
IP	Saya sering menjadi tempat curhat bagi teman-teman saya.
IP	Saya senang bertemu dengan orang baru dan berkenalan.
IP	Saya bisa merasakan suasana hati orang lain tanpa mereka mengatakannya.
IP	Saya aktif dalam organisasi atau kegiatan ekstrakurikuler.
IP	Saya merasa nyaman memimpin sebuah kelompok.
IP	Saya tahu cara mencairkan suasana saat sedang canggung bersama orang lain.
IR	Saya lebih suka menyendiri untuk berpikir atau mengerjakan sesuatu.
IR	Saya sering memikirkan tujuan hidup saya di masa depan.
IR	Saya sangat mengenali kelebihan dan kekurangan diri saya sendiri.
IR	Saya sering menulis jurnal untuk mencurahkan isi hati saya.
IR	Saya tidak takut untuk berbeda pendapat dengan orang banyak.
IR	Saya mampu mengendalikan emosi diri saat sedang marah atau sedih.
IR	Saya memiliki hobi yang membuat saya merasa tenang sendirian.
IR	Saya tahu apa yang membuat saya merasa bahagia atau tertekan.
NA	Saya suka memelihara hewan atau merawat tanaman.
NA	Saya sering memperhatikan perubahan cuaca atau fenomena alam.
NA	Saya senang melakukan kegiatan di luar ruangan seperti berkemah.
NA	Saya peduli dengan isu lingkungan seperti kebersihan sampah.
NA	Saya mudah mengenali jenis-jenis tanaman atau hewan di sekitar.
NA	Saya merasa lebih segar saat berada di taman atau tempat yang hijau.
NA	Saya sering mengamati detail kecil di alam seperti serangga atau bebatuan.
NA	Saya ingin berkontribusi untuk melestarikan lingkungan alam.
EK	Saya sering bertanya tentang makna hidup dan apa yang terjadi setelah mati.
EK	Saya sering merenungkan nilai-nilai kebaikan dan keburukan.
EK	Saya tertarik dengan topik-topik filosofis tentang asal usul manusia.
EK	Saya berpikir tentang posisi saya di alam semesta yang luas ini.
EK	Saya sering mencari arti di balik setiap peristiwa yang saya alami.
EK	Saya suka mendiskusikan topik spiritual atau konsep kehidupan yang mendalam.
EK	Saya memiliki keyakinan kuat terhadap prinsip hidup yang saya pegang.
EK	Saya tertarik mempelajari sejarah atau peradaban manusia.`;

const _sma = `LI	Saya sering merenungkan bagaimana struktur kata dapat mengubah esensi emosi manusia secara mendalam.
LI	Saya menikmati mengeksplorasi nuansa metafora untuk menyederhanakan gagasan-gagasan yang rumit.
LI	Saya merasa bahwa kekuatan argumen saya terletak pada ketepatan diksi yang saya pilih.
LI	Saya cenderung menganalisis gaya bahasa penulis untuk memahami kepribadian mereka di balik teks.
LM	Saya merasa lebih tenang ketika menghadapi masalah yang memiliki alur logika yang jelas dan pasti.
LM	Saya sering mencari pola-pola abstrak dalam peristiwa acak yang terjadi di sekitar saya.
LM	Saya senang membedah sistem pemikiran seseorang untuk menemukan premis yang mendasari kesimpulan mereka.
LM	Saya merasa tertantang ketika harus membuktikan kebenaran melalui deduksi yang sistematis.
SV	Saya sering membayangkan transformasi bentuk tiga dimensi dalam ruang pikiran saya dengan detail yang hidup.
SV	Saya menangkap harmoni atau disonansi visual dalam tata letak sebuah ruangan atau komposisi objek.
SV	Saya merasa lebih mudah memahami konsep melalui representasi visual daripada penjelasan tekstual.
SV	Saya sering mengamati perubahan perspektif sebuah objek dari berbagai sudut pandang yang berbeda.
KN	Saya merasa pikiran saya lebih jernih ketika tubuh saya terlibat dalam aktivitas fisik yang berirama.
KN	Saya belajar lebih efektif saat saya dapat memanipulasi objek atau melakukan eksperimen secara langsung.
KN	Saya merasakan koneksi antara gerakan tubuh dengan ekspresi batin yang sulit diungkapkan kata-kata.
KN	Saya memiliki kesadaran tinggi terhadap koordinasi gerak dalam ruang fisik yang saya tempati.
MU	Saya merasa melodi dapat mewakili spektrum emosi yang tidak terjangkau oleh bahasa verbal.
MU	Saya sering menemukan keteraturan matematis di balik komposisi harmoni musik yang kompleks.
MU	Saya merasa bahwa nada-nada tertentu memiliki resonansi yang mampu mengubah suasana hati saya seketika.
MU	Saya cenderung merespons dunia melalui ritme dan ketukan yang bergejolak dalam pikiran saya.
IP	Saya peka terhadap pergeseran energi emosional di antara orang-orang dalam suatu kelompok.
IP	Saya sering berperan sebagai penengah karena saya mampu melihat masalah dari berbagai sudut pandang orang lain.
IP	Saya merasa perlu memahami motivasi terdalam orang lain untuk membangun koneksi yang bermakna.
IP	Saya sering merefleksikan bagaimana kehadiran saya memberikan dampak bagi lingkungan sosial di sekitar saya.
IR	Saya memiliki kebutuhan untuk menyendiri guna menyelaraskan pikiran dan emosi saya yang mendalam.
IR	Saya sering berdialog dengan diri sendiri untuk memahami esensi dari keinginan dan ketakutan saya.
IR	Saya berusaha keras untuk tetap konsisten dengan nilai-nilai prinsipil yang saya yakini meski dalam tekanan.
IR	Saya merasa bahwa pemahaman terhadap diri sendiri adalah kunci utama dalam menavigasi kehidupan.
NA	Saya merasa bahwa kehidupan manusia merupakan bagian tak terpisahkan dari siklus alam semesta yang luas.
NA	Saya sering mengamati keteraturan sistem ekologi sebagai cerminan dari kompleksitas kehidupan.
NA	Saya merasa memiliki ikatan spiritual dengan lingkungan alam yang jauh dari peradaban manusia.
NA	Saya cenderung tertarik pada pola-pola evolusi yang menjelaskan asal-usul kehidupan di bumi.
EK	Saya sering terobsesi dengan pertanyaan tentang makna akhir di balik keberadaan kita di dunia ini.
EK	Saya sering merenungkan keterbatasan pemahaman manusia dalam menjangkau kebenaran absolut.
EK	Saya merasa bahwa hidup memiliki tujuan yang melampaui sekadar keberlangsungan biologis.
EK	Saya sering mendebat diri sendiri mengenai hakikat moralitas dalam realitas yang abstrak.
LI	Saya mampu menyusun argumen yang rumit untuk memenangkan perdebatan intelektual.
LI	Saya sering menemukan kedalaman makna dalam metafora yang digunakan sastrawan klasik.
LI	Saya cenderung memilih diksi yang presisi untuk mengekspresikan nuansa emosi yang kompleks.
LI	Saya menikmati proses dekonstruksi teks untuk memahami motivasi tersembunyi penulisnya.
LM	Saya mampu mengenali pola tersembunyi di balik fenomena yang tampak acak dan membingungkan.
LM	Saya merasa tertantang ketika harus memformulasikan hipotesis atas sebuah teka-teki logika yang abstrak.
LM	Saya cenderung menganalisis validitas argumen orang lain sebelum menerima informasi baru.
LM	Saya sangat menikmati proses deduksi matematis yang memerlukan ketelitian dan abstraksi tinggi.
SV	Saya mampu membayangkan transformasi tiga dimensi dari objek statis dalam pikiran saya.
SV	Saya sering menangkap keindahan komposisi ruang dan proporsi estetika dalam arsitektur kota.
SV	Saya lebih mudah memahami konsep teoretis melalui sketsa visual atau peta konsep yang sistematis.
SV	Saya peka terhadap harmoni visual dalam penyusunan elemen-elemen desain yang berbeda.
KN	Saya merasakan koneksi antara ritme tubuh saya dengan tuntutan teknis dalam melakukan gerak fisik.
KN	Saya menggunakan gerakan fisik sebagai instrumen untuk melepaskan ketegangan mental yang menumpuk.
KN	Saya memiliki kesadaran kinetik yang tajam terhadap ruang gerak saya di lingkungan sekitar.
KN	Saya merasa lebih kreatif ketika membiarkan tubuh saya terlibat langsung dalam eksperimen praktis.
MU	Saya mampu mengidentifikasi frekuensi emosional di balik struktur nada dalam komposisi musik.
MU	Saya sering menemukan keteraturan kosmik melalui pola ritmik yang repetitif dan kompleks.
MU	Saya peka terhadap perubahan tekstur suara yang memengaruhi suasana psikologis suatu ruangan.
MU	Saya memiliki kemampuan untuk menginternalisasi melodi sebagai cara untuk merefleksikan suasana hati.
IP	Saya mampu membaca dinamika emosi orang lain meskipun mereka mencoba menyembunyikannya.
IP	Saya terampil dalam menavigasi kompleksitas konflik sosial dengan pendekatan yang empatik dan diplomatis.
IP	Saya merasa tertantang untuk memahami kerangka berpikir orang lain yang berbeda dengan nilai pribadi saya.
IP	Saya sering menjadi katalisator bagi terciptanya kolaborasi yang sinergis dalam kelompok.
IR	Saya melakukan refleksi mendalam mengenai nilai-nilai yang mendasari keputusan moral yang saya ambil.
IR	Saya memiliki kesadaran akan batasan-batasan ego dan proses evolusi kepribadian diri saya sendiri.
IR	Saya sering menarik diri ke dalam ruang kontemplatif untuk menyelaraskan pikiran dan tindakan saya.
IR	Saya memahami mekanisme pertahanan psikologis yang saya gunakan saat menghadapi kegagalan.
NA	Saya merasa terhubung dengan siklus kehidupan dan hukum alam yang mengatur ekosistem global.
NA	Saya sangat tertarik mempelajari mekanisme adaptasi spesies dalam mempertahankan eksistensinya di lingkungan yang keras.
NA	Saya memiliki ketajaman observasi terhadap perubahan pola-pola biologis di lingkungan alami.
NA	Saya menganggap pelestarian keseimbangan ekosistem adalah tanggung jawab etis manusia yang utama.
EK	Saya sering merenungkan pertanyaan tentang tujuan akhir dari keberadaan manusia di alam semesta.
EK	Saya merasa perlu mengeksplorasi konsep-konsep filosofis tentang hakikat kesadaran dan realitas.
EK	Saya sering mempertanyakan signifikansi keberadaan individu dalam skala waktu yang tak terhingga.
EK	Saya tertarik menggali makna di balik konsep spiritualitas dan esensi kemanusiaan dalam kehidupan modern.`;

export const PSYCHOLOGY_QUESTIONS_SD = _parse(_sd, 'SD');
export const PSYCHOLOGY_QUESTIONS_SMP = _parse(_smp, 'SMP');
export const PSYCHOLOGY_QUESTIONS_SMA = _parse(_sma, 'SMA');