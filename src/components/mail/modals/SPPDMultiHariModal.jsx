import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Printer, Search, Plus, Trash2, X, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { buildKopHtml, BASE_CSS, formatTanggal, printHtml } from './printUtils';

export default function SPPDMultiHariModal({ open, onClose, schoolProfile, teachers }) {
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [form, setForm] = useState({
    nomor: '',
    tanggalSurat: format(new Date(), 'yyyy-MM-dd'),
    kota: '',
    tujuan: '',
    keperluan: '',
    tanggalMulai: format(new Date(), 'yyyy-MM-dd'),
    tanggalSelesai: format(new Date(), 'yyyy-MM-dd'),
    transport: 'Kendaraan Dinas',
    biayaDari: '',
  });
  const [perincian, setPerincian] = useState([
    { dari: '', ke: '', tanggal: format(new Date(), 'yyyy-MM-dd') }
  ]);

  useEffect(() => {
    if (open) {
      const today = format(new Date(), 'yyyy-MM-dd');
      setForm(f => ({ ...f, kota: schoolProfile?.kabupaten || '', tanggalSurat: today, tanggalMulai: today, tanggalSelesai: today }));
      setPerincian([{ dari: '', ke: '', tanggal: today }]);
      setSelectedIds([]);
      setSearch('');
    }
  }, [open, schoolProfile]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const namaKepala = schoolProfile?.kepala_sekolah || teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nama || '';
  const nipKepala = teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nip || '';
  const golKepala = teachers.find(t => t.jabatan === 'Kepala Sekolah')?.golongan || 'IIIA';

  const filtered = teachers
    .filter(t => t.nama?.toLowerCase().includes(search.toLowerCase()) || (t.nip || '').includes(search))
    .sort((a, b) => a.nama?.localeCompare(b.nama));

  const selectedGurus = selectedIds.map(id => teachers.find(t => t.id === id)).filter(Boolean);

  const toggleSelect = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const addPerincian = () => setPerincian(p => [...p, { dari: '', ke: '', tanggal: form.tanggalMulai }]);
  const removePerincian = (i) => setPerincian(p => p.filter((_, idx) => idx !== i));
  const setPerincianRow = (i, k, v) => setPerincian(p => p.map((r, idx) => idx === i ? { ...r, [k]: v } : r));

  const diffDays = () => {
    if (!form.tanggalMulai || !form.tanggalSelesai) return 1;
    const a = new Date(form.tanggalMulai), b = new Date(form.tanggalSelesai);
    return Math.max(1, Math.round((b - a) / 86400000) + 1);
  };

  const lamaHari = diffDays();
  const lamaHariText = lamaHari === 1 ? '1 (satu) hari' :
    lamaHari === 2 ? '2 (dua) hari' :
    lamaHari === 3 ? '3 (tiga) hari' :
    lamaHari === 4 ? '4 (empat) hari' :
    lamaHari === 5 ? '5 (lima) hari' :
    `${lamaHari} hari`;

  const buildSuratPerintahTugas = (school) => {
    const namaSekolah = school.nama_sekolah || 'SMP ADZ DZAKIRIN';
    const tanggalRange = form.tanggalMulai === form.tanggalSelesai
      ? formatTanggal(form.tanggalMulai)
      : `${formatTanggal(form.tanggalMulai)} s.d. ${formatTanggal(form.tanggalSelesai)}`;

    const slots = Array.from({ length: 6 }, (_, i) => selectedGurus[i] || null);
    const guruRows = slots.map((g, i) => `
<div style="margin-bottom:8px;">
  <div style="display:flex;gap:4px;"><span style="min-width:20px;">${i + 1}.</span><span style="min-width:80px;">Nama</span><span style="min-width:16px;">:</span><span>${g ? g.nama : '-'}</span></div>
  <div style="display:flex;gap:4px;margin-left:24px;"><span style="min-width:80px;">NIP</span><span style="min-width:16px;">:</span><span>${g ? (g.nip || '-') : '-'}</span></div>
  <div style="display:flex;gap:4px;margin-left:24px;"><span style="min-width:80px;">Gol/ Ruang</span><span style="min-width:16px;">:</span><span>${g ? (g.golongan || '-') : '-'}</span></div>
  <div style="display:flex;gap:4px;margin-left:24px;"><span style="min-width:80px;">Jabatan</span><span style="min-width:16px;">:</span><span>${g ? (g.jabatan || 'Guru') : '-'}</span></div>
</div>`).join('');

    return `
<div class="judul"><h2>SURAT PERINTAH TUGAS</h2></div>
<div class="nomor">No. ${form.nomor}</div>
<div class="body">Yang bertanda tangan dibawah ini :</div>
<div style="display:flex;gap:4px;margin-bottom:2px;font-size:10.5pt;"><span style="min-width:120px;">Nama</span><span style="min-width:16px;">:</span><span>${namaKepala}</span></div>
<div style="display:flex;gap:4px;margin-bottom:2px;font-size:10.5pt;"><span style="min-width:120px;">N  I  P</span><span style="min-width:16px;">:</span><span>${nipKepala || '-'}</span></div>
<div style="display:flex;gap:4px;margin-bottom:2px;font-size:10.5pt;"><span style="min-width:120px;">Pangkat/Gol.</span><span style="min-width:16px;">:</span><span>${golKepala}</span></div>
<div style="display:flex;gap:4px;margin-bottom:14px;font-size:10.5pt;"><span style="min-width:120px;">Jabatan</span><span style="min-width:16px;">:</span><span>Kepala ${namaSekolah}</span></div>
<div class="body" style="font-weight:bold;">MEMERINTAHKAN KEPADA :</div>
<div style="font-size:10.5pt;margin-bottom:10px;">${guruRows}</div>
<div style="display:flex;gap:4px;margin-bottom:2px;font-size:10.5pt;"><span style="min-width:80px;">Untuk</span><span style="min-width:16px;">:</span><span>${form.keperluan}</span></div>
<div style="display:flex;gap:4px;margin-bottom:2px;font-size:10.5pt;margin-left:96px;"><span style="min-width:80px;">Tanggal</span><span style="min-width:16px;">:</span><span>${tanggalRange}</span></div>
<div style="display:flex;gap:4px;margin-bottom:14px;font-size:10.5pt;margin-left:96px;"><span style="min-width:80px;">Tempat</span><span style="min-width:16px;">:</span><span>${form.tujuan}</span></div>
<div class="ttd-wrap" style="margin-top:20px">
  <div style="width:48%"></div>
  <div class="ttd-box" style="width:48%">
    <div>Ditetapkan di : ${form.kota}</div>
    <div>Pada tanggal : ${formatTanggal(form.tanggalSurat)}</div>
    <div>KEPALA ${namaSekolah}</div>
    <div class="space"></div>
    <div class="nama">${namaKepala}</div>
    ${nipKepala ? `<div>NIP. ${nipKepala}</div>` : ''}
  </div>
</div>`;
  };

  const buildSppdLembar = (school, guru, lembar, tanggalRange, pengikut = []) => {
    const namaSekolah = school.nama_sekolah || 'SMP ADZ DZAKIRIN';
    const kepalaLabel = school.jenis_sekolah === 'Madrasah' ? 'Kepala Madrasah' : school.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah';
    const pengikutText = pengikut.length > 0
      ? pengikut.map((p, i) => `${i + 1}. ${p.nama} (${p.jabatan || 'Guru'})`).join('<br>')
      : '&nbsp;';

    // Buat setiap perincian hari sebagai string HTML terpisah (akan jadi halaman sendiri)
    const perincianPages = perincian.map((p, i) => {
      const dari = p.dari || namaSekolah;
      const ke = p.ke || form.tujuan;
      const tgl = formatTanggal(p.tanggal);
      const isLast = i === perincian.length - 1;
      return `SPPD_PAGE_BREAK<div class="sppd-perincian-page" style="font-family:Arial,sans-serif;font-size:10.5pt;padding:0;margin:0;">
<div style="text-align:center;font-weight:bold;font-size:11pt;margin-bottom:10px;text-decoration:underline;">Perincian Perjalanan Dinas Hari ke-${i + 1} dari ${perincian.length}</div>
<table style="width:100%;border-collapse:collapse;font-size:10pt;border:1px solid #000;">
<tr>
<td style="width:50%;border:1px solid #000;padding:0;">&nbsp;</td>
<td style="width:50%;border:1px solid #000;padding:10px;vertical-align:top;">Berangkat dari: ${dari}<br>(Tempat Kedudukan)<br>Ke : ${ke}<br>Pada Tanggal : ${tgl}<br>${kepalaLabel}<br><br><strong>(${namaKepala})</strong><br>NIP. ${nipKepala || ''}</td>
</tr>
<tr>
<td style="border:1px solid #000;padding:10px;vertical-align:top;">Tiba di : ${ke}<br>Pada Tanggal : ${tgl}<br>Kepala<br><br>(……………………………..…………..……)<br>NIP</td>
<td style="border:1px solid #000;padding:10px;vertical-align:top;">Berangkat dari: ${ke}<br>Ke : ${dari}<br>Pada Tanggal : ${tgl}<br>Kepala<br><br>(…………………………….………….…..)<br>NIP</td>
</tr>
<tr>
<td style="border:1px solid #000;padding:0;">&nbsp;</td>
<td style="border:1px solid #000;padding:10px;vertical-align:top;">Tiba Kembali : ${dari}<br>Pada Tanggal : ${tgl}<br>${isLast ? `Telah diperiksa dengan keterangan bahwa perjalanan tersebut atas perintahnya dan semata-mata untuk kepentingan jabatan dalam waktu yang sesingkat-singkatnya.<br>Pejabat Yang Memberi Perintah<br>${kepalaLabel}<br><br><strong>${namaKepala}</strong><br>NIP. ${nipKepala || ''}` : `Kepala<br><br>(...................................................................)<br>NIP`}</td>
</tr>
<tr>
<td colspan="2" style="border:1px solid #000;padding:6px;font-size:9pt;">VII. Catatan Lain-Lain</td>
</tr>
${isLast ? `<tr><td colspan="2" style="border:1px solid #000;padding:6px;font-size:9pt;">VIII. PERHATIAN :<br>Pejabat yang berwenang dan Pejabat/Pegawai yang melakukan perjalanan dinas bertanggungjawab sepenuhnya atas kerugian yang diderita oleh negara sebagai akibat kesalahan, kelalaian atau kealpaan yang bersangkutan dalam hubungannya dengan perjalanan dinas dimaksud. ( ps 20 ayat 3 Peraturan Menkeu Nomor 45/PMK.05/2007 )</td></tr>` : ''}
</table>
</div>`;
    });

    return `
<div class="sppd-page" style="page-break-before:always;font-family:Arial,sans-serif;">
${buildKopHtml(school)}
<div style="text-align:right;font-size:10.5pt;margin-bottom:4px;">Nomor : ${form.nomor}</div>
<div style="text-align:right;font-size:10.5pt;margin-bottom:10px;">Lembar ke : ${lembar}</div>
<div class="judul"><h2>SURAT PERINTAH PERJALANAN DINAS<br>(SPPD)</h2></div>
<table style="width:100%;border-collapse:collapse;margin-top:14px;font-size:10.5pt;">
  <tr>
    <td style="width:6%;padding:4px 6px;vertical-align:top;">1</td>
    <td style="width:38%;padding:4px 6px;vertical-align:top;">Pejabat yang memberi perintah</td>
    <td style="width:3%;padding:4px 6px;vertical-align:top;">:</td>
    <td style="padding:4px 6px;">Kepala ${namaSekolah}</td>
  </tr>
  <tr>
    <td style="padding:4px 6px;vertical-align:top;">2</td>
    <td style="padding:4px 6px;vertical-align:top;">Nama/NIP Pegawai yang melaksanakan perjalanan dinas</td>
    <td style="padding:4px 6px;vertical-align:top;">:</td>
    <td style="padding:4px 6px;font-weight:bold;">${guru.nama}</td>
  </tr>
  <tr>
    <td style="padding:4px 6px;vertical-align:top;">3</td>
    <td style="padding:4px 6px;vertical-align:top;">a. Pangkat dan Golongan<br>b. Jabatan</td>
    <td style="padding:4px 6px;vertical-align:top;">:<br>:</td>
    <td style="padding:4px 6px;">${guru.golongan || '-'}<br>${guru.jabatan || 'Guru'}</td>
  </tr>
  <tr>
    <td style="padding:4px 6px;vertical-align:top;">4</td>
    <td style="padding:4px 6px;">Maksud Perjalanan Dinas</td>
    <td style="padding:4px 6px;">:</td>
    <td style="padding:4px 6px;">${form.keperluan}</td>
  </tr>
  <tr>
    <td style="padding:4px 6px;vertical-align:top;">5</td>
    <td style="padding:4px 6px;">Alat angkutan yang dipergunakan</td>
    <td style="padding:4px 6px;">:</td>
    <td style="padding:4px 6px;">${form.transport}</td>
  </tr>
  <tr>
    <td style="padding:4px 6px;vertical-align:top;">6</td>
    <td style="padding:4px 6px;vertical-align:top;">Pengikut</td>
    <td style="padding:4px 6px;vertical-align:top;">:</td>
    <td style="padding:4px 6px;">${pengikutText}</td>
  </tr>
  <tr>
    <td style="padding:4px 6px;vertical-align:top;">7</td>
    <td style="padding:4px 6px;vertical-align:top;">a. Tempat berangkat<br>b. Tempat Tujuan</td>
    <td style="padding:4px 6px;vertical-align:top;">:<br>:</td>
    <td style="padding:4px 6px;">${namaSekolah}<br>${form.tujuan}</td>
  </tr>
  <tr>
    <td style="padding:4px 6px;vertical-align:top;">8</td>
    <td style="padding:4px 6px;vertical-align:top;">a. Lamanya Perjalanan Dinas<br>b. Tanggal berangkat<br>c. Tanggal harus kembali</td>
    <td style="padding:4px 6px;vertical-align:top;">:<br>:<br>:</td>
    <td style="padding:4px 6px;">${lamaHariText}<br>${formatTanggal(form.tanggalMulai)}<br>${formatTanggal(form.tanggalSelesai)}</td>
  </tr>
  <tr>
    <td style="padding:4px 6px;vertical-align:top;">9</td>
    <td style="padding:4px 6px;vertical-align:top;">Pembebanan Anggaran<br>Instansi<br>Kode Rekening</td>
    <td style="padding:4px 6px;vertical-align:top;">:<br>:<br>:</td>
    <td style="padding:4px 6px;">${form.biayaDari || namaSekolah}<br>&nbsp;<br>&nbsp;</td>
  </tr>
  <tr>
    <td style="padding:4px 6px;vertical-align:top;">10</td>
    <td style="padding:4px 6px;">Keterangan lain-lain</td>
    <td style="padding:4px 6px;">:</td>
    <td style="padding:4px 6px;">&nbsp;</td>
  </tr>
</table>
<div class="ttd-wrap" style="margin-top:30px">
  <div style="width:48%"></div>
  <div class="ttd-box" style="width:48%">
    <div>${form.kota}, ${formatTanggal(form.tanggalSurat)}</div>
    <div>${kepalaLabel},</div>
    <div class="space"></div>
    <div class="nama">${namaKepala}</div>
    ${nipKepala ? `<div>NIP. ${nipKepala}</div>` : ''}
  </div>
</div>
</div>
${perincianPages.join('\n')}

<div style="page-break-before:always;font-family:Arial,sans-serif;font-size:10.5pt;">
  <div style="text-align:center;font-weight:bold;font-size:12pt;margin-bottom:16px;text-decoration:underline;">LAPORAN PERJALANAN DINAS</div>
  <table style="width:100%;border-collapse:collapse;font-size:10.5pt;">
    <tr>
      <td style="width:5%;padding:4px 6px;vertical-align:top;">I.</td>
      <td style="width:35%;padding:4px 6px;vertical-align:top;">DASAR</td>
      <td style="width:3%;padding:4px 6px;vertical-align:top;">:</td>
      <td style="padding:4px 6px;">Surat Tugas Kepala ${namaSekolah}<br>Nomor: ${form.nomor}</td>
    </tr>
    <tr>
      <td style="padding:4px 6px;vertical-align:top;">II.</td>
      <td style="padding:4px 6px;">MAKSUD TUJUAN</td>
      <td style="padding:4px 6px;">:</td>
      <td style="padding:4px 6px;">${form.keperluan}</td>
    </tr>
    <tr>
      <td style="padding:4px 6px;vertical-align:top;">III.</td>
      <td style="padding:4px 6px;">WAKTU PELAKSANAAN</td>
      <td style="padding:4px 6px;">:</td>
      <td style="padding:4px 6px;">${tanggalRange}</td>
    </tr>
    <tr>
      <td style="padding:4px 6px;vertical-align:top;">IV.</td>
      <td style="padding:4px 6px;">NAMA PETUGAS</td>
      <td style="padding:4px 6px;">:</td>
      <td style="padding:4px 6px;font-weight:bold;">${guru.nama.toUpperCase()}</td>
    </tr>
    <tr>
      <td style="padding:4px 6px;vertical-align:top;">V.</td>
      <td style="padding:4px 6px;">DAERAH TUJUAN / INSTANSI YANG DIKUNJUNGI</td>
      <td style="padding:4px 6px;">:</td>
      <td style="padding:4px 6px;">${form.tujuan}</td>
    </tr>
    <tr>
      <td style="padding:4px 6px;vertical-align:top;">VI.</td>
      <td style="padding:4px 6px;">HADIR DALAM PERTEMUAN</td>
      <td style="padding:4px 6px;">:</td>
      <td style="padding:4px 6px;">${form.keperluan.toUpperCase()}</td>
    </tr>
    <tr>
      <td style="padding:4px 6px;vertical-align:top;">VII.</td>
      <td style="padding:4px 6px;">PETUNJUK / ARAHAN YANG DIBERIKAN</td>
      <td style="padding:4px 6px;">:</td>
      <td style="padding:4px 6px;">&nbsp;</td>
    </tr>
    <tr>
      <td style="padding:4px 6px;vertical-align:top;">VIII.</td>
      <td style="padding:4px 6px;">MASALAH / TEMUAN</td>
      <td style="padding:4px 6px;">:</td>
      <td style="padding:4px 6px;">&nbsp;</td>
    </tr>
    <tr>
      <td style="padding:4px 6px;vertical-align:top;">IX.</td>
      <td style="padding:4px 6px;">SARAN / TINDAKAN</td>
      <td style="padding:4px 6px;">:</td>
      <td style="padding:4px 6px;">&nbsp;</td>
    </tr>
    <tr>
      <td style="padding:4px 6px;vertical-align:top;">X.</td>
      <td style="padding:4px 6px;">LAIN-LAIN</td>
      <td style="padding:4px 6px;">:</td>
      <td style="padding:4px 6px;">&nbsp;</td>
    </tr>
  </table>
  <div style="margin-top:40px;text-align:right;">
    <div>${form.kota}, ${formatTanggal(form.tanggalSelesai)}</div>
    <div style="margin-top:4px;">Pelapor</div>
    <div style="height:70px;"></div>
    <div style="font-weight:bold;text-decoration:underline;">${guru.nama}</div>
    <div>NIP. ${guru.nip || '-'}</div>
  </div>
  <div style="margin-top:20px;font-size:9pt;border-top:1px solid #000;padding-top:8px;">
    <strong>Catatan :</strong><br>
    Bila petugas lebih dari satu orang, maka yang menandatangani Laporan Perjalanan Dinas ini adalah petugas yang dianggap paling bertanggung jawab.
  </div>
</div>`;
  };

  const commonStyle = `${BASE_CSS}
    .ttd-wrap{display:flex;justify-content:space-between;align-items:flex-end;margin-top:30px;}
    .ttd-box .space{height:70px;}
    .ttd-box .nama{font-weight:bold;text-decoration:underline;}`;

  // Cetak halaman 1: Surat Perintah Tugas
  const handlePrintSPT = () => {
    if (selectedGurus.length === 0) return;
    const school = schoolProfile || {};
    const namaSekolah = school.nama_sekolah || 'SMP ADZ DZAKIRIN';
    const html = `<!DOCTYPE html><html><head><title>Surat Perintah Tugas - ${namaSekolah}</title>
    <style>${commonStyle}</style></head><body>
    ${buildKopHtml(school)}
    ${buildSuratPerintahTugas(school)}
    <script>window.onload=function(){window.print();}<\/script>
    </body></html>`;
    printHtml(html, school);
  };

  // Cetak halaman 2: Form SPPD utama
  const handlePrintSPPD = () => {
    if (selectedGurus.length === 0) return;
    const school = schoolProfile || {};
    const namaSekolah = school.nama_sekolah || 'SMP ADZ DZAKIRIN';
    const kepalaLabel = school.jenis_sekolah === 'Madrasah' ? 'Kepala Madrasah' : school.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah';
    const pengikut = selectedGurus.slice(1);
    const pengikutText = pengikut.length > 0
      ? pengikut.map((p, i) => `${i + 1}. ${p.nama} (${p.jabatan || 'Guru'})`).join('<br>')
      : '&nbsp;';
    const guru = selectedGurus[0];
    const html = `<!DOCTYPE html><html><head><title>SPPD - ${namaSekolah}</title>
    <style>${commonStyle}</style></head><body>
    ${buildKopHtml(school)}
    <div style="text-align:right;font-size:10.5pt;margin-bottom:4px;">Nomor : ${form.nomor}</div>
    <div style="text-align:right;font-size:10.5pt;margin-bottom:10px;">Lembar ke : 1</div>
    <div class="judul"><h2>SURAT PERINTAH PERJALANAN DINAS<br>(SPPD)</h2></div>
    <table style="width:100%;border-collapse:collapse;margin-top:14px;font-size:10.5pt;">
      <tr><td style="width:6%;padding:4px 6px;vertical-align:top;">1</td><td style="width:38%;padding:4px 6px;">Pejabat yang memberi perintah</td><td style="width:3%;padding:4px 6px;">:</td><td style="padding:4px 6px;">Kepala ${namaSekolah}</td></tr>
      <tr><td style="padding:4px 6px;vertical-align:top;">2</td><td style="padding:4px 6px;">Nama/NIP Pegawai yang melaksanakan perjalanan dinas</td><td style="padding:4px 6px;">:</td><td style="padding:4px 6px;font-weight:bold;">${guru.nama}</td></tr>
      <tr><td style="padding:4px 6px;vertical-align:top;">3</td><td style="padding:4px 6px;">a. Pangkat dan Golongan<br>b. Jabatan</td><td style="padding:4px 6px;vertical-align:top;">:<br>:</td><td style="padding:4px 6px;">${guru.golongan || '-'}<br>${guru.jabatan || 'Guru'}</td></tr>
      <tr><td style="padding:4px 6px;">4</td><td style="padding:4px 6px;">Maksud Perjalanan Dinas</td><td style="padding:4px 6px;">:</td><td style="padding:4px 6px;">${form.keperluan}</td></tr>
      <tr><td style="padding:4px 6px;">5</td><td style="padding:4px 6px;">Alat angkutan yang dipergunakan</td><td style="padding:4px 6px;">:</td><td style="padding:4px 6px;">${form.transport}</td></tr>
      <tr><td style="padding:4px 6px;vertical-align:top;">6</td><td style="padding:4px 6px;vertical-align:top;">Pengikut</td><td style="padding:4px 6px;vertical-align:top;">:</td><td style="padding:4px 6px;">${pengikutText}</td></tr>
      <tr><td style="padding:4px 6px;vertical-align:top;">7</td><td style="padding:4px 6px;">a. Tempat berangkat<br>b. Tempat Tujuan</td><td style="padding:4px 6px;vertical-align:top;">:<br>:</td><td style="padding:4px 6px;">${namaSekolah}<br>${form.tujuan}</td></tr>
      <tr><td style="padding:4px 6px;vertical-align:top;">8</td><td style="padding:4px 6px;">a. Lamanya Perjalanan Dinas<br>b. Tanggal berangkat<br>c. Tanggal harus kembali</td><td style="padding:4px 6px;vertical-align:top;">:<br>:<br>:</td><td style="padding:4px 6px;">${lamaHariText}<br>${formatTanggal(form.tanggalMulai)}<br>${formatTanggal(form.tanggalSelesai)}</td></tr>
      <tr><td style="padding:4px 6px;vertical-align:top;">9</td><td style="padding:4px 6px;">Pembebanan Anggaran<br>Instansi<br>Kode Rekening</td><td style="padding:4px 6px;vertical-align:top;">:<br>:<br>:</td><td style="padding:4px 6px;">${form.biayaDari || namaSekolah}<br>&nbsp;<br>&nbsp;</td></tr>
      <tr><td style="padding:4px 6px;">10</td><td style="padding:4px 6px;">Keterangan lain-lain</td><td style="padding:4px 6px;">:</td><td style="padding:4px 6px;">&nbsp;</td></tr>
    </table>
    <div class="ttd-wrap" style="margin-top:30px">
      <div style="width:48%"></div>
      <div class="ttd-box" style="width:48%">
        <div>${form.kota}, ${formatTanggal(form.tanggalSurat)}</div>
        <div>${kepalaLabel},</div>
        <div class="space"></div>
        <div class="nama">${namaKepala}</div>
        ${nipKepala ? `<div>NIP. ${nipKepala}</div>` : ''}
      </div>
    </div>
    <script>window.onload=function(){window.print();}<\/script>
    </body></html>`;
    printHtml(html, school);
  };

  // Cetak 1 perincian hari tertentu
  const handlePrintPerincian = (idx) => {
    if (selectedGurus.length === 0) return;
    const school = schoolProfile || {};
    const namaSekolah = school.nama_sekolah || 'SMP ADZ DZAKIRIN';
    const kepalaLabel = school.jenis_sekolah === 'Madrasah' ? 'Kepala Madrasah' : school.jenis_sekolah === 'PKBM' ? 'Kepala PKBM' : 'Kepala Sekolah';
    const p = perincian[idx];
    const dari = p.dari || namaSekolah;
    const ke = p.ke || form.tujuan;
    const tgl = formatTanggal(p.tanggal);
    const isLast = idx === perincian.length - 1;
    const html = `<!DOCTYPE html><html><head><title>Perincian Hari ke-${idx+1}</title>
    <style>${commonStyle}</style></head><body>
    <div style="font-family:Arial,sans-serif;font-size:10.5pt;">
    <div style="text-align:center;font-weight:bold;font-size:11pt;margin-bottom:10px;text-decoration:underline;">Perincian Perjalanan Dinas Hari ke-${idx+1} dari ${perincian.length}</div>
    <table style="width:100%;border-collapse:collapse;font-size:10pt;border:1px solid #000;">
      <tr>
        <td style="width:50%;border:1px solid #000;padding:0;">&nbsp;</td>
        <td style="width:50%;border:1px solid #000;padding:10px;vertical-align:top;">Berangkat dari: ${dari}<br>(Tempat Kedudukan)<br>Ke : ${ke}<br>Pada Tanggal : ${tgl}<br>${kepalaLabel}<br><br><strong>(${namaKepala})</strong><br>NIP. ${nipKepala || ''}</td>
      </tr>
      <tr>
        <td style="border:1px solid #000;padding:10px;vertical-align:top;">Tiba di : ${ke}<br>Pada Tanggal : ${tgl}<br>Kepala<br><br>(……………………………..…………..……)<br>NIP</td>
        <td style="border:1px solid #000;padding:10px;vertical-align:top;">Berangkat dari: ${ke}<br>Ke : ${dari}<br>Pada Tanggal : ${tgl}<br>Kepala<br><br>(…………………………….………….…..)<br>NIP</td>
      </tr>
      <tr>
        <td style="border:1px solid #000;padding:0;">&nbsp;</td>
        <td style="border:1px solid #000;padding:10px;vertical-align:top;">Tiba Kembali : ${dari}<br>Pada Tanggal : ${tgl}<br>${isLast ? `Telah diperiksa dengan keterangan bahwa perjalanan tersebut atas perintahnya dan semata-mata untuk kepentingan jabatan dalam waktu yang sesingkat-singkatnya.<br>Pejabat Yang Memberi Perintah<br>${kepalaLabel}<br><br><strong>${namaKepala}</strong><br>NIP. ${nipKepala || ''}` : `Kepala<br><br>(...................................................................)<br>NIP`}</td>
      </tr>
      <tr><td colspan="2" style="border:1px solid #000;padding:6px;font-size:9pt;">VII. Catatan Lain-Lain</td></tr>
      <tr><td colspan="2" style="border:1px solid #000;padding:6px;font-size:9pt;">VIII. PERHATIAN :<br>Pejabat yang berwenang dan Pejabat/Pegawai yang melakukan perjalanan dinas bertanggungjawab sepenuhnya atas kerugian yang diderita oleh negara sebagai akibat kesalahan, kelalaian atau kealpaan yang bersangkutan dalam hubungannya dengan perjalanan dinas dimaksud.</td></tr>
    </table>
    </div>
    <script>window.onload=function(){window.print();}<\/script>
    </body></html>`;
    printHtml(html, school);
  };

  // Cetak Laporan Perjalanan Dinas
  const handlePrintLaporan = () => {
    if (selectedGurus.length === 0) return;
    const school = schoolProfile || {};
    const namaSekolah = school.nama_sekolah || 'SMP ADZ DZAKIRIN';
    const guru = selectedGurus[0];
    const tanggalRange = form.tanggalMulai === form.tanggalSelesai
      ? formatTanggal(form.tanggalMulai)
      : `${formatTanggal(form.tanggalMulai)} s.d. ${formatTanggal(form.tanggalSelesai)}`;
    const html = `<!DOCTYPE html><html><head><title>Laporan Perjalanan Dinas</title>
    <style>${commonStyle}</style></head><body>
    <div style="font-family:Arial,sans-serif;font-size:10.5pt;">
    <div style="text-align:center;font-weight:bold;font-size:12pt;margin-bottom:16px;text-decoration:underline;">LAPORAN PERJALANAN DINAS</div>
    <table style="width:100%;border-collapse:collapse;font-size:10.5pt;">
      <tr><td style="width:5%;padding:4px 6px;vertical-align:top;">I.</td><td style="width:35%;padding:4px 6px;">DASAR</td><td style="width:3%;padding:4px 6px;">:</td><td style="padding:4px 6px;">Surat Tugas Kepala ${namaSekolah}<br>Nomor: ${form.nomor}</td></tr>
      <tr><td style="padding:4px 6px;vertical-align:top;">II.</td><td style="padding:4px 6px;">MAKSUD TUJUAN</td><td style="padding:4px 6px;">:</td><td style="padding:4px 6px;">${form.keperluan}</td></tr>
      <tr><td style="padding:4px 6px;vertical-align:top;">III.</td><td style="padding:4px 6px;">WAKTU PELAKSANAAN</td><td style="padding:4px 6px;">:</td><td style="padding:4px 6px;">${tanggalRange}</td></tr>
      <tr><td style="padding:4px 6px;vertical-align:top;">IV.</td><td style="padding:4px 6px;">NAMA PETUGAS</td><td style="padding:4px 6px;">:</td><td style="padding:4px 6px;font-weight:bold;">${guru.nama.toUpperCase()}</td></tr>
      <tr><td style="padding:4px 6px;vertical-align:top;">V.</td><td style="padding:4px 6px;">DAERAH TUJUAN / INSTANSI YANG DIKUNJUNGI</td><td style="padding:4px 6px;">:</td><td style="padding:4px 6px;">${form.tujuan}</td></tr>
      <tr><td style="padding:4px 6px;vertical-align:top;">VI.</td><td style="padding:4px 6px;">HADIR DALAM PERTEMUAN</td><td style="padding:4px 6px;">:</td><td style="padding:4px 6px;">${form.keperluan.toUpperCase()}</td></tr>
      <tr><td style="padding:4px 6px;vertical-align:top;">VII.</td><td style="padding:4px 6px;">PETUNJUK / ARAHAN YANG DIBERIKAN</td><td style="padding:4px 6px;">:</td><td style="padding:4px 6px;">&nbsp;</td></tr>
      <tr><td style="padding:4px 6px;vertical-align:top;">VIII.</td><td style="padding:4px 6px;">MASALAH / TEMUAN</td><td style="padding:4px 6px;">:</td><td style="padding:4px 6px;">&nbsp;</td></tr>
      <tr><td style="padding:4px 6px;vertical-align:top;">IX.</td><td style="padding:4px 6px;">SARAN / TINDAKAN</td><td style="padding:4px 6px;">:</td><td style="padding:4px 6px;">&nbsp;</td></tr>
      <tr><td style="padding:4px 6px;vertical-align:top;">X.</td><td style="padding:4px 6px;">LAIN-LAIN</td><td style="padding:4px 6px;">:</td><td style="padding:4px 6px;">&nbsp;</td></tr>
    </table>
    <div style="margin-top:40px;text-align:right;">
      <div>${form.kota}, ${formatTanggal(form.tanggalSelesai)}</div>
      <div style="margin-top:4px;">Pelapor</div>
      <div style="height:70px;"></div>
      <div style="font-weight:bold;text-decoration:underline;">${guru.nama}</div>
      <div>NIP. ${guru.nip || '-'}</div>
    </div>
    </div>
    <script>window.onload=function(){window.print();}<\/script>
    </body></html>`;
    printHtml(html, school);
  };

  // handlePrint tetap ada untuk backward compat (tidak dipakai lagi di UI)
  const handlePrint = handlePrintSPT;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-purple-600" />
            SPPD Perjalanan Dinas Multi Hari
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-2">
          {/* Pilih Guru */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-gray-700">Pilih Guru / Staf <span className="text-purple-600">({selectedIds.length} dipilih)</span></h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input className="pl-9" placeholder="Cari nama atau NIP..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="max-h-40 overflow-y-auto border rounded-lg divide-y">
              {filtered.length === 0
                ? <div className="p-4 text-center text-gray-400 text-sm">Tidak ada data guru</div>
                : filtered.map(t => {
                  const sel = selectedIds.includes(t.id);
                  return (
                    <button key={t.id} onClick={() => toggleSelect(t.id)} className={`w-full text-left px-4 py-2.5 flex items-center gap-3 transition-colors ${sel ? 'bg-purple-50 border-l-4 border-l-purple-600' : 'hover:bg-gray-50'}`}>
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${sel ? 'bg-purple-600 border-purple-600' : 'border-gray-300'}`}>
                        {sel && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{t.nama}</p>
                        <p className="text-xs text-gray-500">{t.jabatan || 'Guru'} {t.nip ? `· NIP: ${t.nip}` : ''}</p>
                      </div>
                    </button>
                  );
                })
              }
            </div>
            {/* Chip guru terpilih */}
            {selectedGurus.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {selectedGurus.map(g => (
                  <div key={g.id} className="flex items-center gap-1 bg-purple-100 text-purple-800 rounded-full px-2.5 py-1 text-xs font-medium">
                    {g.nama}
                    <button onClick={() => toggleSelect(g.id)} className="ml-0.5 hover:text-red-600"><X className="w-3 h-3" /></button>
                  </div>
                ))}
              </div>
            )}

            {/* Perincian perjalanan per hari */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-semibold text-sm text-gray-700">Perincian Perjalanan per Hari</h3>
                <Button size="sm" variant="outline" onClick={addPerincian} className="h-7 text-xs"><Plus className="w-3 h-3 mr-1" />Tambah</Button>
              </div>
              <div className="space-y-2 max-h-52 overflow-y-auto">
                {perincian.map((p, i) => (
                  <div key={i} className="border rounded p-2 space-y-1.5 bg-gray-50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-purple-700">📄 Hari ke-{i + 1}</span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handlePrintPerincian(i)}
                          title={selectedGurus.length === 0 ? 'Pilih guru dulu' : !form.nomor ? 'Isi nomor surat dulu' : `Cetak perincian hari ke-${i+1}`}
                          className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-purple-600 text-white hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed font-medium shadow-sm"
                          disabled={selectedGurus.length === 0 || !form.nomor}
                        >
                          <Printer className="w-3 h-3" />Cetak Hari {i+1}
                        </button>
                        {perincian.length > 1 && (
                          <button onClick={() => removePerincian(i)} className="text-red-400 hover:text-red-600 ml-1"><Trash2 className="w-3.5 h-3.5" /></button>
                        )}
                      </div>
                    </div>
                    <Input className="h-7 text-xs" placeholder="Dari..." value={p.dari} onChange={e => setPerincianRow(i, 'dari', e.target.value)} />
                    <Input className="h-7 text-xs" placeholder="Ke..." value={p.ke} onChange={e => setPerincianRow(i, 'ke', e.target.value)} />
                    <Input type="date" className="h-7 text-xs" value={p.tanggal} onChange={e => setPerincianRow(i, 'tanggal', e.target.value)} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Form kanan */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-gray-700">Detail SPPD</h3>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs mb-1 block">Nomor Surat</Label>
                <Input value={form.nomor} onChange={e => set('nomor', e.target.value)} placeholder="422.2/xxx/..." />
              </div>
              <div>
                <Label className="text-xs mb-1 block">Tanggal Surat</Label>
                <Input type="date" value={form.tanggalSurat} onChange={e => set('tanggalSurat', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs mb-1 block">Kota</Label>
                <Input value={form.kota} onChange={e => set('kota', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs mb-1 block">Tanggal Berangkat</Label>
                <Input type="date" value={form.tanggalMulai} onChange={e => set('tanggalMulai', e.target.value)} />
              </div>
              <div className="col-span-2">
                <Label className="text-xs mb-1 block">Tanggal Kembali</Label>
                <Input type="date" value={form.tanggalSelesai} onChange={e => set('tanggalSelesai', e.target.value)} />
              </div>
            </div>
            {form.tanggalMulai && form.tanggalSelesai && (
              <div className="bg-purple-50 border border-purple-200 rounded px-3 py-1.5 text-xs text-purple-700 font-medium">
                Lama perjalanan: {lamaHariText}
              </div>
            )}
            <div>
              <Label className="text-xs mb-1 block">Tempat / Tujuan Perjalanan</Label>
              <Input value={form.tujuan} onChange={e => set('tujuan', e.target.value)} placeholder="mis. DINAS PENDIDIKAN, LPMP, Universitas..." />
            </div>
            <div>
              <Label className="text-xs mb-1 block">Keperluan / Maksud Tujuan</Label>
              <Input value={form.keperluan} onChange={e => set('keperluan', e.target.value)} placeholder="mis. Pelatihan Pembelajaran Mendalam (IN 2)..." />
            </div>
            <div>
              <Label className="text-xs mb-1 block">Alat Transportasi</Label>
              <Input value={form.transport} onChange={e => set('transport', e.target.value)} />
            </div>
            <div>
              <Label className="text-xs mb-1 block">Biaya Perjalanan Dibebankan Kepada</Label>
              <Input value={form.biayaDari} onChange={e => set('biayaDari', e.target.value)} placeholder="Anggaran sekolah / nama instansi..." />
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <div className="flex flex-wrap gap-2 justify-end">
            <Button onClick={handlePrintSPT} disabled={selectedGurus.length === 0 || !form.nomor || !form.tujuan} variant="outline" className="border-purple-300 text-purple-700 hover:bg-purple-50 text-xs">
              <Printer className="w-3.5 h-3.5 mr-1" />1. Surat Tugas
            </Button>
            <Button onClick={handlePrintSPPD} disabled={selectedGurus.length === 0 || !form.nomor || !form.tujuan} variant="outline" className="border-purple-300 text-purple-700 hover:bg-purple-50 text-xs">
              <Printer className="w-3.5 h-3.5 mr-1" />2. Form SPPD
            </Button>
            <Button onClick={handlePrintLaporan} disabled={selectedGurus.length === 0 || !form.nomor || !form.tujuan} variant="outline" className="border-purple-300 text-purple-700 hover:bg-purple-50 text-xs">
              <FileText className="w-3.5 h-3.5 mr-1" />3. Laporan
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}