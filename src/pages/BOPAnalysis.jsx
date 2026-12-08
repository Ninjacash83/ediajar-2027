import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Users, UserCheck, UserX, BarChart2, Printer, Wallet } from 'lucide-react';
import BesaranPaketCards from '@/components/bop/BesaranPaketCards';
import { differenceInYears, parseISO } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

function calcAge(tglLahir) {
  if (!tglLahir) return null;
  try { return differenceInYears(new Date(), parseISO(tglLahir)); } catch { return null; }
}

function GenderBadge({ list }) {
  const l = list.filter(s => s.jenis_kelamin === 'Laki-laki').length;
  const p = list.filter(s => s.jenis_kelamin === 'Perempuan').length;
  return (
    <div className="flex gap-2 mt-1">
      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-200 text-blue-800">L: {l}</span>
      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-pink-200 text-pink-800">P: {p}</span>
    </div>
  );
}

function printBOPPDF({ schoolProfile, filteredStudents, bopStudents, nonBopStudents, classStats, classMap, bopAgeMin, bopAgeMax, filterLabel, paketList, besaranPaket, bopPerPaket, totalBesaranAll }) {
  const pemerintah = schoolProfile?.pemerintah || '';
  const naungan = schoolProfile?.naungan || '';
  const schoolName = schoolProfile?.nama_sekolah || 'PKBM';
  const logoUrl = schoolProfile?.logo_url || '';
  const logoKananUrl = schoolProfile?.logo_kanan_url || '';
  const kontak = schoolProfile?.kontak || '';
  const email = schoolProfile?.email || '';

  const logoKiriHtml = logoUrl
    ? `<img src="${logoUrl}" alt="Logo" style="width:70px;height:70px;object-fit:contain;" />`
    : `<div style="width:70px;"></div>`;
  const logoKananHtml = logoKananUrl
    ? `<img src="${logoKananUrl}" alt="Logo Kanan" style="width:70px;height:70px;object-fit:contain;" />`
    : '';

  const tanggalCetak = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

  const statsRows = classStats.map((cls, i) => `
    <tr style="background:${i % 2 === 0 ? '#fff' : '#f9fafb'}">
      <td>${cls.nama}</td>
      <td style="text-align:center">${cls.bop}</td>
      <td style="text-align:center"><span style="color:#1d4ed8">${cls.bopL}</span> / <span style="color:#be185d">${cls.bopP}</span></td>
      <td style="text-align:center">${cls.nonBop}</td>
      <td style="text-align:center"><span style="color:#1d4ed8">${cls.nonBopL}</span> / <span style="color:#be185d">${cls.nonBopP}</span></td>
      <td style="text-align:center;font-weight:bold">${cls.bop + cls.nonBop}</td>
    </tr>`).join('');

  const bopRows = bopStudents.map((s, i) => `
    <tr style="background:${i % 2 === 0 ? '#fff' : '#f0f9ff'}">
      <td>${i + 1}</td>
      <td>${s.nama}</td>
      <td style="text-align:center">${s.jenis_kelamin === 'Laki-laki' ? 'L' : s.jenis_kelamin === 'Perempuan' ? 'P' : '-'}</td>
      <td>${classMap[s.kelas_id]?.nama_kelas || '-'}</td>
      <td style="text-align:center">${s._age} thn</td>
    </tr>`).join('');

  const nonBopRows = nonBopStudents.map((s, i) => `
    <tr style="background:${i % 2 === 0 ? '#fff' : '#fff7ed'}">
      <td>${i + 1}</td>
      <td>${s.nama}</td>
      <td style="text-align:center">${s.jenis_kelamin === 'Laki-laki' ? 'L' : s.jenis_kelamin === 'Perempuan' ? 'P' : '-'}</td>
      <td>${classMap[s.kelas_id]?.nama_kelas || '-'}</td>
      <td style="text-align:center">${s._age != null ? `${s._age} thn` : 'Tgl lahir kosong'}</td>
    </tr>`).join('');

  const totalL = filteredStudents.filter(s => s.jenis_kelamin === 'Laki-laki').length;
  const totalP = filteredStudents.filter(s => s.jenis_kelamin === 'Perempuan').length;
  const bopL = bopStudents.filter(s => s.jenis_kelamin === 'Laki-laki').length;
  const bopP = bopStudents.filter(s => s.jenis_kelamin === 'Perempuan').length;
  const nonBopL = nonBopStudents.filter(s => s.jenis_kelamin === 'Laki-laki').length;
  const nonBopP = nonBopStudents.filter(s => s.jenis_kelamin === 'Perempuan').length;

  const w = window.open('', '_blank');
  w.document.write(`<!DOCTYPE html><html><head><title>Analisis BOP</title>
  <style>
    @page { margin: 15mm 18mm; }
    body { font-family: Arial, sans-serif; font-size: 11px; margin: 0; }
    .kop { display:flex; align-items:center; gap:10px; padding-bottom:10px; border-bottom:4px double #047857; margin-bottom:8px; }
    .kop-info { flex:1; text-align:center; }
    .kop-info .sn { font-size:18px; font-weight:bold; color:#047857; text-transform:uppercase; margin:0 0 2px 0; }
    .kop-info .st { font-size:12px; color:#333; margin:0 0 2px 0; }
    h2 { text-align:center; font-size:14px; text-transform:uppercase; text-decoration:underline; margin:10px 0 2px; }
    .subtitle { text-align:center; color:#555; margin:0 0 4px; font-size:11px; }
    .summary { display:flex; gap:12px; margin:10px 0; }
    .sum-box { flex:1; border:1px solid #ddd; border-radius:6px; padding:8px 12px; text-align:center; }
    .sum-box .num { font-size:22px; font-weight:bold; }
    .sum-box .lbl { font-size:10px; color:#555; }
    .sum-box .lp { font-size:10px; margin-top:2px; }
    table { width:100%; border-collapse:collapse; margin-top:8px; font-size:10px; }
    th { background:#047857; color:#fff; padding:6px 8px; text-align:left; }
    td { border:1px solid #ddd; padding:5px 8px; }
    th { border:1px solid #047857; }
    .section-title { font-weight:bold; font-size:12px; margin:14px 0 4px; color:#1e40af; }
    .section-title.orange { color:#c2410c; }
    .footer { margin-top:16px; text-align:right; color:#888; font-size:10px; }
    @media print { body { print-color-adjust:exact; -webkit-print-color-adjust:exact; } }
  </style></head><body>
  <div class="kop">
    <div>${logoKiriHtml}</div>
    <div class="kop-info">
      ${pemerintah ? `<p class="st">${pemerintah}</p>` : ''}
      ${naungan ? `<p class="st">${naungan}</p>` : ''}
      <p class="sn">${schoolName}</p>
      <p class="st">${[kontak ? `Telp: ${kontak}` : '', email ? `Email: ${email}` : ''].filter(Boolean).join('  |  ')}</p>
    </div>
    ${logoKananHtml ? `<div>${logoKananHtml}</div>` : ''}
  </div>
  <h2>Analisis BOP</h2>
  <p class="subtitle">Rentang Usia BOP: ${bopAgeMin} – ${bopAgeMax} tahun${filterLabel ? ` &nbsp;|&nbsp; ${filterLabel}` : ''}</p>
  <div class="summary">
    <div class="sum-box" style="border-color:#059669">
      <div class="num" style="color:#059669">${filteredStudents.length}</div>
      <div class="lbl">Total Warga Belajar Aktif</div>
      <div class="lp"><span style="color:#1d4ed8">L: ${totalL}</span> &nbsp; <span style="color:#be185d">P: ${totalP}</span></div>
    </div>
    <div class="sum-box" style="border-color:#2563eb">
      <div class="num" style="color:#2563eb">${bopStudents.length}</div>
      <div class="lbl">Warga Belajar BOP</div>
      <div class="lp"><span style="color:#1d4ed8">L: ${bopL}</span> &nbsp; <span style="color:#be185d">P: ${bopP}</span></div>
    </div>
    <div class="sum-box" style="border-color:#ea580c">
      <div class="num" style="color:#ea580c">${nonBopStudents.length}</div>
      <div class="lbl">Warga Belajar Non-BOP</div>
      <div class="lp"><span style="color:#1d4ed8">L: ${nonBopL}</span> &nbsp; <span style="color:#be185d">P: ${nonBopP}</span></div>
    </div>
  </div>
  ${classStats.length > 0 ? `
  <div class="section-title">Ringkasan per Kelompok Belajar</div>
  <table>
    <thead><tr><th>Kelompok Belajar</th><th style="text-align:center">BOP</th><th style="text-align:center">L/P BOP</th><th style="text-align:center">Non-BOP</th><th style="text-align:center">L/P Non-BOP</th><th style="text-align:center">Total</th></tr></thead>
    <tbody>${statsRows}</tbody>
  </table>` : ''}
  ${paketList && paketList.length > 0 ? `
  <div class="section-title" style="color:#047857">Total Besaran BOP per Paket</div>
  <table>
    <thead><tr><th>Paket</th><th style="text-align:center">Besaran / Siswa</th><th style="text-align:center">Jumlah Siswa BOP</th><th style="text-align:center">Total Besaran</th></tr></thead>
    <tbody>
      ${paketList.map(p => {
        const data = (bopPerPaket && bopPerPaket[p]) || { count: 0, total: 0 };
        const besaran = (besaranPaket && besaranPaket[p]) || 0;
        return `<tr>
          <td>${p}</td>
          <td style="text-align:center">${besaran > 0 ? 'Rp ' + besaran.toLocaleString('id-ID') : '-'}</td>
          <td style="text-align:center">${data.count}</td>
          <td style="text-align:center;font-weight:bold">Rp ${(data.total || 0).toLocaleString('id-ID')}</td>
        </tr>`;
      }).join('')}
      <tr style="background:#d1fae5;font-weight:bold">
        <td colspan="3">Total Keseluruhan</td>
        <td style="text-align:center">Rp ${(totalBesaranAll || 0).toLocaleString('id-ID')}</td>
      </tr>
    </tbody>
  </table>` : ''}
  <div class="section-title">Daftar Warga Belajar BOP (${bopStudents.length})</div>
  <table>
    <thead><tr><th style="width:30px">No</th><th>Nama</th><th style="text-align:center;width:40px">L/P</th><th>Kelompok Belajar</th><th style="text-align:center">Usia</th></tr></thead>
    <tbody>${bopRows || '<tr><td colspan="5" style="text-align:center;color:#aaa">Tidak ada data</td></tr>'}</tbody>
  </table>
  <div class="section-title orange">Daftar Warga Belajar Non-BOP (${nonBopStudents.length})</div>
  <table>
    <thead><tr><th style="width:30px">No</th><th>Nama</th><th style="text-align:center;width:40px">L/P</th><th>Kelompok Belajar</th><th style="text-align:center">Usia</th></tr></thead>
    <tbody>${nonBopRows || '<tr><td colspan="5" style="text-align:center;color:#aaa">Tidak ada data</td></tr>'}</tbody>
  </table>
  <div class="footer">Dicetak pada: ${tanggalCetak}</div>
  <script>window.onload = function() { window.print(); }</script>
  </body></html>`);
  w.document.close();
}

