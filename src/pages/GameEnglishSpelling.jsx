import React, { useState } from 'react';
import useSchoolJenjang from '@/hooks/useSchoolJenjang';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/ui/PageHeader';
import StudentBackButton from '@/components/student/StudentBackButton';

const allWords = [
  // SD Level - simple, common words
  { word: 'Apple', pronunciation: 'AP-ul', meaning: 'Apel', level: 'SD' },
  { word: 'School', pronunciation: 'SKOOL', meaning: 'Sekolah', level: 'SD' },
  { word: 'Friend', pronunciation: 'FREND', meaning: 'Teman', level: 'SD' },
  { word: 'Happy', pronunciation: 'HAP-ee', meaning: 'Bahagia', level: 'SD' },
  { word: 'Water', pronunciation: 'WAW-ter', meaning: 'Air', level: 'SD' },
  { word: 'Family', pronunciation: 'FAM-i-lee', meaning: 'Keluarga', level: 'SD' },
  { word: 'Flower', pronunciation: 'FLOW-er', meaning: 'Bunga', level: 'SD' },
  { word: 'Animal', pronunciation: 'AN-i-mul', meaning: 'Hewan', level: 'SD' },
  { word: 'Book', pronunciation: 'BUK', meaning: 'Buku', level: 'SD' },
  { word: 'Teacher', pronunciation: 'TEE-cher', meaning: 'Guru', level: 'SD' },
  { word: 'Garden', pronunciation: 'GAR-den', meaning: 'Kebun', level: 'SD' },
  { word: 'Yellow', pronunciation: 'YEL-oh', meaning: 'Kuning', level: 'SD' },
  { word: 'Market', pronunciation: 'MAR-kit', meaning: 'Pasar', level: 'SD' },
  { word: 'Pencil', pronunciation: 'PEN-sul', meaning: 'Pensil', level: 'SD' },
  { word: 'Window', pronunciation: 'WIN-doh', meaning: 'Jendela', level: 'SD' },
  { word: 'Butter', pronunciation: 'BUT-er', meaning: 'Mentega', level: 'SD' },
  { word: 'Button', pronunciation: 'BUT-un', meaning: 'Tombol', level: 'SD' },
  { word: 'Street', pronunciation: 'STREET', meaning: 'Jalan', level: 'SD' },
  { word: 'Basket', pronunciation: 'BAS-kit', meaning: 'Keranjang', level: 'SD' },
  { word: 'Doctor', pronunciation: 'DOK-ter', meaning: 'Dokter', level: 'SD' },
  // SMP Level - intermediate words
  { word: 'Beautiful', pronunciation: 'BYOO-ti-ful', meaning: 'Indah', level: 'SMP' },
  { word: 'Necessary', pronunciation: 'NES-uh-ser-ee', meaning: 'Diperlukan', level: 'SMP' },
  { word: 'Separate', pronunciation: 'SEP-uh-rut', meaning: 'Terpisah', level: 'SMP' },
  { word: 'Definitely', pronunciation: 'DEF-uh-nit-lee', meaning: 'Pasti', level: 'SMP' },
  { word: 'Rhythm', pronunciation: 'RIH-um', meaning: 'Irama', level: 'SMP' },
  { word: 'Embarrass', pronunciation: 'em-BAR-us', meaning: 'Mempermalukan', level: 'SMP' },
  { word: 'Parallel', pronunciation: 'PAIR-uh-lel', meaning: 'Sejajar', level: 'SMP' },
  { word: 'Hygiene', pronunciation: 'HY-jeen', meaning: 'Kebersihan', level: 'SMP' },
  { word: 'Occurred', pronunciation: 'uh-KERD', meaning: 'Terjadi', level: 'SMP' },
  { word: 'Wednesday', pronunciation: 'WENZ-day', meaning: 'Rabu', level: 'SMP' },
  { word: 'February', pronunciation: 'FEB-roo-air-ee', meaning: 'Februari', level: 'SMP' },
  { word: 'Government', pronunciation: 'GUV-ern-munt', meaning: 'Pemerintahan', level: 'SMP' },
  { word: 'Environment', pronunciation: 'en-VY-run-munt', meaning: 'Lingkungan', level: 'SMP' },
  { word: 'Education', pronunciation: 'ej-oo-KAY-shun', meaning: 'Pendidikan', level: 'SMP' },
  { word: 'Information', pronunciation: 'in-for-MAY-shun', meaning: 'Informasi', level: 'SMP' },
  { word: 'Excellent', pronunciation: 'EK-suh-lunt', meaning: 'Luar biasa', level: 'SMP' },
  { word: 'Independent', pronunciation: 'in-di-PEN-dunt', meaning: 'Mandiri', level: 'SMP' },
  { word: 'Restaurant', pronunciation: 'RES-ter-ont', meaning: 'Restoran', level: 'SMP' },
  { word: 'Receive', pronunciation: 'ri-SEEV', meaning: 'Menerima', level: 'SMP' },
  { word: 'Science', pronunciation: 'SY-unce', meaning: 'Ilmu pengetahuan', level: 'SMP' },
  { word: 'Achieve', pronunciation: 'uh-CHEEV', meaning: 'Mencapai', level: 'SMP' },
  { word: 'Communication', pronunciation: 'kuh-myoo-ni-KAY-shun', meaning: 'Komunikasi', level: 'SMP' },
  { word: 'Responsible', pronunciation: 'ri-SPON-si-bul', meaning: 'Bertanggung jawab', level: 'SMP' },
  { word: 'Confident', pronunciation: 'KON-fi-dunt', meaning: 'Percaya diri', level: 'SMP' },
  { word: 'Tradition', pronunciation: 'truh-DISH-un', meaning: 'Tradisi', level: 'SMP' },
  // SMA Level - advanced/complex words
  { word: 'Accommodate', pronunciation: 'uh-KOM-uh-dayt', meaning: 'Menampung', level: 'SMA' },
  { word: 'Mediterranean', pronunciation: 'med-i-tuh-RAY-nee-un', meaning: 'Mediterania', level: 'SMA' },
  { word: 'Bureaucracy', pronunciation: 'byoo-ROK-ruh-see', meaning: 'Birokrasi', level: 'SMA' },
  { word: 'Conscientious', pronunciation: 'kon-shee-EN-shus', meaning: 'Penuh tanggung jawab', level: 'SMA' },
  { word: 'Questionnaire', pronunciation: 'kwes-chun-AIR', meaning: 'Kuesioner', level: 'SMA' },
  { word: 'Surveillance', pronunciation: 'sur-VAY-lunce', meaning: 'Pengawasan', level: 'SMA' },
  { word: 'Psychology', pronunciation: 'sy-KOL-uh-jee', meaning: 'Psikologi', level: 'SMA' },
  { word: 'Pseudonym', pronunciation: 'SOO-duh-nim', meaning: 'Nama samaran', level: 'SMA' },
  { word: 'Pneumonia', pronunciation: 'nu-MO-nyuh', meaning: 'Pneumonia', level: 'SMA' },
  { word: 'Mnemonic', pronunciation: 'nuh-MON-ik', meaning: 'Mnemonik', level: 'SMA' },
  { word: 'Worcestershire', pronunciation: 'WU-ster-sher', meaning: 'Worcestershire', level: 'SMA' },
  { word: 'Chauffeur', pronunciation: 'SHO-fer', meaning: 'Sopir', level: 'SMA' },
  { word: 'Colonel', pronunciation: 'KER-nel', meaning: 'Kolonel', level: 'SMA' },
  { word: 'Conscience', pronunciation: 'KON-shuns', meaning: 'Hati nurani', level: 'SMA' },
  { word: 'Privilege', pronunciation: 'PRIV-uh-lij', meaning: 'Hak istimewa', level: 'SMA' },
  { word: 'Maintenance', pronunciation: 'MEN-uh-nuns', meaning: 'Pemeliharaan', level: 'SMA' },
  { word: 'Occasionally', pronunciation: 'uh-KA-zhun-uh-lee', meaning: 'Kadang-kadang', level: 'SMA' },
  { word: 'Phlegm', pronunciation: 'FLEM', meaning: 'Dahak', level: 'SMA' },
  { word: 'Isthmus', pronunciation: 'IS-mus', meaning: 'Tanah genting', level: 'SMA' },
  { word: 'Playwright', pronunciation: 'PLAY-rite', meaning: 'Penulis naskah drama', level: 'SMA' },
  { word: 'Legislation', pronunciation: 'lej-is-LAY-shun', meaning: 'Legislasi', level: 'SMA' },
  { word: 'Negotiation', pronunciation: 'ni-go-shee-AY-shun', meaning: 'Negosiasi', level: 'SMA' },
  { word: 'Responsibility', pronunciation: 'ri-spon-si-BIL-i-tee', meaning: 'Tanggung jawab', level: 'SMA' },
  { word: 'Revolution', pronunciation: 'rev-uh-LOO-shun', meaning: 'Revolusi', level: 'SMA' },
  { word: 'Qualification', pronunciation: 'kwol-i-fi-KAY-shun', meaning: 'Kualifikasi', level: 'SMA' },
];

