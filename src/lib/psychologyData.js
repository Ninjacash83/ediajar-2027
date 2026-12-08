// Data dan konstanta untuk Tes Kecerdasan Majemuk (Multiple Intelligences)
import { PSYCHOLOGY_QUESTIONS_SD, PSYCHOLOGY_QUESTIONS_SMP, PSYCHOLOGY_QUESTIONS_SMA } from './psychologyQuestions';

export const ASPECTS = [
  {
    name: 'Linguistik',
    short: 'Bahasa',
    color: '#3b82f6',
    icon: '📖',
    description: 'Kemampuan menggunakan kata-kata dan bahasa secara efektif, baik secara lisan maupun tulisan.',
    strengths: 'Membaca, menulis, bercerita, berdebat, dan menghafal kata-kata.',
    recommendations: 'Belajar dengan membaca buku, menulis rangkuman, diskusi, dan menggunakan jurnal.',
  },
  {
    name: 'Logis-Matematis',
    short: 'Logika',
    color: '#10b981',
    icon: '🔢',
    description: 'Kemampuan berpikir analitis, numerik, dan memecahkan masalah secara logis.',
    strengths: 'Matematika, sains, pemecahan masalah, pola berpikir, dan analisis data.',
    recommendations: 'Belajar dengan diagram, rumus, eksperimen, dan latihan soal logika.',
  },
  {
    name: 'Spasial-Visual',
    short: 'Visual',
    color: '#8b5cf6',
    icon: '🎨',
    description: 'Kemampuan memvisualisasikan dan memahami ruang, gambar, dan bentuk.',
    strengths: 'Menggambar, mendesain, membaca peta, dan membayangkan objek 3D.',
    recommendations: 'Belajar dengan mind map, gambar, diagram, video, dan visualisasi warna.',
  },
  {
    name: 'Kinestetik',
    short: 'Gerak',
    color: '#f59e0b',
    icon: '🏃',
    description: 'Kemampuan menggunakan tubuh untuk menyelesaikan tugas dan mengekspresikan diri.',
    strengths: 'Olahraga, menari, kerajinan tangan, dan belajar melalui praktik langsung.',
    recommendations: 'Belajar dengan role-play, praktikum, gerakan tubuh, dan aktivitas hands-on.',
  },
  {
    name: 'Musikal',
    short: 'Musik',
    color: '#ec4899',
    icon: '🎵',
    description: 'Kemampuan memahami, menciptakan, dan mengapresiasi musik dan ritme.',
    strengths: 'Menyanyi, bermain alat musik, menghafal melodi, dan peka terhadap ritme.',
    recommendations: 'Belajar dengan musik latar, ritme, lagu pengingat, dan asosiasi nada.',
  },
  {
    name: 'Interpersonal',
    short: 'Sosial',
    color: '#06b6d4',
    icon: '🤝',
    description: 'Kemampuan memahami dan berinteraksi secara efektif dengan orang lain.',
    strengths: 'Kepemimpinan, komunikasi, empati, kerja sama tim, dan mediasi konflik.',
    recommendations: 'Belajar dengan diskusi kelompok, presentasi, tutor sebaya, dan kolaborasi.',
  },
  {
    name: 'Intrapersonal',
    short: 'Diri',
    color: '#ef4444',
    icon: '🧘',
    description: 'Kemampuan memahami diri sendiri, emosi, tujuan, dan motivasi internal.',
    strengths: 'Refleksi diri, manajemen emosi, kemandirian, dan perencanaan tujuan.',
    recommendations: 'Belajar secara mandiri, jurnal reflektif, goal setting, dan meditasi.',
  },
  {
    name: 'Naturalis',
    short: 'Alam',
    color: '#22c55e',
    icon: '🌿',
    description: 'Kemampuan mengenali dan mengklasifikasi flora, fauna, dan fenomena alam.',
    strengths: 'Mengamati alam, berkebun, mengidentifikasi spesies, dan peduli lingkungan.',
    recommendations: 'Belajar di luar ruangan, observasi alam, praktikum biologi, dan proyek lingkungan.',
  },
  {
    name: 'Eksistensial',
    short: 'Filosofis',
    color: '#6366f1',
    icon: '🔮',
    description: 'Kemampuan merenungkan pertanyaan besar tentang kehidupan, eksistensi, dan makna.',
    strengths: 'Berpikir filosofis, refleksi spiritual, diskusi etika, dan pemahaman nilai.',
    recommendations: 'Belajar dengan diskusi terbuka, refleksi mendalam, studi kasus etika, dan jurnal.',
  },
];

