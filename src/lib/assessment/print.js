import { buildKopSuratHTML } from '@/components/utils/kopSuratHTML';

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export const fmtLong = (d) => {
  if (!d) return '';
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return String(d);
  return dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
};

const fmtTime = (d) => {
  if (!d) return '';
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.');
};

const ratioText = (v, digits = 3) => (v === null || v === undefined || Number.isNaN(v) ? '-' : Number(v).toFixed(digits));

const PRINT_CSS = `
  @page { size: A4 landscape; margin: 12mm 14mm; }
  * { box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: 10px; color: #111; margin: 0; padding: 0; }
  h2.doc-title { text-align:center; font-size:13px; font-weight:bold; text-transform:uppercase; text-decoration:underline; margin:10px 0 3px; }
  p.doc-sub { text-align:center; font-size:11px; margin:1px 0; }
  table.identity { width:100%; border-collapse:collapse; margin:8px 0 4px; }
  table.identity td { border:none; padding:1px 4px; font-size:10px; vertical-align:top; }
  table.data { width:100%; border-collapse:collapse; margin-top:6px; }
  table.data th, table.data td { border:1px solid #333; padding:4px 5px; font-size:9px; vertical-align:top; }
  table.data th { background:#065f46; color:#fff; text-align:center; font-weight:bold; }
  table.data tr:nth-child(even) td { background:#f8fafc; }
  .center { text-align:center; }
  .nowrap { white-space:nowrap; }
  .stat-grid { display:flex; flex-wrap:wrap; gap:6px; margin:6px 0; }
  .stat-box { border:1px solid #999; border-radius:3px; padding:4px 8px; min-width:110px; }
  .stat-box .lbl { font-size:8px; color:#555; text-transform:uppercase; }
  .stat-box .val { font-size:12px; font-weight:bold; }
  .note { font-size:9px; color:#444; margin:4px 0; }
  table.sig { width:100%; border-collapse:collapse; margin-top:26px; page-break-inside:avoid; }
  table.sig td { border:none; text-align:center; font-size:10px; vertical-align:top; padding:0 6px; }
  table.sig .space { height:56px; }
  table.sig .nama { font-weight:bold; text-decoration:underline; }
  .ttd-img { max-height:60px; max-width:140px; object-fit:contain; display:block; margin:4px auto 0; }
  .footer { margin-top:10px; font-size:8px; color:#666; text-align:right; }
  @media print { body { print-color-adjust:exact; -webkit-print-color-adjust:exact; } }
`;

const buildKop = (school) => {
  if (!school) return '';
  return buildKopSuratHTML(school);
};

export function buildSignatureBlock({ school, guru, kurikulum, tanggal, labelGuru = 'Guru Mata Pelajaran' }) {
  const s = school || {};
  const kota = s.kabupaten || '';
  const tgl = tanggal ? fmtLong(tanggal) : new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const nipType = s.nip_type_kepala_sekolah || 'NIP';
  const jabatanKepala = s.jenis_sekolah === 'Madrasah' ? 'Kepala Madrasah' : s.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah';
  const ttdImg = s.tte_mode === 'manual' && s.ttd_manual_url
    ? `<img class="ttd-img" src="${esc(s.ttd_manual_url)}" alt="TTD" />`
    : '<div class="space"></div>';

  return `
  <table class="sig">
    <tr>
      <td style="width:33%">
        <p style="margin:0">${kota ? esc(kota) + ', ' : ''}${esc(tgl)}</p>
        <p style="margin:0">${esc(labelGuru)}</p>
        <div class="space"></div>
        <p class="nama" style="margin:0">${esc(guru?.nama || '(__________________)')}</p>
        ${guru?.nip ? `<p style="margin:0">NIP. ${esc(guru.nip)}</p>` : ''}
      </td>
      <td style="width:33%">
        <p style="margin:0">&nbsp;</p>
        <p style="margin:0">Wakil Kepala Bidang Kurikulum</p>
        <div class="space"></div>
        <p class="nama" style="margin:0">${esc(kurikulum?.nama || '(__________________)')}</p>
        ${kurikulum?.nip ? `<p style="margin:0">NIP. ${esc(kurikulum.nip)}</p>` : ''}
      </td>
      <td style="width:34%">
        <p style="margin:0">Mengetahui,</p>
        <p style="margin:0">${jabatanKepala}</p>
        ${ttdImg}
        <p class="nama" style="margin:0">${esc(s.kepala_sekolah || '(__________________)')}</p>
        ${s.nip_kepala_sekolah ? `<p style="margin:0">${esc(nipType)}. ${esc(s.nip_kepala_sekolah)}</p>` : ''}
      </td>
    </tr>
  </table>`;
}

