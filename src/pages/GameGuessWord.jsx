import React, { useState } from 'react';
import useSchoolJenjang from '@/hooks/useSchoolJenjang';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/ui/PageHeader';
import StudentBackButton from '@/components/student/StudentBackButton';

const generateGuessWords = () => {
  const baseWords = [
    { word: 'GAJAH', hints: ['Hewan besar', 'Punya belalai', 'Hidup di darat', 'Mamalia'], category: 'Hewan' },
    { word: 'APEL', hints: ['Buah', 'Warna merah atau hijau', 'Bulat', 'Manis atau asam'], category: 'Buah' },
    { word: 'MATAHARI', hints: ['Benda langit', 'Sumber cahaya', 'Terbit di timur', 'Berwarna kuning'], category: 'Alam' },
    { word: 'DOKTER', hints: ['Profesi', 'Mengobati orang sakit', 'Pakai jas putih', 'Ada di rumah sakit'], category: 'Profesi' },
    { word: 'SEPEDA', hints: ['Kendaraan', 'Punya dua roda', 'Dikayuh', 'Ramah lingkungan'], category: 'Kendaraan' },
    { word: 'PENSIL', hints: ['Alat tulis', 'Terbuat dari kayu', 'Bisa dihapus', 'Ada ujung runcing'], category: 'Alat Tulis' },
    { word: 'KUCING', hints: ['Hewan peliharaan', 'Suka ikan', 'Punya kumis', 'Mengeong'], category: 'Hewan' },
    { word: 'PISANG', hints: ['Buah', 'Warna kuning', 'Panjang melengkung', 'Kulitnya bisa bikin orang terpeleset'], category: 'Buah' },
    { word: 'GURU', hints: ['Profesi', 'Mengajar murid', 'Ada di sekolah', 'Pahlawan tanpa tanda jasa'], category: 'Profesi' },
    { word: 'BUKU', hints: ['Ada di perpustakaan', 'Untuk dibaca', 'Punya halaman', 'Terbuat dari kertas'], category: 'Alat Belajar' },
    { word: 'HARIMAU', hints: ['Hewan buas', 'Kucing besar', 'Punya belang', 'Raja hutan'], category: 'Hewan' },
    { word: 'MANGGA', hints: ['Buah', 'Warna orange atau hijau', 'Manis', 'Ada bijinya yang besar'], category: 'Buah' },
    { word: 'PESAWAT', hints: ['Kendaraan', 'Terbang di udara', 'Ada di bandara', 'Punya sayap'], category: 'Kendaraan' },
    { word: 'KOMPUTER', hints: ['Elektronik', 'Untuk mengetik', 'Ada keyboard', 'Punya layar'], category: 'Teknologi' },
    { word: 'SINGA', hints: ['Hewan buas', 'Raja hutan', 'Punya surai', 'Mengaum'], category: 'Hewan' },
    { word: 'JERUK', hints: ['Buah', 'Warna orange', 'Bulat', 'Asam segar'], category: 'Buah' },
    { word: 'PILOT', hints: ['Profesi', 'Menerbangkan pesawat', 'Pakai seragam', 'Ada di kokpit'], category: 'Profesi' },
    { word: 'TAS', hints: ['Tempat membawa barang', 'Ada di punggung atau tangan', 'Punya tali', 'Untuk sekolah atau kerja'], category: 'Benda' },
    { word: 'BUAYA', hints: ['Hewan', 'Hidup di air', 'Reptil', 'Punya gigi tajam'], category: 'Hewan' },
    { word: 'SEMANGKA', hints: ['Buah', 'Besar', 'Warna merah atau kuning', 'Banyak air'], category: 'Buah' }
  ];

  const animals = [
    { word: 'BURUNG', hints: ['Hewan', 'Punya sayap', 'Bisa terbang', 'Bertelur'], category: 'Hewan' },
    { word: 'IKAN', hints: ['Hewan air', 'Punya sirip', 'Bernapas dengan insang', 'Berenang'], category: 'Hewan' },
    { word: 'KUDA', hints: ['Hewan berkaki empat', 'Bisa ditunggangi', 'Berlari cepat', 'Makan rumput'], category: 'Hewan' },
    { word: 'KAMBING', hints: ['Hewan ternak', 'Punya tanduk', 'Berbulu', 'Mengembek'], category: 'Hewan' },
    { word: 'AYAM', hints: ['Hewan ternak', 'Berkokok', 'Bertelur', 'Punya sisir di kepala'], category: 'Hewan' },
    { word: 'SAPI', hints: ['Hewan ternak', 'Menghasilkan susu', 'Punya tanduk', 'Melenguh'], category: 'Hewan' },
    { word: 'KELINCI', hints: ['Hewan kecil', 'Suka wortel', 'Melompat', 'Telinga panjang'], category: 'Hewan' },
    { word: 'MONYET', hints: ['Hewan', 'Pandai memanjat', 'Suka pisang', 'Ada di pohon'], category: 'Hewan' },
    { word: 'ULAR', hints: ['Reptil', 'Tidak berkaki', 'Merayap', 'Ada yang berbisa'], category: 'Hewan' },
    { word: 'LUMBA', hints: ['Hewan laut', 'Mamalia', 'Pintar', 'Melompat dari air'], category: 'Hewan' }
  ];

  const fruits = [
    { word: 'ANGGUR', hints: ['Buah', 'Bulat kecil', 'Berbiji', 'Bergerombol'], category: 'Buah' },
    { word: 'DURIAN', hints: ['Buah', 'Berduri', 'Bau menyengat', 'Raja buah'], category: 'Buah' },
    { word: 'MELON', hints: ['Buah', 'Bulat besar', 'Hijau atau orange', 'Manis'], category: 'Buah' },
    { word: 'STRAWBERRY', hints: ['Buah', 'Merah', 'Kecil', 'Asam manis'], category: 'Buah' },
    { word: 'NANAS', hints: ['Buah', 'Kuning', 'Berduri', 'Asam manis'], category: 'Buah' },
    { word: 'PEPAYA', hints: ['Buah', 'Orange', 'Ada biji hitam', 'Bagus untuk pencernaan'], category: 'Buah' },
    { word: 'KELAPA', hints: ['Buah', 'Bulat', 'Ada air di dalam', 'Tumbuh di pohon tinggi'], category: 'Buah' },
    { word: 'RAMBUTAN', hints: ['Buah', 'Berbulu', 'Merah', 'Manis'], category: 'Buah' },
    { word: 'SALAK', hints: ['Buah', 'Kulitnya seperti sisik ular', 'Manis asam', 'Coklat'], category: 'Buah' },
    { word: 'JAMBU', hints: ['Buah', 'Merah atau hijau', 'Renyah', 'Banyak air'], category: 'Buah' }
  ];

  const professions = [
    { word: 'POLISI', hints: ['Profesi', 'Menjaga keamanan', 'Pakai seragam', 'Tangkap penjahat'], category: 'Profesi' },
    { word: 'PETANI', hints: ['Profesi', 'Menanam padi', 'Di sawah', 'Menghasilkan makanan'], category: 'Profesi' },
    { word: 'NELAYAN', hints: ['Profesi', 'Menangkap ikan', 'Di laut', 'Pakai perahu'], category: 'Profesi' },
    { word: 'KOKI', hints: ['Profesi', 'Memasak', 'Di dapur', 'Pakai topi putih tinggi'], category: 'Profesi' },
    { word: 'PEMADAM', hints: ['Profesi', 'Padamkan api', 'Pakai mobil merah', 'Pahlawan'], category: 'Profesi' },
    { word: 'TENTARA', hints: ['Profesi', 'Menjaga negara', 'Latihan keras', 'Pakai seragam hijau'], category: 'Profesi' },
    { word: 'ARSITEK', hints: ['Profesi', 'Desain bangunan', 'Gambar rumah', 'Kreatif'], category: 'Profesi' },
    { word: 'INSINYUR', hints: ['Profesi', 'Ahli teknik', 'Membuat mesin', 'Pintar matematika'], category: 'Profesi' },
    { word: 'PERAWAT', hints: ['Profesi', 'Merawat pasien', 'Di rumah sakit', 'Pakai baju putih'], category: 'Profesi' },
    { word: 'PENGACARA', hints: ['Profesi', 'Ahli hukum', 'Di pengadilan', 'Membela klien'], category: 'Profesi' }
  ];

  const objects = [
    { word: 'MEJA', hints: ['Perabot', 'Ada di rumah', 'Punya kaki', 'Untuk makan atau belajar'], category: 'Benda' },
    { word: 'KURSI', hints: ['Perabot', 'Untuk duduk', 'Punya sandaran', 'Ada di rumah'], category: 'Benda' },
    { word: 'LEMARI', hints: ['Perabot', 'Simpan pakaian', 'Punya pintu', 'Besar'], category: 'Benda' },
    { word: 'TELEVISI', hints: ['Elektronik', 'Nonton film', 'Ada layar', 'Hiburan'], category: 'Benda' },
    { word: 'KULKAS', hints: ['Elektronik', 'Simpan makanan', 'Dingin', 'Di dapur'], category: 'Benda' },
    { word: 'KIPAS', hints: ['Elektronik', 'Buat angin', 'Punya baling-baling', 'Sejuk'], category: 'Benda' },
    { word: 'LAMPU', hints: ['Benda', 'Buat terang', 'Pakai listrik', 'Di langit-langit'], category: 'Benda' },
    { word: 'CERMIN', hints: ['Benda', 'Pantulkan bayangan', 'Kaca', 'Lihat wajah'], category: 'Benda' },
    { word: 'GUNTING', hints: ['Alat', 'Untuk memotong', 'Tajam', 'Dua bilah'], category: 'Benda' },
    { word: 'PENGGARIS', hints: ['Alat', 'Ukur panjang', 'Lurus', 'Ada angka'], category: 'Benda' }
  ];

  const vehicles = [
    { word: 'MOBIL', hints: ['Kendaraan', 'Punya empat roda', 'Pakai bensin', 'Ada di jalan'], category: 'Kendaraan' },
    { word: 'MOTOR', hints: ['Kendaraan', 'Dua roda', 'Cepat', 'Pakai bensin'], category: 'Kendaraan' },
    { word: 'BUS', hints: ['Kendaraan', 'Besar', 'Banyak penumpang', 'Umum'], category: 'Kendaraan' },
    { word: 'KERETA', hints: ['Kendaraan', 'Di rel', 'Panjang', 'Banyak gerbong'], category: 'Kendaraan' },
    { word: 'KAPAL', hints: ['Kendaraan', 'Di air', 'Besar', 'Berlayar'], category: 'Kendaraan' },
    { word: 'HELIKOPTER', hints: ['Kendaraan', 'Terbang', 'Punya baling-baling', 'Bisa diam di udara'], category: 'Kendaraan' },
    { word: 'BECAK', hints: ['Kendaraan', 'Tiga roda', 'Dikayuh', 'Tradisional'], category: 'Kendaraan' },
    { word: 'TRUK', hints: ['Kendaraan', 'Besar', 'Angkut barang', 'Banyak roda'], category: 'Kendaraan' },
    { word: 'TRAKTOR', hints: ['Kendaraan', 'Pertanian', 'Besar', 'Bajak sawah'], category: 'Kendaraan' },
    { word: 'AMBULANS', hints: ['Kendaraan', 'Bawa orang sakit', 'Ada sirine', 'Rumah sakit'], category: 'Kendaraan' }
  ];

  const places = [
    { word: 'SEKOLAH', hints: ['Tempat', 'Belajar', 'Ada guru dan murid', 'Ada kelas'], category: 'Tempat' },
    { word: 'RUMAH', hints: ['Tempat', 'Tinggal', 'Ada kamar', 'Berlindung'], category: 'Tempat' },
    { word: 'PASAR', hints: ['Tempat', 'Jual beli', 'Ramai', 'Banyak pedagang'], category: 'Tempat' },
    { word: 'MASJID', hints: ['Tempat', 'Ibadah', 'Sholat', 'Ada kubah'], category: 'Tempat' },
    { word: 'GEREJA', hints: ['Tempat', 'Ibadah', 'Ada salib', 'Kebaktian'], category: 'Tempat' },
    { word: 'PANTAI', hints: ['Tempat', 'Ada pasir', 'Tepi laut', 'Ombak'], category: 'Tempat' },
    { word: 'GUNUNG', hints: ['Tempat', 'Tinggi', 'Mendaki', 'Ada puncak'], category: 'Tempat' },
    { word: 'SUNGAI', hints: ['Tempat', 'Air mengalir', 'Panjang', 'Bisa berperahu'], category: 'Tempat' },
    { word: 'TAMAN', hints: ['Tempat', 'Hijau', 'Banyak pohon', 'Bermain'], category: 'Tempat' },
    { word: 'MUSEUM', hints: ['Tempat', 'Ada barang antik', 'Sejarah', 'Edukasi'], category: 'Tempat' }
  ];

  const nature = [
    { word: 'BUNGA', hints: ['Tumbuhan', 'Warna-warni', 'Harum', 'Cantik'], category: 'Alam' },
    { word: 'POHON', hints: ['Tumbuhan', 'Tinggi', 'Punya batang', 'Daun hijau'], category: 'Alam' },
    { word: 'RUMPUT', hints: ['Tumbuhan', 'Hijau', 'Pendek', 'Di tanah'], category: 'Alam' },
    { word: 'BATU', hints: ['Benda alam', 'Keras', 'Dari gunung', 'Tidak hidup'], category: 'Alam' },
    { word: 'TANAH', hints: ['Benda alam', 'Coklat', 'Untuk menanam', 'Di bawah kaki'], category: 'Alam' },
    { word: 'AIR', hints: ['Benda alam', 'Cair', 'Tidak berwarna', 'Untuk minum'], category: 'Alam' },
    { word: 'ANGIN', hints: ['Benda alam', 'Tidak terlihat', 'Bergerak', 'Sejuk'], category: 'Alam' },
    { word: 'AWAN', hints: ['Benda alam', 'Di langit', 'Putih', 'Bergerak'], category: 'Alam' },
    { word: 'HUJAN', hints: ['Benda alam', 'Air dari langit', 'Basah', 'Tetes'], category: 'Alam' },
    { word: 'PELANGI', hints: ['Benda alam', 'Warna-warni', 'Setelah hujan', 'Di langit'], category: 'Alam' }
  ];

  const additionalWords = [];
  const wordTemplates = [
    ...animals, ...fruits, ...professions, ...objects, 
    ...vehicles, ...places, ...nature
  ];

  for (let i = 0; i < 130; i++) {
    additionalWords.push(wordTemplates[i % wordTemplates.length]);
  }

  return [...baseWords, ...animals, ...fruits, ...professions, ...objects, ...vehicles, ...places, ...nature, ...additionalWords];
};