export const ASPECT_NAMES = ASPECTS.map(a => a.name);

export const SCALE_OPTIONS = [
  { value: 1, label: 'Sangat Tidak Setuju' },
  { value: 2, label: 'Tidak Setuju' },
  { value: 3, label: 'Netral' },
  { value: 4, label: 'Setuju' },
  { value: 5, label: 'Sangat Setuju' },
];

// Soal default untuk jenjang SD (dibuat lebih sederhana untuk anak SD/MI)
export const DEFAULT_QUESTIONS_SD = [
  { teks_soal: 'Saya suka membaca buku bergambar atau cerita bergambar.', aspek: 'Linguistik', jenjang: 'SD' },
  { teks_soal: 'Saya senang menceritakan apa yang saya lihat atau alami.', aspek: 'Linguistik', jenjang: 'SD' },
  { teks_soal: 'Saya suka menggambar angka atau bentuk-bentuk.', aspek: 'Logis-Matematis', jenjang: 'SD' },
  { teks_soal: 'Saya suka menghitung mainan atau benda di sekitar saya.', aspek: 'Logis-Matematis', jenjang: 'SD' },
  { teks_soal: 'Saya suka menggambar dan mewarnai.', aspek: 'Spasial-Visual', jenjang: 'SD' },
  { teks_soal: 'Saya bisa membayangkan bentuk dari balok atau puzzle.', aspek: 'Spasial-Visual', jenjang: 'SD' },
  { teks_soal: 'Saya suka bermain lompat-lompatan atau berlari.', aspek: 'Kinestetik', jenjang: 'SD' },
  { teks_soal: 'Saya belajar sesuatu dengan praktik langsung.', aspek: 'Kinestetik', jenjang: 'SD' },
  { teks_soal: 'Saya suka menyanyi atau mendengarkan lagu.', aspek: 'Musikal', jenjang: 'SD' },
  { teks_soal: 'Saya mudah mengingat melodi lagu favorit saya.', aspek: 'Musikal', jenjang: 'SD' },
  { teks_soal: 'Saya senang bermain bersama teman-teman.', aspek: 'Interpersonal', jenjang: 'SD' },
  { teks_soal: 'Saya suka membantu teman yang kesulitan.', aspek: 'Interpersonal', jenjang: 'SD' },
  { teks_soal: 'Saya tahu apa yang saya suka dan tidak suka.', aspek: 'Intrapersonal', jenjang: 'SD' },
  { teks_soal: 'Saya suka menceritakan perasaan saya kepada orang tua.', aspek: 'Intrapersonal', jenjang: 'SD' },
  { teks_soal: 'Saya suka bermain di taman atau kebun.', aspek: 'Naturalis', jenjang: 'SD' },
  { teks_soal: 'Saya suka mengamati hewan atau tanaman.', aspek: 'Naturalis', jenjang: 'SD' },
];

