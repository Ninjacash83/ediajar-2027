import React from 'react';
import BukuIndukRaportPage from './BukuIndukRaportPage';
import { format } from 'date-fns';
import { QRCodeSVG } from 'qrcode.react';
import { getSchoolTerms } from '@/components/mail/modals/printUtils';
import { getCorsProxyUrl } from '@/lib/imageToBase64';

// Fixed column widths for alignment
const COL1 = '160px'; // label column
const COL_SUB = '120px'; // sub-label (a. b. etc)
const COLON = { width: '12px', flexShrink: 0, textAlign: 'center' };

const page = {
  width: '210mm', minHeight: '297mm',
  padding: '12mm 12mm 12mm 18mm',
  fontSize: '10.5px', lineHeight: '1.55',
  fontFamily: 'Times New Roman, Times, serif',
  color: '#111', background: 'white', boxSizing: 'border-box',
};

const dot = {
  flex: 1, borderBottom: '1px dotted #444',
  minWidth: '40px', display: 'inline-block',
  paddingLeft: '2px', fontSize: '10.5px',
};

const row = { display: 'flex', alignItems: 'flex-end', gap: 0, marginBottom: '3px' };

const lbl = (w = COL1) => ({ width: w, flexShrink: 0 });

const secStyle = { fontWeight: 'bold', fontSize: '10.5px', marginBottom: '3px', marginTop: '6px' };
const subStyle = { fontWeight: '600', fontSize: '10.5px', marginBottom: '2px', marginTop: '4px' };

// Dotted underline span
const D = ({ v, w }) => <span style={{ ...dot, ...(w ? { flex: 'none', width: w } : {}) }}>{v ?? ''}</span>;

// Standard row: label : value  (all in same column grid)
const R = ({ label, value, labelW = COL1, note = '' }) => (
  <div style={row}>
    <span style={lbl(labelW)}>{label}</span>
    <span style={COLON}>:</span>
    <D v={value} />
    {note && <span style={{ flexShrink: 0, fontSize: '9.5px', color: '#555', marginLeft: '4px', whiteSpace: 'nowrap' }}>{note}</span>}
  </div>
);

// Sub-row with prefix letter: "a." / "b." etc — indented, same colon column as parent
const SR = ({ prefix, subLabel, value, indent = '160px', subW = '110px', note = '' }) => (
  <div style={{ ...row, paddingLeft: indent }}>
    <span style={{ width: '22px', flexShrink: 0 }}>{prefix}</span>
    <span style={lbl(subW)}>{subLabel}</span>
    <span style={COLON}>:</span>
    <D v={value} />
    {note && <span style={{ flexShrink: 0, fontSize: '9.5px', color: '#555', marginLeft: '4px', whiteSpace: 'nowrap' }}>{note}</span>}
  </div>
);

/**
 * Tentukan label kelas awal (masuk) dan akhir (keluar) berdasarkan jenjang sekolah.
 */
function getClassLevelLabels(schoolProfile) {
  const jenjang = schoolProfile?.jenjang || 'SMP';
  const { classWord } = getSchoolTerms(schoolProfile);
  // Untuk SD/MI: masuk kelas 1, keluar kelas 6
  if (['SD', 'MI'].includes(jenjang)) return { entry: `${classWord} 1`, exit: `${classWord} 6` };
  // Untuk SMP/MTs: masuk kelas 7, keluar kelas 9
  if (['SMP', 'MTs'].includes(jenjang)) return { entry: `${classWord} 7`, exit: `${classWord} 9` };
  // Untuk SMA/SMK/MA: masuk kelas 10, keluar kelas 12
  if (['SMA', 'SMK', 'MA'].includes(jenjang)) return { entry: `${classWord} 10`, exit: `${classWord} 12` };
  // Untuk PKBM (Paket A/B/C): gunakan label paket
  if (['Paket A', 'Paket B', 'Paket C'].includes(jenjang)) return { entry: `${jenjang}`, exit: `${jenjang}` };
  // Default
  return { entry: `${classWord} 7`, exit: `${classWord} 9` };
}