export function openPrintWindow(html) {
  const win = window.open('', '_blank');
  if (!win) return;
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 400);
}

export function buildKisiKisiHtml(blueprint, { school, guru, kurikulum } = {}) {
  const b = blueprint || {};
  const items = Array.isArray(b.items) ? b.items : [];
  const rows = items
    .map((it, idx) => `<tr>
      <td class="center nowrap">${idx + 1}</td>
      <td>${esc(it.kompetensi)}</td>
      <td>${esc(it.tujuan_pembelajaran)}</td>
      <td>${esc(it.materi)}</td>
      <td>${esc(it.indikator_soal)}</td>
      <td class="center nowrap">${esc(it.level_kognitif)}</td>
      <td class="center nowrap">${esc(it.bentuk_soal)}</td>
      <td class="center nowrap">${esc(it.nomor_soal)}</td>
      <td class="center nowrap">${esc(it.tingkat_kesukaran)}</td>
      <td class="center nowrap">${esc(it.bobot)}</td>
    </tr>`)
    .join('');

  const totalBobot = items.reduce((s, it) => s + (Number(it.bobot) || 0), 0);

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Kisi-Kisi Soal</title>
  <style>${PRINT_CSS}</style></head><body>
  ${buildKop(school)}
  <h2 class="doc-title">Kisi-Kisi Soal</h2>
  <p class="doc-sub">${esc(b.jenis_ujian || '')}${b.tahun_ajaran ? ' — Tahun Pelajaran ' + esc(b.tahun_ajaran) : ''}</p>
  <table class="identity">
    <tr>
      <td style="width:16%">Satuan Pendidikan</td><td style="width:34%">: ${esc(school?.nama_sekolah || '-')}</td>
      <td style="width:16%">Mata Pelajaran</td><td style="width:34%">: ${esc(b.mata_pelajaran || '-')}</td>
    </tr>
    <tr>
      <td>Kelas</td><td>: ${esc(b.kelas_nama || '-')}</td>
      <td>Semester</td><td>: ${esc(b.semester || '-')}</td>
    </tr>
    <tr>
      <td>Guru Penyusun</td><td>: ${esc(b.guru_nama || guru?.nama || '-')}</td>
      <td>Tanggal Penyusunan</td><td>: ${esc(fmtLong(b.tanggal_penyusunan)) || '-'}</td>
    </tr>
    <tr>
      <td>Nama Kisi-Kisi</td><td>: ${esc(b.nama_kisi || '-')}</td>
      <td>Jumlah Soal</td><td>: ${items.length} butir (bobot total ${totalBobot})</td>
    </tr>
    ${b.keterangan ? `<tr><td>Keterangan</td><td colspan="3">: ${esc(b.keterangan)}</td></tr>` : ''}
  </table>
  <table class="data">
    <thead><tr>
      <th style="width:26px">NO</th>
      <th>KOMPETENSI / CAPAIAN PEMBELAJARAN</th>
      <th>TUJUAN PEMBELAJARAN</th>
      <th>MATERI POKOK</th>
      <th>INDIKATOR SOAL</th>
      <th style="width:42px">LEVEL</th>
      <th style="width:70px">BENTUK</th>
      <th style="width:38px">NO. SOAL</th>
      <th style="width:52px">KESUKARAN</th>
      <th style="width:38px">BOBOT</th>
    </tr></thead>
    <tbody>${rows || '<tr><td colspan="10" class="center">Belum ada indikator</td></tr>'}</tbody>
  </table>
  ${buildSignatureBlock({ school, guru: guru || { nama: b.guru_nama }, kurikulum, tanggal: b.tanggal_penyusunan, labelGuru: 'Guru Mata Pelajaran' })}
  <div class="footer">Dicetak: ${new Date().toLocaleString('id-ID')}</div>
  </body></html>`;
}

export function buildAnalysisHtml({ exam, subjectName, className, school, guru, kurikulum, analysis }) {
  const { items, stats, reliability, distribution, warnings } = analysis;
  const tanggalUjian = exam?.tanggal_mulai ? fmtLong(exam.tanggal_mulai) : '';

  const rows = items
    .map((it) => `<tr>
      <td class="center nowrap">${esc(it.nomor)}</td>
      <td>${esc(String(it.pertanyaan || '').replace(/<[^>]+>/g, ' ').slice(0, 130))}${String(it.pertanyaan || '').length > 130 ? '…' : ''}</td>
      <td class="center nowrap">${esc(it.kunci)}</td>
      <td class="center nowrap">${it.benar}/${it.validCount}</td>
      <td class="center nowrap">${ratioText(it.p)} (${esc(it.kategoriKesukaran)})</td>
      <td class="center nowrap">${ratioText(it.d)} (${esc(it.kategoriDayaPembeda)})</td>
      <td class="center nowrap">${it.validity === 'Data Belum Memadai' ? '-' : ratioText(it.r)}<br/>${esc(it.validity)}</td>
      <td class="center nowrap"><b>${esc(it.recommendation)}</b></td>
    </tr>`)
    .join('');

  const conclusion = `Dari ${items.length} butir soal yang dianalisis, ${distribution.dipertahankan} butir direkomendasikan DIPERTAHANKAN, ${distribution.direvisi} butir DIREVISI, ${distribution.dibuang} butir DIBUANG, dan ${distribution.ditinjau} butir PERLU DITINJAU. Koefisien reliabilitas (${reliability.method}) = ${ratioText(reliability.value)} (${reliability.category}).`;

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Analisis Butir Soal</title>
  <style>${PRINT_CSS}</style></head><body>
  ${buildKop(school)}
  <h2 class="doc-title">Laporan Analisis Butir Soal</h2>
  <p class="doc-sub">${esc(exam?.judul_ujian || '-')}</p>
  <table class="identity">
    <tr>
      <td style="width:16%">Mata Pelajaran</td><td style="width:34%">: ${esc(subjectName || '-')}</td>
      <td style="width:16%">Kelas</td><td style="width:34%">: ${esc(className || '-')}</td>
    </tr>
    <tr>
      <td>Tanggal Ujian</td><td>: ${esc(tanggalUjian) || '-'}</td>
      <td>Waktu Ujian</td><td>: ${esc(fmtTime(exam?.tanggal_mulai))}${exam?.tanggal_selesai ? ' – ' + esc(fmtTime(exam.tanggal_selesai)) : ''}${exam?.durasi ? ' (' + esc(exam.durasi) + ' menit)' : ''}</td>
    </tr>
    <tr>
      <td>Guru Mata Pelajaran</td><td>: ${esc(guru?.nama || '-')}</td>
      <td>Tahun Pelajaran</td><td>: ${esc(school?.tahun_ajaran || '-')}</td>
    </tr>
  </table>

  <div class="stat-grid">
    <div class="stat-box"><div class="lbl">Peserta</div><div class="val">${stats.peserta}</div></div>
    <div class="stat-box"><div class="lbl">Jumlah Soal</div><div class="val">${stats.jumlahSoal}</div></div>
    <div class="stat-box"><div class="lbl">Rata-rata</div><div class="val">${stats.rataRata ?? '-'}</div></div>
    <div class="stat-box"><div class="lbl">Tertinggi</div><div class="val">${stats.tertinggi ?? '-'}</div></div>
    <div class="stat-box"><div class="lbl">Terendah</div><div class="val">${stats.terendah ?? '-'}</div></div>
    <div class="stat-box"><div class="lbl">Standar Deviasi</div><div class="val">${stats.stdDev ?? '-'}</div></div>
    <div class="stat-box"><div class="lbl">Ketuntasan</div><div class="val">${stats.ketuntasan ?? '-'}%</div></div>
    <div class="stat-box"><div class="lbl">Reliabilitas</div><div class="val">${ratioText(reliability.value)}</div></div>
  </div>

  ${warnings.length ? `<p class="note"><b>Catatan:</b> ${warnings.map(esc).join(' ')}</p>` : ''}

  <table class="data">
    <thead><tr>
      <th style="width:30px">NO</th>
      <th>BUTIR SOAL</th>
      <th style="width:42px">KUNCI</th>
      <th style="width:52px">BENAR</th>
      <th style="width:110px">TINGKAT KESUKARAN</th>
      <th style="width:110px">DAYA PEMBEDA</th>
      <th style="width:90px">VALIDITAS</th>
      <th style="width:100px">REKOMENDASI</th>
    </tr></thead>
    <tbody>${rows || '<tr><td colspan="8" class="center">DATA BELUM MEMADAI</td></tr>'}</tbody>
  </table>

  <p class="note"><b>Kesimpulan:</b> ${esc(conclusion)}</p>
  <p class="note"><b>Rekomendasi tindak lanjut:</b> Lakukan revisi pada butir yang berstatus DIREVISI, ganti butir yang DIBUANG, dan lakukan pembelajaran remedial pada indikator dengan capaian rendah.</p>

  ${buildSignatureBlock({ school, guru, kurikulum, tanggal: exam?.tanggal_mulai, labelGuru: 'Guru Mata Pelajaran' })}
  <div class="footer">Dicetak: ${new Date().toLocaleString('id-ID')}</div>
  </body></html>`;
}