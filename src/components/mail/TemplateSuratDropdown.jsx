import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { FileText, ChevronDown } from 'lucide-react';

import SuratKeteranganAktifModal from './modals/SuratKeteranganAktifModal';
import SuratEdaranModal from './modals/SuratEdaranModal';
import SuratUndanganRapatModal from './modals/SuratUndanganRapatModal';
import SuratIzinOrangTuaModal from './modals/SuratIzinOrangTuaModal';
import SuratPemberitahuanModal from './modals/SuratPemberitahuanModal';
import SuratKeteranganLulusModal from './modals/SuratKeteranganLulusModal';
import SuratKeteranganPindahModal from './modals/SuratKeteranganPindahModal';
import SuratKelakuanBaikModal from './modals/SuratKelakuanBaikModal';
import SuratPeringatanModal from './modals/SuratPeringatanModal';
import SuratBalasanKunjunganModal from './modals/SuratBalasanKunjunganModal';
import SuratTerimaMutasiModalWrap from './modals/SuratTerimaMutasiModalWrap';
import SuratMutasiKeluarModalWrap from './modals/SuratMutasiKeluarModalWrap';
import SuratTugasModal from './modals/SuratTugasModal';
import SuratUndanganWaliMuridModal from './modals/SuratUndanganWaliMuridModal';
import SPPDModal from './modals/SPPDModal';

// Surat-surat baru
import SuratSKTMModal from './modals/SuratSKTMModal';
import SuratDomisiliModal from './modals/SuratDomisiliModal';
import SuratBeasiswaModal from './modals/SuratBeasiswaModal';
import SuratRekomendasiModal from './modals/SuratRekomendasiModal';
import SuratDispensasiModal from './modals/SuratDispensasiModal';
import SuratPanggilanOrtuModal from './modals/SuratPanggilanOrtuModal';
import SuratSKLModal from './modals/SuratSKLModal';
import SuratTugasPanitiaModal from './modals/SuratTugasPanitiaModal';
import SuratIzinKegiatanModal from './modals/SuratIzinKegiatanModal';
import SuratPemberitahuanLiburModal from './modals/SuratPemberitahuanLiburModal';
import SuratBalasanPKLModal from './modals/SuratBalasanPKLModal';
import SuratKetMengajarModal from './modals/SuratKetMengajarModal';
import SuratKetPernahBertugasModal from './modals/SuratKetPernahBertugasModal';
import SuratPeminjamanModal from './modals/SuratPeminjamanModal';
import SuratIzinCutiModal from './modals/SuratIzinCutiModal';
import SuratBebasModal from './modals/SuratBebasModal';

// Map template key → label (untuk metadata riwayat)
const TEMPLATE_LABELS = {
  ket_aktif: 'Surat Keterangan Aktif', ket_lulus: 'Surat Keterangan Lulus/Tamat',
  skl: 'SKL Sementara', ket_pindah: 'Surat Keterangan Pindah Sekolah',
  kelakuan_baik: 'Surat Keterangan Kelakuan Baik', sktm: 'Surat Keterangan Tidak Mampu (SKTM)',
  domisili: 'Surat Keterangan Domisili Siswa', rekomendasi: 'Surat Rekomendasi Siswa',
  beasiswa: 'Surat Pengantar Beasiswa', dispensasi: 'Surat Dispensasi Siswa',
  panggilan_ortu: 'Surat Panggilan Orang Tua/Wali', peringatan: 'Surat Peringatan Siswa/Orang Tua',
  izin_ortu: 'Surat Izin Orang Tua/Wali', mutasi_masuk: 'Surat Terima Mutasi (Masuk)',
  mutasi_keluar: 'Surat Mutasi Keluar', edaran: 'Surat Edaran',
  undangan_rapat: 'Surat Undangan Rapat', pemberitahuan: 'Surat Pemberitahuan',
  pemberitahuan_libur: 'Pemberitahuan Libur/Penghentian KBM',
  balasan_kunjungan: 'Surat Balasan Kunjungan/Penelitian',
  balasan_pkl: 'Surat Balasan PKL/Magang', izin_kegiatan: 'Surat Permohonan Izin Kegiatan',
  peminjaman: 'Surat Peminjaman Alat / Ruangan',
  undangan_wali_murid: 'Undangan Wali Murid / Pengambilan Rapor',
  surat_tugas: 'Surat Tugas Guru / Staf', sppd: 'SPPD Perjalanan Dinas',
  tugas_panitia: 'Surat Tugas Panitia Ujian/Kegiatan',
  ket_mengajar: 'Surat Keterangan Mengajar', ket_pernah_bertugas: 'Surat Keterangan Pernah Bertugas',
  izin_cuti: 'Surat Izin Cuti Guru / Staf',
  surat_bebas: 'Surat Bebas / Kosong',
};

