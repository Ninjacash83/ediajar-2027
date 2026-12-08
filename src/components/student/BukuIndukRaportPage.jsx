import React from 'react';

const td = (extra = {}) => ({
  border: '1px solid #333', padding: '1.5px 3px', fontSize: '8.5px',
  textAlign: 'center', verticalAlign: 'middle', lineHeight: '1.2', ...extra,
});
const tdL = (extra = {}) => ({ ...td(), textAlign: 'left', ...extra });

const NILAI_ROWS = [
  'Gaya Hidup Berkelanjutan',
  'Kearifan Lokal',
  'Bhineka Tunggal Ika',
  'Bangunlah Jiwa dan Raganya',
  'Uera Demokrasi',
  'Berkarya dan Berteknologi untuk Membangun NKRI',
  'Kewirausahaan',
];

const EKSKUL_ROWS = ['a. Pramuka', 'b.', 'c.'];

const GroupHeader = ({ student, idx }) => {
  const tahun = student?.[`tahun_pel_${idx + 1}`] || `.... / ....`;
  const kelas = student?.[`kelas_raport_${idx + 1}`] || `Kelas .......`;
  return (
    <th colSpan={4} style={{ ...td(), fontWeight: 'bold', fontSize: '8px', padding: '2px 2px' }}>
      Th Pel {tahun}<br />{kelas}
    </th>
  );
};

const SemHeader = () => (
  <>
    <th colSpan={2} style={td()}>Smester 1</th>
    <th colSpan={2} style={td()}>Smester 2</th>
  </>
);

const PengHeader = () => (
  <>
    <th colSpan={2} style={td()}>Pengetahuan</th>
    <th colSpan={2} style={td()}>Pengetahuan</th>
  </>
);

const NilaiRt = () => (
  <>
    <th style={td()}>Nilai</th><th style={td()}>Rt 2</th>
    <th style={td()}>Nilai</th><th style={td()}>Rt 2</th>
  </>
);

const EmptyCells4 = () => (
  <><td style={td()}></td><td style={td()}></td><td style={td()}></td><td style={td()}></td></>
);

