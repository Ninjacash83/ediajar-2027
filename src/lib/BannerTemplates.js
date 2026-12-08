export const BANNER_TEMPLATES = [
  {
    id: "upacara",
    name: "Upacara Bendera",
    background: "linear-gradient(135deg, #1a237e 0%, #283593 40%, #c62828 100%)",
    backgroundType: "gradient",
    textElements: [
      { id: "sub", label: "Sub Judul / Instansi", defaultContent: "PEMERINTAH KABUPATEN ...", defaultX: 10, defaultY: 8, defaultFontSize: 20, defaultColor: "rgba(255,255,255,0.8)", style: "top-[8%] left-0 right-0 text-center text-white/80 text-xl font-semibold tracking-widest uppercase" },
      { id: "judul", label: "Judul Utama", defaultContent: "UPACARA BENDERA", defaultX: 5, defaultY: 25, defaultFontSize: 64, defaultColor: "#ffffff", style: "top-[25%] left-0 right-0 text-center text-white text-6xl font-black tracking-widest uppercase drop-shadow-2xl" },
      { id: "hari", label: "Hari / Tanggal", defaultContent: "Senin, 07 April 2026", defaultX: 15, defaultY: 52, defaultFontSize: 32, defaultColor: "#fde047", style: "top-[52%] left-0 right-0 text-center text-yellow-300 text-3xl font-bold" },
      { id: "sekolah", label: "Nama Sekolah", defaultContent: "SMP ADZ DZAKIRIN", defaultX: 15, defaultY: 82, defaultFontSize: 24, defaultColor: "rgba(255,255,255,0.9)", style: "bottom-[12%] left-0 right-0 text-center text-white/90 text-2xl font-semibold tracking-wide" },
    ],
  },
  {
    id: "pengumuman",
    name: "Pengumuman Sekolah",
    background: "linear-gradient(160deg, #006064 0%, #00838f 50%, #e65100 100%)",
    backgroundType: "gradient",
    textElements: [
      { id: "kategori", label: "Kategori", defaultContent: "📢 PENGUMUMAN RESMI", defaultX: 15, defaultY: 10, defaultFontSize: 22, defaultColor: "#fde047", style: "top-[10%] left-0 right-0 text-center text-yellow-300 text-2xl font-bold tracking-widest uppercase" },
      { id: "judul", label: "Judul Pengumuman", defaultContent: "PENGUMUMAN PENTING", defaultX: 5, defaultY: 28, defaultFontSize: 56, defaultColor: "#ffffff", style: "top-[28%] left-[5%] right-[5%] text-center text-white text-5xl font-black leading-tight drop-shadow-xl" },
      { id: "isi", label: "Isi Singkat", defaultContent: "Harap diperhatikan oleh seluruh warga sekolah", defaultX: 10, defaultY: 58, defaultFontSize: 26, defaultColor: "rgba(255,255,255,0.9)", style: "top-[58%] left-[10%] right-[10%] text-center text-white/90 text-2xl font-medium leading-relaxed" },
      { id: "tanggal", label: "Tanggal", defaultContent: "07 April 2026", defaultX: 70, defaultY: 84, defaultFontSize: 20, defaultColor: "rgba(255,255,255,0.7)", style: "bottom-[10%] right-[8%] text-white/70 text-xl font-semibold" },
    ],
  },
  {
    id: "selamat",
    name: "Ucapan Selamat",
    background: "linear-gradient(135deg, #4a148c 0%, #7b1fa2 50%, #ff6f00 100%)",
    backgroundType: "gradient",
    textElements: [
      { id: "emoji", label: "Emoji / Ikon", defaultContent: "🏆", defaultX: 40, defaultY: 8, defaultFontSize: 80, defaultColor: "#ffffff", style: "top-[8%] left-0 right-0 text-center text-8xl" },
      { id: "judul", label: "Judul", defaultContent: "SELAMAT & SUKSES", defaultX: 5, defaultY: 32, defaultFontSize: 64, defaultColor: "#ffffff", style: "top-[32%] left-0 right-0 text-center text-white text-6xl font-black tracking-wider drop-shadow-2xl" },
      { id: "nama", label: "Nama / Prestasi", defaultContent: "Atas Prestasi Gemilang", defaultX: 15, defaultY: 55, defaultFontSize: 32, defaultColor: "#fde047", style: "top-[55%] left-0 right-0 text-center text-yellow-300 text-3xl font-bold" },
      { id: "sekolah", label: "Dari", defaultContent: "Dari Keluarga Besar SMP ADZ DZAKIRIN", defaultX: 10, defaultY: 84, defaultFontSize: 20, defaultColor: "rgba(255,255,255,0.8)", style: "bottom-[10%] left-0 right-0 text-center text-white/80 text-xl font-semibold" },
    ],
  },
  {
    id: "jadwal",
    name: "Informasi Jadwal",
    background: "linear-gradient(135deg, #1b5e20 0%, #2e7d32 50%, #1565c0 100%)",
    backgroundType: "gradient",
    textElements: [
      { id: "header", label: "Header", defaultContent: "INFORMASI JADWAL", defaultX: 20, defaultY: 8, defaultFontSize: 22, defaultColor: "#86efac", style: "top-[8%] left-0 right-0 text-center text-green-300 text-2xl font-bold tracking-widest uppercase" },
      { id: "judul", label: "Judul", defaultContent: "UJIAN AKHIR SEMESTER", defaultX: 5, defaultY: 26, defaultFontSize: 52, defaultColor: "#ffffff", style: "top-[26%] left-0 right-0 text-center text-white text-5xl font-black drop-shadow-xl tracking-wide" },
      { id: "tanggal", label: "Tanggal Pelaksanaan", defaultContent: "📅  10 – 20 April 2026", defaultX: 15, defaultY: 52, defaultFontSize: 32, defaultColor: "#fef08a", style: "top-[52%] left-0 right-0 text-center text-yellow-200 text-3xl font-bold" },
      { id: "keterangan", label: "Keterangan", defaultContent: "Seluruh Siswa Wajib Hadir Tepat Waktu", defaultX: 10, defaultY: 82, defaultFontSize: 20, defaultColor: "rgba(255,255,255,0.8)", style: "bottom-[12%] left-0 right-0 text-center text-white/80 text-xl" },
    ],
  },
  {
    id: "motivasi",
    name: "Motivasi & Inspirasi",
    background: "linear-gradient(135deg, #37474f 0%, #546e7a 50%, #bf360c 100%)",
    backgroundType: "gradient",
    textElements: [
      { id: "tanda", label: "Tanda Kutip", defaultContent: "❝", defaultX: 5, defaultY: 8, defaultFontSize: 100, defaultColor: "rgba(255,255,255,0.3)", style: "top-[8%] left-[8%] text-white/30 text-[120px] font-serif leading-none" },
      { id: "kutipan", label: "Kutipan / Motivasi", defaultContent: "Pendidikan adalah senjata paling ampuh yang dapat kamu gunakan untuk mengubah dunia.", defaultX: 8, defaultY: 22, defaultFontSize: 40, defaultColor: "#ffffff", style: "top-[22%] left-[8%] right-[8%] text-white text-4xl font-bold italic leading-snug drop-shadow-lg" },
      { id: "sumber", label: "Sumber / Penulis", defaultContent: "— Nelson Mandela", defaultX: 55, defaultY: 74, defaultFontSize: 24, defaultColor: "#fb923c", style: "bottom-[20%] right-[8%] text-orange-300 text-2xl font-semibold" },
      { id: "sekolah", label: "Nama Sekolah", defaultContent: "SMP ADZ DZAKIRIN", defaultX: 20, defaultY: 88, defaultFontSize: 18, defaultColor: "rgba(255,255,255,0.6)", style: "bottom-[8%] left-0 right-0 text-center text-white/60 text-lg tracking-widest" },
    ],
  },
  {
    id: "custom_bg",
    name: "Foto / Background Sendiri",
    background: "#111827",
    backgroundType: "image",
    textElements: [
      { id: "judul", label: "Judul Utama", defaultContent: "JUDUL BANNER", defaultX: 10, defaultY: 30, defaultFontSize: 64, defaultColor: "#ffffff", style: "top-[30%] left-0 right-0 text-center text-white text-6xl font-black drop-shadow-2xl tracking-wide" },
      { id: "sub", label: "Sub Judul", defaultContent: "Sub judul atau keterangan di sini", defaultX: 10, defaultY: 55, defaultFontSize: 32, defaultColor: "#fde047", style: "top-[55%] left-0 right-0 text-center text-yellow-300 text-3xl font-semibold drop-shadow-lg" },
      { id: "footer", label: "Footer", defaultContent: "SMP ADZ DZAKIRIN", defaultX: 20, defaultY: 88, defaultFontSize: 20, defaultColor: "rgba(255,255,255,0.7)", style: "bottom-[8%] left-0 right-0 text-center text-white/70 text-xl tracking-widest" },
    ],
  },
];

export function getTemplate(id) {
  return BANNER_TEMPLATES.find(t => t.id === id) || BANNER_TEMPLATES[0];
}

export function getDefaultTextElements(templateId) {
  const tmpl = getTemplate(templateId);
  return tmpl.textElements.map(el => ({ id: el.id, content: el.defaultContent }));
}