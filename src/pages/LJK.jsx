import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Printer, Settings, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DIGITS = '0123456789';

export default function LJK() {
  const [config, setConfig] = useState({
    jumlah_soal: 50,
    jumlah_opsi: 5, // A B C D E
    nama_sekolah: '',
    nama_ujian: '',
    mata_pelajaran: '',
    mata_pelajaran_ids: [], // array of selected subject ids
    kelas: '',
    tanggal_ujian: '',
    nomor_peserta_digits: 10,
    show_tanggal_lahir: true,
  });
  
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });

  useEffect(() => {
    if (schoolProfile) setConfig(c => ({ ...c, nama_sekolah: c.nama_sekolah || schoolProfile.nama_sekolah || '' }));
  }, [schoolProfile]);

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list(),
  });

  const { data: settings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const result = await base44.entities.AppSettings.list();
      return result[0] || null;
    },
  });

  const set = (k, v) => setConfig(c => ({ ...c, [k]: v }));

  const isPageProtected = settings?.page_settings?.ljk?.password_protected || false;
  const getCorrectPassword = () => {
    if (settings?.page_passwords?.ljk) return settings.page_passwords.ljk;
    return settings?.password || '';
  };

  const handlePasswordSubmit = () => {
    const correctPassword = getCorrectPassword();
    if (passwordInput === correctPassword) {
      setIsUnlocked(true);
      setPasswordInput('');
      toast.success('Berhasil membuka halaman');
    } else {
      setPasswordInput('');
      toast.error('Password salah');
    }
  };

  const handlePrint = () => {
    const namaSekolah = config.nama_sekolah || schoolProfile?.nama_sekolah || '...................................';
    const logoUrl = schoolProfile?.logo_url || '';
    // Mapel yang ditampilkan: jika ada pilihan gunakan itu, jika tidak fallback ke 4 default
    const selectedMapel = config.mata_pelajaran_ids.length > 0
      ? subjects.filter(s => config.mata_pelajaran_ids.includes(s.id)).map(s => s.nama_mapel || s.data?.nama_mapel || '')
      : ['Bahasa Indonesia', 'Matematika', 'Bahasa Inggris', 'IPA / Sains'];
    // Hitung font size dinamis berdasarkan jumlah mapel
    const jumlahMapel = selectedMapel.length;
    let mapelFontSize = 6.5; // default pt
    if (jumlahMapel > 12) mapelFontSize = 4.5;
    else if (jumlahMapel > 10) mapelFontSize = 5;
    else if (jumlahMapel > 8) mapelFontSize = 5.5;
    else if (jumlahMapel > 6) mapelFontSize = 6;

    const mapelGridHTML = selectedMapel.map(m =>
      `<div class="mapel-item"><span class="radio-circle"></span> ${m}</div>`
    ).join('');
    const jumlahSoal = parseInt(config.jumlah_soal) || 50;
    const jumlahOpsi = parseInt(config.jumlah_opsi) || 5;
    const opsiHuruf = ['A', 'B', 'C', 'D', 'E'].slice(0, jumlahOpsi);
    const nomerDigits = parseInt(config.nomor_peserta_digits) || 10;

    // Generate Nama Peserta grid (26 rows A-Z, 20 columns)
    const namaRows = ALPHABET.split('');
    const namaCols = 40;

    // Generate Nomor Peserta grid (digit per kolom)
    const nomorCols = nomerDigits;

    // Generate Tanggal Lahir
    const tglCols = { tgl: 2, bln: 2, thn: 2 };

    // Jawaban soal: baris per 10 soal, 5 kolom
    const soalGroups = [];
    const soalPerGroup = 10;
    const numGroups = Math.ceil(jumlahSoal / soalPerGroup);
    for (let g = 0; g < numGroups; g++) {
      const start = g * soalPerGroup + 1;
      const end = Math.min(start + soalPerGroup - 1, jumlahSoal);
      soalGroups.push({ start, end });
    }

    // Build nama peserta columns HTML
    const buildNamaGrid = () => {
      let html = `<table class="nama-grid">`;
      // header row: 20 empty columns
      html += `<tr>`;
      for (let c = 0; c < namaCols; c++) {
        html += `<td class="nama-header"></td>`;
      }
      html += `</tr>`;
      // alphabet rows
      for (const letter of namaRows) {
        html += `<tr>`;
        for (let c = 0; c < namaCols; c++) {
          html += `<td class="nama-cell">${letter}</td>`;
        }
        html += `</tr>`;
      }
      html += `</table>`;
      return html;
    };

    // Build nomor peserta grid
    const buildNomorGrid = () => {
      let html = `<table class="nomor-grid">`;
      html += `<tr>`;
      for (let c = 0; c < nomorCols; c++) {
        html += `<td class="nomor-header">–</td>`;
      }
      html += `</tr>`;
      for (const d of DIGITS) {
        html += `<tr>`;
        for (let c = 0; c < nomorCols; c++) {
          html += `<td class="nomor-cell">(${d})</td>`;
        }
        html += `</tr>`;
      }
      html += `</table>`;
      return html;
    };

    const buildNomorGridSimple = () => {
      let html = `<table class="nomor-grid">`;
      html += `<tr>${Array.from({ length: nomorCols }, () => `<td class="nomor-header">–</td>`).join('')}</tr>`;
      for (let d = 0; d <= 9; d++) {
        html += `<tr>`;
        for (let c = 0; c < nomorCols; c++) {
          html += `<td class="nomor-cell" style="font-size:7pt;font-family:serif;">(${d})</td>`;
        }
        html += `</tr>`;
      }
      html += `</table>`;
      return html;
    };

    const buildTanggalLahir = () => {
      const cols = [
        { label: 'Tgl', count: 2 },
        { label: 'Bln', count: 2 },
        { label: 'Thn', count: 2 },
      ];
      let html = `<table class="tanggal-grid">`;
      html += `<tr>`;
      for (const col of cols) {
        for (let i = 0; i < col.count; i++) {
          html += `<td class="tgl-header">${i === 0 ? col.label : ''}</td>`;
        }
      }
      html += `</tr>`;
      html += `<tr>${Array.from({ length: 6 }, () => `<td class="tgl-header">–</td>`).join('')}</tr>`;
      for (let d = 0; d <= 9; d++) {
        html += `<tr>`;
        for (let c = 0; c < 6; c++) {
          html += `<td class="nomor-cell" style="font-size:7pt;font-family:serif;">(${d})</td>`;
        }
        html += `</tr>`;
      }
      html += `</table>`;
      return html;
    };

    // Build jawaban section
    const buildJawaban = () => {
      const allGroups = [];
      for (let i = 0; i < jumlahSoal; i += 10) {
        allGroups.push({ start: i + 1, end: Math.min(i + 10, jumlahSoal) });
      }

      const perRow = jumlahOpsi === 4 ? 5 : 5;
      const rows = [];
      for (let i = 0; i < allGroups.length; i += perRow) {
        rows.push(allGroups.slice(i, i + perRow));
      }

      // bubble size: for 4 opts use 15px, for 5 opts use 13px
      const bSize = jumlahOpsi === 4 ? '15px' : '13px';
      const bFont = jumlahOpsi === 4 ? '7pt' : '6.5pt';

      let html = '';
      for (const row of rows) {
        // Each group gets equal share of full width using flex
        html += `<div style="display:flex;gap:4px;margin-bottom:4px;width:100%;">`;
        for (const grp of row) {
          html += `<div style="flex:1;min-width:0;">`;
          for (let no = grp.start; no <= grp.end; no++) {
            html += `<div style="display:flex;align-items:center;gap:2px;height:15px;margin-bottom:1px;">`;
            html += `<span style="font-size:7pt;min-width:18px;text-align:right;white-space:nowrap;">${no}.</span>`;
            for (const op of opsiHuruf) {
              html += `<span style="flex:1;display:flex;justify-content:center;">`;
              html += `<span class="bubble" style="width:${bSize};height:${bSize};font-size:${bFont};">${op}</span>`;
              html += `</span>`;
            }
            html += `</div>`;
          }
          html += `</div>`;
        }
        html += `</div>`;
      }
      return html;
    };

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <title>LJK - ${namaSekolah}</title>
  <style>
    @page { size: A4 portrait; margin: 8mm 10mm; }
    * { box-sizing: border-box; }
    body { font-family: Arial, sans-serif; font-size: 8pt; color: #000; print-color-adjust: exact; -webkit-print-color-adjust: exact; margin: 0; padding: 0; }

    /* HEADER */
    .header { display: flex; gap: 6px; margin-bottom: 4px; align-items: stretch; }
    .header-left { flex: 0 0 360px; border: 1.5px solid #1a73c5; padding: 5px 6px; display: flex; flex-direction: column; justify-content: space-between; }
    .header-right { flex: 1; border: 1.5px solid #1a73c5; padding: 5px 6px; font-size: 7pt; }

    /* School name block */
    .school-block { display: flex; align-items: center; justify-content: center; gap: 8px; padding-bottom: 4px; border-bottom: 1.5px solid #1a73c5; margin-bottom: 4px; width: 100%; }
    .school-logo { width: 44px; height: 44px; object-fit: contain; flex-shrink: 0; }
    .school-logo-placeholder { width: 44px; height: 44px; border: 1px solid #999; display: flex; align-items: center; justify-content: center; font-size: 6pt; color: #999; flex-shrink: 0; }
    .school-name { font-size: 16pt; font-weight: bold; color: #1a1a1a; line-height: 1.1; }
    .ljk-title { background: #1a73c5; color: white; text-align: center; font-weight: bold; font-size: 9pt; padding: 3px 0; letter-spacing: 1px; margin-bottom: 3px; }
    .petunjuk-title { font-weight: bold; font-size: 7.5pt; margin-bottom: 2px; }
    .petunjuk-list { padding-left: 12px; margin: 0; }
    .petunjuk-list li { margin-bottom: 1px; line-height: 1.3; }

    /* CONTOH */
    .contoh-block { border: 1px solid #1a73c5; padding: 3px 6px; margin-top: 2px; }
    .contoh-title { font-weight: bold; font-size: 7pt; text-align: center; margin-bottom: 3px; }
    .contoh-row { display: flex; gap: 12px; font-size: 7pt; justify-content: center; }
    .contoh-item { display: flex; align-items: center; gap: 2px; }
    .c-bubble { width: 12px; height: 12px; border-radius: 50%; border: 1px solid #1a73c5; display: inline-flex; align-items: center; justify-content: center; font-size: 6pt; color: #1a73c5; }
    .c-bubble.filled { background: #1a73c5; color: white; }
    .c-bubble.crossed { background: #fff; color: #1a73c5; font-size: 8pt; line-height: 1; position: relative; }

    /* MAIN CONTENT: 3 columns */
    .main-content { display: flex; gap: 4px; margin-bottom: 4px; }

    /* NAMA PESERTA */
    .nama-section { flex: 0 0 auto; }
    .section-title { background: #1a73c5; color: white; text-align: center; font-weight: bold; font-size: 7.5pt; padding: 1px 0; margin-bottom: 1px; }
    .nama-grid { border-collapse: collapse; table-layout: fixed; }
    .nama-grid td { border: 0.5px solid #ccc; width: 15px; height: 13px; text-align: center; font-size: 6pt; line-height: 1; padding: 0; color: #1a73c5; font-weight: bold; overflow: hidden; }
    .nama-header { background: #e8f0fe; color: #000 !important; font-size: 6pt !important; }

    /* NOMOR PESERTA */
    .nomor-section { flex: 0 0 auto; }
    .nomor-grid { border-collapse: collapse; }
    .nomor-grid td { border: 0.5px solid #ccc; width: 14px; height: 10px; text-align: center; font-size: 6.5pt; line-height: 1; padding: 0; color: #1a73c5; font-weight: bold; }
    .nomor-header { background: #e8f0fe; color: #000 !important; font-size: 7pt !important; font-weight: bold !important; }
    .nomor-cell { color: #1a73c5; }

    /* TANGGAL LAHIR */
    .tanggal-section { flex: 0 0 auto; }
    .tanggal-grid { border-collapse: collapse; }
    .tanggal-grid td { border: 0.5px solid #ccc; width: 14px; height: 10px; text-align: center; font-size: 6.5pt; padding: 0; color: #1a73c5; font-weight: bold; }
    .tgl-header { background: #e8f0fe; color: #000 !important; font-size: 6pt !important; font-weight: bold !important; }

    /* Right info section */
    .info-section { flex: 1; display: flex; flex-direction: row; flex-wrap: wrap; gap: 3px; align-items: flex-start; }
    .info-box { border: 1px solid #1a73c5; padding: 2px 4px; }
    .mapel-box { height: 110px !important; min-height: unset !important; max-height: 110px !important; overflow: hidden; }
    .info-label { font-size: 6.5pt; font-weight: bold; margin-bottom: 1px; }
    .info-line { border-bottom: 1px solid #333; min-height: 14px; margin-bottom: 2px; }
    .mapel-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; font-size: ${mapelFontSize}pt; height: 96px; overflow: hidden; align-content: space-evenly; }
    .mapel-item { display: flex; align-items: center; gap: 2px; }
    .paket-row { display: flex; align-items: center; gap: 8px; font-size: 7pt; font-weight: bold; }
    .radio-circle { width: 10px; height: 10px; border-radius: 50%; border: 1px solid #1a73c5; display: inline-block; }
    .sign-box { border: 1px solid #333; height: 28px; display: flex; align-items: center; justify-content: center; font-size: 6pt; color: #999; }
    .paket-soal-col { width: 32px; border: 1px solid #1a73c5; }
    .paket-soal-col td { border: 0.5px solid #ccc; width: 14px; height: 10px; text-align: center; font-size: 6.5pt; padding: 0; color: #1a73c5; }

    /* JAWABAN */
    .jawaban-section { border: 1.5px solid #1a73c5; padding: 4px 6px; }
    .jawaban-section-title { text-align: center; font-weight: bold; font-size: 7.5pt; margin-bottom: 3px; }
    .bubble { display: inline-flex; align-items: center; justify-content: center; width: 13px; height: 13px; border-radius: 50%; border: 1px solid #1a73c5; font-size: 6.5pt; color: #1a73c5; font-weight: bold; }

    /* CORNER MARKS */
    .corner { position: fixed; width: 8px; height: 8px; background: #000; }
    .tl { top: 4mm; left: 4mm; }
    .tr { top: 4mm; right: 4mm; }
    .bl { bottom: 4mm; left: 4mm; }
    .br { bottom: 4mm; right: 4mm; }

    @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
  </style>
</head>
<body>
  <!-- Corner marks -->
  <div class="corner tl"></div>
  <div class="corner tr"></div>
  <div class="corner bl"></div>
  <div class="corner br"></div>

  <!-- HEADER -->
  <div class="header">
    <!-- Left: School Info -->
    <div class="header-left">
      <div class="school-block">
        ${logoUrl
          ? `<img src="${logoUrl}" class="school-logo" />`
          : `<div class="school-logo-placeholder">LOGO</div>`
        }
        <div>
          <div class="school-name">${namaSekolah}</div>
        </div>
      </div>
      <div class="ljk-title">LEMBAR JAWABAN KOMPUTER</div>
      <div class="contoh-block">
        <div class="contoh-title">CONTOH CARA MENGHITAMKAN</div>
        <div class="contoh-row">
          <div class="contoh-item">
            <span class="c-bubble">A</span>
            <span class="c-bubble filled">B</span>
            <span class="c-bubble">C</span>
            <span class="c-bubble">D</span>
            <b style="margin-left:2px">BENAR</b>
          </div>
          <div class="contoh-item">
            <span class="c-bubble">A</span>
            <span class="c-bubble">B</span>
            <span class="c-bubble crossed">✗</span>
            <span class="c-bubble">D</span>
            <b style="margin-left:2px">SALAH</b>
          </div>
        </div>
        <div class="contoh-row" style="margin-top:2px">
          <div class="contoh-item">
            <span class="c-bubble">A</span>
            <span class="c-bubble filled">⬤</span>
            <span class="c-bubble">C</span>
            <span class="c-bubble">D</span>
            <b style="margin-left:2px">SALAH</b>
          </div>
          <div class="contoh-item">
            <span class="c-bubble">A</span>
            <span class="c-bubble">B</span>
            <span class="c-bubble crossed">✗</span>
            <span class="c-bubble">D</span>
            <b style="margin-left:2px">SALAH</b>
          </div>
        </div>
      </div>
    </div>

    <!-- Right: Instructions -->
    <div class="header-right">
      <div class="petunjuk-title">PETUNJUK PENGISIAN :</div>
      <ol class="petunjuk-list">
        <li>Isilah hanya dengan pensil 2B asli (for computer Exam Grade).</li>
        <li>Lembar jawaban ini tidak boleh kotor, basah, robek atau terlipat.</li>
        <li>Jika salah, hapus sebersih mungkin dengan karet penghapus kemudian hitamkan bulatan yang menurut Anda benar.</li>
        <li>Tuliskan Nama Peserta pada kotak yang disediakan, lalu hitamkan bulatan di bawahnya sesuai dengan huruf di atasnya.</li>
        <li>Tuliskan Nomor Peserta, Tanggal Lahir dan Paket Soal pada kolom yang disediakan, lalu hitamkan bulatan di bawahnya sesuai dengan angka di atasnya.</li>
        <li>Hitamkan bulatan pada kolom Nama/Mata Pelajaran dan Tanggal Ujian pada kotak yang disediakan.</li>
        <li>Tuliskan Nama Sekolah, Tanggal Ujian dan bubuhkan tanda tangan Anda pada kotak yang disediakan.</li>
      </ol>
    </div>
  </div>

  <!-- MAIN CONTENT -->
  <div class="main-content">
    <!-- NAMA PESERTA -->
    <div class="nama-section">
      <div class="section-title">NAMA PESERTA</div>
      <table class="nama-grid">
        <tr>${Array.from({ length: 25 }, () => `<td class="nama-header"></td>`).join('')}</tr>
        ${ALPHABET.split('').map(letter =>
          `<tr>${Array.from({ length: 25 }, () => `<td class="nama-cell"><span class="bubble" style="width:11px;height:11px;font-size:5.5pt;">${letter}</span></td>`).join('')}</tr>`
        ).join('')}
      </table>
    </div>

    <!-- NOMOR + TANGGAL LAHIR + INFO -->
    <div style="display:flex;flex-direction:column;gap:3px;flex:1;min-width:0;">
      <!-- Baris 1: Nomor Peserta & Tanggal Lahir berdampingan -->
      <div style="display:flex;gap:4px;width:100%;align-items:stretch;">
        <!-- NOMOR PESERTA -->
        <div class="nomor-section" style="flex:1;min-width:0;">
          <div class="section-title" style="text-align:center">NOMOR PESERTA</div>
          <table class="nomor-grid" style="width:100%;table-layout:fixed;height:calc(100% - 16px);">
            <tr>${Array.from({ length: nomorCols }, () => `<td class="nomor-header" style="width:auto;height:10px;">–</td>`).join('')}</tr>
            ${DIGITS.split('').map(d =>
              `<tr>${Array.from({ length: nomorCols }, () => `<td class="nomor-cell" style="width:auto;height:10px;"><span class="bubble" style="width:11px;height:11px;font-size:6pt;">${d}</span></td>`).join('')}</tr>`
            ).join('')}
          </table>
        </div>

        <!-- TANGGAL LAHIR -->
        <div class="tanggal-section" style="flex:0 0 auto;">
          <div class="section-title" style="text-align:center">TANGGAL LAHIR</div>
          <table class="tanggal-grid">
            <tr>
              <td class="tgl-header" colspan="2" style="height:10px;">Tgl</td>
              <td class="tgl-header" colspan="2" style="height:10px;">Bln</td>
              <td class="tgl-header" colspan="2" style="height:10px;">Thn</td>
            </tr>
            <tr>${Array.from({ length: 6 }, () => `<td class="tgl-header" style="height:10px;">–</td>`).join('')}</tr>
            ${DIGITS.split('').map(d =>
              `<tr>${Array.from({ length: 6 }, () => `<td class="nomor-cell" style="height:10px;"><span class="bubble" style="width:11px;height:11px;font-size:6pt;">${d}</span></td>`).join('')}</tr>`
            ).join('')}
          </table>
        </div>
      </div>

      <!-- Baris 2: Info di bawah -->
      <div class="info-section" style="flex-direction:column;gap:3px;">
        <!-- Baris 1: MATA PELAJARAN (penuh lebar) -->
        <div class="info-box mapel-box" style="width:100%;box-sizing:border-box;">
          <div class="info-label">MATA PELAJARAN <span style="font-weight:normal;font-size:6pt">(Hitamkan salah satu)</span></div>
          <div class="mapel-grid">
            ${mapelGridHTML}
          </div>
        </div>
        <!-- Baris 2: PAKET sejajar NAMA SEKOLAH -->
        <div style="display:flex;gap:3px;width:100%;">
          <div class="info-box" style="flex:0 0 auto;">
            <div style="font-size:7pt;font-weight:bold;text-align:center;margin-bottom:2px;">PAKET</div>
            <div style="display:flex;gap:6px;font-size:7pt;font-weight:bold;">
              <span><span class="radio-circle"></span> A</span>
              <span><span class="radio-circle"></span> B</span>
              <span><span class="radio-circle"></span> C</span>
            </div>
          </div>
          <div class="info-box" style="flex:1;">
            <div class="info-label">NAMA SEKOLAH :</div>
            <div class="info-line">${namaSekolah}</div>
          </div>
        </div>
        <!-- Baris 3: TANGGAL UJIAN sejajar TANDA TANGAN PESERTA -->
        <div style="display:flex;gap:3px;width:100%;">
          <div class="info-box" style="flex:1;">
            <div class="info-label">TANGGAL UJIAN :</div>
            <div class="info-line">${config.tanggal_ujian || ''}</div>
          </div>
          <div class="info-box" style="flex:1;">
            <div class="info-label" style="text-align:center">TANDA TANGAN PESERTA</div>
            <div class="sign-box"></div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- JAWABAN -->
  <div class="jawaban-section">
    <div class="jawaban-section-title">JAWABAN <em style="font-weight:normal;font-size:7pt">(Hitamkan salah satu pilihan jawaban yang benar)</em></div>
    ${buildJawaban()}
  </div>

  <!-- ESSAY / URAIAN -->
  <div style="border:1.5px solid #1a73c5;padding:4px 6px;margin-top:4px;flex:1;">
    <div style="text-align:center;font-weight:bold;font-size:7.5pt;margin-bottom:3px;">JAWABAN ESSAY / URAIAN</div>
    ${Array.from({ length: 18 }, () =>
      `<div style="border-bottom:0.7px solid #aaa;height:14px;width:100%;"></div>`
    ).join('')}
  </div>

  <script>window.onload = function() { window.print(); }<\/script>
</body>
</html>`;

    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
  };

  if (isPageProtected && !isUnlocked) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-4">
              <svg className="w-8 h-8 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Halaman Terlindungi</h2>
            <p className="text-gray-600 mt-2">Masukkan password untuk mengakses LJK</p>
          </div>
          <div className="space-y-4">
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handlePasswordSubmit()}
                placeholder="Masukkan password..."
                autoFocus
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <Button
              onClick={handlePasswordSubmit}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
            >
              Buka Halaman
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">📄 Lembar Jawaban Komputer (LJK)</h1>
          <p className="text-gray-500 text-sm mt-1">Cetak LJK standar untuk ujian sekolah pada kertas A4</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b">
            <Settings className="w-4 h-4 text-blue-600" />
            <span className="font-semibold text-gray-700">Konfigurasi LJK</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Jumlah Soal</Label>
              <Select value={String(config.jumlah_soal)} onValueChange={v => set('jumlah_soal', parseInt(v))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[20, 25, 30, 40, 50, 60, 75, 100].map(n => (
                    <SelectItem key={n} value={String(n)}>{n} Soal</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Jumlah Opsi Jawaban</Label>
              <Select value={String(config.jumlah_opsi)} onValueChange={v => set('jumlah_opsi', parseInt(v))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="4">4 Opsi (A B C D)</SelectItem>
                  <SelectItem value="5">5 Opsi (A B C D E)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Digit Nomor Peserta</Label>
              <Select value={String(config.nomor_peserta_digits)} onValueChange={v => set('nomor_peserta_digits', parseInt(v))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[8, 10, 12].map(n => (
                    <SelectItem key={n} value={String(n)}>{n} Digit</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Tanggal Ujian</Label>
              <Input type="date" value={config.tanggal_ujian} onChange={e => set('tanggal_ujian', e.target.value)} />
            </div>
          </div>

          <div>
            <Label>Nama Sekolah (opsional, otomatis dari profil)</Label>
            <Input
              value={config.nama_sekolah}
              onChange={e => set('nama_sekolah', e.target.value)}
              placeholder={schoolProfile?.nama_sekolah || 'Nama sekolah...'}
            />
          </div>

          <div>
            <Label>Mata Pelajaran di Kotak LJK <span className="font-normal text-gray-400 text-xs">(pilih yang ingin ditampilkan, kosong = default)</span></Label>
            <div className="border rounded-md p-3 mt-1 max-h-40 overflow-y-auto grid grid-cols-2 gap-1">
              {subjects.length === 0 && <span className="text-gray-400 text-xs col-span-2">Tidak ada data mata pelajaran</span>}
              {subjects.map(s => {
                const nama = s.nama_mapel || s.data?.nama_mapel || '';
                const checked = config.mata_pelajaran_ids.includes(s.id);
                return (
                  <label key={s.id} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-gray-50 px-1 py-0.5 rounded">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const ids = checked
                          ? config.mata_pelajaran_ids.filter(id => id !== s.id)
                          : [...config.mata_pelajaran_ids, s.id];
                        set('mata_pelajaran_ids', ids);
                      }}
                    />
                    {nama}
                  </label>
                );
              })}
            </div>
          </div>

          {/* Preview Info */}
          <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-800 space-y-1">
            <p className="font-semibold">📋 Ringkasan LJK yang akan dicetak:</p>
            <ul className="list-disc list-inside space-y-0.5 text-blue-700">
              <li>{config.jumlah_soal} soal dengan {config.jumlah_opsi} opsi jawaban ({['A','B','C','D','E'].slice(0, config.jumlah_opsi).join(', ')})</li>
              <li>Grid Nama Peserta: 20 kolom × 26 baris (A-Z)</li>
              <li>Nomor Peserta: {config.nomor_peserta_digits} digit</li>
              <li>Tanggal Lahir: 6 digit (Tgl, Bln, Thn)</li>
              <li>Format kertas: A4 Portrait</li>
            </ul>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button onClick={handlePrint} className="bg-blue-600 hover:bg-blue-700 gap-2">
              <Printer className="w-4 h-4" />
              Cetak LJK
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}