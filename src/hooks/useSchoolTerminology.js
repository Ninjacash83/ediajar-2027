import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

/**
 * Comprehensive terminology hook based on school type (jenis_sekolah).
 * PKBM: Guru→Tutor, Siswa→Warga Belajar, Kelas→Kelompok Belajar, Kepala Sekolah→Kepala PKBM
 * Madrasah: Sekolah→Madrasah, Kepala Sekolah→Kepala Madrasah, OSIS→OSIM, dll
 */
export default function useSchoolTerminology() {
  const { data: profile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const jenisSekolah = profile?.jenis_sekolah || 'Umum';
  const isPKBM = jenisSekolah === 'PKBM';
  const isMadrasah = jenisSekolah === 'Madrasah';
  const isSMK = profile?.jenjang === 'SMK';
  const enableWilayah = isPKBM && profile?.enable_wilayah === true;

  // Parse paket aktif for PKBM (multi-select)
  const paketAktif = (() => {
    if (!isPKBM) return [];
    try {
      return JSON.parse(profile?.paket_aktif || '[]');
    } catch {
      return [];
    }
  })();

  // Core terminology
  const schoolWord = isPKBM ? 'PKBM' : isMadrasah ? 'Madrasah' : 'Sekolah';
  const headWord = isPKBM ? 'Kepala PKBM' : isMadrasah ? 'Kepala Madrasah' : 'Kepala Sekolah';
  const teacherWord = isPKBM ? 'Tutor' : 'Guru';
  const studentWord = isPKBM ? 'Warga Belajar' : 'Siswa';
  const classWord = isPKBM ? 'Kelompok Belajar' : 'Kelas';

  // Derived phrases
  const dataTeacher = `Data ${teacherWord}`;
  const dataStudent = `Data ${studentWord}`;
  const dataClass = `Data ${classWord}`;
  const studentAttendance = `Kehadiran ${studentWord}`;
  const teacherAttendance = `Kehadiran ${teacherWord}`;
  const studentGrade = `Nilai ${studentWord}`;
  const teacherDuty = `Piket ${teacherWord}`;
  const studentDuty = `Piket ${studentWord}`;
  const waliKelas = isPKBM ? 'Pembimbing Kelompok' : `Wali ${classWord}`;
  const dataMaster = `Data Master`;
  const jadwalPelajaran = isPKBM ? 'Jadwal Pembelajaran' : 'Jadwal Pelajaran';
  const raporDigital = isPKBM ? 'Sertifikat Digital' : 'Rapor Digital';
  const legerNilai = `Leger Nilai`;
  const penilaianSikap = `Penilaian Sikap`;
  const jurnalMengajar = isPKBM ? 'Jurnal Tutor' : 'Jurnal Mengajar';
  const bimbinganKonseling = isPKBM ? 'Bimbingan Belajar' : 'Bimbingan Konseling';
  const bukuIndukSiswa = `Buku Induk ${studentWord}`;
  const bukuIndukGuru = `Buku Induk ${teacherWord}`;
  const bukuPiketGuru = `Buku Piket ${teacherWord}`;
  const kartuSiswa = `Kartu ${studentWord}`;
  const kartuGuru = `Kartu ${teacherWord}`;
  const prestasiSiswa = `Prestasi ${studentWord}`;
  const mutasiSiswa = `Mutasi ${studentWord}`;
  const kelulusanSiswa = `Kelulusan ${studentWord}`;
  const pendaftaranSiswa = `Pendaftaran ${studentWord} Baru`;
  const perizinanSiswa = `Perizinan ${studentWord}`;
  const catatanKhusus = `Catatan Khusus ${studentWord}`;
  const pelanggaranSiswa = `Pelanggaran ${studentWord}`;
  const pengumumanKelulusan = `Pengumuman Kelulusan`;
  const strukturOrganisasi = `Struktur Organisasi`;
  const strukturOrganisasiKelas = `Struktur Organisasi ${classWord}`;
  const healthVisit = isPKBM ? 'Kunjungan Kesehatan' : 'Kunjungan UKS';
  const medicalRecord = isPKBM ? 'Rekam Medis Warga Belajar' : 'Rekam Medis Siswa';
  const medicineStock = isPKBM ? 'Stok Obat' : 'Stok Obat UKS';

  // OSIS / RKAS / UKS
  const osisWord = isPKBM ? 'IWB' : isMadrasah ? 'OSIM' : 'OSIS';
  const rkasWord = isMadrasah ? 'RKAM' : 'RKAS';
  const uksWord = isMadrasah ? 'UKM' : 'UKS';
  const kesiswaanWord = 'Kesiswaan';
  const osisFullWord = isPKBM ? 'Ikatan Warga Belajar' : isMadrasah ? 'Organisasi Siswa Intra Madrasah' : 'Organisasi Siswa Intra Sekolah';
  const rkasFullWord = isMadrasah ? 'Rencana Kegiatan dan Anggaran Madrasah' : 'Rencana Kegiatan dan Anggaran Sekolah';

  // NSS / NIP labels
  const nssWord = isMadrasah ? 'NSM' : 'NSS';
  const nipLabel = 'NIP';

  return {
    isPKBM,
    isMadrasah,
    isSMK,
    enableWilayah,
    jenisSekolah,
    paketAktif,
    schoolWord,
    headWord,
    teacherWord,
    studentWord,
    classWord,
    dataTeacher,
    dataStudent,
    dataClass,
    studentAttendance,
    teacherAttendance,
    studentGrade,
    teacherDuty,
    studentDuty,
    waliKelas,
    dataMaster,
    jadwalPelajaran,
    raporDigital,
    legerNilai,
    penilaianSikap,
    jurnalMengajar,
    bimbinganKonseling,
    bukuIndukSiswa,
    bukuIndukGuru,
    bukuPiketGuru,
    kartuSiswa,
    kartuGuru,
    prestasiSiswa,
    mutasiSiswa,
    kelulusanSiswa,
    pendaftaranSiswa,
    perizinanSiswa,
    catatanKhusus,
    pelanggaranSiswa,
    pengumumanKelulusan,
    strukturOrganisasi,
    strukturOrganisasiKelas,
    healthVisit,
    medicalRecord,
    medicineStock,
    osisWord,
    rkasWord,
    uksWord,
    kesiswaanWord,
    osisFullWord,
    rkasFullWord,
    nssWord,
    nipLabel,
    /**
     * Replace hardcoded terminology in a string based on school type.
     * Use for dynamic text that can't use the named terms above.
     */
    t: (text) => {
      if (!text) return text;
      let result = text;
      if (isPKBM) {
        result = result.replace(/Kepala Sekolah/g, 'Kepala PKBM')
          .replace(/Guru/g, 'Tutor')
          .replace(/Siswa/g, 'Warga Belajar')
          .replace(/Kelas/g, 'Kelompok Belajar');
      } else if (isMadrasah) {
        result = result.replace(/Kepala Sekolah/g, 'Kepala Madrasah');
      }
      return result;
    },
  };
}