export default function BOPAnalysis() {
  const [filterWilayah, setFilterWilayah] = useState('all');
  const [filterPaket, setFilterPaket] = useState('all');
  const [filterKelas, setFilterKelas] = useState('all');

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: regions = [] } = useQuery({
    queryKey: ['regions'],
    queryFn: () => base44.entities.Region.list(),
    enabled: schoolProfile?.enable_wilayah === true,
  });

  const enableWilayah = schoolProfile?.enable_wilayah === true;

  const bopAgeMin = schoolProfile?.bop_usia_min != null ? Number(schoolProfile.bop_usia_min) : null;
  const bopAgeMax = schoolProfile?.bop_usia_max != null ? Number(schoolProfile.bop_usia_max) : null;
  const hasRange = bopAgeMin != null && bopAgeMax != null;

  let paketList = [];
  try { paketList = JSON.parse(schoolProfile?.paket_aktif || '[]'); } catch { paketList = []; }
  if (paketList.length === 0) paketList = ['Paket A', 'Paket B', 'Paket C'];
  paketList = paketList.sort((a, b) => ['Paket A', 'Paket B', 'Paket C'].indexOf(a) - ['Paket A', 'Paket B', 'Paket C'].indexOf(b));

  // classMap: id -> Class object
  const classMap = useMemo(() => {
    const m = {};
    classes.forEach(c => { m[c.id] = c; });
    return m;
  }, [classes]);

  // Kelas yang sesuai filter wilayah & paket (untuk dropdown kelompok belajar)
  const filteredClasses = useMemo(() => {
    return classes.filter(c => {
      if (filterWilayah !== 'all' && c.region_id !== filterWilayah) return false;
      if (filterPaket !== 'all' && c.paket !== filterPaket) return false;
      return true;
    });
  }, [classes, filterWilayah, filterPaket]);

  const filteredClassIds = useMemo(() => new Set(filteredClasses.map(c => c.id)), [filteredClasses]);

  // Siswa aktif
  const activeStudents = useMemo(() =>
    students.filter(s => !s.tanggal_keluar && !s.alasan_keluar),
    [students]
  );

  // Siswa aktif setelah filter wilayah + paket + kelas
  const filteredStudents = useMemo(() => {
    return activeStudents.filter(s => {
      if (filterKelas !== 'all') return s.kelas_id === filterKelas;
      return filteredClassIds.has(s.kelas_id);
    });
  }, [activeStudents, filteredClassIds, filterKelas]);

  const { bopStudents, nonBopStudents } = useMemo(() => {
    if (!hasRange) return { bopStudents: [], nonBopStudents: filteredStudents };
    const bop = [], nonBop = [];
    filteredStudents.forEach(s => {
      const age = calcAge(s.tanggal_lahir);
      if (age !== null && age >= bopAgeMin && age <= bopAgeMax) {
        bop.push({ ...s, _age: age });
      } else {
        nonBop.push({ ...s, _age: age });
      }
    });
    return { bopStudents: bop, nonBopStudents: nonBop };
  }, [filteredStudents, hasRange, bopAgeMin, bopAgeMax]);

  // Ringkasan per kelompok belajar (hanya kelas yang lolos filter wilayah+paket)
  const classStats = useMemo(() => {
    return filteredClasses
      .map(cls => {
        const clsBop = bopStudents.filter(s => s.kelas_id === cls.id);
        const clsNonBop = nonBopStudents.filter(s => s.kelas_id === cls.id);
        const total = clsBop.length + clsNonBop.length;
        if (total === 0) return null;
        return {
          id: cls.id,
          nama: cls.nama_kelas,
          bop: clsBop.length,
          bopL: clsBop.filter(s => s.jenis_kelamin === 'Laki-laki').length,
          bopP: clsBop.filter(s => s.jenis_kelamin === 'Perempuan').length,
          nonBop: clsNonBop.length,
          nonBopL: clsNonBop.filter(s => s.jenis_kelamin === 'Laki-laki').length,
          nonBopP: clsNonBop.filter(s => s.jenis_kelamin === 'Perempuan').length,
        };
      })
      .filter(Boolean);
  }, [filteredClasses, bopStudents, nonBopStudents]);

  // Besaran BOP per paket dari profil sekolah
  const besaranPaket = useMemo(() => {
    const m = {};
    paketList.forEach(p => {
      const val = p === 'Paket A' ? schoolProfile?.bop_besaran_paket_a
        : p === 'Paket B' ? schoolProfile?.bop_besaran_paket_b
        : schoolProfile?.bop_besaran_paket_c;
      m[p] = val != null && val !== '' ? Number(val) : 0;
    });
    return m;
  }, [schoolProfile, paketList]);

  // Paket yang ditampilkan mengikuti filter paket aktif
  const displayPaketList = useMemo(() =>
    filterPaket !== 'all' ? paketList.filter(p => p === filterPaket) : paketList,
    [paketList, filterPaket]
  );

  // Hitung jumlah siswa BOP per paket & total besaran per paket (berdasarkan filter aktif)
  const bopPerPaket = useMemo(() => {
    const result = {};
    paketList.forEach(p => {
      const paketClassIds = new Set(filteredClasses.filter(c => c.paket === p).map(c => c.id));
      const count = bopStudents.filter(s => paketClassIds.has(s.kelas_id)).length;
      result[p] = { count, total: count * (besaranPaket[p] || 0) };
    });
    return result;
  }, [bopStudents, filteredClasses, paketList, besaranPaket]);

  const totalBesaranAll = useMemo(() =>
    displayPaketList.reduce((sum, p) => sum + (bopPerPaket[p]?.total || 0), 0),
    [bopPerPaket, displayPaketList]
  );

  const filterLabel = [
    filterWilayah !== 'all' ? `Wilayah: ${regions.find(r => r.id === filterWilayah)?.nama_wilayah || ''}` : '',
    filterPaket !== 'all' ? `Paket: ${filterPaket}` : '',
    filterKelas !== 'all' ? `Kelas: ${classMap[filterKelas]?.nama_kelas || ''}` : '',
  ].filter(Boolean).join(' | ');

  const handlePrint = () => {
    printBOPPDF({
      schoolProfile,
      filteredStudents,
      bopStudents,
      nonBopStudents,
      classStats,
      classMap,
      bopAgeMin,
      bopAgeMax,
      filterLabel,
      paketList: displayPaketList,
      besaranPaket,
      bopPerPaket,
      totalBesaranAll,
    });
  };

  return (
    <div>
      <PageHeader
        title="Analisis BOP"
        description={hasRange
          ? `Rentang usia BOP: ${bopAgeMin} – ${bopAgeMax} tahun`
          : 'Rentang usia BOP belum dikonfigurasi'}
        actions={
          <Button onClick={handlePrint} variant="outline" className="flex items-center gap-2">
            <Printer className="w-4 h-4" /> Cetak PDF
          </Button>
        }
      />

      {!hasRange && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-6 text-amber-800 text-sm">
          ⚠️ Atur rentang usia BOP di Profil Sekolah terlebih dahulu.
        </div>
      )}

      {/* Filter */}
      <div className="flex flex-wrap gap-4 mb-6 bg-white rounded-xl p-4 shadow-sm border">
        {enableWilayah && (
          <div className="min-w-[180px]">
            <Label className="text-sm font-medium mb-1 block">Wilayah</Label>
            <Select value={filterWilayah} onValueChange={v => { setFilterWilayah(v); setFilterKelas('all'); }}>
              <SelectTrigger><SelectValue placeholder="Semua Wilayah" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Wilayah</SelectItem>
                {regions.map(r => <SelectItem key={r.id} value={r.id}>{r.nama_wilayah}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        )}
        <div className="min-w-[180px]">
          <Label className="text-sm font-medium mb-1 block">Paket</Label>
          <Select value={filterPaket} onValueChange={v => { setFilterPaket(v); setFilterKelas('all'); }}>
            <SelectTrigger><SelectValue placeholder="Semua Paket" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Paket</SelectItem>
              {paketList.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="min-w-[200px]">
          <Label className="text-sm font-medium mb-1 block">Kelompok Belajar</Label>
          <Select value={filterKelas} onValueChange={setFilterKelas}>
            <SelectTrigger><SelectValue placeholder="Semua Kelompok" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Kelompok</SelectItem>
              {filteredClasses.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Kartu Ringkasan */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-emerald-50 to-emerald-100">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center flex-shrink-0">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-emerald-700 font-medium">Total Warga Belajar Aktif</p>
              <p className="text-3xl font-bold text-emerald-900">{filteredStudents.length}</p>
              <GenderBadge list={filteredStudents} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-blue-50 to-blue-100">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center flex-shrink-0">
              <UserCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-blue-700 font-medium">Warga Belajar BOP</p>
              <p className="text-3xl font-bold text-blue-900">{bopStudents.length}</p>
              {hasRange && filteredStudents.length > 0 && (
                <p className="text-xs text-blue-500">{((bopStudents.length / filteredStudents.length) * 100).toFixed(1)}% dari total</p>
              )}
              <GenderBadge list={bopStudents} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-orange-50 to-orange-100">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-orange-500 flex items-center justify-center flex-shrink-0">
              <UserX className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-orange-700 font-medium">Warga Belajar Non-BOP</p>
              <p className="text-3xl font-bold text-orange-900">{nonBopStudents.length}</p>
              {hasRange && filteredStudents.length > 0 && (
                <p className="text-xs text-orange-500">{((nonBopStudents.length / filteredStudents.length) * 100).toFixed(1)}% dari total</p>
              )}
              <GenderBadge list={nonBopStudents} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Total Besaran BOP per Paket */}
      {hasRange && displayPaketList.length > 0 && (
        <BesaranPaketCards
          paketList={displayPaketList}
          bopPerPaket={bopPerPaket}
          besaranPaket={besaranPaket}
          totalBesaranAll={totalBesaranAll}
          totalBopCount={bopStudents.length}
        />
      )}

      {/* Ringkasan per Kelompok Belajar */}
      {classStats.length > 0 && (
        <Card className="border-0 shadow-sm mb-8">
          <CardContent className="p-6">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-emerald-600" />
              Ringkasan per Kelompok Belajar
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-gray-600">
                    <th className="text-left px-4 py-3 rounded-tl-lg">Kelompok Belajar</th>
                    <th className="text-center px-4 py-3">BOP</th>
                    <th className="text-center px-4 py-3">L / P</th>
                    <th className="text-center px-4 py-3">Non-BOP</th>
                    <th className="text-center px-4 py-3">L / P</th>
                    <th className="text-center px-4 py-3 rounded-tr-lg">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {classStats.map((cls, i) => (
                    <tr key={cls.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                      <td className="px-4 py-3 font-medium text-gray-800">{cls.nama}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-blue-100 text-blue-700 font-semibold text-xs">{cls.bop}</span>
                      </td>
                      <td className="px-4 py-3 text-center text-xs text-gray-600">
                        <span className="text-blue-700 font-semibold">{cls.bopL}</span> / <span className="text-pink-600 font-semibold">{cls.bopP}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-orange-100 text-orange-700 font-semibold text-xs">{cls.nonBop}</span>
                      </td>
                      <td className="px-4 py-3 text-center text-xs text-gray-600">
                        <span className="text-blue-700 font-semibold">{cls.nonBopL}</span> / <span className="text-pink-600 font-semibold">{cls.nonBopP}</span>
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-gray-700">{cls.bop + cls.nonBop}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Daftar Warga Belajar */}
      {hasRange && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <h3 className="font-semibold text-blue-800 mb-4 flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-blue-600" />
                Warga Belajar BOP ({bopStudents.length})
              </h3>
              <div className="overflow-y-auto max-h-96 space-y-2">
                {bopStudents.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-6">Tidak ada data</p>
                ) : bopStudents.map(s => (
                  <div key={s.id} className="flex items-center justify-between bg-blue-50 rounded-lg px-3 py-2">
                    <div>
                      <p className="font-medium text-gray-800 text-sm">{s.nama}</p>
                      <p className="text-xs text-gray-500">{classMap[s.kelas_id]?.nama_kelas || '-'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${s.jenis_kelamin === 'Laki-laki' ? 'bg-blue-200 text-blue-800' : 'bg-pink-200 text-pink-800'}`}>{s.jenis_kelamin === 'Laki-laki' ? 'L' : s.jenis_kelamin === 'Perempuan' ? 'P' : '-'}</span>
                      <span className="text-xs text-blue-600 font-semibold bg-blue-100 px-2 py-1 rounded-full">{s._age} thn</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <h3 className="font-semibold text-orange-800 mb-4 flex items-center gap-2">
                <UserX className="w-5 h-5 text-orange-600" />
                Warga Belajar Non-BOP ({nonBopStudents.length})
              </h3>
              <div className="overflow-y-auto max-h-96 space-y-2">
                {nonBopStudents.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-6">Tidak ada data</p>
                ) : nonBopStudents.map(s => (
                  <div key={s.id} className="flex items-center justify-between bg-orange-50 rounded-lg px-3 py-2">
                    <div>
                      <p className="font-medium text-gray-800 text-sm">{s.nama}</p>
                      <p className="text-xs text-gray-500">{classMap[s.kelas_id]?.nama_kelas || '-'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${s.jenis_kelamin === 'Laki-laki' ? 'bg-blue-200 text-blue-800' : 'bg-pink-200 text-pink-800'}`}>{s.jenis_kelamin === 'Laki-laki' ? 'L' : s.jenis_kelamin === 'Perempuan' ? 'P' : '-'}</span>
                      <span className="text-xs text-orange-600 font-semibold bg-orange-100 px-2 py-1 rounded-full">
                        {s._age != null ? `${s._age} thn` : 'Tgl lahir kosong'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}