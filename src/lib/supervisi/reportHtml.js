import { computeScores, indicatorKey } from './scoring';
import { formatHariTanggal, formatTanggal } from './format';
import { schoolInfo } from './instruments';
import { buildTteSignatureInner } from '@/components/utils/tteUtils';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br/>');

const CSS = `
body{font-family:'Times New Roman',serif;font-size:12px;color:#000;margin:0;padding:24px}
h1,h2,h3{margin:0}
.c{text-align:center}
.t{width:100%;border-collapse:collapse;margin:6px 0 10px}
.t th,.t td{border:1px solid #000;padding:3px 6px;vertical-align:top}
.t th{background:#dbeafe;text-align:center}
.sec{font-weight:bold;font-size:13px;margin-top:14px;text-transform:uppercase}
.lines{border-bottom:1px solid #000;min-height:18px;margin-bottom:2px;white-space:pre-wrap}
.pb{page-break-before:always}
.sign{display:flex;justify-content:space-around;margin-top:18px;text-align:center}
.sign div{width:42%}
.sp{height:60px}
.space{height:60px}
.nama{font-weight:bold}
.n{text-align:center}
@media print{body{padding:0}}
`;

function identityRows(cfg, rec, d) {
  const nipOf = d.teacherNip;
  const si = schoolInfo(d.school);
  if (cfg.type === 'supervision') {
    return [
      ['Nama Guru', d.teacherName(rec.teacher_id)],
      ['NIP/NUPTK/NIK', nipOf(rec.teacher_id)],
      ['Mata Pelajaran', d.subjectName(rec.subject_id)],
      ['Konsentrasi Keahlian', rec.konsentrasi_keahlian],
      ['Kelas/Semester', `${d.className(rec.class_id)} / ${rec.semester || ''}`],
      ['Hari/Tanggal Supervisi', formatHariTanggal(rec.tanggal)],
      ['Jam Pelajaran', rec.jam_pelajaran],
      ['Materi Pembelajaran', rec.materi],
      ['Nama Supervisor', si.kepala || rec.supervisor_name],
      ['Tahun Pelajaran', rec.tahun_ajaran || '2026/2027'],
    ];
  }
  return [
    ['Nama Guru yang Diobservasi', d.teacherName(rec.observed_teacher_id)],
    ['Mata Pelajaran', d.subjectName(rec.subject_id)],
    ['Konsentrasi Keahlian', rec.konsentrasi_keahlian],
    ['Kelas/Semester', `${d.className(rec.class_id)} / ${rec.semester || ''}`],
    ['Hari/Tanggal', formatHariTanggal(rec.tanggal)],
    ['Jam Pelajaran', rec.jam_pelajaran],
    ['Materi/Topik Pembelajaran', rec.materi],
    ['Model/Metode Pembelajaran', rec.model_metode],
    ['Nama Guru Sejawat/Observer', d.teacherName(rec.observer_teacher_id)],
    ['Jumlah Peserta Didik', rec.jumlah_peserta ?? ''],
  ];
}

const textBlock = (label, val) => `<div style="margin-top:8px"><b>${esc(label)}</b><div class="lines">${esc(val)}</div><div class="lines"></div></div>`;