/** Ekstrak metadata dari HTML surat yang dicetak */
function extractMeta(html) {
  const getInner = (tag) => {
    const m = html.match(new RegExp(`<${tag}[^>]*>(.*?)<\/${tag}>`, 'i'));
    return m ? m[1].replace(/<[^>]+>/g, '').trim() : '';
  };
  // Nomor surat — biasanya di div.nomor: "Nomor : XXXX"
  const nomorMatch = html.match(/Nomor\s*:\s*([^<\n]+)/i);
  const nomor = nomorMatch ? nomorMatch[1].trim() : '';
  // Tanggal: cari format yyyy-MM-dd atau teks tanggal
  const tglMatch = html.match(/(\d{4}-\d{2}-\d{2})/);
  const tanggal = tglMatch ? tglMatch[1] : new Date().toISOString().split('T')[0];
  // Nama penerima — cari setelah "Nama :" (baris ke-2 kemunculan)
  const namaMatches = [...html.matchAll(/Nama<\/span><span>:<\/span><span>(.*?)<\/span>/gi)];
  const namaPenerima = namaMatches[1]?.['1']?.replace(/<[^>]+>/g, '').trim() || '';
  // Kelas
  const kelasMatch = html.match(/Kelas\s*:<\/span><span>(.*?)<\/span>/i) || html.match(/Kelas\s+(\S+)/i);
  const kelas = kelasMatch ? kelasMatch[1].replace(/<[^>]+>/g, '').trim() : '';
  return { nomor, tanggal, namaPenerima, kelas };
}

