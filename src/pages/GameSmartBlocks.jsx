import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import PageHeader from '@/components/ui/PageHeader';
import useSchoolJenjang from '@/hooks/useSchoolJenjang';
import { Box, Trophy, Star, RotateCcw, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

const allChallenges = [
  { title: 'Urutkan Tahun Peristiwa Sejarah', level: 'SMA', type: 'sequence', items: [{ id: '1', content: 'Sumpah Pemuda', value: 1928 }, { id: '2', content: 'Proklamasi Kemerdekaan', value: 1945 }, { id: '3', content: 'Reformasi', value: 1998 }, { id: '4', content: 'Konferensi Asia Afrika', value: 1955 }], instruction: 'Urutkan dari yang paling awal ke paling baru' },
  { title: 'Kelompokkan Jenis Energi', level: 'SMP', type: 'categorize', categories: [{ id: 'terbarukan', name: 'Energi Terbarukan', items: [] }, { id: 'tidak-terbarukan', name: 'Energi Tidak Terbarukan', items: [] }], items: [{ id: '1', content: 'Matahari', category: 'terbarukan' }, { id: '2', content: 'Minyak Bumi', category: 'tidak-terbarukan' }, { id: '3', content: 'Angin', category: 'terbarukan' }, { id: '4', content: 'Batu Bara', category: 'tidak-terbarukan' }, { id: '5', content: 'Air (Hidroelektrik)', category: 'terbarukan' }, { id: '6', content: 'Gas Alam', category: 'tidak-terbarukan' }], instruction: 'Kelompokkan energi ke kategori yang tepat' },
  { title: 'Urutkan Fase Pertumbuhan Tanaman', level: 'SD', type: 'sequence', items: [{ id: '1', content: 'Biji berkecambah', value: 1 }, { id: '2', content: 'Tanaman dewasa', value: 3 }, { id: '3', content: 'Tanaman muda', value: 2 }, { id: '4', content: 'Pembentukan bunga', value: 4 }], instruction: 'Urutkan fase pertumbuhan dari awal hingga akhir' },
  { title: 'Kelompokkan Sistem Organ', level: 'SMP', type: 'categorize', categories: [{ id: 'pencernaan', name: 'Sistem Pencernaan', items: [] }, { id: 'pernapasan', name: 'Sistem Pernapasan', items: [] }], items: [{ id: '1', content: 'Lambung', category: 'pencernaan' }, { id: '2', content: 'Paru-paru', category: 'pernapasan' }, { id: '3', content: 'Usus', category: 'pencernaan' }, { id: '4', content: 'Trakea', category: 'pernapasan' }, { id: '5', content: 'Hati', category: 'pencernaan' }, { id: '6', content: 'Bronkus', category: 'pernapasan' }], instruction: 'Kelompokkan organ ke sistem yang tepat' },
  { title: 'Urutkan Planet dari Matahari', level: 'SMP', type: 'sequence', items: [{ id: '1', content: 'Merkurius', value: 1 }, { id: '2', content: 'Mars', value: 4 }, { id: '3', content: 'Venus', value: 2 }, { id: '4', content: 'Bumi', value: 3 }], instruction: 'Urutkan planet dari yang terdekat dengan matahari' },
  { title: 'Kelompokkan Hewan Berdasarkan Makanan', level: 'SD', type: 'categorize', categories: [{ id: 'herbivora', name: 'Herbivora', items: [] }, { id: 'karnivora', name: 'Karnivora', items: [] }], items: [{ id: '1', content: 'Sapi', category: 'herbivora' }, { id: '2', content: 'Harimau', category: 'karnivora' }, { id: '3', content: 'Kambing', category: 'herbivora' }, { id: '4', content: 'Singa', category: 'karnivora' }, { id: '5', content: 'Kuda', category: 'herbivora' }, { id: '6', content: 'Buaya', category: 'karnivora' }], instruction: 'Kelompokkan hewan ke jenis makanannya' },
  { title: 'Urutkan Proses Siklus Air', level: 'SMP', type: 'sequence', items: [{ id: '1', content: 'Evaporasi', value: 1 }, { id: '2', content: 'Presipitasi', value: 3 }, { id: '3', content: 'Kondensasi', value: 2 }, { id: '4', content: 'Infiltrasi', value: 4 }], instruction: 'Urutkan siklus air dari awal hingga akhir' },
  { title: 'Kelompokkan Jenis Batuan', level: 'SMP', type: 'categorize', categories: [{ id: 'beku', name: 'Batuan Beku', items: [] }, { id: 'sedimen', name: 'Batuan Sedimen', items: [] }], items: [{ id: '1', content: 'Granit', category: 'beku' }, { id: '2', content: 'Batu Pasir', category: 'sedimen' }, { id: '3', content: 'Basalt', category: 'beku' }, { id: '4', content: 'Batu Gamping', category: 'sedimen' }, { id: '5', content: 'Obsidian', category: 'beku' }, { id: '6', content: 'Konglomerat', category: 'sedimen' }], instruction: 'Kelompokkan batuan ke jenisnya' },
  { title: 'Urutkan Presiden Indonesia', level: 'SMA', type: 'sequence', items: [{ id: '1', content: 'Soekarno', value: 1 }, { id: '2', content: 'B.J. Habibie', value: 3 }, { id: '3', content: 'Soeharto', value: 2 }, { id: '4', content: 'Abdurrahman Wahid', value: 4 }], instruction: 'Urutkan presiden dari masa jabatan terdahulu' },
  { title: 'Kelompokkan Alat Musik Tradisional', level: 'SMA', type: 'categorize', categories: [{ id: 'jawa', name: 'Jawa', items: [] }, { id: 'sumatera', name: 'Sumatera', items: [] }], items: [{ id: '1', content: 'Gamelan', category: 'jawa' }, { id: '2', content: 'Saluang', category: 'sumatera' }, { id: '3', content: 'Angklung', category: 'jawa' }, { id: '4', content: 'Talempong', category: 'sumatera' }, { id: '5', content: 'Rebab', category: 'jawa' }, { id: '6', content: 'Gordang Sambilan', category: 'sumatera' }], instruction: 'Kelompokkan alat musik ke daerah asalnya' },
  { title: 'Urutkan Hierarki Taksonomi', level: 'SMP', type: 'sequence', items: [{ id: '1', content: 'Kingdom', value: 1 }, { id: '2', content: 'Ordo', value: 4 }, { id: '3', content: 'Filum', value: 2 }, { id: '4', content: 'Kelas', value: 3 }], instruction: 'Urutkan tingkatan taksonomi dari tertinggi' },
  { title: 'Kelompokkan Cabang Olahraga', level: 'SD', type: 'categorize', categories: [{ id: 'individu', name: 'Olahraga Individu', items: [] }, { id: 'tim', name: 'Olahraga Tim', items: [] }], items: [{ id: '1', content: 'Tenis', category: 'individu' }, { id: '2', content: 'Sepak Bola', category: 'tim' }, { id: '3', content: 'Renang', category: 'individu' }, { id: '4', content: 'Basket', category: 'tim' }, { id: '5', content: 'Atletik', category: 'individu' }, { id: '6', content: 'Voli', category: 'tim' }], instruction: 'Kelompokkan olahraga berdasarkan jenisnya' },
  { title: 'Urutkan Fase Bulan', level: 'SMP', type: 'sequence', items: [{ id: '1', content: 'Bulan Baru', value: 1 }, { id: '2', content: 'Bulan Purnama', value: 3 }, { id: '3', content: 'Bulan Separuh', value: 2 }, { id: '4', content: 'Bulan Sabit', value: 4 }], instruction: 'Urutkan fase bulan sesuai siklusnya' },
  { title: 'Kelompokkan Jenis Sudut', level: 'SMP', type: 'categorize', categories: [{ id: 'lancip', name: 'Sudut Lancip', items: [] }, { id: 'tumpul', name: 'Sudut Tumpul', items: [] }], items: [{ id: '1', content: '30°', category: 'lancip' }, { id: '2', content: '120°', category: 'tumpul' }, { id: '3', content: '45°', category: 'lancip' }, { id: '4', content: '135°', category: 'tumpul' }, { id: '5', content: '60°', category: 'lancip' }, { id: '6', content: '150°', category: 'tumpul' }], instruction: 'Kelompokkan sudut berdasarkan jenisnya' },
  { title: 'Urutkan Warna Pelangi', level: 'SD', type: 'sequence', items: [{ id: '1', content: 'Merah', value: 1 }, { id: '2', content: 'Hijau', value: 4 }, { id: '3', content: 'Kuning', value: 3 }, { id: '4', content: 'Jingga', value: 2 }], instruction: 'Urutkan warna pelangi dari luar ke dalam' },
  { title: 'Kelompokkan Jenis Paragraf', level: 'SMA', type: 'categorize', categories: [{ id: 'deduktif', name: 'Deduktif', items: [] }, { id: 'induktif', name: 'Induktif', items: [] }], items: [{ id: '1', content: 'Kalimat utama di awal', category: 'deduktif' }, { id: '2', content: 'Kalimat utama di akhir', category: 'induktif' }, { id: '3', content: 'Umum ke khusus', category: 'deduktif' }, { id: '4', content: 'Khusus ke umum', category: 'induktif' }], instruction: 'Kelompokkan ciri paragraf' },
  { title: 'Urutkan Urutan Daur Hidup Kupu-kupu', level: 'SD', type: 'sequence', items: [{ id: '1', content: 'Telur', value: 1 }, { id: '2', content: 'Kupu-kupu', value: 4 }, { id: '3', content: 'Ulat', value: 2 }, { id: '4', content: 'Kepompong', value: 3 }], instruction: 'Urutkan metamorfosis kupu-kupu' },
  { title: 'Kelompokkan Jenis Awan', level: 'SMP', type: 'categorize', categories: [{ id: 'rendah', name: 'Awan Rendah', items: [] }, { id: 'tinggi', name: 'Awan Tinggi', items: [] }], items: [{ id: '1', content: 'Stratus', category: 'rendah' }, { id: '2', content: 'Cirrus', category: 'tinggi' }, { id: '3', content: 'Cumulus', category: 'rendah' }, { id: '4', content: 'Cirrostratus', category: 'tinggi' }], instruction: 'Kelompokkan awan berdasarkan ketinggian' },
  { title: 'Urutkan Lapisan Atmosfer', level: 'SMP', type: 'sequence', items: [{ id: '1', content: 'Troposfer', value: 1 }, { id: '2', content: 'Mesosfer', value: 3 }, { id: '3', content: 'Stratosfer', value: 2 }, { id: '4', content: 'Termosfer', value: 4 }], instruction: 'Urutkan lapisan atmosfer dari bumi' },
  { title: 'Kelompokkan Jenis Kata', level: 'SD', type: 'categorize', categories: [{ id: 'benda', name: 'Kata Benda', items: [] }, { id: 'kerja', name: 'Kata Kerja', items: [] }], items: [{ id: '1', content: 'Meja', category: 'benda' }, { id: '2', content: 'Lari', category: 'kerja' }, { id: '3', content: 'Buku', category: 'benda' }, { id: '4', content: 'Tulis', category: 'kerja' }, { id: '5', content: 'Pohon', category: 'benda' }, { id: '6', content: 'Baca', category: 'kerja' }], instruction: 'Kelompokkan kata berdasarkan jenisnya' },
  { title: 'Urutkan Tingkatan Ekosistem', level: 'SMP', type: 'sequence', items: [{ id: '1', content: 'Individu', value: 1 }, { id: '2', content: 'Komunitas', value: 3 }, { id: '3', content: 'Populasi', value: 2 }, { id: '4', content: 'Ekosistem', value: 4 }], instruction: 'Urutkan tingkatan organisasi kehidupan' },
  { title: 'Kelompokkan Jenis Gaya', level: 'SMP', type: 'categorize', categories: [{ id: 'sentuh', name: 'Gaya Sentuh', items: [] }, { id: 'tak-sentuh', name: 'Gaya Tak Sentuh', items: [] }], items: [{ id: '1', content: 'Gaya Gesek', category: 'sentuh' }, { id: '2', content: 'Gaya Gravitasi', category: 'tak-sentuh' }, { id: '3', content: 'Gaya Pegas', category: 'sentuh' }, { id: '4', content: 'Gaya Magnet', category: 'tak-sentuh' }, { id: '5', content: 'Gaya Otot', category: 'sentuh' }, { id: '6', content: 'Gaya Listrik', category: 'tak-sentuh' }], instruction: 'Kelompokkan gaya berdasarkan cara kerjanya' },
  { title: 'Urutkan Proses Fotosintesis', level: 'SMP', type: 'sequence', items: [{ id: '1', content: 'Penyerapan cahaya', value: 1 }, { id: '2', content: 'Pembentukan glukosa', value: 3 }, { id: '3', content: 'Pengikatan CO2', value: 2 }, { id: '4', content: 'Pelepasan O2', value: 4 }], instruction: 'Urutkan tahapan fotosintesis' },
  { title: 'Kelompokkan Perubahan Wujud', level: 'SMP', type: 'categorize', categories: [{ id: 'menerima', name: 'Menerima Kalor', items: [] }, { id: 'melepas', name: 'Melepas Kalor', items: [] }], items: [{ id: '1', content: 'Mencair', category: 'menerima' }, { id: '2', content: 'Membeku', category: 'melepas' }, { id: '3', content: 'Menguap', category: 'menerima' }, { id: '4', content: 'Mengembun', category: 'melepas' }, { id: '5', content: 'Menyublim', category: 'menerima' }, { id: '6', content: 'Deposisi', category: 'melepas' }], instruction: 'Kelompokkan perubahan wujud zat' },
  { title: 'Urutkan Ukuran Satuan Panjang', level: 'SD', type: 'sequence', items: [{ id: '1', content: 'mm (milimeter)', value: 1 }, { id: '2', content: 'dm (desimeter)', value: 3 }, { id: '3', content: 'cm (sentimeter)', value: 2 }, { id: '4', content: 'm (meter)', value: 4 }], instruction: 'Urutkan satuan dari terkecil' },
  { title: 'Kelompokkan Jenis Teks', level: 'SMA', type: 'categorize', categories: [{ id: 'fiksi', name: 'Teks Fiksi', items: [] }, { id: 'nonfiksi', name: 'Teks Nonfiksi', items: [] }], items: [{ id: '1', content: 'Cerpen', category: 'fiksi' }, { id: '2', content: 'Berita', category: 'nonfiksi' }, { id: '3', content: 'Novel', category: 'fiksi' }, { id: '4', content: 'Artikel', category: 'nonfiksi' }, { id: '5', content: 'Dongeng', category: 'fiksi' }, { id: '6', content: 'Laporan', category: 'nonfiksi' }], instruction: 'Kelompokkan teks berdasarkan jenisnya' },
];

const getRandomChallenges = (jenjang, count = 5) => {
  const filtered = allChallenges.filter(c => c.level === jenjang);
  const pool = filtered.length >= count ? filtered : allChallenges;
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};

export default function GameSmartBlocks() {
  const jenjang = useSchoolJenjang();
  const [gameState, setGameState] = useState('start'); // start, playing, won
  const [currentLevel, setCurrentLevel] = useState(0);
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState('');
  const [selectedChallenges, setSelectedChallenges] = useState([]);

  const startGame = () => {
    const newChallenges = getRandomChallenges(jenjang, 5);
    setSelectedChallenges(newChallenges);
    setGameState('playing');
    setCurrentLevel(0);
    loadLevel(0, newChallenges);
    setScore(0);
    setMessage('');
  };

  const loadLevel = (levelIndex, challengeList = selectedChallenges) => {
    const challenge = challengeList[levelIndex];
    
    if (challenge.type === 'sequence') {
      const shuffled = [...challenge.items].sort(() => Math.random() - 0.5);
      setItems(shuffled);
      setCategories([]);
    } else if (challenge.type === 'categorize') {
      const shuffled = [...challenge.items].sort(() => Math.random() - 0.5);
      setItems(shuffled);
      setCategories(challenge.categories.map(cat => ({ ...cat, items: [] })));
    }
  };

  const onDragEnd = (result) => {
    const { source, destination } = result;
    
    if (!destination) return;

    const challenge = selectedChallenges[currentLevel];

    if (challenge.type === 'sequence') {
      const newItems = Array.from(items);
      const [removed] = newItems.splice(source.index, 1);
      newItems.splice(destination.index, 0, removed);
      setItems(newItems);
    } else if (challenge.type === 'categorize') {
      if (source.droppableId === 'items') {
        // From items to category
        const newItems = Array.from(items);
        const [removed] = newItems.splice(source.index, 1);
        const newCategories = categories.map(cat => {
          if (cat.id === destination.droppableId) {
            return { ...cat, items: [...cat.items, removed] };
          }
          return cat;
        });
        setItems(newItems);
        setCategories(newCategories);
      } else if (destination.droppableId === 'items') {
        // From category back to items
        const newCategories = categories.map(cat => {
          if (cat.id === source.droppableId) {
            const newCatItems = Array.from(cat.items);
            const [removed] = newCatItems.splice(source.index, 1);
            setItems([...items, removed]);
            return { ...cat, items: newCatItems };
          }
          return cat;
        });
        setCategories(newCategories);
      } else {
        // Between categories
        const sourceCat = categories.find(c => c.id === source.droppableId);
        const destCat = categories.find(c => c.id === destination.droppableId);
        
        const newSourceItems = Array.from(sourceCat.items);
        const [removed] = newSourceItems.splice(source.index, 1);
        
        const newCategories = categories.map(cat => {
          if (cat.id === source.droppableId) {
            return { ...cat, items: newSourceItems };
          }
          if (cat.id === destination.droppableId) {
            const newDestItems = Array.from(cat.items);
            newDestItems.splice(destination.index, 0, removed);
            return { ...cat, items: newDestItems };
          }
          return cat;
        });
        setCategories(newCategories);
      }
    }
  };

  const checkAnswer = () => {
    const challenge = selectedChallenges[currentLevel];
    let isCorrect = false;

    if (challenge.type === 'sequence') {
      isCorrect = items.every((item, idx) => {
        if (idx === 0) return true;
        return items[idx].value >= items[idx - 1].value;
      });
    } else if (challenge.type === 'categorize') {
      isCorrect = categories.every(cat => {
        return cat.items.every(item => item.category === cat.id);
      }) && items.length === 0;
    }

    if (isCorrect) {
      setScore(score + 20);
      setMessage('✅ Benar! +20 poin');
      
      setTimeout(() => {
        if (currentLevel < selectedChallenges.length - 1) {
          setCurrentLevel(currentLevel + 1);
          loadLevel(currentLevel + 1);
          setMessage('');
        } else {
          setGameState('won');
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
        }
      }, 1500);
    } else {
      setMessage('❌ Belum tepat, coba lagi!');
      setTimeout(() => setMessage(''), 2000);
    }
  };

  const resetLevel = () => {
    loadLevel(currentLevel);
    setMessage('');
  };

  if (gameState === 'start') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-purple-50 p-8">
        <PageHeader title="📦 Susun Balok Pintar" description="Urutkan dan kategorikan informasi edukatif!" />
        
        <Card className="max-w-2xl mx-auto p-8 text-center">
          <div className="mb-6">
            <Box className="w-24 h-24 mx-auto text-blue-600 mb-4" />
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Selamat Datang!</h2>
            <p className="text-gray-600 mb-6">
              Susun balok-balok informasi dengan cara mengurutkan atau mengkategorikan. 
              Seret dan lepas balok ke posisi yang tepat!
            </p>
          </div>
          
          <div className="bg-gradient-to-br from-blue-100 to-purple-100 p-6 rounded-lg mb-6">
            <h3 className="font-bold text-gray-800 mb-3">Cara Bermain:</h3>
            <ul className="text-left text-gray-700 space-y-2">
              <li>• Seret balok untuk memindahkannya</li>
              <li>• Urutkan balok sesuai instruksi</li>
              <li>• Atau kelompokkan balok ke kategori yang tepat</li>
              <li>• Selesaikan 5 tantangan acak untuk menang!</li>
            </ul>
          </div>
          
          <Button onClick={startGame} size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
            <Sparkles className="mr-2" /> Mulai Bermain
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
          <h2 className="text-4xl font-bold text-gray-800 mb-4">🎉 Master Balok Pintar!</h2>
          <p className="text-2xl text-gray-700 mb-6">Skor Akhir: <span className="font-bold text-blue-600">{score}</span></p>
          <p className="text-gray-600 mb-8">Kamu telah menyelesaikan semua tantangan dengan sempurna!</p>
          <Button onClick={startGame} size="lg" className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700">
            Main Lagi
          </Button>
        </Card>
      </div>
    );
  }

  const challenge = selectedChallenges[currentLevel];
  if (!challenge) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-cyan-50 p-8">
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Level {currentLevel + 1} / {selectedChallenges.length}</h2>
              <p className="text-gray-600">{challenge.title}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-white px-4 py-2 rounded-lg shadow">
                <Star className="inline w-5 h-5 text-yellow-500 mr-1" />
                <span className="font-bold text-gray-800">{score}</span>
              </div>
            </div>
          </div>

          <Card className="p-6 mb-6">
            <p className="text-center text-gray-700 font-semibold mb-4">
              📋 {challenge.instruction}
            </p>
            
            {message && (
              <div className={`mb-4 p-3 rounded-lg text-center font-semibold ${
                message.includes('✅') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {message}
              </div>
            )}

            {challenge.type === 'categorize' && (
              <div className="mb-6">
                <h3 className="text-gray-600 font-semibold mb-3">Balok Tersedia:</h3>
                <Droppable droppableId="items" direction="horizontal">
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className="flex flex-wrap gap-3 min-h-[100px] bg-gray-50 p-4 rounded-lg"
                    >
                      {items.map((item, index) => (
                        <Draggable key={item.id} draggableId={item.id} index={index}>
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className="bg-gradient-to-br from-blue-400 to-purple-500 text-white px-4 py-3 rounded-lg shadow-lg cursor-move hover:scale-105 transition-transform"
                            >
                              {item.content}
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            )}

            {challenge.type === 'categorize' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {categories.map((category) => (
                  <div key={category.id} className="bg-gradient-to-br from-green-50 to-blue-50 p-4 rounded-lg">
                    <h4 className="font-bold text-gray-800 mb-3 text-center">{category.name}</h4>
                    <Droppable droppableId={category.id}>
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          className="space-y-2 min-h-[150px] bg-white/50 p-3 rounded-lg"
                        >
                          {category.items.map((item, index) => (
                            <Draggable key={item.id} draggableId={item.id} index={index}>
                              {(provided) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className="bg-gradient-to-br from-blue-400 to-purple-500 text-white px-4 py-3 rounded-lg shadow cursor-move hover:scale-105 transition-transform"
                                >
                                  {item.content}
                                </div>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </div>
                ))}
              </div>
            ) : (
              <Droppable droppableId="sequence">
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="space-y-3"
                  >
                    {items.map((item, index) => (
                      <Draggable key={item.id} draggableId={item.id} index={index}>
                        {(provided) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className="bg-gradient-to-r from-blue-400 to-purple-500 text-white px-6 py-4 rounded-lg shadow-lg cursor-move hover:scale-102 transition-transform flex items-center gap-3"
                          >
                            <span className="text-2xl font-bold">{index + 1}</span>
                            <span className="text-lg font-semibold">{item.content}</span>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            )}

            <div className="flex gap-3 justify-center mt-6">
              <Button onClick={resetLevel} variant="outline">
                <RotateCcw className="mr-2 w-4 h-4" /> Reset
              </Button>
              <Button 
                onClick={checkAnswer}
                className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
              >
                Cek Jawaban
              </Button>
            </div>
          </Card>
        </div>
      </DragDropContext>
    </div>
  );
}