export const DEFAULT_QUESTIONS = [
  // Linguistik
  { teks_soal: 'Saya suka membaca buku, novel, atau majalah.', aspek: 'Linguistik' },
  { teks_soal: 'Saya menikmati permainan kata seperti teka-teki silang atau scrabble.', aspek: 'Linguistik' },
  { teks_soal: 'Saya mudah mengingat kata-kata baru, kutipan, atau istilah.', aspek: 'Linguistik' },
  { teks_soal: 'Saya suka menulis cerita, puisi, atau diary.', aspek: 'Linguistik' },
  { teks_soal: 'Saya menikmati berdebat atau menyampaikan pendapat secara lisan.', aspek: 'Linguistik' },
  { teks_soal: 'Saya bisa menjelaskan sesuatu dengan kata-kata yang jelas dan terstruktur.', aspek: 'Linguistik' },
  { teks_soal: 'Saya senang menceritakan kembali isi buku atau film yang sudah saya baca/tonton.', aspek: 'Linguistik' },
  { teks_soal: 'Saya mudah menangkap humor berbasis permainan kata atau plesetan.', aspek: 'Linguistik' },
  // Logis-Matematis
  { teks_soal: 'Saya suka menghitung angka atau memecahkan masalah logika.', aspek: 'Logis-Matematis' },
  { teks_soal: 'Saya tertarik dengan pola, urutan, atau eksperimen sains.', aspek: 'Logis-Matematis' },
  { teks_soal: 'Saya merasa mudah memahami rumus atau konsep abstrak.', aspek: 'Logis-Matematis' },
  { teks_soal: 'Saya suka permainan yang melibatkan strategi seperti catur atau puzzle logika.', aspek: 'Logis-Matematis' },
  { teks_soal: 'Saya cenderung berpikir sebab-akibat dalam setiap masalah.', aspek: 'Logis-Matematis' },
  { teks_soal: 'Saya menikmati menganalisis data, grafik, atau statistik.', aspek: 'Logis-Matematis' },
  { teks_soal: 'Saya suka mencari pola atau urutan dalam deretan angka atau simbol.', aspek: 'Logis-Matematis' },
  { teks_soal: 'Saya merasa tertantang menyelesaikan soal matematika yang sulit.', aspek: 'Logis-Matematis' },
  // Spasial-Visual
  { teks_soal: 'Saya suka menggambar, melukis, atau memotret.', aspek: 'Spasial-Visual' },
  { teks_soal: 'Saya mudah membaca peta, diagram, atau denah.', aspek: 'Spasial-Visual' },
  { teks_soal: 'Saya sering membayangkan sesuatu dalam bentuk gambar atau visual.', aspek: 'Spasial-Visual' },
  { teks_soal: 'Saya lebih mudah memahami penjelasan yang disertai gambar atau diagram.', aspek: 'Spasial-Visual' },
  { teks_soal: 'Saya suka merancang atau mendesain sesuatu (ruangan, poster, dll).', aspek: 'Spasial-Visual' },
  { teks_soal: 'Saya bisa membayangkan bagaimana benda terlihat dari berbagai sudut.', aspek: 'Spasial-Visual' },
  { teks_soal: 'Saya peka terhadap warna, bentuk, dan tata letak visual.', aspek: 'Spasial-Visual' },
  { teks_soal: 'Saya suka menyusun puzzle, balok, atau model 3D.', aspek: 'Spasial-Visual' },
  // Kinestetik
  { teks_soal: 'Saya suka berolahraga, menari, atau aktivitas fisik.', aspek: 'Kinestetik' },
  { teks_soal: 'Saya lebih mudah belajar jika mempraktikkan langsung (hands-on).', aspek: 'Kinestetik' },
  { teks_soal: 'Saya sering merasa tidak tenang jika harus duduk diam terlalu lama.', aspek: 'Kinestetik' },
  { teks_soal: 'Saya mahir menggunakan tangan untuk membuat kerajinan atau memperbaiki benda.', aspek: 'Kinestetik' },
  { teks_soal: 'Saya belajar gerakan baru (olahraga/tarian) dengan cepat.', aspek: 'Kinestetik' },
  { teks_soal: 'Saya menggunakan gerakan tubuh saat menjelaskan sesuatu.', aspek: 'Kinestetik' },
  { teks_soal: 'Saya menikmati kegiatan outdoor seperti mendaki, bersepeda, atau berkemah.', aspek: 'Kinestetik' },
  { teks_soal: 'Saya lebih ingat sesuatu jika saya melakukan aksi fisik terkait.', aspek: 'Kinestetik' },
  // Musikal
  { teks_soal: 'Saya sering bersenandung atau mengetukkan jari mengikuti irama.', aspek: 'Musikal' },
  { teks_soal: 'Saya mudah mengingat nada lagu atau melodi tertentu.', aspek: 'Musikal' },
  { teks_soal: 'Musik sering membantu saya fokus atau belajar.', aspek: 'Musikal' },
  { teks_soal: 'Saya bisa memainkan alat musik atau ingin belajar memainkannya.', aspek: 'Musikal' },
  { teks_soal: 'Saya peka terhadap ritme, tempo, atau ketukan.', aspek: 'Musikal' },
  { teks_soal: 'Saya bisa membedakan nada yang salah saat orang lain bernyanyi.', aspek: 'Musikal' },
  { teks_soal: 'Saya suka menciptakan atau memodifikasi lirik lagu.', aspek: 'Musikal' },
  { teks_soal: 'Suara atau musik tertentu memengaruhi suasana hati saya.', aspek: 'Musikal' },
  // Interpersonal
  { teks_soal: 'Saya senang bekerja atau berdiskusi dalam kelompok.', aspek: 'Interpersonal' },
  { teks_soal: 'Saya bisa merasakan perasaan atau suasana hati orang lain dengan mudah.', aspek: 'Interpersonal' },
  { teks_soal: 'Saya suka memimpin atau membantu orang lain menyelesaikan masalah.', aspek: 'Interpersonal' },
  { teks_soal: 'Saya mudah beradaptasi saat berada di lingkungan baru bersama orang baru.', aspek: 'Interpersonal' },
  { teks_soal: 'Saya sering menjadi tempat curhat teman-teman.', aspek: 'Interpersonal' },
  { teks_soal: 'Saya bisa menengahi pertikaian antar teman dengan baik.', aspek: 'Interpersonal' },
  { teks_soal: 'Saya menikmati kegiatan sosial seperti kepanitiaan atau organisasi.', aspek: 'Interpersonal' },
  { teks_soal: 'Saya bisa membaca ekspresi wajah dan bahasa tubuh orang lain.', aspek: 'Interpersonal' },
  // Intrapersonal
  { teks_soal: 'Saya lebih suka bekerja atau belajar sendirian.', aspek: 'Intrapersonal' },
  { teks_soal: 'Saya sering memikirkan tentang kelebihan dan kekurangan diri sendiri.', aspek: 'Intrapersonal' },
  { teks_soal: 'Saya merasa tenang jika menghabiskan waktu untuk merenung sendiri.', aspek: 'Intrapersonal' },
  { teks_soal: 'Saya punya tujuan dan rencana hidup yang jelas.', aspek: 'Intrapersonal' },
  { teks_soal: 'Saya bisa mengendalikan emosi saya saat menghadapi tekanan.', aspek: 'Intrapersonal' },
  { teks_soal: 'Saya tahu apa yang membuat saya termotivasi atau bersemangat.', aspek: 'Intrapersonal' },
  { teks_soal: 'Saya suka menulis jurnal atau catatan pribadi tentang perasaan saya.', aspek: 'Intrapersonal' },
  { teks_soal: 'Saya bisa mengevaluasi diri sendiri tanpa bergantung pada pendapat orang lain.', aspek: 'Intrapersonal' },
  // Naturalis
  { teks_soal: 'Saya suka menghabiskan waktu di luar ruangan atau berkebun.', aspek: 'Naturalis' },
  { teks_soal: 'Saya tertarik mempelajari hewan, tanaman, atau fenomena alam.', aspek: 'Naturalis' },
  { teks_soal: 'Saya peduli dengan pelestarian lingkungan hidup.', aspek: 'Naturalis' },
  { teks_soal: 'Saya bisa mengenali jenis-jenis tanaman atau hewan dengan mudah.', aspek: 'Naturalis' },
  { teks_soal: 'Saya senang mengamati perubahan cuaca, langit, atau musim.', aspek: 'Naturalis' },
  { teks_soal: 'Saya suka mengoleksi benda-benda alam seperti batu atau daun.', aspek: 'Naturalis' },
  { teks_soal: 'Saya merasa nyaman dan tenang saat berada di alam terbuka.', aspek: 'Naturalis' },
  { teks_soal: 'Saya tertarik dengan isu seperti pemanasan global atau konservasi.', aspek: 'Naturalis' },
  // Eksistensial
  { teks_soal: 'Saya sering bertanya tentang tujuan hidup atau makna keberadaan.', aspek: 'Eksistensial' },
  { teks_soal: 'Saya suka merenungkan nilai-nilai moral atau pertanyaan filosofis.', aspek: 'Eksistensial' },
  { teks_soal: 'Saya tertarik membahas hal-hal spiritual atau hakikat manusia.', aspek: 'Eksistensial' },
  { teks_soal: 'Saya suka mendiskusikan isu etika atau moral dengan orang lain.', aspek: 'Eksistensial' },
  { teks_soal: 'Saya serang memikirkan apa yang terjadi setelah kematian.', aspek: 'Eksistensial' },
  { teks_soal: 'Saya tertarik mempelajari berbagai agama atau keyakinan.', aspek: 'Eksistensial' },
  { teks_soal: 'Saya merasa hidup ini memiliki tujuan yang lebih besar dari sekadar eksis.', aspek: 'Eksistensial' },
  { teks_soal: 'Saya suka merenungkan pertanyaan seperti "siapa diri saya sebenarnya?"', aspek: 'Eksistensial' },
];