export default function BukuIndukPrintView({ student, schoolProfile, classes, subjects = [] }) {
  if (!student) return null;
  const { studentWord } = getSchoolTerms(schoolProfile);
  const { entry: entryLabel, exit: exitLabel } = getClassLevelLabels(schoolProfile);

  let tgl = '';
  try { tgl = student.tanggal_lahir ? format(new Date(student.tanggal_lahir), 'dd/MM/yyyy') : ''; } catch { tgl = student.tanggal_lahir || ''; }

  const photoBox = {
    border: '2px solid #374151', width: '72px', height: '92px',
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', textAlign: 'center', padding: '2px',
    fontSize: '9px', flexShrink: 0,
  };

  return (
    <div style={page}>
      {/* ── HEADER ── */}
      <div style={{ textAlign: 'center', marginBottom: '8px' }}>
        <span style={{ border: '1px solid #374151', display: 'inline-block', padding: '1px 6px', float: 'right', fontSize: '9.5px' }}>FORMAT : S-4</span>
        <div style={{ clear: 'right' }} />
        <h1 style={{ fontSize: '17px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', margin: '0 0 6px 0' }}>
          Buku Induk {studentWord}
        </h1>
        <div style={{ display: 'inline-block', textAlign: 'left' }}>
          <div style={row}><span style={lbl('230px')}>Nomor Induk {studentWord} (NIS)</span><span style={COLON}>:</span><D v={student.nis} w="160px" /></div>
          <div style={row}><span style={lbl('230px')}>Nomor Induk {studentWord} Nasional (NISN)</span><span style={COLON}>:</span><D v={student.nisn} w="160px" /></div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        {/* ── LEFT ── */}
        <div style={{ flex: 1 }}>
          {/* A */}
          <p style={secStyle}>A. KETERANGAN {studentWord.toUpperCase()}</p>
          <div style={{ paddingLeft: '10px' }}>

            {/* 1. Nama */}
            <div style={row}>
              <span style={lbl()}>1. Nama {studentWord}</span>
              <span style={{ ...COLON, marginRight: '4px' }}></span>
              <span style={{ width: '22px', flexShrink: 0 }}>a.</span>
              <span style={lbl('80px')}>Lengkap</span>
              <span style={COLON}>:</span>
              <D v={student.nama} />
            </div>
            <div style={{ ...row, paddingLeft: `calc(${COL1} + 16px)` }}>
              <span style={{ width: '22px', flexShrink: 0 }}>b.</span>
              <span style={lbl('80px')}>Panggilan</span>
              <span style={COLON}>:</span>
              <D v={student.nama_panggilan} />
            </div>

            <R label="2. Jenis Kelamin" value={student.jenis_kelamin} note="Laki-laki / Perempuan*" />

            {/* 3. Kelahiran */}
            <div style={row}>
              <span style={lbl()}>3. Kelahiran</span>
              <span style={{ ...COLON, marginRight: '4px' }}></span>
              <span style={{ width: '22px', flexShrink: 0 }}>a.</span>
              <span style={lbl('80px')}>Tanggal</span>
              <span style={COLON}>:</span>
              <D v={tgl} />
            </div>
            <div style={{ ...row, paddingLeft: `calc(${COL1} + 16px)` }}>
              <span style={{ width: '22px', flexShrink: 0 }}>b.</span>
              <span style={lbl('80px')}>Tempat</span>
              <span style={COLON}>:</span>
              <D v={student.tempat_lahir} />
            </div>

            <R label="4. Agama" value={student.agama} />
            <R label="5. Kewarganegaraan" value={student.kewarganegaraan || 'WNI'} note="WNI / WNA Keturunan*" />

            {/* 6. Saudara */}
            <div style={row}>
              <span style={lbl()}>6. Jumlah Saudara</span>
              <span style={{ ...COLON, marginRight: '4px' }}></span>
              <span style={{ width: '22px', flexShrink: 0 }}>a.</span>
              <span style={lbl('80px')}>Kandung</span>
              <span style={COLON}>:</span>
              <D v={student.saudara_kandung} />
            </div>
            <div style={{ ...row, paddingLeft: `calc(${COL1} + 16px)` }}>
              <span style={{ width: '22px', flexShrink: 0 }}>b.</span>
              <span style={lbl('80px')}>Tiri</span>
              <span style={COLON}>:</span>
              <D v={student.saudara_tiri} />
            </div>
            <div style={{ ...row, paddingLeft: `calc(${COL1} + 16px)` }}>
              <span style={{ width: '22px', flexShrink: 0 }}>c.</span>
              <span style={lbl('80px')}>Angkat</span>
              <span style={COLON}>:</span>
              <D v={student.saudara_angkat} />
            </div>

            <R label="7. Bahasa Sehari-hari di Keluarga" value={student.bahasa_sehari_hari} />

            {/* 8. Jasmani */}
            <div style={row}>
              <span style={lbl()}>8. Keadaan Jasmani</span>
              <span style={{ ...COLON, marginRight: '4px' }}></span>
              <span style={{ width: '22px', flexShrink: 0 }}>a.</span>
              <span style={lbl('80px')}>Berat Badan</span>
              <span style={COLON}>:</span>
              <D v={student.berat_badan} w="50px" />
              <span style={{ marginLeft: '4px', flexShrink: 0 }}>kg</span>
            </div>
            <div style={{ ...row, paddingLeft: `calc(${COL1} + 16px)` }}>
              <span style={{ width: '22px', flexShrink: 0 }}>b.</span>
              <span style={lbl('80px')}>Tinggi Badan</span>
              <span style={COLON}>:</span>
              <D v={student.tinggi_badan} w="50px" />
              <span style={{ marginLeft: '4px', flexShrink: 0 }}>cm</span>
            </div>
            <div style={{ ...row, paddingLeft: `calc(${COL1} + 16px)` }}>
              <span style={{ width: '22px', flexShrink: 0 }}>c.</span>
              <span style={lbl('80px')}>Gol. Darah</span>
              <span style={COLON}>:</span>
              <D v={student.golongan_darah} w="50px" />
              <span style={{ marginLeft: '4px', flexShrink: 0, fontSize: '9px', color: '#555' }}>A/B/AB/O*</span>
            </div>
            <div style={{ ...row, paddingLeft: `calc(${COL1} + 16px)` }}>
              <span style={{ width: '22px', flexShrink: 0 }}>d.</span>
              <span style={lbl('80px')}>Penyakit yang Pernah Diderita</span>
              <span style={COLON}>:</span>
              <D v={student.penyakit_diderita} />
            </div>

            <R label="9. Alamat" value={student.alamat} />
            <R label="    No. Telepon" value={student.no_telepon} />
            <R label="10. Bertempat Tinggal bersama" value={student.tinggal_bersama} note="Orang tua / menumpang / asrama*" />
          </div>

          {/* B */}
          <p style={secStyle}>B. KETERANGAN ORANG TUA / WALI SISWA</p>
          <div style={{ paddingLeft: '10px' }}>
            <p style={subStyle}>Orang tua Kandung :</p>
            <div style={{ paddingLeft: '10px' }}>
              {/* 1. Nama */}
              <div style={row}>
                <span style={lbl()}>1. Nama</span>
                <span style={{ ...COLON, marginRight: '4px' }}></span>
                <span style={{ width: '22px', flexShrink: 0 }}>a.</span>
                <span style={lbl('80px')}>Ayah</span>
                <span style={COLON}>:</span>
                <D v={student.nama_ayah} />
              </div>
              <div style={{ ...row, paddingLeft: `calc(${COL1} + 16px)` }}>
                <span style={{ width: '22px', flexShrink: 0 }}>b.</span>
                <span style={lbl('80px')}>Ibu</span>
                <span style={COLON}>:</span>
                <D v={student.nama_ibu} />
              </div>
              {/* 1b. Tempat/Tgl Lahir Ayah & Ibu */}
              <div style={row}>
                <span style={lbl()}>2. Tempat/Tgl Lahir</span>
                <span style={{ ...COLON, marginRight: '4px' }}></span>
                <span style={{ width: '22px', flexShrink: 0 }}>a.</span>
                <span style={lbl('80px')}>Ayah</span>
                <span style={COLON}>:</span>
                <D v={[student.tempat_lahir_ayah, student.tanggal_lahir_ayah].filter(Boolean).join(', ')} />
              </div>
              <div style={{ ...row, paddingLeft: `calc(${COL1} + 16px)` }}>
                <span style={{ width: '22px', flexShrink: 0 }}>b.</span>
                <span style={lbl('80px')}>Ibu</span>
                <span style={COLON}>:</span>
                <D v={[student.tempat_lahir_ibu, student.tanggal_lahir_ibu].filter(Boolean).join(', ')} />
              </div>
              {/* 3. Pendidikan */}
              <div style={row}>
                <span style={lbl()}>3. Pendidikan Terakhir</span>
                <span style={{ ...COLON, marginRight: '4px' }}></span>
                <span style={{ width: '22px', flexShrink: 0 }}>a.</span>
                <span style={lbl('80px')}>Ayah</span>
                <span style={COLON}>:</span>
                <D v={student.pendidikan_ayah} />
              </div>
              <div style={{ ...row, paddingLeft: `calc(${COL1} + 16px)` }}>
                <span style={{ width: '22px', flexShrink: 0 }}>b.</span>
                <span style={lbl('80px')}>Ibu</span>
                <span style={COLON}>:</span>
                <D v={student.pendidikan_ibu} />
              </div>
              {/* 4. Pekerjaan */}
              <div style={row}>
                <span style={lbl()}>4. Pekerjaan</span>
                <span style={{ ...COLON, marginRight: '4px' }}></span>
                <span style={{ width: '22px', flexShrink: 0 }}>a.</span>
                <span style={lbl('80px')}>Ayah</span>
                <span style={COLON}>:</span>
                <D v={student.pekerjaan_ayah} />
              </div>
              <div style={{ ...row, paddingLeft: `calc(${COL1} + 16px)` }}>
                <span style={{ width: '22px', flexShrink: 0 }}>b.</span>
                <span style={lbl('80px')}>Ibu</span>
                <span style={COLON}>:</span>
                <D v={student.pekerjaan_ibu} />
              </div>
              {/* 5. Penghasilan */}
              <div style={row}>
                <span style={lbl()}>5. Penghasilan/Bulan</span>
                <span style={{ ...COLON, marginRight: '4px' }}></span>
                <span style={{ width: '22px', flexShrink: 0 }}>a.</span>
                <span style={lbl('80px')}>Ayah</span>
                <span style={COLON}>:</span>
                <D v={student.penghasilan_ayah} />
              </div>
              <div style={{ ...row, paddingLeft: `calc(${COL1} + 16px)` }}>
                <span style={{ width: '22px', flexShrink: 0 }}>b.</span>
                <span style={lbl('80px')}>Ibu</span>
                <span style={COLON}>:</span>
                <D v={student.penghasilan_ibu} />
              </div>
              <R label="6. Alamat Orang Tua" value={student.alamat_ortu || student.alamat} />
              <R label="    No. HP Orang Tua" value={student.nomor_hp_ortu} />
            </div>

            <p style={subStyle}>Wali {studentWord} (jika mempunyai) :</p>
            <div style={{ paddingLeft: '10px' }}>
              <R label="1. Nama Wali" value={student.nama_wali} />
              <R label="2. Hubungan Keluarga" value={student.hubungan_wali} />
              <R label="3. Tempat/Tgl Lahir" value={[student.tempat_lahir_wali, student.tanggal_lahir_wali].filter(Boolean).join(', ')} />
              <R label="4. Pendidikan Terakhir" value={student.pendidikan_wali} />
              <R label="5. Pekerjaan" value={student.pekerjaan_wali} />
              <R label="6. Penghasilan/Bulan" value={student.penghasilan_wali} />
              <R label="7. Alamat" value={student.alamat_wali} />
            </div>
          </div>
        </div>

        {/* ── PHOTOS + QR ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
          <div style={photoBox}>
            {(student.foto_url || student.foto_kelas7_url)
              ? <img src={getCorsProxyUrl(student.foto_url || student.foto_kelas7_url)} alt="" crossOrigin="anonymous" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <><span>Foto saat</span><span>{entryLabel}</span><br /><span style={{ color: '#888' }}>(Cap 3 Jari)</span></>}
          </div>
          <div style={photoBox}>
            {student.foto_kelas9_url
              ? <img src={getCorsProxyUrl(student.foto_kelas9_url)} alt="" crossOrigin="anonymous" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <><span>Foto saat</span><span>{exitLabel}</span><br /><span style={{ color: '#888' }}>(Cap 3 Jari)</span></>}
          </div>
          {/* QR Code */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
            <QRCodeSVG
              value={`NIS:${student.nis || ''}\nNama:${student.nama || ''}\nNISN:${student.nisn || ''}`}
              size={68}
              level="M"
              style={{ display: 'block' }}
            />
            <span style={{ fontSize: '7.5px', color: '#555', textAlign: 'center', lineHeight: 1.3 }}>
              NIS: {student.nis || '-'}<br />
              {student.nama}
            </span>
          </div>
        </div>
      </div>

      {/* ══ PAGE 2 ══ */}
      <div style={{ pageBreakBefore: 'always', paddingTop: '10mm' }}>

        {/* C */}
        <p style={secStyle}>C. PERKEMBANGAN SISWA</p>
        <div style={{ paddingLeft: '10px' }}>
          <p style={subStyle}>1. Pendidikan sebelumnya</p>
          <div style={{ paddingLeft: '10px' }}>
            <p style={{ ...subStyle, fontWeight: 'normal' }}>a. Masuk menjadi {studentWord.toLowerCase()} baru kelas 7</p>
            <div style={{ paddingLeft: '14px' }}>
              <R label={`1) Asal ${studentWord}`} value={student.asal_siswa} note="SD / MI*" />
              <R label="2) Nama SD/MI" value={student.nama_sd_mi} />
              <R label="3) Alamat SD/MI" value={student.alamat_sd_mi} />
              <R label="4) Tgl dan No. Surat Ket." value={student.tgl_no_surat_keterangan} />
            </div>
            <p style={{ ...subStyle, fontWeight: 'normal' }}>b. Pindahan dari sekolah lain</p>
            <div style={{ paddingLeft: '14px' }}>
              <R label="1) Nama Sekolah Asal" value={student.nama_sekolah_asal_pindahan} />
              <R label="2) Dari Kelas" value={student.kelas_asal_pindahan} />
              <R label="3) Diterima Tanggal" value={student.tanggal_diterima_pindahan} />
              <R label="4) Diterima di Kelas" value={student.kelas_diterima_pindahan} />
            </div>
          </div>
          <R label="2. Laporan Hasil Kompetensi" value="(lihat bagian F)" />
        </div>

        {/* D */}
        <p style={secStyle}>D. BEASISWA</p>
        <div style={{ paddingLeft: '10px' }}>
          <R label={`Jenis Bea ${studentWord}`} value={student.beasiswa} />
        </div>

        {/* E */}
        <p style={secStyle}>E. MENINGGALKAN SEKOLAH</p>
        <div style={{ paddingLeft: '10px' }}>
          <p style={subStyle}>1. Tamat Belajar</p>
          <div style={{ paddingLeft: '10px' }}>
            <R label="a. Tahun / No. STTB (Ijazah)" value={student.tahun_no_ijazah} />
            <div style={row}>
              <span style={lbl()}>b. Melanjutkan ke Sekolah</span>
              <span style={COLON}>:</span>
              <D v={student.lanjut_ke_sekolah} />
              <span style={{ flexShrink: 0, margin: '0 6px' }}>di</span>
              <D v={student.lanjut_di_kota} />
            </div>
          </div>
          <p style={subStyle}>2. Pindah Sekolah</p>
          <div style={{ paddingLeft: '10px' }}>
            <R label="a. Dari Kelas" value={student.pindah_dari_kelas} />
            <R label="b. Ke Sekolah" value={student.pindah_ke_sekolah} />
            <R label="c. Ke Kelas" value={student.pindah_ke_kelas} />
            <R label="d. Alasan" value={student.alasan_pindah} />
          </div>
          <p style={subStyle}>3. Keluar Sekolah</p>
          <div style={{ paddingLeft: '10px' }}>
            <R label="a. Tanggal" value={student.tanggal_keluar} />
            <R label="b. Alasan" value={student.alasan_keluar} />
          </div>
        </div>
      </div>

      {/* ══ PAGE 3 — RAPORT TABLE ══ */}
      <BukuIndukRaportPage student={student} subjects={subjects} />
    </div>
  );
}