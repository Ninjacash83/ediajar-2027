import {
  Sunrise, Sparkles, Dumbbell, Apple, BookOpen, HeartHandshake, Moon,
  BookHeart, Church, Cross, HandHeart, Flame, Flower2, MoonStar, Landmark,
} from 'lucide-react';

export const AGAMA_OPTIONS = [
  'Islam',
  'Kristen',
  'Katolik',
  'Hindu',
  'Buddha',
  'Khonghucu',
  'Penghayat Kepercayaan',
];

export const HABIT_ICONS = {
  sunrise: Sunrise,
  sparkles: Sparkles,
  dumbbell: Dumbbell,
  apple: Apple,
  book: BookOpen,
  handshake: HeartHandshake,
  moon: Moon,
  bookheart: BookHeart,
  moonstar: MoonStar,
  church: Church,
  cross: Cross,
  handheart: HandHeart,
  flame: Flame,
  lotus: Flower2,
  landmark: Landmark,
};

// Pilihan ikon pada Master 7 KAIH — ikon religi diletakkan paling atas
export const HABIT_ICON_OPTIONS = [
  { value: 'bookheart', label: 'kitab_hati — Kitab & Hati (religi)' },
  { value: 'moonstar', label: 'bulan_bintang — Bulan & Bintang (religi)' },
  { value: 'church', label: 'rumah_ibadah — Rumah Ibadah (religi)' },
  { value: 'cross', label: 'salib — Salib (religi)' },
  { value: 'lotus', label: 'lotus — Meditasi & Ketenangan (religi)' },
  { value: 'flame', label: 'nyala — Semangat Spiritual (religi)' },
  { value: 'landmark', label: 'ibadah — Ibadah & Refleksi' },
  { value: 'handheart', label: 'peduli — Peduli Sesama' },
  { value: 'sunrise', label: 'bangun_pagi — Bangun Pagi' },
  { value: 'sparkles', label: 'karakter — Karakter' },
  { value: 'dumbbell', label: 'olahraga — Olahraga' },
  { value: 'apple', label: 'makan_sehat — Makan Sehat' },
  { value: 'book', label: 'belajar — Belajar' },
  { value: 'handshake', label: 'bermasyarakat — Bermasyarakat' },
  { value: 'moon', label: 'tidur — Tidur Cepat' },
];