export function buildReportHtml(cfg, rec, d) {
  const calc = computeScores(cfg, rec.scores || {});
  const isPeer = cfg.type === 'peer';
  const si = schoolInfo(d.school);
  const hasNotes = isPeer || Object.values(rec.scores || {}).some((s) => s?.note);
  let h = '';

  if (isPeer) {
    h += `<div class="c" style="padding-top:60px"><h3>${cfg.title}</h3><h3>${cfg.subtitle}</h3><h3>${cfg.period}</h3>
      <p style="margin-top:30px">${cfg.intro.join('<br/>')}</p></div>
      <table style="margin:40px 0 0 20px;font-size:13px"><tbody>
      <tr><td><b>Nama Guru yang Diobservasi</b></td><td>: ${esc(d.teacherName(rec.observed_teacher_id))}</td></tr>
      <tr><td><b>Mata Pelajaran</b></td><td>: ${esc(d.subjectName(rec.subject_id))}</td></tr>
      <tr><td><b>Kelas/Semester</b></td><td>: ${esc(d.className(rec.class_id))} / ${esc(rec.semester)}</td></tr>
      <tr><td><b>Nama Guru Sejawat/Observer</b></td><td>: ${esc(d.teacherName(rec.observer_teacher_id))}</td></tr>
      <tr><td><b>Tanggal Observasi</b></td><td>: ${esc(formatTanggal(rec.tanggal))}</td></tr>
      <tr><td><b>Hari Observasi</b></td><td>: ${esc(formatHariTanggal(rec.tanggal).split(',')[0])}</td></tr></tbody></table>
      <div class="c" style="margin-top:80px">${si.pemerintah ? `<b>${esc(si.pemerintah)}</b><br/>` : ''}${si.naungan ? `${esc(si.naungan)}<br/>` : ''}<b>${esc(si.nama)}</b>${si.alamat ? `<br/>${esc(si.alamat)}` : ''}<br/><b>TAHUN ${esc((rec.tahun_ajaran || '2026/2027').split('/')[0])}</b></div>
      <div class="pb"></div>`;
  } else {
    h += `<div class="c"><h3>${cfg.title}</h3><h3>${esc(si.nama)}</h3><h3>${cfg.period}</h3>
      <p style="margin:14px 0">${cfg.intro.join('<br/>')}</p></div>`;
  }

  h += `<div class="sec">${cfg.identityTitle}</div><table class="t"><thead><tr><th style="width:36px">No.</th><th style="width:34%">Komponen</th><th>Keterangan</th></tr></thead><tbody>`;
  identityRows(cfg, rec, d).forEach(([k, v], i) => { h += `<tr><td class="n">${i + 1}</td><td>${esc(k)}</td><td>${esc(v)}</td></tr>`; });
  h += '</tbody></table>';

  h += `<div class="sec">${cfg.petunjukTitle}</div><div>${esc(cfg.petunjukText)}</div>
    <table class="t" style="width:80%"><thead><tr><th style="width:60px">Skor</th><th>Kriteria</th></tr></thead><tbody>`;
  cfg.criteria.forEach((c) => { h += `<tr><td class="n">${c.skor}</td><td>${esc(c.text)}</td></tr>`; });
  h += '</tbody></table>';

  cfg.sections.forEach((sec) => {
    h += `<div class="sec">${sec.title}</div><table class="t"><thead><tr><th style="width:36px">No.</th><th>${isPeer ? 'Indikator yang Diamati' : 'Indikator yang Dinilai'}</th><th style="width:26px">1</th><th style="width:26px">2</th><th style="width:26px">3</th><th style="width:26px">4</th>${hasNotes ? `<th style="width:26%">${isPeer ? 'Bukti/Catatan Observasi' : 'Catatan'}</th>` : ''}</tr></thead><tbody>`;
    sec.indicators.forEach((t, i) => {
      const s = rec.scores?.[indicatorKey(sec.id, i + 1)] || {};
      h += `<tr><td class="n">${i + 1}</td><td>${esc(t)}</td>${[1, 2, 3, 4].map((n) => `<td class="n">${s.score === n ? '✓' : ''}</td>`).join('')}${hasNotes ? `<td>${esc(s.note)}</td>` : ''}</tr>`;
    });
    h += `</tbody></table><b>Jumlah Skor${isPeer ? '' : ` ${sec.id}`}${isPeer ? '' : ' ='}${isPeer ? ':' : ''} ${calc.sectionScores[sec.id].score}</b>`;
  });

  h += `<div class="sec">${cfg.recapTitle}</div><table class="t"><thead><tr><th style="width:36px">No.</th><th>${isPeer ? 'Aspek Observasi' : 'Aspek'}</th>${isPeer ? '<th>Jumlah Indikator</th>' : ''}<th>Skor Maksimal</th><th>Skor Perolehan</th></tr></thead><tbody>`;
  cfg.sections.forEach((s, i) => {
    h += `<tr><td class="n">${i + 1}</td><td>${esc(s.short)}</td>${isPeer ? `<td class="n">${s.indicators.length}</td>` : ''}<td class="n">${calc.sectionScores[s.id].max}</td><td class="n">${calc.sectionScores[s.id].score}</td></tr>`;
  });
  h += `<tr><td></td><td class="n"><b>TOTAL</b></td>${isPeer ? `<td class="n"><b>${calc.count}</b></td>` : ''}<td class="n"><b>${cfg.maxScore}</b></td><td class="n"><b>${calc.total}</b></td></tr></tbody></table>`;
  h += `<p><b>${esc(cfg.formulaText)}</b></p><p>${esc(cfg.scoreLabel)}: <b>${rec.final_score ?? calc.final}</b>${calc.predicate ? ` — Predikat: <b>${esc(calc.predicate)}</b>` : ''}</p>`;
  if (cfg.predicates) {
    h += '<table class="t" style="width:50%"><thead><tr><th>Rentang Nilai</th><th>Predikat</th></tr></thead><tbody>';
    cfg.predicates.forEach((p) => { h += `<tr><td class="n">${p.range}</td><td>${p.label}</td></tr>`; });
    h += '</tbody></table>';
  }
  if (cfg.recapNote) h += `<p>${esc(cfg.recapNote)}</p>`;

  h += `<div class="sec">${cfg.catatanTitle}</div>`;
  cfg.catatanFields.forEach((f) => { h += textBlock(f.label, rec.catatan?.[f.key]); });
  if (!isPeer) {
    const picked = rec.catatan?.tindak_lanjut || [];
    h += `<div style="margin-top:8px"><b>${cfg.tindakLanjutLabel}</b></div>`;
    [...cfg.tindakLanjutOpsi, 'Lainnya'].forEach((o) => {
      h += `<div>${picked.includes(o) ? '☑' : '☐'} ${esc(o)}${o === 'Lainnya' && picked.includes('Lainnya') ? `: ${esc(rec.catatan?.tindak_lanjut_lainnya)}` : ''}</div>`;
    });
  }

  h += `<div class="sec">${cfg.refleksiTitle}</div>`;
  cfg.refleksiFields.forEach((f) => { h += textBlock(f.label, rec.refleksi?.[f.key]); });

  if (isPeer) {
    h += `<div class="sec">${cfg.umpanTitle}</div>`;
    cfg.umpanFields.forEach((f) => { h += textBlock(f.label, rec.umpan_balik?.[f.key]); });
  }

  h += `<div class="sec">${cfg.followTitle}</div><table class="t"><thead><tr><th style="width:36px">No.</th>${cfg.followCols.map((c) => `<th>${c.label}</th>`).join('')}</tr></thead><tbody>`;
  (rec.followups?.length ? rec.followups : [{}, {}, {}]).forEach((r, i) => {
    h += `<tr><td class="n">${i + 1}</td>${cfg.followCols.map((c) => `<td>${esc(r[c.key])}</td>`).join('')}</tr>`;
  });
  h += '</tbody></table>';

  if (isPeer) {
    h += `<p style="margin-top:14px">Demikian lembar observasi ini dibuat sebagai bagian dari pelaksanaan observasi pembelajaran antarguru di ${esc(si.nama)}.</p>
      <div class="sign"><div>${cfg.signLeft}<div class="sp"></div><b>(${esc(d.teacherName(rec.observed_teacher_id))})</b><br/>NIP/NUPTK: ${esc(d.teacherNip(rec.observed_teacher_id))}</div>
      <div>${cfg.signRight}<div class="sp"></div><b>(${esc(d.teacherName(rec.observer_teacher_id))})</b><br/>NIP/NUPTK: ${esc(d.teacherNip(rec.observer_teacher_id))}</div></div>
      <div class="sign" style="justify-content:flex-end;margin-top:24px"><div>Mengetahui,${buildTteSignatureInner({ tanggal: rec.tanggal, school: d.school })}</div></div>`;
  } else {
    h += `<div class="sign"><div>${cfg.signLeft}<div class="sp"></div><b>(${esc(d.teacherName(rec.teacher_id))})</b><br/>NIP/NUPTK: ${esc(d.teacherNip(rec.teacher_id))}</div>
      <div>${esc(cfg.signRight)}${buildTteSignatureInner({ tanggal: rec.tanggal, school: d.school })}</div></div>`;
  }

  return `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>${esc(cfg.title)}</title><style>${CSS}</style></head><body>${h}</body></html>`;
}