const filterByJenjang = (words, jenjang) => {
  const filtered = words.filter(w => w.level === jenjang);
  return filtered.length >= 10 ? filtered : words;
};

export default function GameEnglishSpelling() {
  const jenjang = useSchoolJenjang();
  const [currentWord, setCurrentWord] = useState(0);
  const [score, setScore] = useState(0);
  const [answer, setAnswer] = useState('');
  const [answered, setAnswered] = useState(false);
  const [showFinal, setShowFinal] = useState(false);
  const [words, setWords] = useState([]);

  const startGame = () => {
    const pool = filterByJenjang(allWords, jenjang);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    setWords(shuffled.slice(0, 10));
    setCurrentWord(0);
    setScore(0);
    setAnswer('');
    setAnswered(false);
    setShowFinal(false);
  };

  React.useEffect(() => {
    startGame();
  }, [jenjang]);

  const checkAnswer = () => {
    if (answer.toLowerCase() === words[currentWord].word.toLowerCase()) {
      setScore(score + 10);
    }
    setAnswered(true);
  };

  const nextWord = () => {
    if (currentWord < words.length - 1) {
      setCurrentWord(currentWord + 1);
      setAnswer('');
      setAnswered(false);
    } else {
      setShowFinal(true);
    }
  };

  const reset = () => {
    startGame();
  };

  if (!words.length) {
    return <><StudentBackButton /><PageHeader title="🔤 Spelling Inggris" description="Perbaiki ejaan bahasa Inggris kamu" /></>;
  }

  if (showFinal) {
    return (
      <div>
        <StudentBackButton />
        <PageHeader title="🔤 Spelling Inggris" description="Perbaiki ejaan bahasa Inggris kamu" />
        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-8 text-center">
            <div className="text-6xl mb-4">✨</div>
            <h2 className="text-3xl font-bold mb-4">Selesai!</h2>
            <p className="text-5xl font-bold text-blue-600 mb-2">{score}</p>
            <p className="text-gray-600 mb-6">dari 100 poin</p>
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
      <PageHeader title="🔤 Spelling Inggris" description="Perbaiki ejaan bahasa Inggris kamu" />
      
      <Card className="max-w-2xl mx-auto mb-6">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-4">
            <p className="text-gray-600">Kata {currentWord + 1}/10</p>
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
            <p className="text-sm text-gray-600 mb-2">Dengarkan dan tuliskan kata ini:</p>
            <p className="text-3xl font-bold text-blue-600 mb-4">{word.pronunciation}</p>
            <p className="text-gray-700">Arti: {word.meaning}</p>
          </div>

          <input
            type="text"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !answered && checkAnswer()}
            placeholder="Tuliskan kata di sini"
            disabled={answered}
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 mb-4"
            autoFocus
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
                answer.toLowerCase() === word.word.toLowerCase()
                  ? 'bg-green-50 border border-green-200'
                  : 'bg-red-50 border border-red-200'
              }`}>
                <p className={`font-semibold ${
                  answer.toLowerCase() === word.word.toLowerCase()
                    ? 'text-green-700'
                    : 'text-red-700'
                }`}>
                  {answer.toLowerCase() === word.word.toLowerCase()
                    ? '✓ Benar!'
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