export const HABIT_STYLES = {
  emerald: { grad: 'from-emerald-500 to-teal-600', soft: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200', bar: 'bg-emerald-500' },
  teal: { grad: 'from-teal-500 to-cyan-600', soft: 'bg-teal-50', text: 'text-teal-700', ring: 'ring-teal-200', bar: 'bg-teal-500' },
  amber: { grad: 'from-amber-500 to-orange-600', soft: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-200', bar: 'bg-amber-500' },
  orange: { grad: 'from-orange-500 to-rose-500', soft: 'bg-orange-50', text: 'text-orange-700', ring: 'ring-orange-200', bar: 'bg-orange-500' },
  blue: { grad: 'from-blue-500 to-indigo-600', soft: 'bg-blue-50', text: 'text-blue-700', ring: 'ring-blue-200', bar: 'bg-blue-500' },
  rose: { grad: 'from-rose-500 to-pink-600', soft: 'bg-rose-50', text: 'text-rose-700', ring: 'ring-rose-200', bar: 'bg-rose-500' },
  violet: { grad: 'from-violet-500 to-purple-600', soft: 'bg-violet-50', text: 'text-violet-700', ring: 'ring-violet-200', bar: 'bg-violet-500' },
};

// Master awal 7 Kebiasaan Anak Indonesia Hebat (bisa diubah admin di menu Master 7 KAIH)
export const HABIT_SEED = [
  {
    kode: 'bangun_pagi', nama: 'Bangun Pagi', urutan: 1, ikon: 'sunrise', warna: 'amber',
    deskripsi: 'Memulai hari lebih awal dengan disiplin dan persiapan yang baik.',
    target_harian: 1, target_mingguan: 7,
    indikator: ['Bangun sesuai waktu', 'Disiplin waktu', 'Merapikan tempat tidur', 'Persiapan sekolah', 'Memulai aktivitas positif'],
  },
  {
    kode: 'beribadah', nama: 'Beribadah', urutan: 2, ikon: 'bookheart', warna: 'teal',
    deskripsi: 'Menumbuhkan spiritualitas dan refleksi diri sesuai agama serta keyakinan siswa.',
    target_harian: 1, target_mingguan: 7,
    indikator: ['Ibadah sesuai agama dan keyakinan', 'Pembiasaan spiritual', 'Refleksi diri', 'Pengembangan nilai moral', 'Konsistensi menjalankan ajaran'],
    varian_indikator: [
      { agama: 'Islam', indikator: ['Salat lima waktu', 'Salat berjamaah', 'Mengaji / tilawah', 'Doa harian', 'Refleksi diri'] },
      { agama: 'Kristen', indikator: ['Doa pagi dan malam', 'Membaca Alkitab', 'Ibadah / persekutuan', 'Nyanyian pujian', 'Refleksi diri'] },
      { agama: 'Katolik', indikator: ['Doa pagi dan malam', 'Membaca Kitab Suci', 'Misa / ibadat', 'Doa Rosario', 'Refleksi diri'] },
      { agama: 'Hindu', indikator: ['Tri Sandhya', 'Membaca Weda / sloka', 'Yoga / meditasi', 'Persembahyangan', 'Refleksi diri'] },
      { agama: 'Buddha', indikator: ['Meditasi', 'Puja bakti', 'Membaca paritta', 'Perenungan dharma', 'Refleksi diri'] },
      { agama: 'Khonghucu', indikator: ['Sembahyang', 'Membaca kitab Sishu Wujing', 'Menghormati leluhur', 'Refleksi diri'] },
      { agama: 'Penghayat Kepercayaan', indikator: ['Doa sesuai keyakinan', 'Laku spiritual', 'Refleksi diri', 'Menghormati leluhur dan adat'] },
    ],
  },
  {
    kode: 'berolahraga', nama: 'Berolahraga', urutan: 3, ikon: 'dumbbell', warna: 'blue',
    deskripsi: 'Menjaga kebugaran tubuh melalui aktivitas fisik setiap hari.',
    target_harian: 1, target_mingguan: 5,
    indikator: ['Aktivitas fisik harian', 'Senam', 'Berjalan kaki', 'Permainan olahraga', 'Menjaga kebugaran'],
  },
  {
    kode: 'makan_sehat', nama: 'Makan Sehat dan Bergizi', urutan: 4, ikon: 'apple', warna: 'emerald',
    deskripsi: 'Membiasakan pola makan sehat, bergizi, dan cukup air putih.',
    target_harian: 1, target_mingguan: 7,
    indikator: ['Sarapan', 'Makan makanan bergizi', 'Minum air putih', 'Konsumsi buah dan sayur', 'Pola makan sehat'],
  },
  {
    kode: 'gemar_belajar', nama: 'Gemar Belajar', urutan: 5, ikon: 'book', warna: 'violet',
    deskripsi: 'Menumbuhkan kebiasaan membaca, belajar mandiri, dan eksplorasi pengetahuan.',
    target_harian: 1, target_mingguan: 6,
    indikator: ['Membaca', 'Belajar mandiri', 'Mengulang pelajaran', 'Literasi', 'Numerasi', 'Eksplorasi pengetahuan', 'Belajar keterampilan baru'],
  },
  {
    kode: 'bermasyarakat', nama: 'Bermasyarakat', urutan: 6, ikon: 'handshake', warna: 'orange',
    deskripsi: 'Peduli sesama, membantu orang tua, gotong royong, dan berbagi.',
    target_harian: 1, target_mingguan: 5,
    indikator: ['Membantu orang tua', 'Gotong royong', 'Menjaga kebersihan', 'Membantu teman', 'Peduli lingkungan', 'Berbagi', 'Berpartisipasi dalam kegiatan masyarakat'],
  },
  {
    kode: 'tidur_cepat', nama: 'Tidur Cepat', urutan: 7, ikon: 'moon', warna: 'rose',
    deskripsi: 'Menjaga waktu istirahat dan mengurangi penggunaan perangkat sebelum tidur.',
    target_harian: 1, target_mingguan: 7,
    indikator: ['Tidur tepat waktu', 'Mengurangi perangkat digital sebelum tidur', 'Menjaga waktu istirahat', 'Pola tidur sehat'],
  },
];

// Tema pembiasaan 11 bulan (contoh kalender tematik, dapat dikonfigurasi admin)
export const TEMA_11_BULAN = [
  { bulan_hijriah: 'Syawal', tema: 'Kembali Konsisten dalam Kebaikan' },
  { bulan_hijriah: "Dzulqa'dah", tema: 'Disiplin dan Tanggung Jawab' },
  { bulan_hijriah: 'Dzulhijjah', tema: 'Kepedulian dan Berbagi' },
  { bulan_hijriah: 'Muharram', tema: 'Refleksi dan Perbaikan Diri' },
  { bulan_hijriah: 'Safar', tema: 'Kemandirian dan Kedisiplinan' },
  { bulan_hijriah: 'Rabiul Awal', tema: 'Keteladanan dan Akhlak' },
  { bulan_hijriah: 'Rabiul Akhir', tema: 'Gemar Belajar' },
  { bulan_hijriah: 'Jumadil Awal', tema: 'Hidup Sehat' },
  { bulan_hijriah: 'Jumadil Akhir', tema: 'Peduli Lingkungan' },
  { bulan_hijriah: 'Rajab', tema: 'Penguatan Spiritual' },
  { bulan_hijriah: "Sya'ban", tema: 'Persiapan Menyambut Ramadan' },
];

export const KEGIATAN_RAMADAN = [
  { kode: 'puasa', nama: 'Puasa Ramadan', habit_kode: 'beribadah', deskripsi: 'Menjalankan puasa penuh satu hari' },
  { kode: 'sahur', nama: 'Sahur', habit_kode: 'makan_sehat', deskripsi: 'Makan sahur dengan gizi seimbang' },
  { kode: 'berbuka', nama: 'Berbuka', habit_kode: 'makan_sehat', deskripsi: 'Berbuka tepat waktu dan tidak berlebihan' },
  { kode: 'salat', nama: 'Salat Wajib & Tarawih', habit_kode: 'beribadah', deskripsi: 'Salat lima waktu dan tarawih' },
  { kode: 'tilawah', nama: "Membaca Al-Qur'an", habit_kode: 'beribadah', deskripsi: 'Tilawah sesuai target harian' },
  { kode: 'doa', nama: 'Doa Harian', habit_kode: 'beribadah', deskripsi: 'Membaca doa harian dan doa khusus' },
  { kode: 'akhlak', nama: 'Akhlak & Adab', habit_kode: 'bermasyarakat', deskripsi: 'Menjaga adab kepada orang tua, guru, dan teman' },
  { kode: 'kajian', nama: 'Kajian Ramadan', habit_kode: 'gemar_belajar', deskripsi: 'Mengikuti kajian / menyimak materi Ramadan' },
  { kode: 'sedekah', nama: 'Sedekah', habit_kode: 'bermasyarakat', deskripsi: 'Berbagi kepada yang membutuhkan' },
  { kode: 'sosial', nama: 'Kepedulian Sosial', habit_kode: 'bermasyarakat', deskripsi: 'Kegiatan sosial bersama masjid / sekolah' },
  { kode: 'bantu_ortu', nama: 'Membantu Orang Tua', habit_kode: 'bermasyarakat', deskripsi: 'Membantu pekerjaan rumah tangga' },
  { kode: 'bersih', nama: 'Menjaga Kebersihan', habit_kode: 'bermasyarakat', deskripsi: 'Menjaga kebersihan diri dan lingkungan' },
  { kode: 'refleksi', nama: 'Refleksi Harian', habit_kode: 'beribadah', deskripsi: 'Menulis refleksi pengalaman Ramadan' },
];

export const KEGIATAN_REGULER = [
  { kode: 'bangun_pagi', nama: 'Bangun Pagi & Siap Sekolah', habit_kode: 'bangun_pagi' },
  { kode: 'ibadah_harian', nama: 'Ibadah Harian Sesuai Keyakinan', habit_kode: 'beribadah' },
  { kode: 'olahraga', nama: 'Aktivitas Fisik / Olahraga', habit_kode: 'berolahraga' },
  { kode: 'sarapan', nama: 'Sarapan Sehat & Bergizi', habit_kode: 'makan_sehat' },
  { kode: 'membaca', nama: 'Membaca 20 Menit', habit_kode: 'gemar_belajar' },
  { kode: 'belajar_mandiri', nama: 'Belajar Mandiri', habit_kode: 'gemar_belajar' },
  { kode: 'bantu_ortu', nama: 'Membantu Orang Tua', habit_kode: 'bermasyarakat' },
  { kode: 'peduli_teman', nama: 'Membantu Teman', habit_kode: 'bermasyarakat' },
  { kode: 'tidur_cepat', nama: 'Tidur Tepat Waktu', habit_kode: 'tidur_cepat' },
  { kode: 'refleksi', nama: 'Jurnal Refleksi', habit_kode: 'gemar_belajar' },
];

export const STATUS_FLOW = ['Draft', 'Pending Ortu', 'Pending Guru', 'Approved', 'Revisi', 'Ditolak'];

export const STATUS_STYLE = {
  Draft: 'bg-slate-100 text-slate-600',
  'Pending Ortu': 'bg-amber-100 text-amber-700',
  'Pending Guru': 'bg-yellow-100 text-yellow-700',
  Approved: 'bg-emerald-100 text-emerald-700',
  Revisi: 'bg-orange-100 text-orange-700',
  Ditolak: 'bg-rose-100 text-rose-700',
};