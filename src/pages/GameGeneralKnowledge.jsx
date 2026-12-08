import React, { useState, useEffect } from 'react';
import useSchoolJenjang from '@/hooks/useSchoolJenjang';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/ui/PageHeader';
import StudentBackButton from '@/components/student/StudentBackButton';

const generateAllQuestions = () => {
  const sdQuestions = [
    { question: 'Berapa jumlah benua di dunia?', options: ['5', '6', '7', '8'], correct: 2, category: 'Geografi', level: 'SD' },
    { question: 'Siapa presiden pertama Indonesia?', options: ['Soeharto', 'BJ Habibie', 'Soekarno', 'Megawati'], correct: 2, category: 'Sejarah', level: 'SD' },
    { question: 'Berapa jumlah pemain dalam satu tim sepak bola?', options: ['9', '10', '11', '12'], correct: 2, category: 'Olahraga', level: 'SD' },
    { question: 'Mata uang resmi Indonesia adalah?', options: ['Dollar', 'Ringgit', 'Rupiah', 'Baht'], correct: 2, category: 'Ekonomi', level: 'SD' },
    { question: 'Hewan terbesar di dunia adalah?', options: ['Gajah', 'Paus biru', 'Jerapah', 'Badak'], correct: 1, category: 'Biologi', level: 'SD' },
    { question: 'Berapa jumlah sisi pada kubus?', options: ['4', '5', '6', '8'], correct: 2, category: 'Matematika', level: 'SD' },
    { question: 'Negara mana yang memiliki lebih dari 17.000 pulau?', options: ['Malaysia', 'Filipina', 'Indonesia', 'Thailand'], correct: 2, category: 'Geografi', level: 'SD' },
    { question: 'Berapa warna pelangi?', options: ['5', '6', '7', '8'], correct: 2, category: 'Sains', level: 'SD' },
    { question: 'Binatang apa yang bisa terbang dan menyusui?', options: ['Ayam', 'Kelelawar', 'Burung', 'Bebek'], correct: 1, category: 'Biologi', level: 'SD' },
    { question: 'Ibukota Thailand adalah?', options: ['Chiang Mai', 'Bangkok', 'Phuket', 'Pattaya'], correct: 1, category: 'Geografi', level: 'SD' },
    { question: 'Sungai terpanjang di dunia adalah?', options: ['Amazon', 'Nil', 'Yangtze', 'Mississippi'], correct: 1, category: 'Geografi', level: 'SD' },
    { question: 'Gunung tertinggi di dunia adalah?', options: ['K2', 'Everest', 'Kangchenjunga', 'Makalu'], correct: 1, category: 'Geografi', level: 'SD' },
  ];

  const smpQuestions = [
    { question: 'Berapa kecepatan cahaya?', options: ['300.000 km/s', '300.000 km/h', '150.000 km/s', '500.000 km/s'], correct: 0, category: 'Fisika', level: 'SMP' },
    { question: 'Siapa ilmuwan yang menemukan gravitasi?', options: ['Galileo', 'Newton', 'Einstein', 'Hawking'], correct: 1, category: 'Sains', level: 'SMP' },
    { question: 'Planet terbesar di tata surya adalah?', options: ['Saturnus', 'Jupiter', 'Neptunus', 'Uranus'], correct: 1, category: 'Sains', level: 'SMP' },
    { question: 'Elemen kimia dengan simbol Au adalah?', options: ['Silver', 'Gold', 'Aluminum', 'Argon'], correct: 1, category: 'Kimia', level: 'SMP' },
    { question: 'Negara dengan luas terbesar adalah?', options: ['China', 'Amerika Serikat', 'Rusia', 'Kanada'], correct: 2, category: 'Geografi', level: 'SMP' },
    { question: 'Berapa jumlah provinsi di Indonesia?', options: ['30', '34', '37', '38'], correct: 3, category: 'Geografi', level: 'SMP' },
    { question: 'Berapa jumlah tulang pada tubuh manusia?', options: ['186', '206', '226', '246'], correct: 1, category: 'Biologi', level: 'SMP' },
    { question: 'Suku bangsa terbesar Indonesia adalah?', options: ['Sunda', 'Minangkabau', 'Jawa', 'Madura'], correct: 2, category: 'Budaya', level: 'SMP' },
    { question: 'Siapa penemu telepon?', options: ['Edison', 'Tesla', 'Graham Bell', 'Marconi'], correct: 2, category: 'Sains', level: 'SMP' },
    { question: 'Berapa jumlah negara anggota ASEAN?', options: ['8', '9', '10', '11'], correct: 2, category: 'Geografi', level: 'SMP' },
    { question: 'Apa warna bendera PBB?', options: ['Merah putih', 'Biru putih', 'Hijau putih', 'Kuning putih'], correct: 1, category: 'Politik', level: 'SMP' },
    { question: 'Siapakah penemu vaksin pertama?', options: ['Pasteur', 'Jenner', 'Lister', 'Koch'], correct: 1, category: 'Sains', level: 'SMP' },
    { question: 'Olahraga apa yang menggunakan raket dan shuttlecock?', options: ['Tenis', 'Bulu Tangkis', 'Squash', 'Ping Pong'], correct: 1, category: 'Olahraga', level: 'SMP' },
  ];

  const smaQuestions = [
    { question: 'Siapa pelukis Starry Night?', options: ['Picasso', 'Da Vinci', 'Van Gogh', 'Monet'], correct: 2, category: 'Seni', level: 'SMA' },
    { question: 'Berapa panjang Tembok Besar China?', options: ['3.000 km', '5.000 km', '10.000 km', '13.000 km'], correct: 3, category: 'Sejarah', level: 'SMA' },
    { question: 'Siapa penemu listrik?', options: ['Edison', 'Tesla', 'Franklin', 'Volta'], correct: 2, category: 'Sains', level: 'SMA' },
    { question: 'Bahasa yang paling banyak digunakan di dunia adalah?', options: ['Inggris', 'Mandarin', 'Spanyol', 'Hindi'], correct: 1, category: 'Budaya', level: 'SMA' },
    { question: 'Di mana Olimpiade modern pertama diadakan?', options: ['Paris', 'London', 'Athena', 'Roma'], correct: 2, category: 'Olahraga', level: 'SMA' },
    { question: 'Siapakah pemenang Nobel Perdamaian pertama?', options: ['Dunant', 'Gandhi', 'Teresa', 'Mandela'], correct: 0, category: 'Sejarah', level: 'SMA' },
    { question: 'Negara mana penghasil kakao terbesar?', options: ['Brazil', 'Ghana', "Côte d'Ivoire", 'Indonesia'], correct: 2, category: 'Ekonomi', level: 'SMA' },
    { question: 'Danau terdalam di dunia adalah?', options: ['Superior', 'Kaspia', 'Baikal', 'Titicaca'], correct: 2, category: 'Geografi', level: 'SMA' },
    { question: 'Siapakah presiden Amerika Serikat yang ke-44?', options: ['Bush', 'Clinton', 'Obama', 'Trump'], correct: 2, category: 'Sejarah', level: 'SMA' },
    { question: 'Siapa penulis Romeo dan Juliet?', options: ['Dickens', 'Shakespeare', 'Tolstoy', 'Hugo'], correct: 1, category: 'Sastra', level: 'SMA' },
    { question: 'Berapa lama Perang Dunia I berlangsung?', options: ['3 tahun', '4 tahun', '5 tahun', '6 tahun'], correct: 1, category: 'Sejarah', level: 'SMA' },
    { question: 'Apa nama planet terdekat dari Matahari?', options: ['Venus', 'Mars', 'Merkurius', 'Bumi'], correct: 2, category: 'Sains', level: 'SMA' },
    { question: 'Apa nama indeks yang mengukur ketimpangan ekonomi dalam masyarakat?', options: ['Indeks HDI', 'Koefisien Gini', 'Indeks Kemiskinan', 'Indeks Inflasi'], correct: 1, category: 'Ekonomi', level: 'SMA' },
    { question: 'Siapakah tokoh yang mengembangkan teori seleksi alam?', options: ['Gregor Mendel', 'Charles Darwin', 'Jean-Baptiste Lamarck', 'Alfred Wallace'], correct: 1, category: 'Biologi', level: 'SMA' },
    { question: 'Dalam ekonomi, apa yang dimaksud dengan inflasi?', options: ['Penurunan harga barang', 'Kenaikan harga barang secara umum dan berkelanjutan', 'Kenaikan nilai tukar mata uang', 'Pengurangan jumlah uang beredar'], correct: 1, category: 'Ekonomi', level: 'SMA' },
    { question: 'Siapakah fisikawan yang mengembangkan teori kuantum?', options: ['Einstein', 'Newton', 'Max Planck', 'Bohr'], correct: 2, category: 'Fisika', level: 'SMA' },
    { question: 'Apa nama proses sintesis DNA yang terjadi saat sel membelah?', options: ['Transkripsi', 'Translasi', 'Replikasi', 'Meiosis'], correct: 2, category: 'Biologi', level: 'SMA' },
    { question: 'Dalam teori relativitas, E = mc2 berarti?', options: ['Energi sama dengan massa kali kecepatan', 'Energi setara dengan massa dikali kuadrat kecepatan cahaya', 'Energi lebih besar dari massa', 'Massa berubah dengan kecepatan'], correct: 1, category: 'Fisika', level: 'SMA' },
    { question: 'Siapakah filsuf Yunani yang diajarkan oleh Socrates dan mengajar Aristoteles?', options: ['Socrates', 'Plato', 'Aristoteles', 'Pythagoras'], correct: 1, category: 'Filsafat', level: 'SMA' },
    { question: 'Apa yang dimaksud dengan demokrasi langsung?', options: ['Rakyat memilih wakil', 'Rakyat langsung terlibat dalam pengambilan keputusan', 'Pemimpin dipilih seumur hidup', 'Sistem pemerintahan militer'], correct: 1, category: 'Politik', level: 'SMA' },
    { question: 'Apa nama sistem ekonomi yang mengutamakan kepemilikan bersama alat produksi?', options: ['Kapitalisme', 'Sosialisme', 'Liberalisme', 'Merkantilisme'], correct: 1, category: 'Ekonomi', level: 'SMA' },
    { question: 'Siapakah yang menciptakan mesin cetak pertama di Eropa?', options: ['Leonardo da Vinci', 'Galileo Galilei', 'Johannes Gutenberg', 'Francis Bacon'], correct: 2, category: 'Sejarah', level: 'SMA' },
    { question: 'Apa nama teori yang menjelaskan bahwa benua-benua pernah bersatu?', options: ['Teori Big Bang', 'Teori Lempeng Tektonik/Pergeseran Benua', 'Teori Evolusi', 'Teori Geosentris'], correct: 1, category: 'Geografi', level: 'SMA' },
    { question: 'Apa yang dimaksud dengan GDP (Gross Domestic Product)?', options: ['Total ekspor sebuah negara', 'Total nilai barang dan jasa yang diproduksi suatu negara dalam setahun', 'Total pendapatan pemerintah', 'Total aset suatu negara'], correct: 1, category: 'Ekonomi', level: 'SMA' },
    { question: 'Siapakah tokoh yang terkenal dengan The Communist Manifesto?', options: ['Lenin', 'Stalin', 'Karl Marx dan Engels', 'Mao Zedong'], correct: 2, category: 'Sejarah', level: 'SMA' },
    { question: 'Apa nama kelainan genetik di mana individu memiliki 47 kromosom?', options: ['Albinisme', 'Sindrom Down', 'Hemofilia', 'Buta warna'], correct: 1, category: 'Biologi', level: 'SMA' },
    { question: 'Siapakah filsuf yang terkenal dengan karya Critique of Pure Reason?', options: ['Descartes', 'Hume', 'Immanuel Kant', 'Hegel'], correct: 2, category: 'Filsafat', level: 'SMA' },
    { question: 'Siapakah tokoh Indonesia penggali Pancasila?', options: ['Mohammad Hatta', 'Soekarno', 'Soepomo', 'Ki Hajar Dewantara'], correct: 1, category: 'Sejarah', level: 'SMA' },
    { question: 'Apa yang dimaksud dengan entropi dalam fisika?', options: ['Energi yang dihasilkan sistem', 'Tingkat ketidakberaturan atau kekacauan dalam sistem', 'Tekanan dalam sistem tertutup', 'Suhu rata-rata sistem'], correct: 1, category: 'Fisika', level: 'SMA' },
    { question: 'Siapakah Bapak Ekonomi Modern dengan karya The Wealth of Nations?', options: ['John Maynard Keynes', 'Adam Smith', 'David Ricardo', 'Milton Friedman'], correct: 1, category: 'Ekonomi', level: 'SMA' },
    { question: 'Apa nama gerakan filosofis yang menekankan kebebasan individu dan tanggung jawab?', options: ['Nihilisme', 'Eksistensialisme', 'Materialisme', 'Idealisme'], correct: 1, category: 'Filsafat', level: 'SMA' },
    { question: 'Apa nama prosedur laboratorium untuk memisahkan fragmen DNA?', options: ['PCR', 'Elektroforesis gel', 'Sentrifugasi', 'Kromatografi'], correct: 1, category: 'Biologi', level: 'SMA' },
    { question: 'Apa yang dimaksud dengan oligopoli dalam ekonomi?', options: ['Pasar dengan satu penjual', 'Pasar dengan beberapa penjual yang saling mempengaruhi', 'Pasar dengan banyak penjual', 'Pasar tanpa persaingan'], correct: 1, category: 'Ekonomi', level: 'SMA' },
    { question: 'Siapakah penulis novel 1984 tentang distopia?', options: ['Aldous Huxley', 'George Orwell', 'Ray Bradbury', 'Franz Kafka'], correct: 1, category: 'Sastra', level: 'SMA' },
    { question: 'Apa nama ikatan kimia yang terbentuk antara dua atom yang berbagi elektron?', options: ['Ikatan ion', 'Ikatan kovalen', 'Ikatan hidrogen', 'Ikatan logam'], correct: 1, category: 'Kimia', level: 'SMA' },
    { question: 'Apa nama gerakan seni modern yang memecah objek menjadi bentuk geometris?', options: ['Impresionisme', 'Kubisme', 'Ekspresionisme', 'Dadaisme'], correct: 1, category: 'Seni', level: 'SMA' },
    { question: 'Siapakah tokoh fisika yang merumuskan persamaan elektromagnetisme?', options: ['Faraday', 'Maxwell', 'Hertz', 'Lorentz'], correct: 1, category: 'Fisika', level: 'SMA' },
    { question: 'Apa yang dimaksud dengan reaksi redoks?', options: ['Reaksi asam dan basa', 'Reaksi yang melibatkan perpindahan elektron (oksidasi dan reduksi)', 'Reaksi yang menghasilkan gas', 'Reaksi antara logam dan nonlogam'], correct: 1, category: 'Kimia', level: 'SMA' },
    { question: 'Apa yang dimaksud dengan Tragedy of the Commons?', options: ['Kepemilikan bersama mendorong kerjasama', 'Sumber daya bersama cenderung habis karena dieksploitasi berlebihan', 'Pemerintah harus mengatur semua sumber daya', 'Privatisasi selalu lebih efisien'], correct: 1, category: 'Ekonomi', level: 'SMA' },
    { question: 'Siapakah yang merumuskan konsep invisible hand dalam ekonomi?', options: ['Keynes', 'Ricardo', 'Adam Smith', 'Marx'], correct: 2, category: 'Ekonomi', level: 'SMA' },
    { question: 'Apa nama pigmen pada tumbuhan yang menangkap cahaya untuk fotosintesis?', options: ['Melanin', 'Hemoglobin', 'Klorofil', 'Karotenoid'], correct: 2, category: 'Biologi', level: 'SMA' },
    { question: 'Siapakah tokoh yang memperkenalkan konsep trias politica?', options: ['Locke', 'Rousseau', 'Montesquieu', 'Hobbes'], correct: 2, category: 'Politik', level: 'SMA' },
    { question: 'Apa nama cabang filsafat yang mempelajari keberadaan dan realitas?', options: ['Epistemologi', 'Ontologi/Metafisika', 'Aksiologi', 'Logika'], correct: 1, category: 'Filsafat', level: 'SMA' },
    { question: 'Apa nama tokoh yang terkenal dengan konsep Cogito ergo sum?', options: ['Kant', 'Plato', 'Descartes', 'Spinoza'], correct: 2, category: 'Filsafat', level: 'SMA' },
    { question: 'Apa nama ilmu yang mempelajari interaksi organisme dan lingkungannya?', options: ['Zoologi', 'Botani', 'Ekologi', 'Genetika'], correct: 2, category: 'Biologi', level: 'SMA' },
    { question: 'Apa yang dimaksud dengan deflasi dalam ekonomi?', options: ['Kenaikan harga barang secara umum', 'Penurunan harga barang secara umum dan berkelanjutan', 'Krisis ekonomi', 'Pengangguran tinggi'], correct: 1, category: 'Ekonomi', level: 'SMA' },
    { question: 'Apa nama fisikawan yang menemukan struktur atom model nuklir?', options: ['Bohr', 'Thomson', 'Rutherford', 'Heisenberg'], correct: 2, category: 'Fisika', level: 'SMA' },
    { question: 'Apa nama ilmu yang mempelajari hukum pergerakan benda?', options: ['Termodinamika', 'Mekanika', 'Optika', 'Elektrodinamika'], correct: 1, category: 'Fisika', level: 'SMA' },
    { question: 'Apa nama tokoh sastra Indonesia yang menulis Bumi Manusia?', options: ['Chairil Anwar', 'Pramoedya Ananta Toer', 'Sutan Takdir Alisjahbana', 'NH Dini'], correct: 1, category: 'Sastra', level: 'SMA' },
    { question: 'Apa nama sistem klasifikasi makhluk hidup modern?', options: ['Binomial nomenklatur saja', 'Kingdom, Phylum, Class, Order, Family, Genus, Species', 'Sistem kingdom Lima Whittaker', 'Taksonomi Aristoteles'], correct: 1, category: 'Biologi', level: 'SMA' },
    { question: 'Siapakah tokoh sosiologi yang mengembangkan konsep kelas sosial dan kapital?', options: ['Weber', 'Durkheim', 'Marx', 'Comte'], correct: 2, category: 'Sosial', level: 'SMA' },
    { question: 'Apa nama kemampuan otak untuk membentuk koneksi baru?', options: ['Kecerdasan emosional', 'Neuroplastisitas', 'Mnemonik', 'Memori kerja'], correct: 1, category: 'Biologi', level: 'SMA' },
    { question: 'Siapakah tokoh yang terkenal dengan konsep teori paradigm shift?', options: ['Kemajuan bertahap dalam sains', 'Perubahan mendasar dalam cara pandang ilmu (Kuhn)', 'Pergantian teori yang salah', 'Revolusi dalam teknologi'], correct: 1, category: 'Filsafat', level: 'SMA' },
    { question: 'Apa nama hukum fisika tentang kekekalan energi (termodinamika pertama)?', options: ['Hukum Boyle', 'Hukum kekekalan energi', 'Hukum Newton', 'Hukum Coulomb'], correct: 1, category: 'Fisika', level: 'SMA' },
    { question: 'Apa nama proses metabolisme mengubah glukosa menjadi energi tanpa oksigen?', options: ['Respirasi aerob', 'Fermentasi/respirasi anaerob', 'Fotosintesis', 'Siklus Krebs'], correct: 1, category: 'Biologi', level: 'SMA' },
    { question: 'Apa yang dimaksud dengan Magna Carta (1215)?', options: ['Konstitusi Amerika', 'Dokumen berisi pembatasan kekuasaan raja dan hak rakyat Inggris', 'Perjanjian damai', 'Deklarasi kemerdekaan'], correct: 1, category: 'Sejarah', level: 'SMA' },
    { question: 'Apa nama partikel dasar penyusun proton dan neutron?', options: ['Lepton', 'Quark', 'Boson', 'Fermion'], correct: 1, category: 'Fisika', level: 'SMA' },
    { question: 'Siapakah penerima Nobel Fisika dan Kimia yang sama-sama perempuan pertama?', options: ['Lise Meitner', 'Rosalind Franklin', 'Marie Curie', 'Gertrude Elion'], correct: 2, category: 'Sains', level: 'SMA' },
    { question: 'Apa nama hukum kimia tentang gas pada tekanan konstan yang dirumuskan Charles?', options: ['Hukum Boyle', 'Hukum Charles', 'Hukum Gay-Lussac', 'Hukum Avogadro'], correct: 1, category: 'Kimia', level: 'SMA' },
    { question: 'Apa nama geopolitik? (studi tentang pengaruh geografi terhadap politik)', options: ['Peta dunia', 'Studi tentang pengaruh faktor geografis terhadap politik dan kekuatan negara', 'Ilmu pemerintahan daerah', 'Sistem politik global'], correct: 1, category: 'Politik', level: 'SMA' },
    { question: 'Apa nama bidang matematika yang mempelajari perubahan dan laju perubahan?', options: ['Aljabar', 'Geometri', 'Kalkulus', 'Statistika'], correct: 2, category: 'Matematika', level: 'SMA' },
    { question: 'Apa nama teknik reproduksi yang menghasilkan salinan genetik identik?', options: ['Hibridisasi', 'Kloning', 'Mutasi', 'Rekombinasi'], correct: 1, category: 'Biologi', level: 'SMA' },
    { question: 'Apa yang dimaksud dengan sunk cost fallacy?', options: ['Biaya yang tidak bisa dihindarkan', 'Kekeliruan melanjutkan sesuatu karena sudah terlanjur investasi', 'Biaya marginal yang rendah', 'Keuntungan jangka panjang'], correct: 1, category: 'Ekonomi', level: 'SMA' },
    { question: 'Apa nama Friedrich Nietzsche yang terkenal dengan Thus Spoke Zarathustra?', options: ['Filsuf Jerman abad 19 yang terkenal', 'Pengarang Jerman abad 20', 'Ilmuwan Jerman', 'Seniman Jerman'], correct: 0, category: 'Filsafat', level: 'SMA' },
    { question: 'Apa nama sistem imun yang bersifat spesifik terhadap patogen tertentu?', options: ['Imunitas bawaan (innate)', 'Imunitas adaptif/didapat', 'Sistem limfatik saja', 'Reaksi inflamasi'], correct: 1, category: 'Biologi', level: 'SMA' },
  ];

  return [...sdQuestions, ...smpQuestions, ...smaQuestions];
};