export default function BukuIndukRaportPage({ student, subjects = [] }) {
  const MAPEL = subjects.length > 0
    ? subjects.map((s, i) => ({ no: i + 1, nama: s.nama_mapel }))
    : [
        { no: 1, nama: 'Pendidikan Agama dan Budi Pekerti' },
        { no: 2, nama: 'Pendidikan Pancasila' },
        { no: 3, nama: 'Bahasa Indonesia' },
        { no: 4, nama: 'Matematika' },
        { no: 5, nama: 'IPA' },
        { no: 6, nama: 'PJOK' },
        { no: 7, nama: 'Bahasa Jawa' },
      ];

  const nama = student?.nama || '';
  const nis = student?.nis || '';

  return (
    <div style={{
      width: '210mm',
      height: '297mm',
      padding: '6mm 8mm',
      fontSize: '8.5px',
      lineHeight: '1.2',
      fontFamily: 'Arial, sans-serif',
      color: '#111',
      background: 'white',
      boxSizing: 'border-box',
      pageBreakBefore: 'always',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* Header nama siswa */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '9.5px', flexShrink: 0 }}>
        <div>
          NAMA SISWA : <span style={{ borderBottom: '1px solid #333', display: 'inline-block', minWidth: '160px', paddingLeft: '4px' }}>{nama}</span>
        </div>
        <div>
          NOMOR INDUK SISWA : <span style={{ borderBottom: '1px solid #333', display: 'inline-block', minWidth: '120px', paddingLeft: '4px' }}>{nis}</span>
        </div>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', flex: 1 }}>
        <colgroup>
          <col style={{ width: '18px' }} />
          <col style={{ width: '88px' }} />
          {[0,1,2].map(i => (
            <React.Fragment key={i}>
              <col /><col /><col /><col />
            </React.Fragment>
          ))}
        </colgroup>
        <thead>
          <tr>
            <th rowSpan={4} style={{ ...td(), fontWeight: 'bold', fontSize: '8px' }}>NO</th>
            <th rowSpan={4} style={{ ...td(), fontWeight: 'bold', fontSize: '8px', textAlign: 'left', padding: '2px 3px' }}>NILAI PENGETAHUAN DAN KETERAMPILAN</th>
            {[0,1,2].map(i => <GroupHeader key={i} student={student} idx={i} />)}
          </tr>
          <tr>
            {[0,1,2].map(i => <SemHeader key={i} />)}
          </tr>
          <tr>
            {[0,1,2].map(i => <PengHeader key={i} />)}
          </tr>
          <tr>
            {[0,1,2].map(i => <NilaiRt key={i} />)}
          </tr>
        </thead>
        <tbody>
          {MAPEL.map((m, mi) => (
            <React.Fragment key={mi}>
              <tr style={{ height: '14px' }}>
                <td style={{ ...td(), verticalAlign: 'middle' }}>{m.no}</td>
                <td style={{ ...tdL() }}>{m.nama}</td>
                {[0,1,2].map(i => <EmptyCells4 key={i} />)}
              </tr>
              {m.sub && m.sub.map((s, si) => (
                <tr key={si} style={{ height: '14px' }}>
                  <td style={td()}></td>
                  <td style={{ ...tdL(), paddingLeft: '10px' }}>{s}</td>
                  {[0,1,2].map(i => <EmptyCells4 key={i} />)}
                </tr>
              ))}
            </React.Fragment>
          ))}

          {/* NILAI section */}
          <tr style={{ height: '14px' }}>
            <td colSpan={2} style={{ ...td(), fontWeight: 'bold', textAlign: 'center', background: '#e8e8e8' }}>NILAI PROYEK PENGUATAN PROFIL PELAJAR PANCASILA</td>
            {[0,1,2].map(i => <td colSpan={4} key={i} style={{ ...td(), fontWeight: 'bold', background: '#e8e8e8' }}>PREDIKAT</td>)}
          </tr>
          {NILAI_ROWS.map((r, ri) => (
            <tr key={ri} style={{ height: '14px' }}>
              <td style={td()}>{ri + 1}</td>
              <td style={tdL()}>{r}</td>
              {[0,1,2].map(i => <EmptyCells4 key={i} />)}
            </tr>
          ))}

          {/* EKSTRAKURIKULER section */}
          <tr style={{ height: '14px' }}>
            <td colSpan={2} style={{ ...td(), fontWeight: 'bold', textAlign: 'center', background: '#e8e8e8' }}>EKSTRAKURIKULER</td>
            {[0,1,2].map(i => <td colSpan={4} key={i} style={{ ...td(), fontWeight: 'bold', background: '#e8e8e8' }}>PREDIKAT</td>)}
          </tr>
          {EKSKUL_ROWS.map((r, ri) => (
            <tr key={ri} style={{ height: '14px' }}>
              <td style={td()}></td>
              <td style={tdL()}>{r}</td>
              {[0,1,2].map(i => <EmptyCells4 key={i} />)}
            </tr>
          ))}

          {/* KETIDAKHADIRAN */}
          <tr style={{ height: '14px' }}>
            <td colSpan={2} style={{ ...td(), fontWeight: 'bold', textAlign: 'center', background: '#e8e8e8' }}>KETIDAKHADIRAN</td>
            {[0,1,2].map(i => <td colSpan={4} key={i} style={{ ...td(), fontWeight: 'bold', background: '#e8e8e8' }}>Jumlah</td>)}
          </tr>
          {['Sakit', 'Izin', 'Tanpa Keterangan'].map((r, ri) => (
            <tr key={ri} style={{ height: '14px' }}>
              <td style={td()}></td>
              <td style={tdL()}>{r}</td>
              {[0,1,2].map(i => (
                <React.Fragment key={i}>
                  <td colSpan={2} style={{ ...td(), textAlign: 'left' }}>....... Hari</td>
                  <td colSpan={2} style={{ ...td(), textAlign: 'left' }}>....... Hari</td>
                </React.Fragment>
              ))}
            </tr>
          ))}

          {/* Keterangan Naik/Tidak Naik */}
          <tr style={{ height: '18px' }}>
            <td colSpan={2} style={{ ...tdL(), fontWeight: 'bold', background: '#f0f0f0' }}>Keterangan Naik / Tidak Naik Kelas</td>
            {[0,1,2].map(i => (
              <td colSpan={4} key={i} style={tdL()}>Naik / Tidak Naik ke kelas ............</td>
            ))}
          </tr>

          {/* Wali Kelas */}
          <tr style={{ height: '38px' }}>
            <td colSpan={2} style={{ ...td(), fontWeight: 'bold', background: '#f0f0f0' }}>Wali Kelas</td>
            {[0,1,2].map(i => (
              <td colSpan={4} key={i} style={{ ...tdL(), verticalAlign: 'bottom', paddingBottom: '3px' }}>
                Nama : ...................................<br />
                NIP &nbsp;&nbsp;: ...................................
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}