// Ambil soal default berdasarkan jenjang (72 soal per jenjang)
export function getQuestionsByJenjang(jenjang) {
  if (!jenjang || jenjang === 'all') return [...PSYCHOLOGY_QUESTIONS_SD, ...PSYCHOLOGY_QUESTIONS_SMP, ...PSYCHOLOGY_QUESTIONS_SMA];
  if (jenjang === 'SD') return PSYCHOLOGY_QUESTIONS_SD;
  if (jenjang === 'SMP') return PSYCHOLOGY_QUESTIONS_SMP;
  if (jenjang === 'SMA') return PSYCHOLOGY_QUESTIONS_SMA;
  return PSYCHOLOGY_QUESTIONS_SMP; // fallback
}

// Hitung skor per aspek dari jawaban siswa
export function calculateScores(questions, answers) {
  const scores = {};
  const counts = {};

  ASPECT_NAMES.forEach(a => {
    scores[a] = 0;
    counts[a] = 0;
  });

  questions.forEach((q, i) => {
    const ans = answers[i] || 0;
    scores[q.aspek] = (scores[q.aspek] || 0) + ans;
    counts[q.aspek] = (counts[q.aspek] || 0) + 1;
  });

  // Rata-rata per aspek (skala 1-5), lalu konversi ke persentase
  const result = {};
  ASPECT_NAMES.forEach(a => {
    const avg = counts[a] > 0 ? scores[a] / counts[a] : 0;
    result[a] = Math.round((avg / 5) * 100);
  });

  return result;
}

