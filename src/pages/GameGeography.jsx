import React, { useState, useEffect } from 'react';
import useSchoolJenjang from '@/hooks/useSchoolJenjang';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/ui/PageHeader';
import StudentBackButton from '@/components/student/StudentBackButton';

const generateGeographyQuestions = () => {
  const sdQuestions = [
    { question: 'Bendera negara mana ini? 🇮🇩', options: ['Malaysia', 'Indonesia', 'Singapura', 'Brunei'], correct: 1, level: 'SD' },
    { question: 'Ibu kota Indonesia adalah?', options: ['Surabaya', 'Jakarta', 'Bandung', 'Medan'], correct: 1, level: 'SD' },
    { question: 'Ibu kota dari Jepang adalah?', options: ['Osaka', 'Kyoto', 'Tokyo', 'Yokohama'], correct: 2, level: 'SD' },
    { question: 'Bendera negara mana ini? 🇹🇭', options: ['Vietnam', 'Thailand', 'Laos', 'Myanmar'], correct: 1, level: 'SD' },
    { question: 'Negara terbesar di Asia Tenggara adalah?', options: ['Vietnam', 'Thailand', 'Indonesia', 'Filipina'], correct: 2, level: 'SD' },
    { question: 'Ibu kota Malaysia adalah?', options: ['Georgetown', 'Kuala Lumpur', 'Johor Baharu', 'Selangor'], correct: 1, level: 'SD' },
    { question: 'Bendera negara mana ini? 🇵🇭', options: ['Indonesia', 'Filipina', 'Malaysia', 'Brunei'], correct: 1, level: 'SD' },
    { question: 'Ibu kota Singapura adalah?', options: ['Changi', 'Marina Bay', 'Singapura', 'Bedok'], correct: 2, level: 'SD' },
    { question: 'Bendera negara mana ini? 🇲🇾', options: ['Indonesia', 'Malaysia', 'Brunei', 'Singapura'], correct: 1, level: 'SD' },
    { question: 'Ibu kota Vietnam adalah?', options: ['Ho Chi Minh City', 'Da Nang', 'Hanoi', 'Hai Phong'], correct: 2, level: 'SD' },
    { question: 'Bangkok adalah ibu kota negara apa?', options: ['Vietnam', 'Laos', 'Thailand', 'Myanmar'], correct: 2, level: 'SD' },
    { question: 'Berapa jumlah negara anggota ASEAN?', options: ['8', '9', '10', '11'], correct: 2, level: 'SD' },
  ];

  const smpQuestions = [
    { question: 'Ibu kota Australia?', options: ['Sydney', 'Melbourne', 'Canberra', 'Brisbane'], correct: 2, level: 'SMP' },
    { question: 'Ibu kota Kanada?', options: ['Toronto', 'Montreal', 'Ottawa', 'Vancouver'], correct: 2, level: 'SMP' },
    { question: 'Ibu kota Brazil?', options: ['Rio de Janeiro', 'São Paulo', 'Brasília', 'Salvador'], correct: 2, level: 'SMP' },
    { question: 'Ibu kota India?', options: ['Mumbai', 'Kolkata', 'New Delhi', 'Bangalore'], correct: 2, level: 'SMP' },
    { question: 'Ibu kota Jerman?', options: ['Munich', 'Frankfurt', 'Berlin', 'Hamburg'], correct: 2, level: 'SMP' },
    { question: 'Ibu kota Italia?', options: ['Milan', 'Venice', 'Roma', 'Florence'], correct: 2, level: 'SMP' },
    { question: 'Ibu kota Mesir?', options: ['Alexandria', 'Giza', 'Cairo', 'Luxor'], correct: 2, level: 'SMP' },
    { question: 'Ibu kota Jepang adalah?', options: ['Osaka', 'Kyoto', 'Tokyo', 'Yokohama'], correct: 2, level: 'SMP' },
    { question: 'Ibu kota Korea Selatan?', options: ['Busan', 'Incheon', 'Seoul', 'Daegu'], correct: 2, level: 'SMP' },
    { question: 'Ibu kota China?', options: ['Shanghai', 'Guangzhou', 'Beijing', 'Shenzhen'], correct: 2, level: 'SMP' },
    { question: 'Ibu kota Turki?', options: ['Istanbul', 'Izmir', 'Ankara', 'Antalya'], correct: 2, level: 'SMP' },
    { question: 'Sungai terpanjang di Asia Tenggara adalah?', options: ['Sungai Mekong', 'Sungai Kapuas', 'Sungai Irrawaddy', 'Sungai Chao Phraya'], correct: 0, level: 'SMP' },
    { question: 'Negara mana yang memiliki Angkor Wat?', options: ['Thailand', 'Vietnam', 'Kamboja', 'Laos'], correct: 2, level: 'SMP' },
    { question: 'Gunung tertinggi di Asia Tenggara adalah?', options: ['Kinabalu', 'Kerinci', 'Semeru', 'Puncak Jaya'], correct: 0, level: 'SMP' },
  ];

  const smaQuestions = [
    { question: 'Ibukota Amerika Serikat adalah?', options: ['New York', 'Los Angeles', 'Washington D.C.', 'Chicago'], correct: 2, level: 'SMA' },
    { question: 'Ibukota Rusia adalah?', options: ['St. Petersburg', 'Novosibirsk', 'Moskow', 'Kazan'], correct: 2, level: 'SMA' },
    { question: 'Samudra terbesar di dunia adalah?', options: ['Atlantik', 'Hindia', 'Arktik', 'Pasifik'], correct: 3, level: 'SMA' },
    { question: 'Negara terbesar di dunia berdasarkan luas wilayah adalah?', options: ['China', 'Amerika Serikat', 'Rusia', 'Kanada'], correct: 2, level: 'SMA' },
    { question: 'Gunung tertinggi di dunia adalah?', options: ['K2', 'Kangchenjunga', 'Everest', 'Lhotse'], correct: 2, level: 'SMA' },
    { question: 'Sungai terpanjang di Afrika adalah?', options: ['Kongo', 'Niger', 'Nil', 'Zambezi'], correct: 2, level: 'SMA' },
    { question: 'Pulau terbesar di dunia adalah?', options: ['Borneo', 'New Guinea', 'Greenland', 'Madagaskar'], correct: 2, level: 'SMA' },
    { question: 'Terusan yang menghubungkan Laut Merah dan Laut Mediterania adalah?', options: ['Panama', 'Suez', 'Kiel', 'Korintus'], correct: 1, level: 'SMA' },
    { question: 'Gurun terbesar di dunia adalah?', options: ['Sahara', 'Gobi', 'Antartika', 'Arabia'], correct: 2, level: 'SMA' },
    { question: 'Pegunungan Himalaya terbentang di negara mana?', options: ['Hanya India', 'India, Nepal, Bhutan, China, Pakistan', 'Hanya Nepal', 'India dan China saja'], correct: 1, level: 'SMA' },
    { question: 'Ibukota Ukraina adalah?', options: ['Lviv', 'Odesa', 'Kyiv', 'Kharkiv'], correct: 2, level: 'SMA' },
    { question: 'Negara kepulauan Pasifik terkecil di dunia adalah?', options: ['Fiji', 'Tonga', 'Nauru', 'Tuvalu'], correct: 2, level: 'SMA' },
    { question: 'Titik terendah di permukaan bumi adalah?', options: ['Danau Titicaca', 'Danau Kaspia', 'Laut Mati', 'Palung Mariana'], correct: 2, level: 'SMA' },
    { question: 'Negara dengan populasi terbesar di Afrika adalah?', options: ['Mesir', 'Ethiopia', 'DR Kongo', 'Nigeria'], correct: 3, level: 'SMA' },
    { question: 'Iklim di sekitar Khatulistiwa umumnya bersifat?', options: ['Dingin dan kering', 'Panas dan kering', 'Panas dan lembab/hujan', 'Sejuk dan basah'], correct: 2, level: 'SMA' },
    { question: 'Palung Mariana yang merupakan titik terdalam samudra berada di?', options: ['Samudra Atlantik', 'Samudra Hindia', 'Samudra Arktik', 'Samudra Pasifik'], correct: 3, level: 'SMA' },
    { question: 'Ibu kota Kazakhstan adalah?', options: ['Almaty', 'Shymkent', 'Astana (Nur-Sultan)', 'Karaganda'], correct: 2, level: 'SMA' },
    { question: 'Negara di Afrika yang tidak pernah dijajah secara resmi adalah?', options: ['Nigeria', 'Etiopia', 'Ghana', 'Senegal'], correct: 1, level: 'SMA' },
    { question: 'Ibu kota Uzbekistan adalah?', options: ['Samarkand', 'Bukhara', 'Namangan', 'Tashkent'], correct: 3, level: 'SMA' },
    { question: 'Fenomena La Nina menyebabkan?', options: ['Suhu permukaan laut lebih hangat di Pasifik Timur', 'Suhu permukaan laut lebih dingin dari normal di Pasifik Timur', 'Kekeringan parah di seluruh dunia', 'Musim dingin lebih hangat'], correct: 1, level: 'SMA' },
    { question: 'Zona ekonomi eksklusif (ZEE) suatu negara memiliki batas sejauh?', options: ['12 mil laut', '24 mil laut', '200 mil laut', '350 mil laut'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Georgia (negara di Kaukasus) adalah?', options: ['Batumi', 'Kutaisi', 'Tbilisi', 'Rustavi'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Azerbaijan adalah?', options: ['Ganja', 'Sumqayit', 'Baku', 'Mingachevir'], correct: 2, level: 'SMA' },
    { question: 'Garis Wallace memisahkan flora fauna?', options: ['Asia dan Australia (melalui Selat Lombok-Selat Makassar)', 'Eropa dan Asia', 'Amerika Utara dan Selatan', 'Afrika dan Asia'], correct: 0, level: 'SMA' },
    { question: 'Batas lempeng tektonik yang menyebabkan gempa dan gunung api di Indonesia adalah?', options: ['Lempeng Eurasia, Indo-Australia, dan Pasifik', 'Lempeng Afrika dan Eurasia', 'Lempeng Amerika dan Eurasia', 'Lempeng Indo-Australia saja'], correct: 0, level: 'SMA' },
    { question: 'Ibu kota Maroko adalah?', options: ['Casablanca', 'Fez', 'Marrakech', 'Rabat'], correct: 3, level: 'SMA' },
    { question: 'Ibu kota Aljazair adalah?', options: ['Oran', 'Constantine', 'Algiers', 'Annaba'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Tunisia adalah?', options: ['Sfax', 'Sousse', 'Tunis', 'Kairouan'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Libya adalah?', options: ['Benghazi', 'Misrata', 'Tripoli', 'Tobruk'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Mozambik adalah?', options: ['Beira', 'Nampula', 'Maputo', 'Quelimane'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Tanzania (resmi) adalah?', options: ['Dar es Salaam', 'Zanzibar', 'Dodoma', 'Arusha'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Zimbabwe adalah?', options: ['Bulawayo', 'Harare', 'Mutare', 'Gweru'], correct: 1, level: 'SMA' },
    { question: 'Ibu kota Senegal adalah?', options: ['Dakar', 'Thies', 'Kaolack', 'Ziguinchor'], correct: 0, level: 'SMA' },
    { question: 'Fenomena El Nino menyebabkan?', options: ['Suhu laut Pasifik Timur lebih dingin', 'Suhu laut Pasifik Timur lebih hangat dari normal', 'Banjir di Asia Tenggara', 'Musim dingin lebih dingin di Amerika Utara'], correct: 1, level: 'SMA' },
    { question: 'Ibu kota Kuwait adalah?', options: ['Jahra', 'Ahmadi', 'Kuwait City', 'Salmiya'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Qatar adalah?', options: ['Al Khor', 'Al Wakrah', 'Doha', 'Al Rayyan'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota UEA (Uni Emirat Arab) adalah?', options: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman'], correct: 1, level: 'SMA' },
    { question: 'Ibu kota Oman adalah?', options: ['Salalah', 'Sohar', 'Muscat', 'Nizwa'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Irak adalah?', options: ['Basra', 'Mosul', 'Baghdad', 'Kirkuk'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Suriah adalah?', options: ['Aleppo', 'Homs', 'Damascus', 'Latakia'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Lebanon adalah?', options: ['Tripoli', 'Sidon', 'Beirut', 'Tyre'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Yordania adalah?', options: ['Zarqa', 'Irbid', 'Amman', 'Aqaba'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Mongolia adalah?', options: ['Erdenet', 'Darkhan', 'Ulaanbaatar', 'Choibalsan'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Kyrgyzstan adalah?', options: ['Osh', 'Jalal-Abad', 'Bishkek', 'Karakol'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Tajikistan adalah?', options: ['Khujand', 'Kulob', 'Dushanbe', 'Qurghonteppa'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Turkmenistan adalah?', options: ['Turkmenbashi', 'Mary', 'Ashgabat', 'Dashoguz'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Kamboja adalah?', options: ['Siem Reap', 'Phnom Penh', 'Battambang', 'Sihanoukville'], correct: 1, level: 'SMA' },
    { question: 'Ibu kota Myanmar adalah?', options: ['Yangon', 'Mandalay', 'Naypyidaw', 'Bagan'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Papua Nugini adalah?', options: ['Lae', 'Mount Hagen', 'Port Moresby', 'Madang'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Fiji adalah?', options: ['Lautoka', 'Nadi', 'Suva', 'Ba'], correct: 2, level: 'SMA' },
    { question: 'Indeks Pembangunan Manusia (IPM/HDI) mengukur?', options: ['GDP per kapita saja', 'Harapan hidup, pendidikan, dan pendapatan per kapita', 'Pertumbuhan ekonomi', 'Tingkat korupsi'], correct: 1, level: 'SMA' },
    { question: 'Sesar Semangko memanjang di sepanjang?', options: ['Pulau Jawa', 'Pulau Sumatera', 'Pulau Kalimantan', 'Pulau Sulawesi'], correct: 1, level: 'SMA' },
    { question: 'Aliran angin yang berpengaruh pada iklim Indonesia adalah angin musim dari?', options: ['Utara dan Selatan bergantian', 'Barat dan Timur bergantian (muson)', 'Hanya dari barat saja', 'Hanya dari timur saja'], correct: 1, level: 'SMA' },
    { question: 'Ibu kota Ethiopia adalah?', options: ['Dire Dawa', 'Mekele', 'Addis Ababa', 'Gondar'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Ghana adalah?', options: ['Kumasi', 'Tamale', 'Accra', 'Cape Coast'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Nigeria adalah?', options: ['Lagos', 'Kano', 'Abuja', 'Ibadan'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Iran adalah?', options: ['Isfahan', 'Mashhad', 'Tehran', 'Tabriz'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Israel adalah?', options: ['Tel Aviv', 'Haifa', 'Yerusalem (Jerusalem)', 'Beersheba'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Afghanistan adalah?', options: ['Kandahar', 'Herat', 'Kabul', 'Mazar-i-Sharif'], correct: 2, level: 'SMA' },
    { question: 'Terusan Panama menghubungkan Samudra?', options: ['Atlantik dan Hindia', 'Pasifik dan Hindia', 'Atlantik dan Pasifik', 'Arktik dan Atlantik'], correct: 2, level: 'SMA' },
    { question: 'Gunung tertinggi di Afrika adalah?', options: ['Kilimanjaro', 'Kenya', 'Atlas', 'Ruwenzori'], correct: 0, level: 'SMA' },
    { question: 'Ibu kota Polandia adalah?', options: ['Krakow', 'Gdansk', 'Warsaw', 'Wroclaw'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Romania adalah?', options: ['Cluj-Napoca', 'Timisoara', 'Iasi', 'Bucharest'], correct: 3, level: 'SMA' },
    { question: 'Ibu kota Bulgaria adalah?', options: ['Plovdiv', 'Varna', 'Sofia', 'Burgas'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Serbia adalah?', options: ['Novi Sad', 'Nis', 'Belgrade', 'Kragujevac'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Finlandia adalah?', options: ['Tampere', 'Espoo', 'Helsinki', 'Turku'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Denmark adalah?', options: ['Aarhus', 'Odense', 'Copenhagen', 'Aalborg'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Venezuela adalah?', options: ['Maracaibo', 'Barquisimeto', 'Valencia', 'Caracas'], correct: 3, level: 'SMA' },
    { question: 'Ibu kota Kolombia adalah?', options: ['Medellin', 'Cali', 'Cartagena', 'Bogota'], correct: 3, level: 'SMA' },
    { question: 'Ibu kota Peru adalah?', options: ['Cusco', 'Arequipa', 'Lima', 'Trujillo'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Chili adalah?', options: ['Valparaiso', 'Concepcion', 'Santiago', 'Antofagasta'], correct: 2, level: 'SMA' },
    { question: 'Negara manakah yang merupakan anggota G7 dari Asia?', options: ['China', 'India', 'Jepang', 'Korea Selatan'], correct: 2, level: 'SMA' },
    { question: 'Apa nama peristiwa geologis ketika lempeng samudra menyelam di bawah lempeng benua?', options: ['Divergensi', 'Subduksi', 'Obduksi', 'Kolisi'], correct: 1, level: 'SMA' },
    { question: 'Sungai Volga mengalir di negara?', options: ['Ukraina', 'Kazakhstan', 'Rusia', 'Belarus'], correct: 2, level: 'SMA' },
    { question: 'Negara kepulauan terbesar di dunia berdasarkan jumlah pulau adalah?', options: ['Filipina', 'Jepang', 'Indonesia', 'Swedia'], correct: 2, level: 'SMA' },
    { question: 'Puncak tertinggi di Andes adalah?', options: ['Chimborazo', 'Huascaran', 'Aconcagua', 'Ojos del Salado'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Portugal adalah?', options: ['Porto', 'Faro', 'Braga', 'Lisbon'], correct: 3, level: 'SMA' },
    { question: 'Ibu kota Belgia adalah?', options: ['Antwerp', 'Ghent', 'Brussels', 'Bruges'], correct: 2, level: 'SMA' },
    { question: 'Ibu kota Austria adalah?', options: ['Graz', 'Salzburg', 'Innsbruck', 'Vienna'], correct: 3, level: 'SMA' },
    { question: 'Ibu kota Selandia Baru adalah?', options: ['Auckland', 'Christchurch', 'Wellington', 'Hamilton'], correct: 2, level: 'SMA' },
    { question: 'Selat Malaka menghubungkan Samudra Hindia dan?', options: ['Laut China Selatan', 'Samudra Pasifik', 'Laut Jawa', 'Laut Andaman'], correct: 0, level: 'SMA' },
  ];

  return [...sdQuestions, ...smpQuestions, ...smaQuestions];
};

const allQuestions = generateGeographyQuestions();

const filterByJenjang = (questions, jenjang) => {
  const filtered = questions.filter(q => q.level === jenjang);
  return filtered.length >= 10 ? filtered : questions;
};

export default function GameGeography() {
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
    return <><StudentBackButton /><PageHeader title="🌍 Geografi & Bendera" description="Pelajari geografi dan bendera dunia" /></>;
  }

  if (showScore) {
    return (
      <div>
        <StudentBackButton />
        <PageHeader title="🌍 Geografi & Bendera" description="Pelajari geografi dan bendera dunia" />
        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-8 text-center">
            <div className="text-6xl mb-4">🌏</div>
            <h2 className="text-3xl font-bold mb-4">Luar Biasa!</h2>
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
      <PageHeader title="🌍 Geografi & Bendera" description="Pelajari geografi dan bendera dunia" />
      
      <Card className="max-w-2xl mx-auto mb-6">
        <CardContent className="p-6">
          <div className="flex justify-between mb-4">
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
          <h2 className="text-3xl font-bold mb-6 text-center">{q.question}</h2>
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