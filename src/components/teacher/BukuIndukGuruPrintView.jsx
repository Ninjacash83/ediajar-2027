import React from 'react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { getCorsProxyUrl } from '@/lib/imageToBase64';

const page = {
  width: '210mm', height: '297mm',
  padding: '8mm 10mm 8mm 14mm',
  fontSize: '9.5px', lineHeight: '1.5',
  display: 'flex', flexDirection: 'column',
  fontFamily: 'Times New Roman, Times, serif',
  color: '#111', background: 'white', boxSizing: 'border-box',
};

const COLON = { width: '12px', flexShrink: 0, textAlign: 'center' };
const dot = { flex: 1, borderBottom: '1px dotted #444', minWidth: '40px', display: 'inline-block', paddingLeft: '2px', fontSize: '9.5px' };
const rowStyle = { display: 'flex', alignItems: 'flex-end', gap: 0, marginBottom: '3px' };
const lbl = (w = '180px') => ({ width: w, flexShrink: 0 });
const secStyle = { fontWeight: 'bold', fontSize: '10px', marginBottom: '2px', marginTop: '5px', textTransform: 'uppercase' };

const D = ({ v, w }) => <span style={{ ...dot, ...(w ? { flex: 'none', width: w } : {}) }}>{v ?? ''}</span>;

const R = ({ label, value, labelW = '180px', note = '' }) => (
  <div style={rowStyle}>
    <span style={lbl(labelW)}>{label}</span>
    <span style={COLON}>:</span>
    <D v={value} />
    {note && <span style={{ flexShrink: 0, fontSize: '9px', color: '#555', marginLeft: '4px', whiteSpace: 'nowrap' }}>{note}</span>}
  </div>
);

