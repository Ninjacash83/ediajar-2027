import React from 'react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { getSchoolTerms } from '@/components/mail/modals/printUtils';

const page = {
  width: '210mm', minHeight: '297mm',
  padding: '10mm 10mm 10mm 15mm',
  fontSize: '9px', lineHeight: '1.4',
  fontFamily: 'Times New Roman, Times, serif',
  color: '#111', background: 'white', boxSizing: 'border-box',
};

const th = { border: '1px solid #333', padding: '6px 5px', background: '#f0f0f0', textAlign: 'center', fontWeight: 'bold', fontSize: '8.5px' };
const td = { border: '1px solid #333', padding: '5px 5px', fontSize: '8.5px', minHeight: '20px' };
const tdC = { ...td, textAlign: 'center' };

const COLON = { width: '12px', flexShrink: 0, textAlign: 'center' };
const dot = { flex: 1, borderBottom: '1px dotted #444', minWidth: '30px', display: 'inline-block', paddingLeft: '2px', fontSize: '9px' };
const rowStyle = { display: 'flex', alignItems: 'flex-end', gap: 0, marginBottom: '2px' };
const lbl = (w = '160px') => ({ width: w, flexShrink: 0 });
const D = ({ v }) => <span style={dot}>{v ?? ''}</span>;
const R = ({ label, value, labelW = '160px' }) => (
  <div style={rowStyle}>
    <span style={lbl(labelW)}>{label}</span>
    <span style={COLON}>:</span>
    <D v={value} />
  </div>
);

function calcAvg(vals) {
  const filtered = vals.filter(v => v !== null && v !== undefined && v !== '');
  if (!filtered.length) return '';
  return (filtered.reduce((a, b) => a + parseFloat(b), 0) / filtered.length).toFixed(1);
}

function getGradeRow(grades, mapelId, semester, tahunAjaran) {
  return grades.find(g => g.mapel_id === mapelId && g.semester === semester && g.tahun_ajaran === tahunAjaran);
}

function computeFinalGrade(g) {
  if (!g) return '';
  const components = [];
  const tugasVals = [1,2,3,4,5,6,7,8,9,10].map(i => g[`tugas${i}`]).filter(v => v !== null && v !== undefined && v !== '' && v > 0).map(parseFloat);
  const uhVals = [1,2,3,4,5,6,7,8,9,10].map(i => g[`uh${i}`]).filter(v => v !== null && v !== undefined && v !== '' && v > 0).map(parseFloat);
  const praktekVals = [1,2,3,4,5,6,7,8,9,10].map(i => g[`praktek${i}`]).filter(v => v !== null && v !== undefined && v !== '' && v > 0).map(parseFloat);
  if (tugasVals.length) components.push(tugasVals.reduce((a,b) => a+b,0) / tugasVals.length);
  if (uhVals.length) components.push(uhVals.reduce((a,b) => a+b,0) / uhVals.length);
  if (praktekVals.length) components.push(praktekVals.reduce((a,b) => a+b,0) / praktekVals.length);
  ['nilai_asts','nilai_asas','nilai_asat','nilai_asaj'].forEach(k => { const v = parseFloat(g[k]); if (v > 0) components.push(v); });
  if (!components.length) return '';
  const orig = components.reduce((a,b) => a+b,0) / components.length;
  const saved = g.nilai_katrol ? parseFloat(g.nilai_katrol) : null;
  return (saved && saved > orig ? saved : orig).toFixed(1);
}

