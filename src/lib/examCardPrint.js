// Cetak Kartu Peserta Ujian — layout A4, 8 kartu per halaman (2 kolom x 4 baris)
export const CARDS_PER_PAGE = 8;

const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const infoRow = (label, value, cls = '') =>
  `<div class="info-row"><span class="info-label">${esc(label)}</span><span class="info-colon">:</span><span class="info-value ${cls}">${value}</span></div>`;

function cardMarkup({ participant, student, className, school, examName, studentWord, classWord, kotaTanggal, jabatanKepala }) {
  const logo = school.logo_url
    ? `<img src="${esc(school.logo_url)}" class="logo" alt="logo" />`
    : '';
  const alamat = [school.kecamatan, school.kabupaten, school.provinsi].filter(Boolean).join(', ');
  const photo = student?.foto_url
    ? `<img src="${esc(student.foto_url)}" style="width:100%;height:100%;object-fit:cover;" alt="foto" />`
    : '<span>3x4</span>';

  const rows = [
    infoRow('No. Peserta', esc(participant.nomor_peserta || '-'), 'highlight'),
    infoRow(`Nama ${studentWord}`, esc(student?.nama || '-'), 'bold'),
    infoRow('NIS / NISN', `${esc(student?.nis || '-')} / ${esc(student?.nisn || '-')}`),
    infoRow(classWord, esc(className || '-')),
    infoRow('Sesi', esc(participant.sesi || '-'), 'bold purple'),
    infoRow('Ruangan', esc(participant.ruangan || '-'), 'bold'),
    participant.username ? infoRow('Username', esc(participant.username)) : '',
    infoRow('Password', esc(participant.password || '-'), 'mono'),
  ].join('');

  return `<div class="card">
  <div class="card-top">
    <div class="card-header">
      ${logo}
      <div class="card-header-info">
        <div class="school-name">${esc(school.nama_sekolah || 'NAMA SEKOLAH')}</div>
        ${school.jalan ? `<div class="school-addr">${esc(school.jalan)}</div>` : ''}
        ${alamat ? `<div class="school-addr">${esc(alamat)}</div>` : ''}
      </div>
    </div>
    <div class="card-title">KARTU PESERTA UJIAN</div>
    <div class="card-body">
      <div class="info-list">${rows}</div>
      <div class="photo-box">${photo}</div>
    </div>
    <div class="exam-bar">${esc(examName?.nama_ujian || '-')}${examName?.tahun_ajaran ? ` <span class="ta">TA ${esc(examName.tahun_ajaran)}</span>` : ''}</div>
  </div>
  <div class="card-footer">
    <div class="rules">
      <div class="rules-title">Tata Tertib:</div>
      <div>1. Hadir 15 menit sebelum ujian</div>
      <div>2. Bawa kartu ini saat ujian</div>
      <div>3. Dilarang bekerja sama</div>
    </div>
    <div class="sig">
      <div>${esc(kotaTanggal)}</div>
      <div>${esc(jabatanKepala)}</div>
      <div class="sig-space"></div>
      <div class="sig-name">${esc(school.kepala_sekolah || '(________________)')}</div>
      ${school.nip_kepala_sekolah ? `<div>${esc(school.nip_type_kepala_sekolah || 'NIP')}. ${esc(school.nip_kepala_sekolah)}</div>` : ''}
    </div>
  </div>
</div>`;
}

const PRINT_CSS = `
  @page { size: A4 portrait; margin: 5mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, sans-serif; background: #fff; }
  .page {
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-template-rows: repeat(4, 1fr);
    gap: 3mm;
    height: 287mm;
    page-break-after: always;
  }
  .page:last-child { page-break-after: auto; }
  .card {
    border: 1.4px solid #1e3a5f;
    border-radius: 4px;
    padding: 4px 6px 5px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
  }
  .card-top { flex: 1; }
  .card-header { display: flex; align-items: center; gap: 5px; border-bottom: 1.4px solid #1e3a5f; padding-bottom: 3px; margin-bottom: 3px; }
  .logo { width: 26px; height: 26px; object-fit: contain; flex-shrink: 0; }
  .card-header-info { flex: 1; text-align: center; line-height: 1.2; }
  .school-name { font-size: 8px; font-weight: bold; text-transform: uppercase; color: #1e3a5f; }
  .school-addr { font-size: 6px; color: #666; }
  .card-title { text-align: center; background: #1e3a5f; color: #fff; font-size: 7.5px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; padding: 2px 0; border-radius: 2px; margin-bottom: 3px; }
  .card-body { display: flex; gap: 5px; }
  .info-list { flex: 1; min-width: 0; }
  .info-row { display: flex; font-size: 7px; line-height: 1.5; margin-bottom: 1px; }
  .info-label { width: 58px; font-weight: bold; color: #333; flex-shrink: 0; }
  .info-colon { width: 7px; flex-shrink: 0; }
  .info-value { flex: 1; border-bottom: 1px dotted #bbb; color: #111; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .info-value.bold { font-weight: bold; }
  .info-value.highlight { font-weight: bold; color: #1e3a5f; font-size: 9px; }
  .info-value.purple { color: #7c3aed; }
  .info-value.mono { font-family: monospace; font-weight: bold; }
  .photo-box { width: 30px; height: 40px; border: 1px solid #aaa; background: #f9f9f9; display: flex; align-items: center; justify-content: center; font-size: 6px; color: #888; flex-shrink: 0; overflow: hidden; }
  .exam-bar { text-align: center; font-size: 7px; font-weight: bold; color: #1e3a5f; background: #e8f0fe; padding: 2px 4px; border-radius: 2px; margin-top: 3px; }
  .exam-bar .ta { font-weight: normal; }
  .card-footer { display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid #ccc; margin-top: 3px; padding-top: 2px; }
  .rules { font-size: 6px; color: #555; line-height: 1.35; max-width: 60%; }
  .rules-title { font-style: italic; }
  .sig { text-align: center; font-size: 6px; line-height: 1.4; }
  .sig-space { height: 10px; }
  .sig-name { font-weight: bold; }
  @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
`;

export function printExamCards({ participants, getStudent, getClassName, school = {}, examName, studentWord = 'Siswa', classWord = 'Kelas', title = 'Kartu Peserta Ujian' }) {
  if (!participants?.length) return;

  const tanggalCetak = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const jabatanKepala = school.jenis_sekolah === 'Madrasah'
    ? 'Kepala Madrasah'
    : school.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah';
  const kotaTanggal = [school.kabupaten, tanggalCetak].filter(Boolean).join(', ');

  const cards = participants.map((p) => {
    const student = getStudent(p.student_id);
    return cardMarkup({
      participant: p,
      student,
      className: student ? getClassName(student.kelas_id) : '-',
      school,
      examName,
      studentWord,
      classWord,
      kotaTanggal,
      jabatanKepala,
    });
  });

  const pages = [];
  for (let i = 0; i < cards.length; i += CARDS_PER_PAGE) {
    pages.push(`<div class="page">${cards.slice(i, i + CARDS_PER_PAGE).join('')}</div>`);
  }

  const html = `<!DOCTYPE html><html><head><title>${esc(title)}</title><style>${PRINT_CSS}</style></head><body>${pages.join('')}</body></html>`;

  const w = window.open('', '_blank');
  w.document.write(html);
  w.document.close();
  w.onload = () => w.print();
}