// Level by category
const CATEGORY_LEVEL = {
  'Hewan': 'SD', 'Buah': 'SD', 'Tempat': 'SD', 'Alam': 'SD',
  'Benda': 'SMP', 'Kendaraan': 'SMP', 'Teknologi': 'SMP', 'Alat Tulis': 'SMP',
  'Profesi': 'SMA',
};

const filterByJenjang = (words, jenjang) => {
  const filtered = words.filter(w => CATEGORY_LEVEL[w.category] === jenjang);
  return filtered.length >= 10 ? filtered : words;
};

const allWords = generateGuessWords();

export default function GameGuessWord() {
  const jenjang = useSchoolJenjang();
  const [currentWord, setCurrentWord] = useState(0);
  const [score, setScore] = useState(0);
  const [answer, setAnswer] = useState('');
  const [answered, setAnswered] = useState(false);
  const [showFinal, setShowFinal] = useState(false);
  const [words, setWords] = useState([]);
  const [currentHint, setCurrentHint] = useState(0);
  const [usedHints, setUsedHints] = useState([]);

  const startGame = () => {
    const pool = filterByJenjang(allWords, jenjang);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    setWords(shuffled.slice(0, 10));
    setCurrentWord(0);
    setScore(0);
    setAnswer('');
    setAnswered(false);
    setShowFinal(false);
    setCurrentHint(0);
    setUsedHints([]);
  };

  React.useEffect(() => {
    startGame();
  }, [jenjang]);

  const showNextHint = () => {
    if (currentHint < words[currentWord].hints.length - 1) {
      setCurrentHint(currentHint + 1);
      setUsedHints([...usedHints, currentHint]);
    }
  };

  const checkAnswer = () => {
    const isCorrect = answer.toUpperCase().trim() === words[currentWord].word;
    if (isCorrect) {
      const hintsUsed = currentHint + 1;
      const points = Math.max(10 - hintsUsed * 2, 2);
      setScore(score + points);
    }
    setAnswered(true);
  };

  const nextWord = () => {
    if (currentWord < words.length - 1) {
      setCurrentWord(currentWord + 1);
      setAnswer('');
      setAnswered(false);
      setCurrentHint(0);
      setUsedHints([]);
    } else {
      setShowFinal(true);
    }
  };

  const reset = () => {
    startGame();
  };

  if (!words.length) {
    return <><StudentBackButton /><PageHeader title="🔍 Tebak Kata" description="Tebak kata dari petunjuk yang diberikan" /></>;
  }

  if (showFinal) {
    return (
      <div>
        <StudentBackButton />
        <PageHeader title="🔍 Tebak Kata" description="Tebak kata dari petunjuk yang diberikan" />
        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-8 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-3xl font-bold mb-4">Permainan Selesai!</h2>
            <p className="text-5xl font-bold text-blue-600 mb-2">{score}</p>
            <p className="text-gray-600 mb-6">dari 100 poin maksimal</p>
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

  const word = words[currentWord];

  return (
    <div>
      <StudentBackButton />
      <PageHeader title="🔍 Tebak Kata" description="Tebak kata dari petunjuk yang diberikan" />
      
      <Card className="max-w-2xl mx-auto mb-6">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <p className="text-gray-600">Kata {currentWord + 1}/10</p>
              <p className="text-xs text-blue-600">Kategori: {word.category}</p>
            </div>
            <p className="font-bold text-blue-600">Skor: {score}</p>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${((currentWord + 1) / 10) * 100}%` }}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-8">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Petunjuk:</h3>
              <span className="text-sm text-gray-600">
                {word.word.length} huruf
              </span>
            </div>
            
            <div className="space-y-3 mb-6">
              {word.hints.slice(0, currentHint + 1).map((hint, index) => (
                <div key={index} className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-blue-900">
                    <span className="font-semibold">{index + 1}.</span> {hint}
                  </p>
                </div>
              ))}
            </div>

            {!answered && currentHint < word.hints.length - 1 && (
              <Button
                onClick={showNextHint}
                variant="outline"
                className="w-full mb-4"
              >
                💡 Tampilkan Petunjuk Berikutnya (-2 poin)
              </Button>
            )}

            <div className="flex gap-2 mb-4">
              {word.word.split('').map((_, index) => (
                <div
                  key={index}
                  className="w-12 h-12 border-2 border-gray-300 rounded-lg flex items-center justify-center text-2xl font-bold"
                >
                  {answered ? word.word[index] : ''}
                </div>
              ))}
            </div>
          </div>

          <input
            type="text"
            value={answer}
            onChange={(e) => setAnswer(e.target.value.toUpperCase())}
            onKeyPress={(e) => e.key === 'Enter' && !answered && answer && checkAnswer()}
            placeholder="Tuliskan jawabanmu di sini"
            disabled={answered}
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 mb-4 text-center text-xl font-bold uppercase"
            autoFocus
            maxLength={word.word.length}
          />

          {!answered && (
            <Button
              onClick={checkAnswer}
              className="w-full bg-blue-600 hover:bg-blue-700 py-3"
              disabled={!answer}
            >
              Cek Jawaban
            </Button>
          )}

          {answered && (
            <div className="mb-4">
              <div className={`p-4 rounded-lg mb-4 ${
                answer.toUpperCase().trim() === word.word
                  ? 'bg-green-50 border border-green-200'
                  : 'bg-red-50 border border-red-200'
              }`}>
                <p className={`font-semibold ${
                  answer.toUpperCase().trim() === word.word
                    ? 'text-green-700'
                    : 'text-red-700'
                }`}>
                  {answer.toUpperCase().trim() === word.word
                    ? `✓ Benar! (+${Math.max(10 - (currentHint + 1) * 2, 2)} poin)`
                    : `✗ Salah. Jawaban: ${word.word}`}
                </p>
              </div>
              <Button
                onClick={nextWord}
                className="w-full bg-blue-600 hover:bg-blue-700 py-3"
              >
                {currentWord === words.length - 1 ? 'Lihat Skor' : 'Kata Berikutnya'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}