const allQuestions = generateAllQuestions();

const filterByJenjang = (questions, jenjang) => {
  const filtered = questions.filter(q => q.level === jenjang);
  return filtered.length >= 10 ? filtered : questions;
};

export default function GameGeneralKnowledge() {
  const jenjang = useSchoolJenjang();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showScore, setShowScore] = useState(false);
  const [categoryStats, setCategoryStats] = useState({});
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
    setCategoryStats({});
  };

  React.useEffect(() => {
    startGame();
  }, [jenjang]);

  const handleAnswer = (index) => {
    setSelectedAnswer(index);
    const q = questions[currentQuestion];
    const isCorrect = index === q.correct;
    
    if (isCorrect) {
      setScore(score + 10);
      setCategoryStats({
        ...categoryStats,
        [q.category]: (categoryStats[q.category] || 0) + 1
      });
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
    return <><StudentBackButton /><PageHeader title="🧠 Kuis Umum" description="Kuis pengetahuan umum" /></>;
  }

  if (showScore) {
    return (
      <div>
        <StudentBackButton />
        <PageHeader title="🧠 Kuis Umum" description="Kuis pengetahuan umum" />
        <Card className="max-w-2xl mx-auto mb-6">
          <CardContent className="p-8 text-center">
            <div className="text-6xl mb-4">🏆</div>
            <h2 className="text-3xl font-bold mb-4">Penyelesaian!</h2>
            <p className="text-5xl font-bold text-blue-600 mb-6">{score}/100</p>
            <Button
              onClick={reset}
              className="bg-blue-600 hover:bg-blue-700 px-8 py-3"
            >
              Main Lagi
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="font-bold mb-4">Statistik per Kategori:</h3>
            <div className="space-y-2">
              {Object.entries(categoryStats).map(([category, count]) => (
                <div key={category} className="flex justify-between p-2 bg-gray-50 rounded">
                  <span>{category}</span>
                  <span className="font-bold text-blue-600">{count} benar</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const q = questions[currentQuestion];

  return (
    <div>
      <StudentBackButton />
      <PageHeader title="🧠 Kuis Umum" description="Kuis pengetahuan umum" />
      
      <Card className="max-w-2xl mx-auto mb-6">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <p className="text-gray-600">Soal {currentQuestion + 1}/10</p>
              <p className="text-xs text-gray-500">Kategori: {q.category}</p>
            </div>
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
          <h2 className="text-xl font-bold mb-6">{q.question}</h2>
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