// Tentukan level berdasarkan persentase skor
export function getScoreLevel(percentage) {
  if (percentage >= 80) return { label: 'Sangat Dominan', color: '#16a34a', class: 'bg-green-100 text-green-700 border-green-300' };
  if (percentage >= 60) return { label: 'Dominan', color: '#2563eb', class: 'bg-blue-100 text-blue-700 border-blue-300' };
  if (percentage >= 40) return { label: 'Cukup', color: '#d97706', class: 'bg-amber-100 text-amber-700 border-amber-300' };
  return { label: 'Perlu Pengembangan', color: '#dc2626', class: 'bg-red-100 text-red-700 border-red-300' };
}

// Buat analisis lengkap per aspek
export function generateAnalysis(scores) {
  const sorted = ASPECT_NAMES
    .map(name => ({ name, score: scores[name] || 0 }))
    .sort((a, b) => b.score - a.score);

  const dominant = sorted[0];
  const weakest = sorted[sorted.length - 1];

  const perAspect = ASPECT_NAMES.map(name => {
    const aspect = ASPECTS.find(a => a.name === name);
    const score = scores[name] || 0;
    const level = getScoreLevel(score);
    return {
      aspek: name,
      skor: score,
      level: level.label,
      icon: aspect.icon,
      color: aspect.color,
      deskripsi: aspect.description,
      kekuatan: aspect.strengths,
      rekomendasi: aspect.recommendations,
    };
  });

  return {
    perAspect,
    dominant: dominant.name,
    weakest: weakest.name,
    summary: `Berdasarkan hasil tes, kecerdasan yang paling dominan adalah ${dominant.name} dengan skor ${dominant.score}%, sedangkan aspek yang perlu lebih banyak dikembangkan adalah ${weakest.name} dengan skor ${weakest.score}%.`,
  };
}

export function getAspectInfo(name) {
  return ASPECTS.find(a => a.name === name) || null;
}