export default function TemplateSuratDropdown() {
  const [openModal, setOpenModal] = useState(null);
  const queryClient = useQueryClient();
  const currentTemplateKey = useRef(null);

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });
  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: () => base44.entities.Teacher.list() });

  // Patch window.printHtml → intercept setiap kali printHtml dipanggil dari modal
  useEffect(() => {
    if (!openModal) return;
    currentTemplateKey.current = openModal;

    // Import printUtils dinamis tidak mungkin; kita patch di level module.
    // Simpan original printHtml lalu override di window scope.
    // Karena printUtils menggunakan named export, kita tidak bisa patch langsung.
    // Solusi: intercept window.open untuk capture HTML.
    const origOpen = window.open;
    window.open = function(url, target, features) {
      if ((url === '' || url === undefined || url === null) && target === '_blank') {
        // Ini dipanggil oleh printHtml – intercept untuk capture HTML
        const fakeWin = {
          _html: '',
          document: {
            write(html) { fakeWin._html += html; },
            close() {
              // Simpan ke riwayat
              const html = fakeWin._html;
              const key = currentTemplateKey.current;
              const label = TEMPLATE_LABELS[key] || key;
              const { nomor, tanggal, namaPenerima, kelas } = extractMeta(html);
              base44.entities.LetterHistory.create({
                template_key: key,
                template_label: label,
                nomor_surat: nomor,
                tanggal_surat: tanggal,
                nama_penerima: namaPenerima,
                kelas,
                html_content: html,
              }).then(() => {
                queryClient.invalidateQueries({ queryKey: ['letterHistory'] });
              }).catch(() => {});
            },
          },
          focus() {},
          print() {},
        };
        // Buka window asli juga
        const realWin = origOpen.call(window, url, target, features);
        if (realWin) {
          const origWrite = realWin.document.write.bind(realWin.document);
          const origClose = realWin.document.close.bind(realWin.document);
          let capturedHtml = '';
          realWin.document.write = function(html) { capturedHtml += html; origWrite(html); };
          realWin.document.close = function() {
            const key = currentTemplateKey.current;
            const label = TEMPLATE_LABELS[key] || key;
            const { nomor, tanggal, namaPenerima, kelas } = extractMeta(capturedHtml);
            base44.entities.LetterHistory.create({
              template_key: key,
              template_label: label,
              nomor_surat: nomor,
              tanggal_surat: tanggal,
              nama_penerima: namaPenerima,
              kelas,
              html_content: capturedHtml,
            }).then(() => {
              queryClient.invalidateQueries({ queryKey: ['letterHistory'] });
            }).catch(() => {});
            origClose();
          };
          return realWin;
        }
        return fakeWin;
      }
      return origOpen.apply(window, arguments);
    };

    return () => {
      window.open = origOpen;
    };
  }, [openModal]);

  const close = () => setOpenModal(null);
  const sharedProps = { open: true, onClose: close, schoolProfile, students, classes, teachers };

  const templates = [
    // Keterangan Siswa
    { key: 'ket_aktif', label: '📄 Surat Keterangan Aktif', group: 'Keterangan Siswa' },
    { key: 'ket_lulus', label: '🎓 Surat Keterangan Lulus/Tamat', group: 'Keterangan Siswa' },
    { key: 'skl', label: '🏅 SKL Sementara', group: 'Keterangan Siswa' },
    { key: 'ket_pindah', label: '🔄 Surat Keterangan Pindah Sekolah', group: 'Keterangan Siswa' },
    { key: 'kelakuan_baik', label: '✅ Surat Keterangan Kelakuan Baik', group: 'Keterangan Siswa' },
    { key: 'sktm', label: '📜 Surat Keterangan Tidak Mampu (SKTM)', group: 'Keterangan Siswa' },
    { key: 'domisili', label: '📍 Surat Keterangan Domisili Siswa', group: 'Keterangan Siswa' },
    { key: 'rekomendasi', label: '⭐ Surat Rekomendasi Siswa', group: 'Keterangan Siswa' },
    { key: 'beasiswa', label: '🎓 Surat Pengantar Beasiswa', group: 'Keterangan Siswa' },
    // Kesiswaan
    { key: 'dispensasi', label: '📋 Surat Dispensasi Siswa', group: 'Kesiswaan' },
    { key: 'panggilan_ortu', label: '📞 Surat Panggilan Orang Tua/Wali', group: 'Kesiswaan' },
    { key: 'peringatan', label: '⚠️ Surat Peringatan Siswa/Orang Tua', group: 'Kesiswaan' },
    { key: 'izin_ortu', label: '✍️ Surat Izin Orang Tua/Wali', group: 'Kesiswaan' },
    // Mutasi
    { key: 'mutasi_masuk', label: '📥 Surat Terima Mutasi (Masuk)', group: 'Mutasi' },
    { key: 'mutasi_keluar', label: '📤 Surat Mutasi Keluar', group: 'Mutasi' },
    // Umum
    { key: 'edaran', label: '📢 Surat Edaran', group: 'Umum' },
    { key: 'undangan_rapat', label: '📅 Surat Undangan Rapat', group: 'Umum' },
    { key: 'pemberitahuan', label: '📣 Surat Pemberitahuan', group: 'Umum' },
    { key: 'pemberitahuan_libur', label: '🏖️ Pemberitahuan Libur/Penghentian KBM', group: 'Umum' },
    { key: 'balasan_kunjungan', label: '🤝 Surat Balasan Kunjungan/Penelitian', group: 'Umum' },
    { key: 'balasan_pkl', label: '🤝 Surat Balasan PKL/Magang', group: 'Umum' },
    { key: 'izin_kegiatan', label: '📝 Surat Permohonan Izin Kegiatan', group: 'Umum' },
    { key: 'peminjaman', label: '🏫 Surat Peminjaman Alat / Ruangan', group: 'Umum' },
    { key: 'undangan_wali_murid', label: '👨‍👩‍👧 Undangan Wali Murid / Pengambilan Rapor', group: 'Orang Tua & Wali' },
    // Administrasi Guru
    { key: 'surat_tugas', label: '💼 Surat Tugas Guru / Staf', group: 'Administrasi Guru' },
    { key: 'sppd', label: '🚗 SPPD Perjalanan Dinas', group: 'Administrasi Guru' },
    { key: 'tugas_panitia', label: '📋 Surat Tugas Panitia Ujian/Kegiatan', group: 'Administrasi Guru' },
    { key: 'ket_mengajar', label: '👩‍🏫 Surat Keterangan Mengajar', group: 'Administrasi Guru' },
    { key: 'ket_pernah_bertugas', label: '📜 Surat Keterangan Pernah Bertugas', group: 'Administrasi Guru' },
    { key: 'izin_cuti', label: '🏖️ Surat Izin Cuti (Semua Jenis)', group: 'Administrasi Guru' },
    // Surat Bebas
    { key: 'surat_bebas', label: '✍️ Surat Bebas / Kosong', group: 'Surat Bebas' },
  ];

  const groups = [...new Set(templates.map(t => t.group))];

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="border-blue-500 text-blue-700 hover:bg-blue-50">
            <FileText className="w-4 h-4 mr-2" />
            Template Surat
            <ChevronDown className="w-4 h-4 ml-1" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80 max-h-[70vh] overflow-y-auto">
          {groups.map((group, gi) => (
            <React.Fragment key={group}>
              {gi > 0 && <DropdownMenuSeparator />}
              <DropdownMenuLabel className="text-xs text-gray-400 uppercase tracking-wide">{group}</DropdownMenuLabel>
              {templates.filter(t => t.group === group).map(t => (
                <DropdownMenuItem key={t.key} onClick={() => setOpenModal(t.key)} className="cursor-pointer">
                  {t.label}
                </DropdownMenuItem>
              ))}
            </React.Fragment>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Existing modals */}
      {openModal === 'ket_aktif' && <SuratKeteranganAktifModal {...sharedProps} />}
      {openModal === 'ket_lulus' && <SuratKeteranganLulusModal {...sharedProps} />}
      {openModal === 'ket_pindah' && <SuratKeteranganPindahModal {...sharedProps} />}
      {openModal === 'kelakuan_baik' && <SuratKelakuanBaikModal {...sharedProps} />}
      {openModal === 'mutasi_masuk' && <SuratTerimaMutasiModalWrap {...sharedProps} />}
      {openModal === 'mutasi_keluar' && <SuratMutasiKeluarModalWrap {...sharedProps} />}
      {openModal === 'edaran' && <SuratEdaranModal {...sharedProps} />}
      {openModal === 'undangan_rapat' && <SuratUndanganRapatModal {...sharedProps} />}
      {openModal === 'izin_ortu' && <SuratIzinOrangTuaModal {...sharedProps} />}
      {openModal === 'pemberitahuan' && <SuratPemberitahuanModal {...sharedProps} />}
      {openModal === 'peringatan' && <SuratPeringatanModal {...sharedProps} />}
      {openModal === 'balasan_kunjungan' && <SuratBalasanKunjunganModal {...sharedProps} />}
      {openModal === 'surat_tugas' && <SuratTugasModal {...sharedProps} />}
      {openModal === 'undangan_wali_murid' && <SuratUndanganWaliMuridModal {...sharedProps} />}
      {openModal === 'sppd' && <SPPDModal {...sharedProps} />}

      {/* New modals */}
      {openModal === 'sktm' && <SuratSKTMModal {...sharedProps} />}
      {openModal === 'domisili' && <SuratDomisiliModal {...sharedProps} />}
      {openModal === 'beasiswa' && <SuratBeasiswaModal {...sharedProps} />}
      {openModal === 'rekomendasi' && <SuratRekomendasiModal {...sharedProps} />}
      {openModal === 'dispensasi' && <SuratDispensasiModal {...sharedProps} />}
      {openModal === 'panggilan_ortu' && <SuratPanggilanOrtuModal {...sharedProps} />}
      {openModal === 'skl' && <SuratSKLModal {...sharedProps} />}
      {openModal === 'tugas_panitia' && <SuratTugasPanitiaModal {...sharedProps} />}
      {openModal === 'izin_kegiatan' && <SuratIzinKegiatanModal {...sharedProps} />}
      {openModal === 'pemberitahuan_libur' && <SuratPemberitahuanLiburModal {...sharedProps} />}
      {openModal === 'balasan_pkl' && <SuratBalasanPKLModal {...sharedProps} />}
      {openModal === 'ket_mengajar' && <SuratKetMengajarModal {...sharedProps} />}
      {openModal === 'ket_pernah_bertugas' && <SuratKetPernahBertugasModal {...sharedProps} />}
      {openModal === 'peminjaman' && <SuratPeminjamanModal {...sharedProps} />}
      {openModal === 'izin_cuti' && <SuratIzinCutiModal {...sharedProps} />}
      {openModal === 'surat_bebas' && <SuratBebasModal {...sharedProps} />}
    </>
  );
}