export default function BukuLegerNilaiPrintView({ student, schoolProfile, className, subjects, grades, attendances }) {
  if (!student) return null;
  const { studentWord } = getSchoolTerms(schoolProfile);

  let tgl = '';
  try { tgl = student.tanggal_lahir ? format(new Date(student.tanggal_lahir), 'dd MMMM yyyy') : ''; } catch { tgl = student.tanggal_lahir || ''; }

  const logoUrl = schoolProfile?.logo_utama === 'kanan' ? schoolProfile?.logo_kanan_url : schoolProfile?.logo_url;
  const logoKananUrl = schoolProfile?.logo_utama === 'kanan' ? schoolProfile?.logo_url : schoolProfile?.logo_kanan_url;
  const alamatLine = [schoolProfile?.jalan, schoolProfile?.kode_pos ? `Kode Pos: ${schoolProfile.kode_pos}` : ''].filter(Boolean).join(', ');
  const wilayah = [schoolProfile?.kelurahan, schoolProfile?.kecamatan, schoolProfile?.kabupaten, schoolProfile?.provinsi].filter(Boolean).join(', ');
  const kontak = [schoolProfile?.kontak ? `Telp. ${schoolProfile.kontak}` : '', schoolProfile?.email || ''].filter(Boolean).join('  |  ');

  // Group grades by tahun_ajaran + semester
  const periods = [];
  const seen = new Set();
  grades.forEach(g => {
    const key = `${g.tahun_ajaran}|${g.semester}`;
    if (!seen.has(key)) { seen.add(key); periods.push({ tahun_ajaran: g.tahun_ajaran, semester: g.semester }); }
  });
  periods.sort((a, b) => {
    if (a.tahun_ajaran !== b.tahun_ajaran) return (a.tahun_ajaran || '').localeCompare(b.tahun_ajaran || '');
    return a.semester === 'Ganjil' ? -1 : 1;
  });

  // Derive tahun_ajaran & semester from tanggal (StudentAttendance has no such fields)
  function derivePeriod(tanggal) {
    if (!tanggal) return { tahun_ajaran: '', semester: '' };
    const d = new Date(tanggal);
    const m = d.getMonth() + 1; // 1-12
    const y = d.getFullYear();
    if (m >= 7) return { tahun_ajaran: `${y}/${y + 1}`, semester: 'Ganjil' };
    return { tahun_ajaran: `${y - 1}/${y}`, semester: 'Genap' };
  }

  function getAttendance(tahunAjaran, semester) {
    const att = attendances.filter(a => {
      const p = derivePeriod(a.tanggal);
      return p.tahun_ajaran === tahunAjaran && p.semester === semester;
    });
    const hadir = att.filter(a => a.status === 'Hadir').length;
    const sakit = att.filter(a => a.status === 'Sakit').length;
    const izin = att.filter(a => a.status === 'Izin').length;
    const alpha = att.filter(a => a.status === 'Alpha' || a.status === 'Alpa').length;
    const total = att.length;
    return { hadir, sakit, izin, alpha, total };
  }

  // Build attPeriods from grade periods + derived attendance periods
  const attPeriods = [];
  const attSeen = new Set();
  periods.forEach(p => {
    const key = `${p.tahun_ajaran}|${p.semester}`;
    if (!attSeen.has(key)) { attSeen.add(key); attPeriods.push({ tahun_ajaran: p.tahun_ajaran, semester: p.semester }); }
  });
  attendances.forEach(a => {
    const p = derivePeriod(a.tanggal);
    const key = `${p.tahun_ajaran}|${p.semester}`;
    if (!attSeen.has(key)) { attSeen.add(key); attPeriods.push(p); }
  });
  attPeriods.sort((a, b) => {
    if (a.tahun_ajaran !== b.tahun_ajaran) return (a.tahun_ajaran || '').localeCompare(b.tahun_ajaran || '');
    return a.semester === 'Ganjil' ? -1 : 1;
  });

  return (
    <div style={page}>
      {/* KOP SURAT */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '8px', borderBottom: '4px double #047857', marginBottom: '10px' }}>
        {logoUrl && <img src={logoUrl} alt="" style={{ width: '65px', height: '65px', objectFit: 'contain', flexShrink: 0 }} />}
        <div style={{ flex: 1, textAlign: 'center' }}>
          {schoolProfile?.pemerintah && <div style={{ fontSize: '10px', fontWeight: 'bold', color: '#047857', marginBottom: '1px' }}>{schoolProfile.pemerintah}</div>}
          {schoolProfile?.naungan && <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#047857', marginBottom: '2px' }}>{schoolProfile.naungan}</div>}
          <div style={{ fontSize: '16px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', color: '#047857', marginBottom: '2px' }}>{schoolProfile?.nama_sekolah || ''}</div>
          {alamatLine && <div style={{ fontSize: '9px', color: '#333' }}>{alamatLine}</div>}
          {kontak && <div style={{ fontSize: '9px', color: '#333' }}>{kontak}</div>}
          {wilayah && <div style={{ fontSize: '9px', color: '#333' }}>{wilayah}</div>}
        </div>
        {logoKananUrl && <img src={logoKananUrl} alt="" style={{ width: '65px', height: '65px', objectFit: 'contain', flexShrink: 0 }} />}
      </div>

      {/* JUDUL */}
      <div style={{ textAlign: 'center', marginBottom: '6px' }}>
        <div style={{ fontSize: '13px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>Buku Leger Nilai {studentWord}</div>
      </div>

      {/* IDENTITAS SISWA */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px', marginBottom: '6px' }}>
        <div>
          <R label={`Nama ${studentWord}`} value={student.nama} />
          <R label="NIS" value={student.nis} />
          <R label="NISN" value={student.nisn} />
          <R label="Jenis Kelamin" value={student.jenis_kelamin} />
          <R label="Tempat / Tgl Lahir" value={student.tempat_lahir && tgl ? `${student.tempat_lahir}, ${tgl}` : (student.tempat_lahir || tgl)} />
        </div>
        <div>
          <R label="Agama" value={student.agama} />
          <R label="Kelas" value={className} />
          <R label="Tahun Masuk" value={student.tahun_masuk} />
          <R label="Nama Orang Tua" value={student.nama_ayah || student.nama_ibu ? [student.nama_ayah, student.nama_ibu].filter(Boolean).join(' / ') : ''} />
          <R label="Alamat" value={student.alamat} />
        </div>
      </div>

      {/* TABEL NILAI PER PERIODE */}
      {periods.length > 0 ? periods.map(({ tahun_ajaran, semester }) => {
        const periodGrades = grades.filter(g => g.tahun_ajaran === tahun_ajaran && g.semester === semester);
        const hasHasPraktek = periodGrades.some(g => [1,2,3,4,5,6,7,8,9,10].some(i => g[`praktek${i}`] > 0));
        const hasASTS = periodGrades.some(g => g.nilai_asts > 0);
        const hasASAS = periodGrades.some(g => g.nilai_asas > 0);
        const hasASAT = periodGrades.some(g => g.nilai_asat > 0);
        const hasASAJ = periodGrades.some(g => g.nilai_asaj > 0);
        return (
          <div key={`${tahun_ajaran}-${semester}`} style={{ marginBottom: '8px' }}>
            <div style={{ fontWeight: 'bold', fontSize: '9.5px', marginBottom: '3px', background: '#e8e8e8', padding: '2px 5px' }}>
              Tahun Ajaran {tahun_ajaran} — Semester {semester}
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ ...th, width: '22px' }}>No</th>
                  <th style={{ ...th, textAlign: 'left' }}>Mata Pelajaran</th>
                  <th style={th}>Tugas</th>
                  <th style={th}>UH</th>
                  {hasHasPraktek && <th style={th}>Praktek</th>}
                  {hasASTS && <th style={th}>ASTS</th>}
                  {hasASAS && <th style={th}>ASAS</th>}
                  {hasASAT && <th style={th}>ASAT</th>}
                  {hasASAJ && <th style={th}>ASAJ</th>}
                  <th style={th}>Nilai Akhir</th>
                  <th style={th}>Ket.</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map((s, idx) => {
                  const g = getGradeRow(grades, s.id, semester, tahun_ajaran);
                  const hasVal = v => v !== null && v !== undefined && v !== '' && v > 0;
                  const tugasVals = g ? [1,2,3,4,5,6,7,8,9,10].map(i => g[`tugas${i}`]).filter(hasVal) : [];
                  const uhVals = g ? [1,2,3,4,5,6,7,8,9,10].map(i => g[`uh${i}`]).filter(hasVal) : [];
                  const praktekVals = g ? [1,2,3,4,5,6,7,8,9,10].map(i => g[`praktek${i}`]).filter(hasVal) : [];
                  const final = computeFinalGrade(g);
                  return (
                    <tr key={s.id}>
                      <td style={tdC}>{idx + 1}</td>
                      <td style={td}>{s.nama_mapel || s.nama}</td>
                      <td style={tdC}>{tugasVals.length ? calcAvg(tugasVals) : ''}</td>
                      <td style={tdC}>{uhVals.length ? calcAvg(uhVals) : ''}</td>
                      {hasHasPraktek && <td style={tdC}>{praktekVals.length ? calcAvg(praktekVals) : ''}</td>}
                      {hasASTS && <td style={tdC}>{g?.nilai_asts > 0 ? g.nilai_asts : ''}</td>}
                      {hasASAS && <td style={tdC}>{g?.nilai_asas > 0 ? g.nilai_asas : ''}</td>}
                      {hasASAT && <td style={tdC}>{g?.nilai_asat > 0 ? g.nilai_asat : ''}</td>}
                      {hasASAJ && <td style={tdC}>{g?.nilai_asaj > 0 ? g.nilai_asaj : ''}</td>}
                      <td style={{ ...tdC, fontWeight: 'bold' }}>{final}</td>
                      <td style={tdC}>{final !== '' ? (parseFloat(final) >= 75 ? 'Tuntas' : 'Belum') : ''}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

          </div>
        );
      }) : (
        <div style={{ textAlign: 'center', padding: '20px', color: '#888', fontSize: '10px' }}>
          Belum ada data nilai untuk siswa ini.
        </div>
      )}

      {/* TABEL KEHADIRAN */}
      <div style={{ marginBottom: '10px', marginTop: '6px' }}>
        <div style={{ fontWeight: 'bold', fontSize: '10px', marginBottom: '4px', borderBottom: '1px solid #333', paddingBottom: '2px' }}>
          REKAPITULASI KEHADIRAN SISWA
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ ...th, width: '22px' }}>No</th>
              <th style={{ ...th, textAlign: 'left' }}>Tahun Ajaran</th>
              <th style={th}>Semester</th>
              <th style={th}>Jumlah Hari</th>
              <th style={th}>Hadir</th>
              <th style={th}>Sakit</th>
              <th style={th}>Izin</th>
              <th style={th}>Alpha</th>
              <th style={th}>% Kehadiran</th>
            </tr>
          </thead>
          <tbody>
            {attPeriods.length > 0 ? attPeriods.map(({ tahun_ajaran, semester }, idx) => {
              const att = getAttendance(tahun_ajaran, semester);
              const pct = att.total > 0 ? ((att.hadir / att.total) * 100).toFixed(1) : '-';
              return (
                <tr key={`att-${tahun_ajaran}-${semester}`}>
                  <td style={tdC}>{idx + 1}</td>
                  <td style={td}>{tahun_ajaran || '-'}</td>
                  <td style={tdC}>{semester || '-'}</td>
                  <td style={tdC}>{att.total}</td>
                  <td style={tdC}>{att.hadir}</td>
                  <td style={tdC}>{att.sakit}</td>
                  <td style={tdC}>{att.izin}</td>
                  <td style={tdC}>{att.alpha}</td>
                  <td style={{ ...tdC, fontWeight: 'bold' }}>{pct !== '-' ? `${pct}%` : '-'}</td>
                </tr>
              );
            }) : (
              <tr><td colSpan={9} style={{ ...tdC, color: '#888', padding: '8px' }}>Belum ada data kehadiran</td></tr>
            )}
            {attPeriods.length > 0 && (() => {
              const totHari = attPeriods.reduce((s, p) => s + getAttendance(p.tahun_ajaran, p.semester).total, 0);
              const totHadir = attPeriods.reduce((s, p) => s + getAttendance(p.tahun_ajaran, p.semester).hadir, 0);
              const totSakit = attPeriods.reduce((s, p) => s + getAttendance(p.tahun_ajaran, p.semester).sakit, 0);
              const totIzin = attPeriods.reduce((s, p) => s + getAttendance(p.tahun_ajaran, p.semester).izin, 0);
              const totAlpha = attPeriods.reduce((s, p) => s + getAttendance(p.tahun_ajaran, p.semester).alpha, 0);
              const totPct = totHari > 0 ? ((totHadir / totHari) * 100).toFixed(1) : '-';
              return (
                <tr style={{ background: '#f0f0f0', fontWeight: 'bold' }}>
                  <td style={tdC} colSpan={3}>TOTAL</td>
                  <td style={tdC}>{totHari}</td>
                  <td style={tdC}>{totHadir}</td>
                  <td style={tdC}>{totSakit}</td>
                  <td style={tdC}>{totIzin}</td>
                  <td style={tdC}>{totAlpha}</td>
                  <td style={tdC}>{totPct !== '-' ? `${totPct}%` : '-'}</td>
                </tr>
              );
            })()}
          </tbody>
        </table>
      </div>

      {/* TANDA TANGAN */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: '9px', marginTop: '16px' }}>
        <div style={{ textAlign: 'center', width: '180px' }}>
          <div>{schoolProfile?.kabupaten || '...............'}, {format(new Date(), 'dd MMMM yyyy', { locale: id })}</div>
          <div style={{ marginTop: '3px' }}>{schoolProfile?.jenis_sekolah === 'Madrasah' ? 'Kepala Madrasah' : schoolProfile?.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah'}</div>
          <div style={{ marginTop: '50px', fontWeight: 'bold' }}>{schoolProfile?.kepala_sekolah || '(........................)'}</div>
          {schoolProfile?.nip_kepala_sekolah && <div>{schoolProfile.nip_type_kepala_sekolah || 'NIP'}. {schoolProfile.nip_kepala_sekolah}</div>}
        </div>
      </div>
    </div>
  );
}