export default function BukuIndukGuruPrintView({ teacher, schoolProfile }) {
  if (!teacher) return null;

  let tgl = '';
  try { tgl = teacher.tanggal_lahir ? format(new Date(teacher.tanggal_lahir), 'dd MMMM yyyy', { locale: id }) : ''; } catch { tgl = teacher.tanggal_lahir || ''; }

  const logoUrl = schoolProfile?.logo_utama === 'kanan' ? schoolProfile?.logo_kanan_url : schoolProfile?.logo_url;
  const logoKananUrl = schoolProfile?.logo_utama === 'kanan' ? schoolProfile?.logo_url : schoolProfile?.logo_kanan_url;
  const schoolName = schoolProfile?.nama_sekolah || '';
  const alamatLine = [schoolProfile?.jalan, schoolProfile?.kode_pos ? `Kode Pos: ${schoolProfile.kode_pos}` : ''].filter(Boolean).join(', ');
  const wilayah = [schoolProfile?.kelurahan, schoolProfile?.kecamatan, schoolProfile?.kabupaten, schoolProfile?.provinsi].filter(Boolean).join(', ');
  const kontak = [schoolProfile?.kontak ? `Telp. ${schoolProfile.kontak}` : '', schoolProfile?.email || ''].filter(Boolean).join('  |  ');

  return (
    <div style={page}>
      {/* KOP SURAT */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '8px', borderBottom: '4px double #047857', marginBottom: '10px' }}>
        {logoUrl && <img src={logoUrl} alt="Logo" style={{ width: '65px', height: '65px', objectFit: 'contain', flexShrink: 0 }} />}
        <div style={{ flex: 1, textAlign: 'center' }}>
          {schoolProfile?.pemerintah && <div style={{ fontSize: '10px', fontWeight: 'bold', color: '#047857', marginBottom: '1px' }}>{schoolProfile.pemerintah}</div>}
          {schoolProfile?.naungan && <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#047857', marginBottom: '2px' }}>{schoolProfile.naungan}</div>}
          <div style={{ fontSize: '16px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', color: '#047857', marginBottom: '2px' }}>{schoolName}</div>
          {alamatLine && <div style={{ fontSize: '9.5px', color: '#333' }}>{alamatLine}</div>}
          {kontak && <div style={{ fontSize: '9.5px', color: '#333' }}>{kontak}</div>}
          {wilayah && <div style={{ fontSize: '9.5px', color: '#333' }}>{wilayah}</div>}
        </div>
        {logoKananUrl && <img src={logoKananUrl} alt="Logo Kanan" style={{ width: '65px', height: '65px', objectFit: 'contain', flexShrink: 0 }} />}
      </div>

      {/* JUDUL */}
      <div style={{ textAlign: 'center', marginBottom: '6px' }}>
        <div style={{ fontSize: '14px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>Buku Induk Guru dan Tenaga Kependidikan</div>
        <div style={{ fontSize: '10px', color: '#555', marginTop: '2px' }}>FORMAT : BIG-01</div>
      </div>

      {/* FOTO + DATA UTAMA */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '4px' }}>
        <div style={{ flex: 1 }}>
          <R label="Nama Lengkap" value={teacher.nama} />
          <R label="NIP" value={teacher.nip} />
          <R label="NIK" value={teacher.nik} />
          <R label="NUPTK" value={teacher.nuptk} />
          <R label="Jenis Kelamin" value={teacher.jenis_kelamin} note="Laki-laki / Perempuan*" />
        </div>
        <div style={{ border: '2px solid #374151', width: '66px', height: '85px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', textAlign: 'center' }}>
          {teacher.foto_url
            ? <img src={getCorsProxyUrl(teacher.foto_url)} alt="" crossOrigin="anonymous" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <span style={{ color: '#888' }}>Foto<br />3 × 4</span>}
        </div>
      </div>

      {/* A. DATA PRIBADI */}
      <p style={secStyle}>A. Data Pribadi</p>
      <div style={{ paddingLeft: '10px' }}>
        <R label="1. Tempat Lahir" value={teacher.tempat_lahir} />
        <R label="2. Tanggal Lahir" value={tgl} />
        <R label="3. Agama" value={teacher.agama} />
        <R label="4. Alamat Rumah" value={teacher.alamat} />
        <R label="5. No. HP / Telepon" value={teacher.nomor_hp} />
        <R label="6. Email" value={teacher.email} />
        <R label="7. Pendidikan Terakhir" value={teacher.pendidikan_terakhir} />
        <R label="8. Jurusan / Program Studi" value={teacher.jurusan} />
        <R label="9. Universitas / Institusi" value={teacher.universitas} />
        <R label="10. Tahun Lulus" value={teacher.tahun_lulus_pendidikan} />
      </div>

      {/* B. DATA KEPEGAWAIAN */}
      <p style={secStyle}>B. Data Kepegawaian</p>
      <div style={{ paddingLeft: '10px' }}>
        <R label="1. Status Kepegawaian" value={teacher.status_kepegawaian} note="PNS / PPPK / GTY / GTT / Honorer*" />
        <R label="2. Pangkat / Golongan" value={teacher.golongan} />
        <R label="3. Jabatan" value={teacher.jabatan} />
        <R label="4. Tugas Tambahan" value={teacher.tugas_tambahan !== 'Tidak Ada' ? teacher.tugas_tambahan : ''} />
        <R label="5. Mata Pelajaran / Bidang" value={teacher.mata_pelajaran} />
        <R label="6. TMT Jabatan" value={teacher.tmt_jabatan} />
        <R label="7. Masa Kerja" value={teacher.masa_kerja} note="(tahun)" />
        <R label="8. Sertifikasi" value={teacher.sertifikasi} note="Sudah / Belum*" />
        <R label="9. No. Sertifikat Pendidik" value={teacher.no_sertifikat} />
      </div>

      {/* C. RIWAYAT PENUGASAN */}
      <p style={secStyle}>C. Riwayat Penugasan</p>
      <div style={{ paddingLeft: '10px' }}>
        {(() => {
          let rows = [];
          try { rows = JSON.parse(teacher.riwayat_penugasan || '[]'); } catch { rows = []; }
          if (!Array.isArray(rows) || rows.length === 0) rows = [];
          return (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9.5px', marginTop: '4px' }}>
              <thead>
                <tr>
                  {['No', 'Tahun Ajaran', 'Satuan Pendidikan', 'Jabatan', 'Keterangan'].map(h => (
                    <th key={h} style={{ border: '1px solid #333', padding: '3px 5px', background: '#f0f0f0', textAlign: 'center' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i}>
                    <td style={{ border: '1px solid #333', padding: '2px 4px', textAlign: 'center' }}>{i + 1}</td>
                    <td style={{ border: '1px solid #333', padding: '2px 4px' }}>{row.tahun_ajaran || ''}</td>
                    <td style={{ border: '1px solid #333', padding: '2px 4px' }}>{row.satuan_pendidikan || ''}</td>
                    <td style={{ border: '1px solid #333', padding: '2px 4px' }}>{row.jabatan || ''}</td>
                    <td style={{ border: '1px solid #333', padding: '2px 4px' }}>{row.keterangan || ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          );
        })()}
      </div>

      {/* D. KETERANGAN LAIN */}
      <p style={secStyle}>D. Keterangan Lain</p>
      <div style={{ paddingLeft: '10px' }}>
        <R label="1. Penghargaan / Prestasi" value={teacher.penghargaan} />
        <R label="2. Catatan Khusus" value={teacher.catatan} />
      </div>


      {/* TANDA TANGAN */}
      <div style={{ marginTop: '0', display: 'flex', justifyContent: 'flex-end', fontSize: '9.5px' }}>
        <div style={{ textAlign: 'center', width: '200px' }}>
          <div>{schoolProfile?.kabupaten || '...............'}, {format(new Date(), 'dd MMMM yyyy', { locale: id })}</div>
          <div style={{ marginTop: '4px' }}>{schoolProfile?.jenis_sekolah === 'Madrasah' ? 'Kepala Madrasah' : schoolProfile?.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah'}</div>
          <div style={{ marginTop: '45px', fontWeight: 'bold' }}>{schoolProfile?.kepala_sekolah || '(...................)'}</div>
          {schoolProfile?.nip_kepala_sekolah && <div style={{ fontSize: '9.5px' }}>{schoolProfile.nip_type_kepala_sekolah || 'NIP'}. {schoolProfile.nip_kepala_sekolah}</div>}
        </div>
      </div>
    </div>
  );
}